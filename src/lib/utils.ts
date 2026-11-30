export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/** Small, fast, seedable PRNG so generated visuals and sample data are deterministic. */
export function mulberry32(seed: number) {
  let s = seed >>> 0;
  return function rand() {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Box–Muller normal sample from a uniform PRNG. */
export function gaussian(rand: () => number, mean = 0, sd = 1) {
  const u = 1 - rand();
  const v = rand();
  return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export const accentHex = {
  blue: "#4C8DFF",
} as const;

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * Round to 2 decimals. Use for any SVG coordinate computed with Math.sin/cos/exp/log during
 * server rendering: Node and the browser can differ in the last digit of those functions,
 * which React reports as a hydration mismatch.
 */
export const round2 = (v: number) => Math.round(v * 100) / 100;
