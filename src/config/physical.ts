export const PHYSICAL = {
  gapMm: 0.2,
  tileMm: 0.8,
  magnetDiameterMm: 6,
  magnetThicknessMm: 2,
  magnetsPerCube: 6,
  filamentDensityGcm3: 1.24,
  infill: 0.15,
  chassisShellFill: 0.25,
  chassisColor: "#d9d9d6",
} as const;
export const GRID_OPTIONS = { mm: [20, 25, 30], r: [1, 2, 4, 8, 12, 16] } as const;
export const MAX_CELLS = 12;
export const PIXEL_BUDGET = 192;
export const MAX_FILAMENTS = 16;
export const MIN_FILAMENTS = 2;
