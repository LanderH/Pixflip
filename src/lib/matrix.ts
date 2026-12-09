import type { FaceMatrix } from "@/types/cube";

export const blank = (size: number, v = 0): FaceMatrix =>
  Array.from({ length: size }, () => Array<number>(size).fill(v));

export function resample(m: FaceMatrix, size: number): FaceMatrix {
  const s = m.length;
  return blank(size).map((row, r) =>
    row.map((_, c) => m[Math.min(s - 1, Math.floor((r * s) / size))][Math.min(s - 1, Math.floor((c * s) / size))]),
  );
}

export const clampMatrix = (m: FaceMatrix, max: number): FaceMatrix =>
  m.map((row) => row.map((v) => Math.min(v, max)));
