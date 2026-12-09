import type { MeshData } from "@/types/cube";
import type { Vec3 } from "@/lib/faceMapping";

// Corner i = (x bit 1, y bit 2, z bit 4); quads wound CCW seen from outside.
const QUADS = [
  [0, 4, 6, 2], [1, 3, 7, 5], [0, 1, 5, 4], [2, 6, 7, 3], [0, 2, 3, 1], [4, 5, 7, 6],
];

export function addBox(mesh: MeshData, min: Vec3, max: Vec3): void {
  const base = mesh.vertices.length / 3;
  for (let i = 0; i < 8; i++) {
    mesh.vertices.push(i & 1 ? max[0] : min[0], i & 2 ? max[1] : min[1], i & 4 ? max[2] : min[2]);
  }
  for (const [a, b, c, d] of QUADS) {
    mesh.triangles.push(base + a, base + b, base + c, base + a, base + c, base + d);
  }
}

// Y-up world to Z-up print frame: (x,y,z) -> (x,-z,y), det +1 so winding holds.
// Centered on x/y, resting on z = 0.
export function toZUp(meshes: MeshData[]): MeshData[] {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  const rotated = meshes.map((m) => {
    const v = new Array<number>(m.vertices.length);
    for (let i = 0; i < v.length; i += 3) {
      v[i] = m.vertices[i];
      v[i + 1] = -m.vertices[i + 2];
      v[i + 2] = m.vertices[i + 1];
      for (let k = 0; k < 3; k++) {
        min[k] = Math.min(min[k], v[i + k]);
        max[k] = Math.max(max[k], v[i + k]);
      }
    }
    return { vertices: v, triangles: m.triangles };
  });
  const off = [-(min[0] + max[0]) / 2, -(min[1] + max[1]) / 2, -min[2]];
  for (const m of rotated) {
    for (let i = 0; i < m.vertices.length; i++) m.vertices[i] += off[i % 3];
  }
  return rotated;
}

export const fmt = (x: number): string => {
  const s = x.toFixed(3).replace(/\.?0+$/, "");
  return s === "-0" ? "0" : s;
};
