import { Color, Matrix4, Quaternion, Vector3, type InstancedMesh } from "three";
import { PHYSICAL } from "@/config/physical";
import { cubeCenter, faceBasis, tileCenter } from "@/lib/faceMapping";
import { FACE_IDS, type CubeProject, type FaceId } from "@/types/cube";

const V = (a: number[]) => new Vector3(...a);

export function faceQuat(face: FaceId): Quaternion {
  const { u, v, normal } = faceBasis(face);
  const m = new Matrix4().makeBasis(V(u), V(v).negate(), V(normal));
  return new Quaternion().setFromRotationMatrix(m.transpose());
}

export function writeLayout(chassis: InstancedMesh, tiles: InstancedMesh, project: CubeProject, quats: Quaternion[], explode: number) {
  const { grid } = project;
  const { cols, rows, mm, r } = grid;
  const { gapMm, tileMm } = PHYSICAL;
  const k = (mm - gapMm) / mm;
  const w = cols * r, h = rows * r;
  const m = new Matrix4(), rot = new Matrix4();
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const q = quats[y * cols + x];
    const c = V(cubeCenter(grid, x, y));
    const at = c.clone().multiply(new Vector3(1 + explode, 1 + explode, 1));
    const edge = mm - gapMm - 0.4;
    chassis.setMatrixAt(y * cols + x, m.compose(at, q, new Vector3(edge, edge, edge)));
    rot.makeRotationFromQuaternion(q);
    FACE_IDS.forEach((id, f) => {
      const { normal, u, v } = faceBasis(id);
      const px = (mm / r) * k - 0.02;
      for (let sr = 0; sr < r; sr++) for (let sc = 0; sc < r; sc++) {
        const row = y * r + sr, col = x * r + sc;
        const local = V(tileCenter(id, grid, row, col)).sub(c).multiplyScalar(k).addScaledVector(V(normal), -tileMm / 2);
        m.makeBasis(V(u).multiplyScalar(px), V(v).negate().multiplyScalar(px), V(normal).multiplyScalar(tileMm));
        m.premultiply(rot).setPosition(local.applyQuaternion(q).add(at));
        tiles.setMatrixAt(f * w * h + row * w + col, m);
      }
    });
  }
  chassis.instanceMatrix.needsUpdate = true;
  tiles.instanceMatrix.needsUpdate = true;
}

export function writeColors(chassis: InstancedMesh, tiles: InstancedMesh, project: CubeProject) {
  const col = new Color();
  const { cols, rows } = project.grid;
  for (let i = 0; i < cols * rows; i++) chassis.setColorAt(i, col.set(PHYSICAL.chassisColor));
  const w = project.faces.front[0].length, h = project.faces.front.length;
  FACE_IDS.forEach((id, f) => project.faces[id].forEach((row, ri) => row.forEach((v, ci) =>
    tiles.setColorAt(f * w * h + ri * w + ci, col.set(project.filaments[v]?.hex ?? "#000")))));
  if (chassis.instanceColor) chassis.instanceColor.needsUpdate = true;
  if (tiles.instanceColor) tiles.instanceColor.needsUpdate = true;
}
