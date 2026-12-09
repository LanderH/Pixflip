import { PALETTES } from "@/config/filaments";
import { MAX_FILAMENTS } from "@/config/physical";
import { autoGrid } from "./autoFit";
import { dims } from "./faceMapping";
import { blank, clampMatrix, floodFill, resample, setCell } from "./matrix";
import { bestColorCount, greedyFilaments, matchFilaments, selectFilaments } from "./palette";
import { labGrid, quantizeImage, sample, type ImageParams, type Img } from "./quantizer";
import { FACE_IDS, mapFaces, type CubeProject, type FaceId, type Filament, type GridConfig } from "@/types/cube";

export interface Source { img: Img; params: ImageParams }
export type Sources = Partial<Record<FaceId, Source>>;
export const DEFAULT_GRID: GridConfig = { cols: 3, rows: 3, mm: 25, r: 2 };

export const availableFilaments = (paletteId: string, custom: Filament[], disabled: string[]): Filament[] =>
  [...(PALETTES.find((p) => p.id === paletteId) ?? PALETTES[0]).filaments, ...custom].filter((f) => !disabled.includes(f.id));

/** With a side color set, every face except the front is a solid fill of that filament (appended to the spools if needed). */
function applySide(p: CubeProject): CubeProject {
  if (!p.side) return p;
  const { w, h } = dims(p.grid);
  let filaments = p.filaments;
  let idx = filaments.findIndex((f) => f.id === p.side!.id);
  if (idx < 0) { filaments = [...filaments, p.side]; idx = filaments.length - 1; }
  const solid = blank(w, h, idx);
  return { ...p, filaments, faces: mapFaces((id) => (id === "front" ? p.faces[id] : solid)) };
}

export function renderFaces(project: CubeProject, sources: Sources, only: FaceId[] = FACE_IDS): CubeProject {
  const labs = project.filaments.map((f) => f.lab);
  const { w, h } = dims(project.grid);
  const faces = { ...project.faces };
  for (const id of only) {
    const s = sources[id];
    if (s && !(project.side && id !== "front")) faces[id] = quantizeImage(s.img, w, h, s.params, labs);
  }
  return applySide({ ...project, faces });
}

export function resizeProject(project: CubeProject, grid: GridConfig, sources: Sources): CubeProject {
  const { w, h } = dims(grid);
  return renderFaces({ ...project, grid, faces: mapFaces((id) => resample(project.faces[id], w, h)) }, sources);
}

function pixelsOf(sources: Sources, grid: GridConfig) {
  const sw = 96, sh = Math.max(8, Math.round((96 * grid.rows) / grid.cols));
  return FACE_IDS.flatMap((id) => (sources[id] ? labGrid(sample(sources[id].img, sw, sh, sources[id].params, 1)) : []));
}

const paletteFrom = (sources: Sources, k: number, available: Filament[], grid: GridConfig) =>
  selectFilaments(pixelsOf(sources, grid), k, available);

/** Best standard settings for an image: biggest grid, most pixels per cube, and the color count where more spools stop helping. */
export function autoSettings(img: Img, sources: Sources, grid: GridConfig, available: Filament[]) {
  const next = autoGrid(img.width, img.height, grid);
  const { costs } = greedyFilaments(pixelsOf(sources, next), MAX_FILAMENTS, available);
  return { grid: next, k: bestColorCount(costs) };
}

function keepFilaments(project: CubeProject, k: number, available: Filament[]): Filament[] {
  const picked = matchFilaments(project.filaments.slice(0, k).map((f) => f.lab), available);
  for (const f of available) if (picked.length < k && !picked.some((x) => x.id === f.id)) picked.push(f);
  return picked;
}

export function refit(project: CubeProject, sources: Sources, available: Filament[], k: number): CubeProject {
  const filaments = Object.keys(sources).length ? paletteFrom(sources, k, available, project.grid) : keepFilaments(project, k, available);
  const faces = mapFaces((id) => clampMatrix(project.faces[id], k - 1));
  return renderFaces({ ...project, filaments, faces }, sources);
}

export function paintCell(project: CubeProject, face: FaceId, row: number, col: number, brush: number, bucket: boolean): CubeProject {
  if (project.side && face !== "front") return project;
  const m = project.faces[face];
  const next = bucket ? floodFill(m, row, col, brush) : setCell(m, row, col, brush);
  return { ...project, faces: { ...project.faces, [face]: next } };
}
