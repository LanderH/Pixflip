import { FILAMENTS } from "@/config/filaments";
import { PRESETS, type Preset } from "@/config/presets";
import { MAX_FILAMENTS } from "@/config/physical";
import { clampMatrix, resample } from "./matrix";
import { kmeans, matchFilaments } from "./palette";
import { quantize, sample, type ImageParams, type Img } from "./quantizer";
import { FACE_IDS, type CubeProject, type FaceId, type Filament, type GridConfig } from "@/types/cube";

export interface Source { img: Img; params: ImageParams }
export type Sources = Partial<Record<FaceId, Source>>;
export const DEFAULT_GRID: GridConfig = { n: 3, mm: 25, r: 2 };

export const byIds = (ids: string[]): Filament[] => ids.map((id) => FILAMENTS.find((f) => f.id === id)!);
export const sizeOf = (g: GridConfig) => g.n * g.r;

export function fromPreset(p: Preset, grid: GridConfig): CubeProject {
  return { grid, filaments: byIds(p.filaments), faces: p.build(sizeOf(grid)) };
}

export function renderFaces(project: CubeProject, sources: Sources, only: FaceId[] = FACE_IDS): CubeProject {
  const labs = project.filaments.map((f) => f.lab);
  const faces = { ...project.faces };
  for (const id of only) {
    const s = sources[id];
    if (s) faces[id] = quantize(sample(s.img, sizeOf(project.grid), s.params), labs, s.params.dither);
  }
  return { ...project, faces };
}

export function resizeProject(project: CubeProject, grid: GridConfig, sources: Sources): CubeProject {
  const size = sizeOf(grid);
  const faces = Object.fromEntries(FACE_IDS.map((id) => [id, resample(project.faces[id], size)])) as CubeProject["faces"];
  return renderFaces({ ...project, grid, faces }, sources);
}

export function paletteFrom(s: Source, k: number): Filament[] {
  return matchFilaments(kmeans(sample(s.img, 32, s.params), k), FILAMENTS);
}

export function withFilamentCount(project: CubeProject, k: number): CubeProject {
  let filaments = project.filaments.slice(0, k);
  for (const f of FILAMENTS) if (filaments.length < Math.min(k, MAX_FILAMENTS) && !filaments.some((x) => x.id === f.id)) filaments = [...filaments, f];
  const faces = Object.fromEntries(FACE_IDS.map((id) => [id, clampMatrix(project.faces[id], k - 1)])) as CubeProject["faces"];
  return { ...project, filaments, faces };
}

export const defaultProject = () => fromPreset(PRESETS[0], DEFAULT_GRID);
