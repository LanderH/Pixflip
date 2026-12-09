import type { CubeProject, FaceId, GridConfig, MeshData, MeshObject } from "@/types/cube";
import { FACE_IDS } from "@/types/cube";
import { PHYSICAL } from "@/config/physical";
import { cubeCenter, faceBasis, type Vec3 } from "@/lib/faceMapping";
import { addBox } from "@/lib/meshUtils";
import { mergeBlock, type TileRect } from "@/lib/tileRects";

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

// Box of a merged pixel rect relative to its cube center, clipped like single pixels.
function tileBox(face: FaceId, grid: GridConfig, t: TileRect): Box {
  const { normal, u, v } = faceBasis(face);
  const { mm, r } = grid;
  const h = mm / 2 - G;
  const a = axisOf(face);
  const su = [t.col / r - 0.5, (t.col + t.w) / r - 0.5].map((s) => s * mm);
  const sv = [t.row / r - 0.5, (t.row + t.h) / r - 0.5].map((s) => s * mm);
  const lo = [0, 0, 0] as Vec3;
  const hi = [0, 0, 0] as Vec3;
  for (let k = 0; k < 3; k++) {
    if (k === a) {
      const out = normal[k] > 0;
      lo[k] = out ? h - T : -h;
      hi[k] = out ? h : -h + T;
      continue;
    }
    const p0 = u[k] * su[0] + v[k] * sv[0];
    const p1 = u[k] * su[1] + v[k] * sv[1];
    const e = PRIO[k] > PRIO[a] ? h - T : h;
    lo[k] = Math.max(Math.min(p0, p1), -e);
    hi[k] = Math.min(Math.max(p0, p1), e);
  }
  return { lo, hi };
}

export function buildTiles(project: CubeProject, explode = 0): MeshObject[] {
  const { grid, faces, filaments } = project;
  const meshes = filaments.map((): MeshData => ({ vertices: [], triangles: [] }));
  for (const face of FACE_IDS) {
    for (let y = 0; y < grid.rows; y++) for (let x = 0; x < grid.cols; x++) {
      const c = placed(grid, x, y, explode);
      for (const t of mergeBlock(faces[face], grid.r, x, y)) {
        const mesh = meshes[t.f];
        if (!mesh) continue;
        const b = offset(tileBox(face, grid, t), c);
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
