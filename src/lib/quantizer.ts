import { rgbToLab, deltaE, nearest } from "./colorMath";
import { blank } from "./matrix";
import type { FaceMatrix, Lab } from "@/types/cube";

export type Img = CanvasImageSource & { width: number; height: number };
export interface ImageParams { zoom: number; panX: number; panY: number; rotate: number; dither: boolean }
export const DEFAULT_PARAMS: ImageParams = { zoom: 1, panX: 0, panY: 0, rotate: 0, dither: false };
const SS = 4;

export function sample(img: Img, size: number, p: ImageParams): ImageData {
  const big = size * SS;
  const cv = document.createElement("canvas");
  cv.width = cv.height = big;
  const g = cv.getContext("2d", { willReadFrequently: true })!;
  g.fillStyle = "#fff";
  g.fillRect(0, 0, big, big);
  g.imageSmoothingQuality = "high";
  g.translate(big / 2 + (p.panX * big) / 2, big / 2 + (p.panY * big) / 2);
  g.rotate((p.rotate * Math.PI) / 180);
  const s = (big / Math.min(img.width, img.height)) * p.zoom;
  g.drawImage(img, (-img.width * s) / 2, (-img.height * s) / 2, img.width * s, img.height * s);
  const src = g.getImageData(0, 0, big, big).data;
  const out = new ImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    for (let ch = 0; ch < 3; ch++) {
      let sum = 0;
      for (let dy = 0; dy < SS; dy++) for (let dx = 0; dx < SS; dx++)
        sum += src[(((y * SS + dy) * big) + x * SS + dx) * 4 + ch];
      out.data[(y * size + x) * 4 + ch] = sum / (SS * SS);
    }
    out.data[(y * size + x) * 4 + 3] = 255;
  }
  return out;
}

export const labGrid = (d: ImageData): Lab[] =>
  Array.from({ length: d.width * d.height }, (_, i) => rgbToLab(d.data[i * 4], d.data[i * 4 + 1], d.data[i * 4 + 2]));

export function quantize(d: ImageData, palette: Lab[], dither: boolean): FaceMatrix {
  const { width: w, height: h } = d;
  const px = labGrid(d);
  const out = blank(w);
  const spread = (x: number, y: number, e: Lab, k: number) => {
    if (x < 0 || x >= w || y >= h) return;
    for (let i = 0; i < 3; i++) px[y * w + x][i] += e[i] * k;
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const lab = px[y * w + x];
    const idx = nearest(lab, palette);
    out[y][x] = idx;
    if (!dither) continue;
    const e: Lab = [lab[0] - palette[idx][0], lab[1] - palette[idx][1], lab[2] - palette[idx][2]];
    spread(x + 1, y, e, 7 / 16); spread(x - 1, y + 1, e, 3 / 16);
    spread(x, y + 1, e, 5 / 16); spread(x + 1, y + 1, e, 1 / 16);
  }
  return out;
}

export const meanError = (d: ImageData, m: FaceMatrix, palette: Lab[]): number => {
  const px = labGrid(d);
  return px.reduce((a, l, i) => a + deltaE(l, palette[m[Math.floor(i / d.width)][i % d.width]]), 0) / px.length;
};
