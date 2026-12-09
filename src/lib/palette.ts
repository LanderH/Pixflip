import { deltaE } from "./colorMath";
import { labGrid } from "./quantizer";
import type { Filament, Lab } from "@/types/cube";

export function kmeans(d: ImageData, k: number, iters = 10): Lab[] {
  const px = labGrid(d);
  const centers: Lab[] = [px[0]];
  while (centers.length < k) {
    let far = px[0], fd = -1;
    for (const p of px) {
      const md = Math.min(...centers.map((c) => deltaE(p, c)));
      if (md > fd) { fd = md; far = p; }
    }
    centers.push([...far] as Lab);
  }
  const counts = Array<number>(k).fill(0);
  for (let it = 0; it < iters; it++) {
    const sums = centers.map(() => [0, 0, 0]);
    counts.fill(0);
    for (const p of px) {
      let b = 0, bd = Infinity;
      centers.forEach((c, i) => { const dd = deltaE(p, c); if (dd < bd) { bd = dd; b = i; } });
      counts[b]++;
      for (let i = 0; i < 3; i++) sums[b][i] += p[i];
    }
    sums.forEach((s, i) => { if (counts[i]) centers[i] = [s[0] / counts[i], s[1] / counts[i], s[2] / counts[i]]; });
  }
  return centers.map((c, i) => ({ c, n: counts[i] })).sort((a, b) => b.n - a.n).map((o) => o.c);
}

export function matchFilaments(centers: Lab[], library: Filament[]): Filament[] {
  const used = new Set<string>();
  return centers.map((c) => {
    const free = library.filter((f) => !used.has(f.id));
    const best = free.reduce((a, f) => (deltaE(c, f.lab) < deltaE(c, a.lab) ? f : a), free[0]);
    used.add(best.id);
    return best;
  });
}
