import { PHYSICAL } from "@/config/physical";
import { buildModel } from "./meshBuilder";
import type { CubeProject, MeshData } from "@/types/cube";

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
    const [a, b, c] = [t[i], t[i + 1], t[i + 2]].map((k) => [v[k * 3], v[k * 3 + 1], v[k * 3 + 2]]);
    vol += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
  }
  return Math.abs(vol);
}

export function computeBom(project: CubeProject): Bom {
  const cubes = project.grid.cols * project.grid.rows;
  const [chassis, ...tiles] = buildModel(project);
  const grams = (mm3: number, fill: number) => (mm3 / 1000) * PHYSICAL.filamentDensityGcm3 * fill;
  const chassisGrams = grams(meshVolume(chassis.mesh), PHYSICAL.infill + 0.25);
  const spools = tiles.map((o) => ({ name: o.name, hex: o.color, grams: grams(meshVolume(o.mesh), 1) }));
  return { cubes, magnets: cubes * PHYSICAL.magnetsPerCube, chassisGrams, spools, totalGrams: chassisGrams + spools.reduce((a, s) => a + s.grams, 0) };
}
