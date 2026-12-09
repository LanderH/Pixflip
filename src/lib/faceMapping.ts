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

export const dims = (g: GridConfig) => ({ w: g.cols * g.r, h: g.rows * g.r });
export const cubeCount = (g: GridConfig) => g.cols * g.rows;

// Exploded world position of a cube; z stays put.
export function explodedCenter(grid: GridConfig, x: number, y: number, explode: number): Vec3 {
  const [cx, cy] = cubeCenter(grid, x, y);
  return [cx * (1 + explode), cy * (1 + explode), 0];
}
