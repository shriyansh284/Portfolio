"use client";

import { Minus, Pause, Play, Plus, RotateCcw, StepForward } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotionPref } from "@/lib/hooks";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { DOMAIN, MLP, makeDataset, type Dataset, type DatasetId } from "./mlp";

/** Canvas colours per theme (a canvas can't read CSS variables). pos/neg match the legend's
 *  `bg-blue` and `--pg-neg`. */
const PALETTES = {
  dark: { pos: [76, 141, 255], neg: [170, 178, 196], bg: [10, 13, 22], axis: "rgba(232,236,244,0.08)", ring: "rgba(255,255,255,0.65)" },
  light: { pos: [47, 111, 235], neg: [125, 135, 155], bg: [255, 255, 255], axis: "rgba(14,20,36,0.1)", ring: "rgba(255,255,255,0.9)" },
} as const;
const GRID = 56;
const N_POINTS = 300;
const TRAIN_FRAC = 0.8;
const BATCH = 10;

const datasets: { id: DatasetId; label: string }[] = [
  { id: "circle", label: "Circle" },
  { id: "xor", label: "XOR" },
  { id: "gauss", label: "Gaussian" },
  { id: "spiral", label: "Spiral" },
];
const rates = [0.003, 0.01, 0.03, 0.1, 0.3];
const noises = [
  { v: 0, label: "0%" },
  { v: 0.1, label: "10%" },
  { v: 0.25, label: "25%" },
];

interface Stats {
  epoch: number;
  train: number;
  test: number;
  acc: number;
}

function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
  format,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  format?: (v: T) => string;
}) {
  return (
    <div>
      <p className="font-mono text-xs text-subtle">{label}</p>
      <div role="radiogroup" aria-label={label} className="mt-2 flex flex-wrap gap-1 rounded-xl border border-line bg-ink-950/60 p-1">
        {options.map((o) => (
          <button
            key={String(o)}
            type="button"
            role="radio"
            aria-checked={o === value}
            onClick={() => onChange(o)}
            className={cn(
              "flex-1 rounded-lg px-2.5 py-1.5 font-mono text-[11.5px] transition-colors",
              o === value ? "bg-tint/10 text-fg" : "text-muted hover:text-fg",
            )}
          >
            {format ? format(o) : String(o)}
          </button>
        ))}
      </div>
    </div>
  );
}

function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <div>
      <p className="font-mono text-xs text-subtle">{label}</p>
      <div className="mt-2 flex items-center justify-between rounded-xl border border-line bg-ink-950/60 p-1">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-tint/5 hover:text-fg disabled:opacity-30"
        >
          <Minus size={14} />
        </button>
        <span className="font-mono text-sm text-fg tabular-nums" aria-live="polite">
          {value}
        </span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label={`Increase ${label}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-tint/5 hover:text-fg disabled:opacity-30"
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}

function NetworkViz({ sizes, weights }: { sizes: number[]; weights: Float64Array[] }) {
  const W = 360;
  const H = 190;
  const colX = (l: number) => 24 + (l * (W - 48)) / (sizes.length - 1);
  const nodeY = (l: number, i: number) => {
    const n = sizes[l];
    const gap = Math.min(24, (H - 30) / Math.max(1, n - 1));
    return H / 2 + (i - (n - 1) / 2) * gap;
  };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Network with layers ${sizes.join(", ")}. Edge colour and thickness show live weight sign and size.`}>
      {weights.map((w, l) =>
        Array.from({ length: sizes[l + 1] }, (_, j) =>
          Array.from({ length: sizes[l] }, (_, i) => {
            const v = w[j * sizes[l] + i] ?? 0;
            const a = Math.min(1, Math.abs(v));
            return (
              <line
                key={`${l}-${j}-${i}`}
                x1={colX(l)}
                y1={nodeY(l, i)}
                x2={colX(l + 1)}
                y2={nodeY(l + 1, j)}
                strokeOpacity={0.15 + a * 0.65}
                strokeWidth={0.4 + Math.min(3.2, Math.abs(v) * 1.4)}
                style={{ stroke: v >= 0 ? "#4C8DFF" : "var(--pg-neg)" }}
              />
            );
          }),
        ),
      )}
      {sizes.map((n, l) =>
        Array.from({ length: n }, (_, i) => (
          <circle key={`n-${l}-${i}`} cx={colX(l)} cy={nodeY(l, i)} r={l === 0 || l === sizes.length - 1 ? 6 : 5} strokeOpacity="0.55" style={{ fill: "var(--color-ink-900)", stroke: "var(--color-fg)" }} />
        )),
      )}
      <text x={colX(0)} y={H - 2} textAnchor="middle" fontSize="9" style={{ fill: "var(--color-subtle)", fontFamily: "var(--font-code)" }}>
        x, y
      </text>
      <text x={colX(sizes.length - 1)} y={H - 2} textAnchor="middle" fontSize="9" style={{ fill: "var(--color-subtle)", fontFamily: "var(--font-code)" }}>
        class
      </text>
    </svg>
  );
}

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return <div className="h-12" />;
  const max = Math.max(...values, 0.01);
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 100},${40 - (v / max) * 36}`).join(" ");
  return (
    <svg viewBox="0 0 100 42" preserveAspectRatio="none" className="h-12 w-full" aria-hidden>
      <polyline points={pts} fill="none" stroke="#4C8DFF" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function NeuralPlayground() {
  const reduced = useReducedMotionPref();
  const [datasetId, setDatasetId] = useState<DatasetId>("circle");
  const [noise, setNoise] = useState(0.1);
  const [lr, setLr] = useState(0.03);
  const [layers, setLayers] = useState(2);
  const [neurons, setNeurons] = useState(5);
  const [playing, setPlaying] = useState(false);
  const [stats, setStats] = useState<Stats>({ epoch: 0, train: 0, test: 0, acc: 0 });
  const [snapshot, setSnapshot] = useState<{ sizes: number[]; weights: Float64Array[] }>({ sizes: [2, 5, 5, 1], weights: [] });
  const [history, setHistory] = useState<number[]>([]);

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sim = useRef<{
    model: MLP;
    data: Dataset;
    train: number[];
    test: number[];
    epoch: number;
    hist: number[];
    lr: number;
  } | null>(null);
  const inView = useRef(false);
  const autoStarted = useRef(false);
  const offscreen = useRef<HTMLCanvasElement | null>(null);
  const theme = useTheme();
  const palette = useRef<(typeof PALETTES)[keyof typeof PALETTES]>(PALETTES.dark);

  /* ---------------- rendering ---------------- */
  const draw = useCallback(() => {
    const s = sim.current;
    const canvas = canvasRef.current;
    if (!s || !canvas) return;
    const { pos: POS, neg: NEG, bg: BG, axis, ring } = palette.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!offscreen.current) {
      offscreen.current = document.createElement("canvas");
      offscreen.current.width = GRID;
      offscreen.current.height = GRID;
    }
    const off = offscreen.current;
    const octx = off.getContext("2d")!;
    const img = octx.createImageData(GRID, GRID);
    for (let gy = 0; gy < GRID; gy++) {
      for (let gx = 0; gx < GRID; gx++) {
        const x = (gx / (GRID - 1)) * 2 * DOMAIN - DOMAIN;
        const y = DOMAIN - (gy / (GRID - 1)) * 2 * DOMAIN;
        const v = s.model.predict(x, y);
        const c = v >= 0 ? POS : NEG;
        const t = Math.min(1, Math.abs(v)) * 0.5;
        const o = (gy * GRID + gx) * 4;
        img.data[o] = BG[0] + (c[0] - BG[0]) * t;
        img.data[o + 1] = BG[1] + (c[1] - BG[1]) * t;
        img.data[o + 2] = BG[2] + (c[2] - BG[2]) * t;
        img.data[o + 3] = 255;
      }
    }
    octx.putImageData(img, 0, 0);

    const size = canvas.width;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(off, 0, 0, size, size);

    // axes
    ctx.strokeStyle = axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(size / 2, 0);
    ctx.lineTo(size / 2, size);
    ctx.moveTo(0, size / 2);
    ctx.lineTo(size, size / 2);
    ctx.stroke();

    // points (test points drawn hollow)
    const r = size / 110;
    const testSet = new Set(s.test);
    for (let i = 0; i < s.data.n; i++) {
      const px = ((s.data.x[i * 2] + DOMAIN) / (2 * DOMAIN)) * size;
      const py = ((DOMAIN - s.data.x[i * 2 + 1]) / (2 * DOMAIN)) * size;
      const c = s.data.y[i] > 0 ? POS : NEG;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      if (testSet.has(i)) {
        ctx.strokeStyle = `rgb(${c[0]},${c[1]},${c[2]})`;
        ctx.lineWidth = r * 0.6;
        ctx.stroke();
      } else {
        ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`;
        ctx.fill();
        ctx.strokeStyle = ring;
        ctx.lineWidth = r * 0.35;
        ctx.stroke();
      }
    }
  }, []);

  const publish = useCallback(() => {
    const s = sim.current;
    if (!s) return;
    const tr = s.model.evaluate(s.data, s.train);
    const te = s.model.evaluate(s.data, s.test);
    s.hist.push(te.loss);
    if (s.hist.length > 160) s.hist.shift();
    setStats({ epoch: s.epoch, train: tr.loss, test: te.loss, acc: te.acc });
    setSnapshot({ sizes: s.model.sizes, weights: s.model.W.map((w) => w.slice()) });
    setHistory(s.hist.slice());
  }, []);

  const trainEpoch = useCallback(() => {
    const s = sim.current;
    if (!s) return;
    const order = s.train.slice();
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    for (let i = 0; i < order.length; i += BATCH) s.model.trainBatch(s.data, order.slice(i, i + BATCH), s.lr);
    s.epoch++;
  }, []);

  /* ---------------- (re)initialise on structural changes ---------------- */
  useEffect(() => {
    const data = makeDataset(datasetId, N_POINTS, noise, 11);
    const nTrain = Math.floor(N_POINTS * TRAIN_FRAC);
    const idx = Array.from({ length: N_POINTS }, (_, i) => i);
    const sizes = [2, ...Array.from({ length: layers }, () => neurons), 1];
    sim.current = {
      model: new MLP(sizes, 3),
      data,
      train: idx.slice(0, nTrain),
      test: idx.slice(nTrain),
      epoch: 0,
      hist: [],
      lr: sim.current?.lr ?? 0.03,
    };
    draw();
    publish();
  }, [datasetId, noise, layers, neurons, draw, publish]);

  /* ---------------- repaint in the other theme's colours ---------------- */
  useEffect(() => {
    palette.current = PALETTES[theme];
    draw();
  }, [theme, draw]);

  useEffect(() => {
    if (sim.current) sim.current.lr = lr;
  }, [lr]);

  /* ---------------- canvas sizing ---------------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ro = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(w * dpr);
      draw();
    });
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [draw]);

  /* ---------------- visibility + autostart ---------------- */
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        inView.current = e.isIntersecting;
        if (e.isIntersecting && !autoStarted.current && !reduced) {
          autoStarted.current = true;
          setPlaying(true);
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  /* ---------------- training loop ---------------- */
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let frame = 0;
    const loop = () => {
      if (inView.current && document.visibilityState === "visible") {
        trainEpoch();
        frame++;
        if (frame % 2 === 0) draw();
        if (frame % 8 === 0) publish();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, trainEpoch, draw, publish]);

  const step = () => {
    setPlaying(false);
    for (let i = 0; i < 5; i++) trainEpoch();
    draw();
    publish();
  };

  const reset = () => {
    const s = sim.current;
    if (!s) return;
    s.model = new MLP(s.model.sizes, Math.floor(Math.random() * 1e6));
    s.epoch = 0;
    s.hist = [];
    draw();
    publish();
  };

  return (
    <div ref={wrapRef} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-8">
      {/* Decision surface */}
      <div>
        <div className="relative overflow-hidden rounded-2xl border border-line bg-ink-950">
          <canvas
            ref={canvasRef}
            className="block aspect-square w-full"
            role="img"
            aria-label={`Decision boundary for the ${datasetId} dataset. Test accuracy ${(stats.acc * 100).toFixed(0)} percent after ${stats.epoch} epochs.`}
          />
          <div className="absolute left-3 top-3 rounded-lg border border-line bg-ink-950/80 px-2.5 py-1.5 font-mono text-xs text-muted backdrop-blur">
            epoch <span className="text-fg tabular-nums">{stats.epoch.toString().padStart(4, "0")}</span>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-xs text-subtle">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-blue" /> class +1
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--pg-neg)]" /> class −1
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full border border-muted" /> held-out test point
          </span>
        </div>
      </div>

      {/* Network + controls */}
      <div className="flex flex-col gap-5">
        <div className="rounded-2xl border border-line bg-ink-950/60 p-4">
          <div className="flex items-center justify-between">
            <p className="font-mono text-xs text-subtle">Live weights</p>
            <p className="font-mono text-xs text-subtle">{snapshot.sizes.join(" → ")}</p>
          </div>
          <NetworkViz sizes={snapshot.sizes} weights={snapshot.weights} />
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { k: "Train loss", v: stats.train.toFixed(3) },
            { k: "Test loss", v: stats.test.toFixed(3) },
            { k: "Test acc.", v: `${(stats.acc * 100).toFixed(1)}%` },
          ].map((m) => (
            <div key={m.k} className="rounded-xl border border-line bg-ink-950/60 p-3">
              <p className="font-mono text-xs text-subtle">{m.k}</p>
              <p className="mt-1 font-mono text-lg text-fg tabular-nums">{m.v}</p>
            </div>
          ))}
        </div>
        <div className="-mt-2 rounded-xl border border-line bg-ink-950/60 px-3 pb-1 pt-2">
          <p className="font-mono text-xs text-subtle">Test loss over time</p>
          <Sparkline values={history} />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-fg px-4 text-sm font-medium text-ink-950 transition-transform active:scale-95"
          >
            {playing ? <Pause size={15} aria-hidden /> : <Play size={15} aria-hidden />}
            {playing ? "Pause" : "Train"}
          </button>
          <button
            type="button"
            onClick={step}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong px-4 text-sm text-fg hover:bg-tint/5"
          >
            <StepForward size={15} aria-hidden /> +5 epochs
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong px-4 text-sm text-fg hover:bg-tint/5"
          >
            <RotateCcw size={15} aria-hidden /> Re-initialise
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Segmented label="Dataset" options={datasets.map((d) => d.id)} value={datasetId} onChange={setDatasetId} format={(v) => datasets.find((d) => d.id === v)!.label} />
          <Segmented label="Learning rate" options={rates} value={lr} onChange={setLr} />
          <Stepper label="Hidden layers" value={layers} min={1} max={3} onChange={setLayers} />
          <Stepper label="Neurons per layer" value={neurons} min={2} max={8} onChange={setNeurons} />
          <Segmented label="Noise" options={noises.map((n) => n.v)} value={noise} onChange={setNoise} format={(v) => noises.find((n) => n.v === v)!.label} />
        </div>
      </div>
    </div>
  );
}
