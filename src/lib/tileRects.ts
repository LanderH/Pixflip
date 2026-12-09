import type { FaceMatrix } from "@/types/cube";

// Pixel rectangle inside one cube block: sub-row/col origin, size in pixels, filament index.
export interface TileRect {
  row: number;
  col: number;
  w: number;
  h: number;
  f: number;
}

// Greedy merge of equal filament indices in cube (x,y)'s r x r block; never crosses the block.
export function mergeBlock(m: FaceMatrix, r: number, x: number, y: number): TileRect[] {
  const at = (i: number, j: number) => m[y * r + i]?.[x * r + j] ?? -1;
  const used = new Uint8Array(r * r);
  const rects: TileRect[] = [];
  for (let i = 0; i < r; i++) {
    for (let j = 0; j < r; j++) {
      const f = at(i, j);
      if (used[i * r + j] || f < 0) continue;
      let w = 1;
      while (j + w < r && !used[i * r + j + w] && at(i, j + w) === f) w++;
      let h = 1;
      grow: while (i + h < r) {
        for (let k = j; k < j + w; k++) if (used[(i + h) * r + k] || at(i + h, k) !== f) break grow;
        h++;
      }
      for (let a = i; a < i + h; a++) used.fill(1, a * r + j, a * r + j + w);
      rects.push({ row: i, col: j, w, h, f });
    }
  }
  return rects;
}
