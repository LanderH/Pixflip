import { Color, Matrix4, Quaternion, Vector3, type InstancedMesh } from "three";
import { PHYSICAL } from "@/config/physical";
import { cubeCount, dims, explodedCenter, faceBasis } from "@/lib/faceMapping";
import { FACE_IDS, type CubeProject, type FaceId, type GridConfig } from "@/types/cube";

const V = (a: number[]) => new Vector3(...a);
const TILE_PAD = 0.02;

/** Instance index of an image pixel; the click decoder in CubeAssembly uses tileAt, its inverse. */
export const tileIndex = (f: number, row: number, col: number, w: number, h: number) => f * w * h + row * w + col;
export const tileAt = (i: number, w: number, h: number) => {
  const rem = i % (w * h);
  return { face: Math.floor(i / (w * h)), row: Math.floor(rem / w), col: rem % w };
};
const tmp = { m: new Matrix4(), u: new Vector3(), v: new Vector3(), n: new Vector3(), at: new Vector3(), scale: new Vector3() };

export function faceQuat(face: FaceId): Quaternion {
  const { u, v, normal } = faceBasis(face);
  const m = new Matrix4().makeBasis(V(u), V(v).negate(), V(normal));
  return new Quaternion().setFromRotationMatrix(m.transpose());
}

/** Writes the chassis box and every tile instance of one cube, allocation-free per tile. */
export function writeCube(chassis: InstancedMesh, tiles: InstancedMesh, grid: GridConfig, x: number, y: number, q: Quaternion, explode: number) {
  const { cols, rows, mm, r } = grid;
  const { gapMm, tileMm } = PHYSICAL;
  const size = mm - gapMm, { w, h } = dims(grid);
  const { m, u, v, n, at, scale } = tmp;
  at.set(...explodedCenter(grid, x, y, explode));
  const core = size - 2 * tileMm;
  chassis.setMatrixAt(y * cols + x, m.compose(at, q, scale.set(core, core, core)));
  const px = size / r - TILE_PAD, arr = tiles.instanceMatrix.array as Float32Array;
  FACE_IDS.forEach((id, f) => {
    const b = faceBasis(id);
    u.set(...b.u).applyQuaternion(q);
    v.set(...b.v).applyQuaternion(q);
    n.set(...b.normal).applyQuaternion(q);
    const depth = (size - tileMm) / 2;
    for (let sr = 0; sr < r; sr++) for (let sc = 0; sc < r; sc++) {
      const ou = ((sc + 0.5) / r - 0.5) * size, ov = ((sr + 0.5) / r - 0.5) * size;
      const o = tileIndex(f, y * r + sr, x * r + sc, w, h) * 16;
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
  for (const mesh of [chassis, tiles]) {
    mesh.instanceMatrix.needsUpdate = true;
    mesh.boundingSphere = null; // raycasts must see the new positions
  }
}

export function writeLayout(chassis: InstancedMesh, tiles: InstancedMesh, grid: GridConfig, quats: Quaternion[], explode: number) {
  for (let y = 0; y < grid.rows; y++) for (let x = 0; x < grid.cols; x++) writeCube(chassis, tiles, grid, x, y, quats[y * grid.cols + x], explode);
  flush(chassis, tiles);
}

export function writeChassisColors(chassis: InstancedMesh, grid: GridConfig) {
  const col = new Color(PHYSICAL.chassisColor);
  for (let i = 0; i < cubeCount(grid); i++) chassis.setColorAt(i, col);
  chassis.instanceColor!.needsUpdate = true;
}

export function writeColors(tiles: InstancedMesh, project: CubeProject) {
  const { w, h } = dims(project.grid);
  const hex = project.filaments.map((f) => new Color(f.hex));
  const black = new Color("#000");
  FACE_IDS.forEach((id, f) => project.faces[id].forEach((row, ri) => row.forEach((v, ci) =>
    tiles.setColorAt(tileIndex(f, ri, ci, w, h), hex[v] ?? black))));
  tiles.instanceColor!.needsUpdate = true;
}
