import { GRID_OPTIONS, MAX_CELLS, PIXEL_BUDGET } from "@/config/physical";
import type { GridConfig } from "@/types/cube";

/** Biggest grid the image can fill: the long side gets MAX_CELLS cubes, the short side follows the aspect ratio,
 *  and pixels per cube grow until the pixel budget or the source resolution runs out. */
export function autoGrid(imgW: number, imgH: number, base: GridConfig): GridConfig {
  const landscape = imgW >= imgH;
  const short = Math.min(MAX_CELLS, Math.max(1, Math.round((MAX_CELLS * Math.min(imgW, imgH)) / Math.max(imgW, imgH))));
  const cols = landscape ? MAX_CELLS : short, rows = landscape ? short : MAX_CELLS;
  const maxPx = Math.min(PIXEL_BUDGET, Math.max(imgW, imgH));
  const r = [...GRID_OPTIONS.r].reverse().find((v) => MAX_CELLS * v <= maxPx) ?? 1;
  return { ...base, cols, rows, r };
}
