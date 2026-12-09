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

// x: column left to right, y: row top to bottom; wall centered at the origin.
export const cubeCenter = (grid: GridConfig, x: number, y: number): Vec3 => [
  (x - (grid.cols - 1) / 2) * grid.mm,
  ((grid.rows - 1) / 2 - y) * grid.mm,
  0,
];

export function cellInfo(
  grid: GridConfig, row: number, col: number,
): { x: number; y: number; subRow: number; subCol: number } {
  const { r } = grid;
  return { x: Math.floor(col / r), y: Math.floor(row / r), subRow: row % r, subCol: col % r };
}

// Center of an image pixel on its cube's outer face plane.
export function tileCenter(face: FaceId, grid: GridConfig, row: number, col: number): Vec3 {
  const { normal, u, v } = BASES[face];
  const { mm, r } = grid;
  const { x, y, subRow, subCol } = cellInfo(grid, row, col);
  const c = cubeCenter(grid, x, y);
  const su = ((subCol + 0.5) / r - 0.5) * mm;
  const sv = ((subRow + 0.5) / r - 0.5) * mm;
  return [0, 1, 2].map((i) => c[i] + normal[i] * (mm / 2) + u[i] * su + v[i] * sv) as Vec3;
}
