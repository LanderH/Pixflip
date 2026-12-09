import type { Filament } from "@/types/cube";

// Common PLA colors. lab values: CIELAB D65, precomputed with rgbToLab.
export const FILAMENTS: Filament[] = [
  { id: "white", name: "White", hex: "#F5F5F2", lab: [96.46, -0.53, 1.44] },
  { id: "black", name: "Black", hex: "#141414", lab: [6.32, 0, 0] },
  { id: "grey", name: "Grey", hex: "#8A8D91", lab: [58.51, -0.29, -2.51] },
  { id: "silver", name: "Silver", hex: "#C0C4C8", lab: [78.96, -0.62, -2.48] },
  { id: "red", name: "Red", hex: "#D7261E", lab: [46.88, 65.38, 49.54] },
  { id: "orange", name: "Orange", hex: "#FF7A1A", lab: [65.95, 46.02, 68.57] },
  { id: "yellow", name: "Yellow", hex: "#FFD21F", lab: [85.73, 0.96, 82.49] },
  { id: "lime", name: "Lime", hex: "#9ACD32", lab: [76.53, -37.99, 66.59] },
  { id: "green", name: "Green", hex: "#2E9E4A", lab: [57.59, -49.47, 34.76] },
  { id: "dark-green", name: "Dark Green", hex: "#0F5A32", lab: [33.23, -32.28, 16.99] },
  { id: "teal", name: "Teal", hex: "#00807F", lab: [48.22, -29.17, -7.94] },
  { id: "cyan", name: "Cyan", hex: "#00B5D8", lab: [68.02, -25.89, -28.37] },
  { id: "sky-blue", name: "Sky Blue", hex: "#7EC8E3", lab: [76.85, -16.04, -20.59] },
  { id: "blue", name: "Blue", hex: "#1F5FBF", lab: [41.59, 16.2, -55.93] },
  { id: "navy", name: "Navy", hex: "#1B2B57", lab: [18.58, 9.59, -28.67] },
  { id: "purple", name: "Purple", hex: "#6B2FA0", lab: [33.34, 47.7, -50.65] },
  { id: "magenta", name: "Magenta", hex: "#D6237F", lab: [48.3, 71.26, -5.9] },
  { id: "pink", name: "Pink", hex: "#F4A6C2", lab: [76.32, 32.62, -2.55] },
  { id: "brown", name: "Brown", hex: "#6B4226", lab: [32.17, 14.73, 24.2] },
  { id: "beige", name: "Beige", hex: "#E3D2B0", lab: [84.77, 0.58, 19.01] },
  { id: "skin-tone", name: "Skin Tone", hex: "#E8B894", lab: [78.21, 12.48, 24.9] },
  { id: "gold", name: "Gold", hex: "#C9A227", lab: [68.32, 2.87, 63.89] },
  { id: "maroon", name: "Maroon", hex: "#7A1F2B", lab: [27.55, 39.76, 15.81] },
];

export const DEFAULT_FILAMENT_IDS: string[] = ["white", "black", "red", "blue"];

export interface Palette {
  id: string;
  name: string;
  filaments: Filament[];
}

const PRIMARY_IDS = ["white", "black", "grey", "red", "orange", "yellow", "green", "blue"];

const PASTEL: Filament[] = [
  { id: "pastel-pink", name: "Pastel Pink", hex: "#F7C6D0", lab: [84.34, 18.9, 1.65] },
  { id: "pastel-peach", name: "Pastel Peach", hex: "#FFD8B1", lab: [88.71, 8.09, 24.3] },
  { id: "pastel-butter", name: "Pastel Butter", hex: "#FFF3B0", lab: [95.37, -5.75, 33.83] },
  { id: "pastel-mint", name: "Pastel Mint", hex: "#BFEBD2", lab: [89.46, -19.03, 7.46] },
  { id: "pastel-sky", name: "Pastel Sky", hex: "#BDE3F5", lab: [88.14, -8.5, -12.84] },
  { id: "pastel-lavender", name: "Pastel Lavender", hex: "#CDBDF0", lab: [79.42, 15.45, -23.21] },
  { id: "pastel-lilac", name: "Pastel Lilac", hex: "#E0C3E8", lab: [82.22, 16.75, -14.54] },
  { id: "pastel-cream", name: "Pastel Cream", hex: "#FFF8E7", lab: [97.7, -0.5, 8.99] },
  { id: "pastel-grey", name: "Pastel Grey", hex: "#D9DCDF", lab: [87.61, -0.46, -1.82] },
  { id: "pastel-ivory", name: "Pastel Ivory", hex: "#FBFBF8", lab: [98.54, -0.52, 1.43] },
];

const EARTH: Filament[] = [
  { id: "earth-skin-light", name: "Skin Light", hex: "#F1CDB0", lab: [84.74, 8.41, 19.15] },
  { id: "earth-skin-medium", name: "Skin Medium", hex: "#D9A47F", lab: [71.44, 14.86, 26.79] },
  { id: "earth-skin-tan", name: "Skin Tan", hex: "#B9825B", lab: [59.01, 16.67, 29.5] },
  { id: "earth-skin-deep", name: "Skin Deep", hex: "#8D5A3B", lab: [43.2, 17.59, 26.43] },
  { id: "earth-sand", name: "Sand", hex: "#D8C39A", lab: [79.59, 1.22, 23.34] },
  { id: "earth-terracotta", name: "Terracotta", hex: "#C2643F", lab: [52.89, 34.58, 37.58] },
  { id: "earth-olive", name: "Olive", hex: "#6E7A3A", lab: [48.93, -14.86, 33.22] },
  { id: "earth-forest", name: "Forest", hex: "#2F5A3A", lab: [34.44, -22.95, 13.97] },
  { id: "earth-brown", name: "Brown", hex: "#7A5230", lab: [38.53, 12.82, 26.49] },
  { id: "earth-charcoal", name: "Charcoal", hex: "#3A3A3C", lab: [24.49, 0.46, -1.24] },
];

const EXTENDED_NEW: Filament[] = [
  { id: "ext-sky-blue", name: "Bright Sky", hex: "#4FB3F0", lab: [69.60, -10.38, -38.94] },
  { id: "ext-light-blue", name: "Light Blue", hex: "#A9DCF5", lab: [85.10, -10.65, -17.51] },
  { id: "ext-azure", name: "Azure", hex: "#007FFF", lab: [54.44, 19.40, -71.36] },
  { id: "ext-royal-blue", name: "Royal Blue", hex: "#2B4FD1", lab: [39.08, 34.55, -70.42] },
  { id: "ext-deep-ocean-blue", name: "Deep Ocean Blue", hex: "#1F5FA8", lab: [40.08, 7.14, -44.85] },
  { id: "ext-midnight-blue", name: "Midnight Blue", hex: "#191970", lab: [15.86, 31.71, -49.57] },
  { id: "ext-aqua", name: "Aqua", hex: "#36D1C4", lab: [76.29, -41.91, -4.96] },
  { id: "ext-turquoise", name: "Turquoise", hex: "#40E0D0", lab: [81.26, -44.08, -4.03] },
  { id: "ext-light-lime-green", name: "Light Lime Green", hex: "#C8E86A", lab: [87.50, -28.77, 56.92] },
  { id: "ext-leaf-green", name: "Leaf Green", hex: "#8BC34A", lab: [72.90, -37.55, 53.52] },
  { id: "ext-grass-green", name: "Grass Green", hex: "#3E9B3A", lab: [56.85, -47.03, 41.77] },
  { id: "ext-olive-green", name: "Olive Green", hex: "#6B7B2E", lab: [48.87, -17.84, 39.09] },
  { id: "ext-dark-olive", name: "Dark Olive", hex: "#4A5326", lab: [33.53, -11.47, 24.95] },
  { id: "ext-forest-green", name: "Forest Green", hex: "#228B22", lab: [50.59, -49.59, 45.02] },
  { id: "ext-dark-green", name: "Deep Green", hex: "#1F3D24", lab: [22.85, -17.72, 12.02] },
  { id: "ext-pale-yellow", name: "Pale Yellow", hex: "#FFF59D", lab: [95.58, -8.91, 43.56] },
  { id: "ext-mustard", name: "Mustard", hex: "#D9A520", lab: [70.71, 8.09, 68.63] },
  { id: "ext-peach", name: "Peach", hex: "#F2C9A0", lab: [83.54, 8.84, 25.94] },
  { id: "ext-sand", name: "Sand Light", hex: "#E8C79B", lab: [82.04, 5.42, 26.37] },
  { id: "ext-light-tan", name: "Light Tan", hex: "#DCB98A", lab: [77.13, 6.07, 28.55] },
  { id: "ext-tan", name: "Tan", hex: "#C99A6B", lab: [66.97, 11.67, 31.38] },
  { id: "ext-burnt-orange", name: "Burnt Orange", hex: "#CC5500", lab: [51.08, 44.16, 60.77] },
  { id: "ext-chestnut", name: "Chestnut", hex: "#954535", lab: [39.42, 32.32, 25.52] },
  { id: "ext-chocolate", name: "Chocolate", hex: "#4E2A1A", lab: [21.40, 14.97, 17.57] },
  { id: "ext-coral", name: "Coral", hex: "#FF7F50", lab: [67.30, 45.35, 47.49] },
  { id: "ext-rose", name: "Rose", hex: "#E8778F", lab: [63.62, 46.03, 7.34] },
  { id: "ext-light-pink", name: "Light Pink", hex: "#F9D5DD", lab: [88.42, 13.80, 0.73] },
  { id: "ext-burgundy", name: "Burgundy", hex: "#800020", lab: [25.85, 48.89, 21.30] },
  { id: "ext-violet", name: "Violet", hex: "#8F5BD8", lab: [49.83, 46.78, -56.64] },
  { id: "ext-light-purple", name: "Light Purple", hex: "#B9A0E0", lab: [70.06, 21.69, -29.00] },
  { id: "ext-light-grey", name: "Light Grey", hex: "#D9DBDD", lab: [87.31, -0.31, -1.22] },
  { id: "ext-dark-grey", name: "Dark Grey", hex: "#4A4D52", lab: [32.64, -0.07, -3.37] },
  { id: "ext-charcoal", name: "Charcoal Black", hex: "#2B2D30", lab: [18.38, -0.13, -2.24] },
  { id: "ext-cream", name: "Cream", hex: "#FFF5DC", lab: [96.71, -0.71, 13.24] },
  { id: "ext-off-white", name: "Off White", hex: "#EEEBE1", lab: [93.03, -0.72, 5.20] },
  { id: "ext-ice-blue", name: "Ice Blue", hex: "#D6ECF8", lab: [92.16, -4.85, -8.25] },
];

export const PALETTES: Palette[] = [
  { id: "extended", name: "Extended PLA (60)", filaments: [...FILAMENTS, ...EXTENDED_NEW] },
  { id: "basic", name: "Basic PLA (24)", filaments: FILAMENTS },
  { id: "primary", name: "Primary & Neutral", filaments: FILAMENTS.filter((f) => PRIMARY_IDS.includes(f.id)) },
  { id: "pastel", name: "Pastel", filaments: PASTEL },
  { id: "earth", name: "Earth & Skin", filaments: EARTH },
];

export const findFilament = (id: string): Filament | undefined =>
  PALETTES.flatMap((p) => p.filaments).find((f) => f.id === id);
