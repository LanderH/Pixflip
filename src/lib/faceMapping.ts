import type { FaceId, GridConfig } from "@/types/cube";

export type Vec3 = [number, number, number];

export interface FaceBasis {
  normal: Vec3;
  u: Vec3;
  v: Vec3;
}

// u = image right, v = image down, viewed from outside; u x v = -normal.
const BASES: Record<FaceId, FaceBasis> = {
  front: { normal: [0, 0, 1], u: [1, 0, 0], v: [0, -1, 0] },
  back: { normal: [0, 0, -1], u: [-1, 0, 0], v: [0, -1, 0] },
  right: { normal: [1, 0, 0], u: [0, 0, -1], v: [0, -1, 0] },
  left: { normal: [-1, 0, 0], u: [0, 0, 1], v: [0, -1, 0] },
  top: { normal: [0, 1, 0], u: [1, 0, 0], v: [0, 0, 1] },
  bottom: { normal: [0, -1, 0], u: [1, 0, 0], v: [0, 0, -1] },
};

export const faceBasis = (f: FaceId): FaceBasis => BASES[f];

const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export function cellCenter(face: FaceId, row: number, col: number, size: number, totalMm: number): Vec3 {
  const { normal, u, v } = BASES[face];
  const h = totalMm / 2;
  const su = ((col + 0.5) / size - 0.5) * totalMm;
  const sv = ((row + 0.5) / size - 0.5) * totalMm;
  return [0, 1, 2].map((i) => normal[i] * h + u[i] * su + v[i] * sv) as Vec3;
}

// Null when the point lies more than half a pixel outside the face.
export function pointToCell(
  face: FaceId, point: Vec3, size: number, totalMm: number,
): { row: number; col: number } | null {
  const { u, v } = BASES[face];
  const toIdx = (axis: Vec3) => (dot(point, axis) / totalMm + 0.5) * size;
  const c = toIdx(u);
  const r = toIdx(v);
  if (c < -0.5 || r < -0.5 || c > size + 0.5 || r > size + 0.5) return null;
  const clamp = (x: number) => Math.min(size - 1, Math.max(0, Math.floor(x)));
  return { row: clamp(r), col: clamp(c) };
}

export function faceOfNormal(normal: Vec3): FaceId {
  const a = normal.map(Math.abs);
  if (a[0] >= a[1] && a[0] >= a[2]) return normal[0] >= 0 ? "right" : "left";
  if (a[1] >= a[2]) return normal[1] >= 0 ? "top" : "bottom";
  return normal[2] >= 0 ? "front" : "back";
}

export function cubeOfCell(
  face: FaceId, row: number, col: number, grid: GridConfig,
): { cube: Vec3; subRow: number; subCol: number } {
  const { n, mm, r } = grid;
  const p = cellCenter(face, row, col, n * r, n * mm);
  const idx = (x: number) => Math.min(n - 1, Math.max(0, Math.floor((x + (n * mm) / 2) / mm)));
  return { cube: [idx(p[0]), idx(p[1]), idx(p[2])], subRow: row % r, subCol: col % r };
}
