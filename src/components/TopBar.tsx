import { Download } from "lucide-react";
import { BRAND } from "@/config/brand";
import { GRID_OPTIONS, MAX_CELLS } from "@/config/physical";
import type { CubeApi } from "@/hooks/useCubeProject";
import { Seg, Stepper } from "./ui";

export function TopBar({ api, onExport }: { api: CubeApi; onExport: () => void }) {
  const { grid } = api.project;
  return (
    <header className="flex h-12 shrink-0 items-center gap-6 border-b border-[var(--border)] bg-[var(--panel)] px-4">
      <span className="font-mono text-sm font-bold tracking-tight">{BRAND.name}<span className="text-[var(--accent)]">/{BRAND.suffix}</span></span>
      <Stepper label="Cols" value={grid.cols} min={1} max={MAX_CELLS} onChange={(cols) => api.setGrid({ cols })} />
      <Stepper label="Rows" value={grid.rows} min={1} max={MAX_CELLS} onChange={(rows) => api.setGrid({ rows })} />
      <Seg label="Cube" value={grid.mm} options={GRID_OPTIONS.mm} unit="mm" onChange={(mm) => api.setGrid({ mm })} />
      <Seg label="Px/cube" value={grid.r} options={GRID_OPTIONS.r} onChange={(r) => api.setGrid({ r })} />
      <span className="font-mono text-[11px] text-[var(--muted)]">{grid.cols * grid.rows} cubes</span>
      <button onClick={onExport}
        className="ml-auto flex items-center gap-2 rounded bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-black hover:brightness-110">
        <Download size={14} /> Export
      </button>
    </header>
  );
}
