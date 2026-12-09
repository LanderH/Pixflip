import { Download } from "lucide-react";
import { GRID_OPTIONS } from "@/config/physical";
import type { CubeApi } from "@/hooks/useCubeProject";
import { Seg } from "./ui";

export function TopBar({ api, onExport }: { api: CubeApi; onExport: () => void }) {
  const { grid } = api.project;
  return (
    <header className="flex h-12 shrink-0 items-center gap-6 border-b border-[var(--border)] bg-[var(--panel)] px-4">
      <span className="font-mono text-sm font-bold tracking-tight">CUBYTEL<span className="text-[var(--accent)]">/STUDIO</span></span>
      <Seg label="Grid" value={grid.n} options={GRID_OPTIONS.n} onChange={(n) => api.setGrid({ n })} />
      <Seg label="Cube" value={grid.mm} options={GRID_OPTIONS.mm} unit="mm" onChange={(mm) => api.setGrid({ mm })} />
      <Seg label="Sub-px" value={grid.r} options={GRID_OPTIONS.r} onChange={(r) => api.setGrid({ r })} />
      <button onClick={onExport}
        className="ml-auto flex items-center gap-2 rounded bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-black hover:brightness-110">
        <Download size={14} /> Export
      </button>
    </header>
  );
}
