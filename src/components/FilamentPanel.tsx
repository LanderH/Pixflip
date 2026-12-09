import { useState } from "react";
import { Repeat } from "lucide-react";
import { MAX_FILAMENTS, MIN_FILAMENTS } from "@/config/physical";
import type { CubeApi } from "@/hooks/useCubeProject";
import { Slider } from "./ui";

export function FilamentPanel({ api }: { api: CubeApi }) {
  const [swapping, setSwapping] = useState<number | null>(null);
  return (
    <div>
      <Slider label="Max colors" value={api.maxColors} min={MIN_FILAMENTS} max={MAX_FILAMENTS} step={1} onChange={api.setMaxColors} />
      <ul className="space-y-1">
        {api.project.filaments.map((f, i) => (
          <li key={i} className={`flex items-center gap-2 rounded border px-2 py-1 text-xs ${api.brush === i ? "border-[var(--accent)]" : "border-[var(--border)]"}`}>
            <button className="flex flex-1 items-center gap-2 text-left" onClick={() => { api.setBrush(i); if (api.mode === "rotate") api.setMode("brush"); }}>
              <span className="h-4 w-4 rounded-sm border border-white/20" style={{ background: f.hex }} />
              {f.name}
            </button>
            <button title="Swap filament" onClick={() => setSwapping(swapping === i ? null : i)} className="text-[var(--muted)] hover:text-[var(--accent)]">
              <Repeat size={12} />
            </button>
          </li>
        ))}
      </ul>
      {swapping !== null && (
        <div className="mt-2 grid grid-cols-8 gap-1 rounded border border-[var(--border)] bg-[var(--panelAlt)] p-2">
          {api.available.map((f) => (
            <button key={f.id} title={f.name} onClick={() => { api.swapFilament(swapping, f); setSwapping(null); }}
              className="h-5 w-5 rounded-sm border border-white/20 hover:scale-125" style={{ background: f.hex }} />
          ))}
        </div>
      )}
    </div>
  );
}
