import * as THREE from "three";
import { mulberry32 } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  A "neural globe" in plain Three.js: nodes on a perturbed sphere,   */
/*  k-nearest edges, and pulses of data hopping node to node. When a   */
/*  pulse arrives, the node briefly fires. The pointer tilts the globe.*/
/*  Timing uses THREE.Timer (THREE.Clock is deprecated since r183).    */
/* ------------------------------------------------------------------ */

/**
 * Colours per theme. Dark glows (additive blending on a dark page); light uses deeper blues
 * with normal blending, because additive light-on-light would vanish against a white page.
 */
const THEMES = {
  dark: {
    nodes: ["#4C8DFF", "#7FA8FF", "#C9D6F2", "#4C8DFF"],
    dust: ["#7FA8FF", "#4C8DFF"],
    pulse: "#DCE6FF",
    core: "#4C8DFF",
    lineOpacity: 0.2,
    coreOpacity: 0.16,
    base: 0.55,
    boost: 0.9,
    blending: THREE.AdditiveBlending,
  },
  light: {
    nodes: ["#2F6FEB", "#3D7BF0", "#7C93BF", "#2F6FEB"],
    dust: ["#6F8FD0", "#2F6FEB"],
    pulse: "#1A4FC4",
    core: "#2F6FEB",
    lineOpacity: 0.42,
    coreOpacity: 0.3,
    base: 0.85,
    boost: 0.2,
    blending: THREE.NormalBlending,
  },
} as const;
type GlobeTheme = (typeof THEMES)[keyof typeof THEMES];
const TRAIL = 5;

const pointVertex = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aAlpha;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (10.0 / -mv.z);
    vColor = aColor;
    vAlpha = aAlpha;
  }
`;

const pointFragment = /* glsl */ `
  uniform float uBase;
  uniform float uBoost;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.0, d);
    float glow = pow(core, 2.4);
    gl_FragColor = vec4(vColor * (uBase + glow * uBoost), glow * vAlpha);
  }
`;

interface Pulse {
  from: number;
  to: number;
  t: number;
  speed: number;
}

export interface GlobeOptions {
  quality: "high" | "low";
  /** false → render one static frame (reduced motion) */
  animate: boolean;
  theme: "dark" | "light";
  onReady?: () => void;
}

export interface GlobeHandle {
  /** Start/stop the render loop (e.g. when scrolled out of view or the tab is hidden). */
  setActive(active: boolean): void;
  dispose(): void;
}

/** Raw sRGB triplet for the custom shader (ShaderMaterial output isn't colour-converted). */
function srgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function pointMaterial(pixelRatio: number, t: GlobeTheme) {
  return new THREE.ShaderMaterial({
    vertexShader: pointVertex,
    fragmentShader: pointFragment,
    uniforms: { uPixelRatio: { value: pixelRatio }, uBase: { value: t.base }, uBoost: { value: t.boost } },
    transparent: true,
    depthWrite: false,
    blending: t.blending,
  });
}

function buildGraph(nodeCount: number, pulseCount: number, dustCount: number, pal: GlobeTheme) {
  const rand = mulberry32(20260101);
  const pos = new Float32Array(nodeCount * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  const shellCount = Math.floor(nodeCount * 0.84);

  for (let i = 0; i < nodeCount; i++) {
    let x: number, y: number, z: number;
    if (i < shellCount) {
      const yy = 1 - (i / (shellCount - 1)) * 2;
      const r = Math.sqrt(1 - yy * yy);
      const theta = golden * i;
      const radius = 2.25 * (0.9 + rand() * 0.18);
      x = Math.cos(theta) * r * radius;
      y = yy * radius;
      z = Math.sin(theta) * r * radius;
    } else {
      // inner nodes for depth
      const u = rand() * 2 - 1;
      const t = rand() * Math.PI * 2;
      const rr = 0.7 + rand() * 0.9;
      const s = Math.sqrt(1 - u * u);
      x = s * Math.cos(t) * rr;
      y = u * rr;
      z = s * Math.sin(t) * rr;
    }
    pos.set([x, y, z], i * 3);
  }

  // k-nearest-neighbour edges, deduplicated
  const K = 3;
  const seen = new Set<string>();
  const edges: [number, number][] = [];
  const adjacency: number[][] = Array.from({ length: nodeCount }, () => []);
  for (let i = 0; i < nodeCount; i++) {
    const d: [number, number][] = [];
    for (let j = 0; j < nodeCount; j++) {
      if (i === j) continue;
      const dx = pos[i * 3] - pos[j * 3];
      const dy = pos[i * 3 + 1] - pos[j * 3 + 1];
      const dz = pos[i * 3 + 2] - pos[j * 3 + 2];
      d.push([dx * dx + dy * dy + dz * dz, j]);
    }
    d.sort((a, b) => a[0] - b[0]);
    for (let k = 0; k < K; k++) {
      const j = d[k][1];
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push([i, j]);
      adjacency[i].push(j);
      adjacency[j].push(i);
    }
  }

  // colours: raw sRGB for the shader, linear THREE.Color for the built-in line material
  const nodeColor = new Float32Array(nodeCount * 3);
  const nodeBaseSize = new Float32Array(nodeCount);
  const lineColorOf: THREE.Color[] = [];
  for (let i = 0; i < nodeCount; i++) {
    const hex = pal.nodes[Math.floor(rand() * (rand() > 0.82 ? 4 : 2))];
    nodeColor.set(srgb(hex), i * 3);
    lineColorOf.push(new THREE.Color(hex));
    nodeBaseSize[i] = 3.2 + rand() * 3.2;
  }

  const linePos = new Float32Array(edges.length * 6);
  const lineCol = new Float32Array(edges.length * 6);
  edges.forEach(([a, b], e) => {
    linePos.set([pos[a * 3], pos[a * 3 + 1], pos[a * 3 + 2], pos[b * 3], pos[b * 3 + 1], pos[b * 3 + 2]], e * 6);
    const ca = lineColorOf[a];
    const cb = lineColorOf[b];
    lineCol.set([ca.r, ca.g, ca.b, cb.r, cb.g, cb.b], e * 6);
  });

  const dust = new Float32Array(dustCount * 3);
  const dustSize = new Float32Array(dustCount);
  const dustColor = new Float32Array(dustCount * 3);
  const dustAlpha = new Float32Array(dustCount);
  for (let i = 0; i < dustCount; i++) {
    const u = rand() * 2 - 1;
    const t = rand() * Math.PI * 2;
    const rr = 3.2 + rand() * 5.5;
    const s = Math.sqrt(1 - u * u);
    dust.set([s * Math.cos(t) * rr, u * rr * 0.7, s * Math.sin(t) * rr], i * 3);
    dustSize[i] = 0.8 + rand() * 1.8;
    dustColor.set(srgb(rand() > 0.5 ? pal.dust[0] : pal.dust[1]), i * 3);
    dustAlpha[i] = 0.25 + rand() * 0.45;
  }

  const pulses: Pulse[] = Array.from({ length: pulseCount }, () => {
    const [a, b] = edges[Math.floor(rand() * edges.length)];
    return { from: a, to: b, t: rand(), speed: 0.45 + rand() * 0.7 };
  });

  return { pos, adjacency, nodeColor, nodeBaseSize, linePos, lineCol, dust, dustSize, dustColor, dustAlpha, pulses };
}

export function createNeuralGlobe(container: HTMLElement, opts: GlobeOptions): GlobeHandle {
  const high = opts.quality === "high";
  const NODE_COUNT = high ? 170 : 90;
  const PULSE_COUNT = high ? 46 : 18;
  const DUST_COUNT = high ? 520 : 220;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, high ? 1.75 : 1.25);

  /* renderer, scene, camera */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const canvas = renderer.domElement;
  canvas.style.display = "block";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.setAttribute("aria-hidden", "true");
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 6.6);

  /* geometry */
  const t = THEMES[opts.theme];
  const g = buildGraph(NODE_COUNT, PULSE_COUNT, DUST_COUNT, t);

  const nodeGeo = new THREE.BufferGeometry();
  nodeGeo.setAttribute("position", new THREE.BufferAttribute(g.pos, 3));
  nodeGeo.setAttribute("aColor", new THREE.BufferAttribute(g.nodeColor, 3));
  const nodeSize = new THREE.BufferAttribute(new Float32Array(g.nodeBaseSize), 1);
  nodeSize.setUsage(THREE.DynamicDrawUsage);
  nodeGeo.setAttribute("aSize", nodeSize);
  nodeGeo.setAttribute("aAlpha", new THREE.BufferAttribute(new Float32Array(NODE_COUNT).fill(0.95), 1));

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.BufferAttribute(g.linePos, 3));
  lineGeo.setAttribute("color", new THREE.BufferAttribute(g.lineCol, 3));
  const lineMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: t.lineOpacity,
    blending: t.blending,
    depthWrite: false,
  });

  const pulseN = PULSE_COUNT * TRAIL;
  const pulseGeo = new THREE.BufferGeometry();
  const pulsePos = new THREE.BufferAttribute(new Float32Array(pulseN * 3), 3);
  pulsePos.setUsage(THREE.DynamicDrawUsage);
  pulseGeo.setAttribute("position", pulsePos);
  const pSize = new Float32Array(pulseN);
  const pAlpha = new Float32Array(pulseN);
  const pColor = new Float32Array(pulseN * 3);
  const pale = srgb(t.pulse);
  for (let i = 0; i < PULSE_COUNT; i++) {
    for (let k = 0; k < TRAIL; k++) {
      const idx = i * TRAIL + k;
      pSize[idx] = 7.5 * (1 - k / TRAIL) + 1.2;
      pAlpha[idx] = 1 - k / TRAIL;
      pColor.set(pale, idx * 3);
    }
  }
  pulseGeo.setAttribute("aSize", new THREE.BufferAttribute(pSize, 1));
  pulseGeo.setAttribute("aAlpha", new THREE.BufferAttribute(pAlpha, 1));
  pulseGeo.setAttribute("aColor", new THREE.BufferAttribute(pColor, 3));

  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(g.dust, 3));
  dustGeo.setAttribute("aSize", new THREE.BufferAttribute(g.dustSize, 1));
  dustGeo.setAttribute("aColor", new THREE.BufferAttribute(g.dustColor, 3));
  dustGeo.setAttribute("aAlpha", new THREE.BufferAttribute(g.dustAlpha, 1));

  const coreGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.05, 1));
  const coreMat = new THREE.LineBasicMaterial({
    color: new THREE.Color(t.core),
    transparent: true,
    opacity: t.coreOpacity,
    blending: t.blending,
    depthWrite: false,
  });

  const nodeMat = pointMaterial(pixelRatio, t);
  const pulseMat = pointMaterial(pixelRatio, t);
  const dustMat = pointMaterial(pixelRatio, t);

  const group = new THREE.Group();
  group.rotation.x = 0.18;
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  const core = new THREE.LineSegments(coreGeo, coreMat);
  group.add(dustPoints, core, new THREE.LineSegments(lineGeo, lineMat), new THREE.Points(nodeGeo, nodeMat), new THREE.Points(pulseGeo, pulseMat));
  scene.add(group);

  /* simulation state */
  const pulses = g.pulses.map((p) => ({ ...p }));
  const activation = new Float32Array(NODE_COUNT);
  const pointer = { x: 0, y: 0 };
  let spin = 0;

  const writePulses = () => {
    const arr = pulsePos.array as Float32Array;
    for (let i = 0; i < pulses.length; i++) {
      const pl = pulses[i];
      for (let k = 0; k < TRAIL; k++) {
        const t = Math.max(0, pl.t - k * 0.035);
        const o = (i * TRAIL + k) * 3;
        for (let c = 0; c < 3; c++) {
          arr[o + c] = g.pos[pl.from * 3 + c] + (g.pos[pl.to * 3 + c] - g.pos[pl.from * 3 + c]) * t;
        }
      }
    }
    pulsePos.needsUpdate = true;
  };

  const step = (dt: number) => {
    // slow spin + eased pointer tilt
    spin += dt * 0.07;
    group.rotation.x += (0.18 + pointer.y * 0.28 - group.rotation.x) * 0.04;
    group.rotation.y += (spin + pointer.x * 0.45 - group.rotation.y) * 0.04;
    core.rotation.y -= dt * 0.18;
    core.rotation.z += dt * 0.07;
    dustPoints.rotation.y += dt * 0.012;

    // pulses travel along edges; nodes fire when one arrives
    for (const pl of pulses) {
      pl.t += dt * pl.speed;
      if (pl.t >= 1) {
        activation[pl.to] = 1;
        const nbrs = g.adjacency[pl.to];
        let next = nbrs[Math.floor(Math.random() * nbrs.length)];
        if (next === pl.from && nbrs.length > 1) next = nbrs[(nbrs.indexOf(next) + 1) % nbrs.length];
        pl.from = pl.to;
        pl.to = next;
        pl.t = 0;
      }
    }
    writePulses();

    const sizes = nodeSize.array as Float32Array;
    const decay = Math.exp(-dt * 2.6);
    for (let i = 0; i < NODE_COUNT; i++) {
      activation[i] *= decay;
      sizes[i] = g.nodeBaseSize[i] * (1 + activation[i] * 1.8);
    }
    nodeSize.needsUpdate = true;
  };

  /* sizing */
  let readyFired = false;
  const render = () => {
    renderer.render(scene, camera);
    if (!readyFired) {
      readyFired = true;
      opts.onReady?.();
    }
  };
  const resize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (raf === 0) render(); // keep a correct still frame when paused
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  /* loop */
  const timer = new THREE.Timer();
  timer.connect(document); // ignores the time spent in a hidden tab
  let raf = 0;
  const loop = (ts: number) => {
    raf = requestAnimationFrame(loop);
    timer.update(ts);
    step(Math.min(timer.getDelta(), 0.05));
    render();
  };

  const onPointer = (e: PointerEvent) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  if (opts.animate) window.addEventListener("pointermove", onPointer, { passive: true });

  writePulses();
  resize();
  render();

  return {
    setActive(active) {
      if (!opts.animate) return;
      if (active && raf === 0) {
        timer.reset();
        raf = requestAnimationFrame(loop);
      } else if (!active && raf !== 0) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
    dispose() {
      cancelAnimationFrame(raf);
      raf = 0;
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      timer.dispose();
      [nodeGeo, lineGeo, pulseGeo, dustGeo, coreGeo].forEach((x) => x.dispose());
      [nodeMat, pulseMat, dustMat, lineMat, coreMat].forEach((x) => x.dispose());
      renderer.dispose();
      // Release the GPU context now instead of at garbage collection: browsers cap live WebGL
      // contexts, and the globe is rebuilt each time the theme changes.
      renderer.getContext().getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    },
  };
}
