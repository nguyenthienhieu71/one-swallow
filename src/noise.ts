export const rng = (n: number) => () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Three channels of soft tiling noise, 256 by 256. */
export function noise(n = 256) {
  const out = new Uint8Array(n * n * 4), rnd = rng(4);
  for (let ch = 0; ch < 3; ch++) {
    const f = new Float32Array(n * n); let amp = 1;
    for (let cells = 4; cells <= 64; cells *= 2) { const g = Float32Array.from({ length: cells * cells }, () => rnd()), s = (v: number) => v * v * v * (v * (v * 6 - 15) + 10); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * cells, v = y / n * cells, i = Math.floor(u), j = Math.floor(v), a = s(u - i), b = s(v - j), k = (p: number, q: number) => g[(q % cells) * cells + p % cells]; f[y * n + x] += amp * ((k(i, j) * (1 - a) + k(i + 1, j) * a) * (1 - b) + (k(i, j + 1) * (1 - a) + k(i + 1, j + 1) * a) * b); } amp *= 0.55; }
    let lo = 1e9, hi = -1e9; for (const v of f) { lo = Math.min(lo, v); hi = Math.max(hi, v); } for (let i = 0; i < n * n; i++) out[i * 4 + ch] = Math.round(255 * (f[i] - lo) / (hi - lo));
  }
  return out;
}
