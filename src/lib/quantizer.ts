import { rgbToLab, nearest } from "./colorMath";
import { blank } from "./matrix";
import type { FaceMatrix, Lab } from "@/types/cube";

export type Img = CanvasImageSource & { width: number; height: number };
export interface ImageParams { zoom: number; panX: number; panY: number; rotate: number; dither: boolean }
export const DEFAULT_PARAMS: ImageParams = { zoom: 1, panX: 0, panY: 0, rotate: 0, dither: false };
const SS = 3;

export function drawCropped(g: CanvasRenderingContext2D, img: Img, W: number, H: number, p: ImageParams) {
  g.save();
  g.fillStyle = "#fff";
  g.fillRect(0, 0, W, H);
  g.imageSmoothingQuality = "high";
  g.translate(W / 2 + (p.panX * W) / 2, H / 2 + (p.panY * H) / 2);
  g.rotate((p.rotate * Math.PI) / 180);
  const s = Math.max(W / img.width, H / img.height) * p.zoom;
  g.drawImage(img, (-img.width * s) / 2, (-img.height * s) / 2, img.width * s, img.height * s);
  g.restore();
}

let scratch: HTMLCanvasElement | undefined;

function raw(img: Img, W: number, H: number, p: ImageParams): ImageData {
  const cv = (scratch ??= document.createElement("canvas"));
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d", { willReadFrequently: true })!;
  drawCropped(g, img, W, H, p);
  return g.getImageData(0, 0, W, H);
}

export function sample(img: Img, w: number, h: number, p: ImageParams, ss = SS): ImageData {
  const src = raw(img, w * ss, h * ss, p).data;
  const out = new ImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    for (let ch = 0; ch < 3; ch++) {
      let sum = 0;
      for (let dy = 0; dy < ss; dy++) for (let dx = 0; dx < ss; dx++) sum += src[((y * ss + dy) * w * ss + x * ss + dx) * 4 + ch];
      out.data[(y * w + x) * 4 + ch] = sum / (ss * ss);
    }
    out.data[(y * w + x) * 4 + 3] = 255;
  }
  return out;
}

export const labGrid = (d: ImageData): Lab[] =>
  Array.from({ length: d.width * d.height }, (_, i) => rgbToLab(d.data[i * 4], d.data[i * 4 + 1], d.data[i * 4 + 2]));

function dither(d: ImageData, palette: Lab[]): FaceMatrix {
  const { width: w, height: h } = d;
  const px = labGrid(d);
  const out = blank(w, h);
  const spread = (x: number, y: number, e: Lab, k: number) => {
    if (x < 0 || x >= w || y >= h) return;
    for (let i = 0; i < 3; i++) px[y * w + x][i] += e[i] * k;
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const lab = px[y * w + x];
    const idx = nearest(lab, palette);
    out[y][x] = idx;
    const e: Lab = [lab[0] - palette[idx][0], lab[1] - palette[idx][1], lab[2] - palette[idx][2]];
    spread(x + 1, y, e, 7 / 16); spread(x - 1, y + 1, e, 3 / 16);
    spread(x, y + 1, e, 5 / 16); spread(x + 1, y + 1, e, 1 / 16);
  }
  return out;
}

/** Crisp mode: every sub-pixel takes the most common palette color among its supersamples, so thin outlines survive. */
function vote(img: Img, w: number, h: number, p: ImageParams, palette: Lab[]): FaceMatrix {
  const d = raw(img, w * SS, h * SS, p).data;
  const cache = new Map<number, number>();
  const pick = (i: number) => {
    const key = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
    let v = cache.get(key);
    if (v === undefined) { v = nearest(rgbToLab(d[i], d[i + 1], d[i + 2]), palette); cache.set(key, v); }
    return v;
  };
  const out = blank(w, h);
  const tally = new Array<number>(palette.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    tally.fill(0);
    for (let dy = 0; dy < SS; dy++) for (let dx = 0; dx < SS; dx++) tally[pick(((y * SS + dy) * w * SS + x * SS + dx) * 4)]++;
    out[y][x] = tally.reduce((best, n, i) => (n > tally[best] ? i : best), 0);
  }
  return out;
}

export const quantizeImage = (img: Img, w: number, h: number, p: ImageParams, palette: Lab[]): FaceMatrix =>
  p.dither ? dither(sample(img, w, h, p), palette) : vote(img, w, h, p, palette);
