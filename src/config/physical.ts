export const PHYSICAL = {
  gapMm: 0.2,
  tileMm: 0.8,
  magnetDiameterMm: 6,
  magnetThicknessMm: 2,
  filamentDensityGcm3: 1.24,
  infill: 0.15,
  chassisColor: "#d9d9d6",
} as const;
export const GRID_OPTIONS = { n: [2, 3, 4], mm: [20, 25, 30], r: [1, 2, 4] } as const;
export const MAX_FILAMENTS = 8;
export const MIN_FILAMENTS = 2;
