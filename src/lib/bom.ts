import { PHYSICAL } from "@/config/physical";
import { cubeCount } from "./faceMapping";
import type { CubeProject, MeshData, MeshObject } from "@/types/cube";

export interface Bom {
  cubes: number;
  magnets: number;
  chassisGrams: number;
  spools: { name: string; hex: string; grams: number }[];
  totalGrams: number;
}

export function meshVolume({ vertices: v, triangles: t }: MeshData): number {
  let vol = 0;
  for (let i = 0; i < t.length; i += 3) {
    const a = t[i] * 3, b = t[i + 1] * 3, c = t[i + 2] * 3;
    vol += v[a] * (v[b + 1] * v[c + 2] - v[b + 2] * v[c + 1])
      - v[a + 1] * (v[b] * v[c + 2] - v[b + 2] * v[c])
      + v[a + 2] * (v[b] * v[c + 1] - v[b + 1] * v[c]);
  }
  return Math.abs(vol / 6);
}

export function computeBom(project: CubeProject, model: MeshObject[]): Bom {
  const cubes = cubeCount(project.grid);
  const [chassis, ...tiles] = model;
  const grams = (mm3: number, fill: number) => (mm3 / 1000) * PHYSICAL.filamentDensityGcm3 * fill;
  const chassisGrams = grams(meshVolume(chassis.mesh), PHYSICAL.infill + PHYSICAL.chassisShellFill);
  const spools = tiles.map((o) => ({ name: o.name, hex: o.color, grams: grams(meshVolume(o.mesh), 1) }));
  return { cubes, magnets: cubes * PHYSICAL.magnetsPerCube, chassisGrams, spools, totalGrams: chassisGrams + spools.reduce((a, s) => a + s.grams, 0) };
}
