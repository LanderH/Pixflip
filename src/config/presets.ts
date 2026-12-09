import { blank } from "@/lib/matrix";
import { FACE_IDS, type FaceId, type FaceMatrix } from "@/types/cube";

export interface Preset {
  name: string;
  filaments: string[];
  build: (w: number, h: number) => Record<FaceId, FaceMatrix>;
}

const INVADER = ["00111100", "01111110", "11011011", "11111111", "01011010", "10100101", "10000001", "01000010"];
type Fn = (f: number, r: number, c: number, w: number, h: number) => number;
const each = (fn: Fn) => (w: number, h: number) =>
  Object.fromEntries(FACE_IDS.map((id, f) => [id, blank(w, h).map((row, r) => row.map((_, c) => fn(f, r, c, w, h)))])) as Record<FaceId, FaceMatrix>;

const sprite = (r: number, c: number, w: number, h: number) => INVADER[Math.floor((r / h) * 8)][Math.floor((c / w) * 8)] === "1";

export const PRESETS: Preset[] = [
  {
    name: "Invader",
    filaments: ["white", "black", "red", "blue"],
    build: each((f, r, c, w, h) => (f === 0 ? (sprite(r, c, w, h) ? 2 : 1) : f === 1 ? (sprite(r, c, w, h) ? 0 : 1) : (r + c) % 2 ? 3 : 1)),
  },
  {
    name: "Checker",
    filaments: ["white", "black", "red", "blue"],
    build: each((f, r, c) => ((r + c) % 2 ? [1, 2, 3, 0, 2, 1][f] : [0, 0, 0, 1, 3, 3][f])),
  },
  {
    name: "Rainbow Bands",
    filaments: ["red", "yellow", "green", "blue"],
    build: each((f, r, c, w, h) => Math.floor(((r + c + f * 2) / (w + h)) * 8) % 4),
  },
];
