import { useState } from "react";
import { PALETTES } from "@/config/filaments";
import type { CubeApi } from "@/hooks/useCubeProject";
import { Btn } from "./ui";

export function PaletteManager({ api }: { api: CubeApi }) {
  const [name, setName] = useState("");
  const [hex, setHex] = useState("#ff8800");
  const pal = PALETTES.find((p) => p.id === api.paletteId)!;
  return (
    <div className="space-y-2">
      <select value={api.paletteId} onChange={(e) => api.setPalette(e.target.value)}
        className="w-full rounded border border-[var(--border)] bg-[var(--panelAlt)] px-2 py-1 text-xs">
        {PALETTES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      <p className="text-[10px] text-[var(--muted)]">Click a color to mark it as not owned. The image is recalculated with the rest.</p>
      <div className="flex flex-wrap gap-1">
        {[...pal.filaments, ...api.custom].map((f) => (
          <button key={f.id} title={f.name} onClick={() => api.toggleFilament(f.id)}
            className={`relative h-5 w-5 rounded-sm border border-white/20 ${api.disabled.includes(f.id) ? "opacity-25" : ""}`} style={{ background: f.hex }}>
            {api.disabled.includes(f.id) && <span className="absolute inset-0 text-[11px] leading-5 text-white">x</span>}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-1.5">
        <input type="color" value={hex} onChange={(e) => setHex(e.target.value)} className="h-6 w-7 shrink-0 bg-transparent" />
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Filament name"
          className="min-w-0 flex-1 rounded border border-[var(--border)] bg-[var(--panelAlt)] px-2 py-1 text-xs" />
        <Btn onClick={() => { api.addCustom(name, hex); setName(""); }}>Add</Btn>
      </div>
    </div>
  );
}
