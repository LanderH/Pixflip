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
