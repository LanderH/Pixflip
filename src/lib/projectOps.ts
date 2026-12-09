import { PALETTES } from "@/config/filaments";
import { clampMatrix, floodFill, resample } from "./matrix";
import { kmeans, matchFilaments } from "./palette";
import { labGrid, quantize, sample, type ImageParams, type Img } from "./quantizer";
import { FACE_IDS, type CubeProject, type FaceId, type Filament, type GridConfig } from "@/types/cube";

export interface Source { img: Img; params: ImageParams }
export type Sources = Partial<Record<FaceId, Source>>;
export const DEFAULT_GRID: GridConfig = { cols: 3, rows: 3, mm: 25, r: 2 };

export const dims = (g: GridConfig) => ({ w: g.cols * g.r, h: g.rows * g.r });
export const cubeCount = (g: GridConfig) => g.cols * g.rows;

export const availableFilaments = (paletteId: string, custom: Filament[], disabled: string[]): Filament[] =>
  [...(PALETTES.find((p) => p.id === paletteId) ?? PALETTES[0]).filaments, ...custom].filter((f) => !disabled.includes(f.id));

export function renderFaces(project: CubeProject, sources: Sources, only: FaceId[] = FACE_IDS): CubeProject {
  const labs = project.filaments.map((f) => f.lab);
  const { w, h } = dims(project.grid);
  const faces = { ...project.faces };
  for (const id of only) {
    const s = sources[id];
    if (s) faces[id] = quantize(sample(s.img, w, h, s.params), labs, s.params.dither);
  }
  return { ...project, faces };
}

export function resizeProject(project: CubeProject, grid: GridConfig, sources: Sources): CubeProject {
  const { w, h } = dims(grid);
  const faces = Object.fromEntries(FACE_IDS.map((id) => [id, resample(project.faces[id], w, h)])) as CubeProject["faces"];
  return renderFaces({ ...project, grid, faces }, sources);
}

function paletteFrom(sources: Sources, k: number, available: Filament[], grid: GridConfig): Filament[] {
  const sw = 24, sh = Math.max(4, Math.round((24 * grid.rows) / grid.cols));
  const px = FACE_IDS.flatMap((id) => (sources[id] ? labGrid(sample(sources[id]!.img, sw, sh, sources[id]!.params, 2)) : []));
  return matchFilaments(kmeans(px, k), available);
}

export function refit(project: CubeProject, sources: Sources, available: Filament[], k: number): CubeProject {
  let filaments: Filament[];
  if (Object.keys(sources).length) filaments = paletteFrom(sources, k, available, project.grid);
  else {
    filaments = matchFilaments(project.filaments.slice(0, k).map((f) => f.lab), available);
    for (const f of available) if (filaments.length < k && !filaments.some((x) => x.id === f.id)) filaments.push(f);
  }
  const faces = Object.fromEntries(FACE_IDS.map((id) => [id, clampMatrix(project.faces[id], k - 1)])) as CubeProject["faces"];
  return renderFaces({ ...project, filaments, faces }, sources);
}

export function paintCell(project: CubeProject, face: FaceId, row: number, col: number, brush: number, bucket: boolean): CubeProject {
  const m = project.faces[face];
  const next = bucket ? floodFill(m, row, col, brush) : m.map((r, ri) => (ri === row ? r.map((v, ci) => (ci === col ? brush : v)) : r));
  return { ...project, faces: { ...project.faces, [face]: next } };
}
