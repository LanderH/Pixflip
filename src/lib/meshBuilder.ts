import type { CubeProject, FaceId, GridConfig, MeshData, MeshObject } from "@/types/cube";
import { FACE_IDS } from "@/types/cube";
import { PHYSICAL } from "@/config/physical";
import { cellInfo, cubeCenter, faceBasis, tileCenter, type Vec3 } from "@/lib/faceMapping";
import { addBox } from "@/lib/meshUtils";

const G = PHYSICAL.gapMm / 2;
const T = PHYSICAL.tileMm;
// Edge strips where two tile layers meet go to the higher-priority axis: Y > Z > X.
const PRIO = [0, 2, 1];

const axisOf = (f: FaceId) => faceBasis(f).normal.findIndex((c) => c !== 0);

interface Box {
  lo: Vec3;
  hi: Vec3;
}

// Exploded world position of a cube; z stays put.
function placed(grid: GridConfig, x: number, y: number, explode: number): Vec3 {
  const [cx, cy] = cubeCenter(grid, x, y);
  return [cx * (1 + explode), cy * (1 + explode), 0];
}

const offset = (b: Box, c: Vec3): Box => ({
  lo: b.lo.map((v, k) => v + c[k]) as Vec3,
  hi: b.hi.map((v, k) => v + c[k]) as Vec3,
});

export function buildChassis(grid: GridConfig, explode = 0): MeshObject {
  const mesh: MeshData = { vertices: [], triangles: [] };
  const h = grid.mm / 2 - G - T;
  const core: Box = { lo: [-h, -h, -h], hi: [h, h, h] };
  for (let y = 0; y < grid.rows; y++) for (let x = 0; x < grid.cols; x++) {
    const b = offset(core, placed(grid, x, y, explode));
    addBox(mesh, b.lo, b.hi);
  }
  return { name: "chassis", color: PHYSICAL.chassisColor, mesh };
}

// Tile box relative to its cube center.
function tileBox(face: FaceId, grid: GridConfig, row: number, col: number): Box {
  const { x, y } = cellInfo(grid, row, col);
  const cube = cubeCenter(grid, x, y);
  const c = tileCenter(face, grid, row, col).map((v, k) => v - cube[k]);
  const h = grid.mm / 2 - G;
  const p = grid.mm / grid.r / 2;
  const a = axisOf(face);
  const lo = [0, 0, 0] as Vec3;
  const hi = [0, 0, 0] as Vec3;
  for (let k = 0; k < 3; k++) {
    if (k === a) {
      const out = faceBasis(face).normal[k] > 0;
      lo[k] = out ? h - T : -h;
      hi[k] = out ? h : -h + T;
      continue;
    }
    const e = PRIO[k] > PRIO[a] ? h - T : h;
    lo[k] = Math.max(c[k] - p, -e);
    hi[k] = Math.min(c[k] + p, e);
  }
  return { lo, hi };
}

export function buildTiles(project: CubeProject, explode = 0): MeshObject[] {
  const { grid, faces, filaments } = project;
  const meshes = filaments.map((): MeshData => ({ vertices: [], triangles: [] }));
  for (const face of FACE_IDS) {
    for (let row = 0; row < grid.rows * grid.r; row++) {
      for (let col = 0; col < grid.cols * grid.r; col++) {
        const mesh = meshes[faces[face][row]?.[col] ?? -1];
        if (!mesh) continue;
        const { x, y } = cellInfo(grid, row, col);
        const b = offset(tileBox(face, grid, row, col), placed(grid, x, y, explode));
        addBox(mesh, b.lo, b.hi);
      }
    }
  }
  return filaments
    .map((f, i) => ({ name: f.name, color: f.hex, mesh: meshes[i] }))
    .filter((o) => o.mesh.triangles.length > 0);
}

export const buildModel = (project: CubeProject, explode = 0): MeshObject[] => [
  buildChassis(project.grid, explode),
  ...buildTiles(project, explode),
];
