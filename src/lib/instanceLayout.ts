import { Color, Matrix4, Quaternion, Vector3, type InstancedMesh } from "three";
import { PHYSICAL } from "@/config/physical";
import { cubeCenter, faceBasis } from "@/lib/faceMapping";
import { FACE_IDS, type CubeProject, type FaceId, type GridConfig } from "@/types/cube";

const V = (a: number[]) => new Vector3(...a);
const tmp = { m: new Matrix4(), u: new Vector3(), v: new Vector3(), n: new Vector3(), at: new Vector3() };

export function faceQuat(face: FaceId): Quaternion {
  const { u, v, normal } = faceBasis(face);
  const m = new Matrix4().makeBasis(V(u), V(v).negate(), V(normal));
  return new Quaternion().setFromRotationMatrix(m.transpose());
}

/** Writes the chassis box and every tile instance of one cube, allocation-free per tile. */
export function writeCube(chassis: InstancedMesh, tiles: InstancedMesh, grid: GridConfig, x: number, y: number, q: Quaternion, explode: number) {
  const { cols, rows, mm, r } = grid;
  const { gapMm, tileMm } = PHYSICAL;
  const k = (mm - gapMm) / mm, w = cols * r, h = rows * r;
  const { m, u, v, n, at } = tmp;
  const c = cubeCenter(grid, x, y);
  at.set(c[0] * (1 + explode), c[1] * (1 + explode), c[2]);
  const edge = mm - gapMm - 0.4;
  chassis.setMatrixAt(y * cols + x, m.compose(at, q, new Vector3(edge, edge, edge)));
  const px = (mm / r) * k - 0.02, arr = tiles.instanceMatrix.array as Float32Array;
  FACE_IDS.forEach((id, f) => {
    const b = faceBasis(id);
    u.set(...b.u).applyQuaternion(q);
    v.set(...b.v).applyQuaternion(q);
    n.set(...b.normal).applyQuaternion(q);
    const depth = (mm / 2) * k - tileMm / 2;
    for (let sr = 0; sr < r; sr++) for (let sc = 0; sc < r; sc++) {
      const ou = ((sc + 0.5) / r - 0.5) * mm * k, ov = ((sr + 0.5) / r - 0.5) * mm * k;
      const o = (f * w * h + (y * r + sr) * w + x * r + sc) * 16;
      arr[o] = u.x * px; arr[o + 1] = u.y * px; arr[o + 2] = u.z * px; arr[o + 3] = 0;
      arr[o + 4] = -v.x * px; arr[o + 5] = -v.y * px; arr[o + 6] = -v.z * px; arr[o + 7] = 0;
      arr[o + 8] = n.x * tileMm; arr[o + 9] = n.y * tileMm; arr[o + 10] = n.z * tileMm; arr[o + 11] = 0;
      arr[o + 12] = at.x + n.x * depth + u.x * ou + v.x * ov;
      arr[o + 13] = at.y + n.y * depth + u.y * ou + v.y * ov;
      arr[o + 14] = at.z + n.z * depth + u.z * ou + v.z * ov;
      arr[o + 15] = 1;
    }
  });
}

export function flush(chassis: InstancedMesh, tiles: InstancedMesh) {
  chassis.instanceMatrix.needsUpdate = true;
  tiles.instanceMatrix.needsUpdate = true;
}

export function writeLayout(chassis: InstancedMesh, tiles: InstancedMesh, grid: GridConfig, quats: Quaternion[], explode: number) {
  for (let y = 0; y < grid.rows; y++) for (let x = 0; x < grid.cols; x++) writeCube(chassis, tiles, grid, x, y, quats[y * grid.cols + x], explode);
  flush(chassis, tiles);
}

export function writeColors(chassis: InstancedMesh, tiles: InstancedMesh, project: CubeProject) {
  const col = new Color();
  const { cols, rows } = project.grid;
  for (let i = 0; i < cols * rows; i++) chassis.setColorAt(i, col.set(PHYSICAL.chassisColor));
  const w = project.faces.front[0].length, h = project.faces.front.length;
  const hex = project.filaments.map((f) => new Color(f.hex));
  FACE_IDS.forEach((id, f) => project.faces[id].forEach((row, ri) => row.forEach((v, ci) =>
    tiles.setColorAt(f * w * h + ri * w + ci, hex[v] ?? col.set("#000")))));
  if (chassis.instanceColor) chassis.instanceColor.needsUpdate = true;
  if (tiles.instanceColor) tiles.instanceColor.needsUpdate = true;
}
