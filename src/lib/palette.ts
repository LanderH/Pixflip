import { deltaE } from "./colorMath";
import type { Filament, Lab } from "@/types/cube";

/** Greedy pick of k library filaments that minimise the summed squared color distance, so rare dark outlines still win a spool. */
export function selectFilaments(px: Lab[], k: number, library: Filament[]): Filament[] {
  const step = Math.max(1, Math.floor(px.length / 2500));
  const pts = px.filter((_, i) => i % step === 0);
  const best = new Array<number>(pts.length).fill(Infinity);
  const chosen: Filament[] = [];
  while (chosen.length < Math.min(k, library.length)) {
    let pick = -1, pickCost = Infinity;
    library.forEach((f, fi) => {
      if (chosen.includes(f)) return;
      let cost = 0;
      for (let i = 0; i < pts.length; i++) cost += Math.min(best[i], deltaE(pts[i], f.lab) ** 2);
      if (cost < pickCost) { pickCost = cost; pick = fi; }
    });
    chosen.push(library[pick]);
    for (let i = 0; i < pts.length; i++) best[i] = Math.min(best[i], deltaE(pts[i], library[pick].lab) ** 2);
  }
  return chosen;
}

export function matchFilaments(centers: Lab[], library: Filament[]): Filament[] {
  const used = new Set<string>();
  return centers.map((c) => {
    const free = library.filter((f) => !used.has(f.id));
    const pool = free.length ? free : library;
    const best = pool.reduce((a, f) => (deltaE(c, f.lab) < deltaE(c, a.lab) ? f : a), pool[0]);
    used.add(best.id);
    return best;
  });
}
