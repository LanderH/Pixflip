import type { CubeProject, FaceId, GridConfig, MeshData, MeshObject } from "@/types/cube";
import { FACE_IDS } from "@/types/cube";
import { PHYSICAL } from "@/config/physical";
import { cellCenter, cubeOfCell, faceBasis, type Vec3 } from "@/lib/faceMapping";
import { addBox } from "@/lib/meshUtils";

const G = PHYSICAL.gapMm / 2;
const T = PHYSICAL.tileMm;
// Edge strips where two tile layers meet go to the higher-priority axis: Y > Z > X.
const PRIO = [0, 2, 1];

const axisOf = (f: FaceId) => faceBasis(f).normal.findIndex((c) => c !== 0);

function cubeBounds(cube: Vec3, grid: GridConfig): { lo: Vec3; hi: Vec3 } {
  const h = (grid.n * grid.mm) / 2;
  const lo = cube.map((i) => -h + i * grid.mm + G) as Vec3;
  return { lo, hi: lo.map((x) => x + grid.mm - 2 * G) as Vec3 };
}

const isSurface = (c: Vec3, n: number) => c.some((i) => i === 0 || i === n - 1);

const shift = (p: Vec3, cube: Vec3, grid: GridConfig, explode: number): Vec3 => {
  const h = (grid.n * grid.mm) / 2;
  return p.map((x, k) => x + (-h + (cube[k] + 0.5) * grid.mm) * explode) as Vec3;
};

function chassisMesh(grid: GridConfig, explode: number): MeshData {
  const mesh: MeshData = { vertices: [], triangles: [] };
  const { n } = grid;
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) {
    const cube: Vec3 = [x, y, z];
    if (!isSurface(cube, n)) continue;
    const { lo, hi } = cubeBounds(cube, grid);
    for (let k = 0; k < 3; k++) {
      if (cube[k] === 0) lo[k] += T;
      if (cube[k] === n - 1) hi[k] -= T;
    }
    addBox(mesh, shift(lo, cube, grid, explode), shift(hi, cube, grid, explode));
  }
  return mesh;
}

const chassisObject = (grid: GridConfig, explode: number): MeshObject => ({
  name: "chassis",
  color: PHYSICAL.chassisColor,
  mesh: chassisMesh(grid, explode),
});

export const buildChassis = (grid: GridConfig): MeshObject => chassisObject(grid, 0);

function tileBox(face: FaceId, row: number, col: number, grid: GridConfig): { lo: Vec3; hi: Vec3; cube: Vec3 } {
  const { n, mm, r } = grid;
  const { cube } = cubeOfCell(face, row, col, grid);
  const b = cubeBounds(cube, grid);
  const c = cellCenter(face, row, col, n * r, n * mm);
  const p = mm / r / 2;
  const a = axisOf(face);
  const lo = [0, 0, 0] as Vec3;
  const hi = [0, 0, 0] as Vec3;
  for (let k = 0; k < 3; k++) {
    if (k === a) {
      const out = faceBasis(face).normal[k] > 0;
      lo[k] = out ? b.hi[k] - T : b.lo[k];
      hi[k] = out ? b.hi[k] : b.lo[k] + T;
      continue;
    }
    lo[k] = Math.max(c[k] - p, b.lo[k]);
    hi[k] = Math.min(c[k] + p, b.hi[k]);
    if (PRIO[k] > PRIO[a]) {
      if (cube[k] === 0) lo[k] = Math.max(lo[k], b.lo[k] + T);
      if (cube[k] === n - 1) hi[k] = Math.min(hi[k], b.hi[k] - T);
    }
  }
  return { lo, hi, cube };
}

function tileObjects(project: CubeProject, explode: number): MeshObject[] {
  const { grid, faces, filaments } = project;
  const size = grid.n * grid.r;
  const meshes = filaments.map((): MeshData => ({ vertices: [], triangles: [] }));
  for (const face of FACE_IDS) {
    for (let row = 0; row < size; row++) for (let col = 0; col < size; col++) {
      const mesh = meshes[faces[face][row]?.[col] ?? -1];
      if (!mesh) continue;
      const { lo, hi, cube } = tileBox(face, row, col, grid);
      addBox(mesh, shift(lo, cube, grid, explode), shift(hi, cube, grid, explode));
    }
  }
  return filaments
    .map((f, i) => ({ name: f.name, color: f.hex, mesh: meshes[i] }))
    .filter((o) => o.mesh.triangles.length > 0);
}

export const buildTiles = (project: CubeProject): MeshObject[] => tileObjects(project, 0);

export function buildModel(project: CubeProject, explode = 0): MeshObject[] {
  return [chassisObject(project.grid, explode), ...tileObjects(project, explode)];
}
