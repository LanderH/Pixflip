import { deltaE2, nearest } from "./colorMath";
import type { Filament, Lab } from "@/types/cube";

/** Greedy pick of library filaments that minimise the summed squared color distance, so rare dark outlines still win a spool.
 *  `costs[i]` is the total error after picking i + 1 filaments. */
export function greedyFilaments(px: Lab[], kmax: number, library: Filament[]): { order: Filament[]; costs: number[] } {
  const step = Math.max(1, Math.floor(px.length / 2500));
  const pts = px.filter((_, i) => i % step === 0);
  const best = new Array<number>(pts.length).fill(Infinity);
  const order: Filament[] = [];
  const costs: number[] = [];
  while (order.length < Math.min(kmax, library.length)) {
    let pick = -1, pickCost = Infinity;
    library.forEach((f, fi) => {
      if (order.includes(f)) return;
      let cost = 0;
      for (let i = 0; i < pts.length; i++) cost += Math.min(best[i], deltaE2(pts[i], f.lab));
      if (cost < pickCost) { pickCost = cost; pick = fi; }
    });
    order.push(library[pick]);
    costs.push(pickCost);
    for (let i = 0; i < pts.length; i++) best[i] = Math.min(best[i], deltaE2(pts[i], library[pick].lab));
  }
  return { order, costs };
}

export const selectFilaments = (px: Lab[], k: number, library: Filament[]): Filament[] => greedyFilaments(px, k, library).order;

/** Smallest color count after which one more filament improves the match by less than 1.5% of the one-color error. */
export function bestColorCount(costs: number[], min = 4): number {
  const i = costs.findIndex((c, j) => j + 1 < costs.length && c - costs[j + 1] < 0.015 * costs[0]);
  return Math.min(costs.length, Math.max(min, i < 0 ? costs.length : i + 1));
}

export function matchFilaments(centers: Lab[], library: Filament[]): Filament[] {
  const used = new Set<string>();
  return centers.map((c) => {
    const free = library.filter((f) => !used.has(f.id));
    const pool = free.length ? free : library;
    const best = pool[nearest(c, pool.map((f) => f.lab))];
    used.add(best.id);
    return best;
  });
}
