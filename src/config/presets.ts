import { blank } from "@/lib/matrix";
import { FACE_IDS, type FaceId, type FaceMatrix } from "@/types/cube";

export interface Preset {
  name: string;
  filaments: string[];
  build: (size: number) => Record<FaceId, FaceMatrix>;
}

const INVADER = ["00111100", "01111110", "11011011", "11111111", "01011010", "10100101", "10000001", "01000010"];
const each = (fn: (f: number, r: number, c: number, s: number) => number) => (size: number) =>
  Object.fromEntries(FACE_IDS.map((id, f) => [id, blank(size).map((row, r) => row.map((_, c) => fn(f, r, c, size)))])) as Record<FaceId, FaceMatrix>;

const sprite = (r: number, c: number, s: number) => {
  const i = Math.floor((r / s) * 8), j = Math.floor((c / s) * 8);
  return INVADER[i][j] === "1" ? 1 : 0;
};

export const PRESETS: Preset[] = [
  {
    name: "Invader",
    filaments: ["white", "black", "red", "blue"],
    build: each((f, r, c, s) => (f === 0 ? (sprite(r, c, s) ? 2 : 1) : f === 1 ? (sprite(r, c, s) ? 0 : 1) : (r + c) % 2 ? 3 : 1)),
  },
  {
    name: "Checker",
    filaments: ["white", "black", "red", "blue"],
    build: each((f, r, c) => ((r + c) % 2 ? [1, 2, 3, 0, 2, 1][f] : [0, 0, 0, 1, 3, 3][f])),
  },
  {
    name: "Rainbow Bands",
    filaments: ["red", "yellow", "green", "blue"],
    build: each((f, r, c, s) => Math.floor(((r + c + f * 2) / (2 * s)) * 8) % 4),
  },
];
