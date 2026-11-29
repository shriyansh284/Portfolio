/**
 * A tiny multilayer perceptron with backpropagation and mini-batch SGD.
 * No libraries: it really trains in the browser.
 *
 * Hidden layers use tanh. The output is tanh in (-1, 1) with targets ±1 and squared loss,
 * the same set-up as the classic TensorFlow Playground.
 */
import { gaussian, mulberry32 } from "@/lib/utils";

export type DatasetId = "circle" | "xor" | "gauss" | "spiral";

export interface Dataset {
  x: Float64Array; // interleaved [x0, y0, x1, y1, ...], roughly in [-5, 5]
  y: Float64Array; // labels ±1
  n: number;
}

export const DOMAIN = 6;

export function makeDataset(id: DatasetId, n: number, noise: number, seed = 7): Dataset {
  const rand = mulberry32(seed);
  const x = new Float64Array(n * 2);
  const y = new Float64Array(n);
  const jitter = () => gaussian(rand, 0, noise * 1.6);

  for (let i = 0; i < n; i++) {
    let px = 0;
    let py = 0;
    let label = 1;
    switch (id) {
      case "circle": {
        const inner = i < n / 2;
        const r = inner ? rand() * 2.2 : 3.4 + rand() * 1.6;
        const a = rand() * Math.PI * 2;
        px = r * Math.cos(a);
        py = r * Math.sin(a);
        label = inner ? 1 : -1;
        break;
      }
      case "xor": {
        const pad = 0.35;
        px = rand() * 10 - 5;
        py = rand() * 10 - 5;
        px += px > 0 ? pad : -pad;
        py += py > 0 ? pad : -pad;
        label = px * py >= 0 ? 1 : -1;
        break;
      }
      case "gauss": {
        const pos = i < n / 2;
        px = gaussian(rand, pos ? 2.2 : -2.2, 1.1);
        py = gaussian(rand, pos ? 2.2 : -2.2, 1.1);
        label = pos ? 1 : -1;
        break;
      }
      case "spiral": {
        const half = Math.floor(n / 2);
        const k = i % half;
        const pos = i < half;
        const r = (k / half) * 5;
        const t = 1.75 * (k / half) * 2 * Math.PI + (pos ? 0 : Math.PI);
        px = r * Math.sin(t);
        py = r * Math.cos(t);
        label = pos ? 1 : -1;
        break;
      }
    }
    x[i * 2] = px + jitter();
    x[i * 2 + 1] = py + jitter();
    y[i] = label;
  }

  // shuffle (Fisher–Yates) so train/test split is fair
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [y[i], y[j]] = [y[j], y[i]];
    [x[i * 2], x[j * 2]] = [x[j * 2], x[i * 2]];
    [x[i * 2 + 1], x[j * 2 + 1]] = [x[j * 2 + 1], x[i * 2 + 1]];
  }
  return { x, y, n };
}

export class MLP {
  readonly sizes: number[];
  W: Float64Array[]; // W[l] has shape sizes[l+1] x sizes[l], row-major
  b: Float64Array[];
  private gW: Float64Array[];
  private gb: Float64Array[];
  private a: Float64Array[]; // activations per layer (single sample scratch)
  private d: Float64Array[]; // deltas per layer

  constructor(sizes: number[], seed = 1) {
    this.sizes = sizes;
    const rand = mulberry32(seed);
    this.W = [];
    this.b = [];
    for (let l = 0; l < sizes.length - 1; l++) {
      const fanIn = sizes[l];
      const fanOut = sizes[l + 1];
      const scale = Math.sqrt(2 / (fanIn + fanOut)); // Xavier/Glorot
      const w = new Float64Array(fanIn * fanOut);
      for (let i = 0; i < w.length; i++) w[i] = gaussian(rand, 0, scale);
      this.W.push(w);
      this.b.push(new Float64Array(fanOut).fill(0.05));
    }
    this.gW = this.W.map((w) => new Float64Array(w.length));
    this.gb = this.b.map((b) => new Float64Array(b.length));
    this.a = sizes.map((s) => new Float64Array(s));
    this.d = sizes.map((s) => new Float64Array(s));
  }

  /** Forward pass for one input; returns the output in (-1, 1). */
  predict(x0: number, x1: number): number {
    const a = this.a;
    a[0][0] = x0 / 5;
    a[0][1] = x1 / 5;
    for (let l = 0; l < this.W.length; l++) {
      const inN = this.sizes[l];
      const outN = this.sizes[l + 1];
      const w = this.W[l];
      const b = this.b[l];
      const src = a[l];
      const dst = a[l + 1];
      for (let j = 0; j < outN; j++) {
        let z = b[j];
        const row = j * inN;
        for (let i = 0; i < inN; i++) z += w[row + i] * src[i];
        dst[j] = Math.tanh(z);
      }
    }
    return a[a.length - 1][0];
  }

  /** One mini-batch SGD step over the given indices. Returns mean loss of the batch. */
  trainBatch(data: Dataset, idx: number[], lr: number): number {
    const L = this.W.length;
    for (let l = 0; l < L; l++) {
      this.gW[l].fill(0);
      this.gb[l].fill(0);
    }
    let loss = 0;
    for (const s of idx) {
      const out = this.predict(data.x[s * 2], data.x[s * 2 + 1]);
      const target = data.y[s];
      const err = out - target;
      loss += 0.5 * err * err;

      // output delta
      this.d[L][0] = err * (1 - out * out);
      // backpropagate
      for (let l = L - 1; l >= 0; l--) {
        const inN = this.sizes[l];
        const outN = this.sizes[l + 1];
        const w = this.W[l];
        const gw = this.gW[l];
        const gb = this.gb[l];
        const src = this.a[l];
        const dOut = this.d[l + 1];
        for (let j = 0; j < outN; j++) {
          const dj = dOut[j];
          gb[j] += dj;
          const row = j * inN;
          for (let i = 0; i < inN; i++) gw[row + i] += dj * src[i];
        }
        if (l > 0) {
          const dIn = this.d[l];
          for (let i = 0; i < inN; i++) {
            let sum = 0;
            for (let j = 0; j < outN; j++) sum += w[j * inN + i] * dOut[j];
            dIn[i] = sum * (1 - src[i] * src[i]);
          }
        }
      }
    }
    const k = lr / idx.length;
    for (let l = 0; l < L; l++) {
      const w = this.W[l];
      const gw = this.gW[l];
      for (let i = 0; i < w.length; i++) w[i] -= k * gw[i];
      const b = this.b[l];
      const gb = this.gb[l];
      for (let i = 0; i < b.length; i++) b[i] -= k * gb[i];
    }
    return loss / idx.length;
  }

  /** Mean squared loss and accuracy over a set of indices. */
  evaluate(data: Dataset, idx: number[]): { loss: number; acc: number } {
    let loss = 0;
    let correct = 0;
    for (const s of idx) {
      const out = this.predict(data.x[s * 2], data.x[s * 2 + 1]);
      const err = out - data.y[s];
      loss += 0.5 * err * err;
      if ((out >= 0 ? 1 : -1) === data.y[s]) correct++;
    }
    return { loss: loss / idx.length, acc: correct / idx.length };
  }
}
