import { Brush, Move3d } from "lucide-react";
import { PRESETS } from "@/config/presets";
import type { CubeApi } from "@/hooks/useCubeProject";
import { Btn } from "./ui";

export function ViewToolbar({ api }: { api: CubeApi }) {
  return (
    <div className="absolute left-3 top-3 flex items-center gap-2 rounded border border-[var(--border)] bg-[var(--panel)]/90 p-1.5 backdrop-blur">
      <Btn active={api.mode === "orbit"} onClick={() => api.setMode("orbit")}><Move3d size={13} /></Btn>
      <Btn active={api.mode === "paint"} onClick={() => api.setMode("paint")}><Brush size={13} /></Btn>
      <label className="flex items-center gap-2 text-xs text-[var(--muted)]">
        Explode
        <input type="range" className="!w-24" min={0} max={1} step={0.02} value={api.explode} onChange={(e) => api.setExplode(+e.target.value)} />
      </label>
      <select className="rounded border border-[var(--border)] bg-[var(--panelAlt)] px-1.5 py-1 text-xs" value=""
        onChange={(e) => e.target.value && api.applyPreset(+e.target.value - 1)}>
        <option value="">Presets…</option>
        {PRESETS.map((p, i) => <option key={p.name} value={i + 1}>{p.name}</option>)}
      </select>
    </div>
  );
}
