import type { FaceMatrix } from "@/types/cube";

export const blank = (w: number, h = w, v = 0): FaceMatrix =>
  Array.from({ length: h }, () => Array<number>(w).fill(v));

export function resample(m: FaceMatrix, w: number, h: number): FaceMatrix {
  const sh = m.length, sw = m[0].length;
  return blank(w, h).map((row, r) =>
    row.map((_, c) => m[Math.min(sh - 1, Math.floor((r * sh) / h))][Math.min(sw - 1, Math.floor((c * sw) / w))]),
  );
}

export const clampMatrix = (m: FaceMatrix, max: number): FaceMatrix =>
  m.map((row) => row.map((v) => Math.min(v, max)));

export const setCell = (m: FaceMatrix, row: number, col: number, v: number): FaceMatrix =>
  m.map((r, ri) => (ri === row ? r.map((x, ci) => (ci === col ? v : x)) : r));

export function floodFill(m: FaceMatrix, row: number, col: number, v: number): FaceMatrix {
  const from = m[row][col];
  if (from === v) return m;
  const out = m.map((r) => [...r]);
  const stack = [[row, col]];
  while (stack.length) {
    const [r, c] = stack.pop()!;
    if (out[r]?.[c] !== from) continue;
    out[r][c] = v;
    stack.push([r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]);
  }
  return out;
}
