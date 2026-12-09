import type { CubeApi } from "@/hooks/useCubeProject";

export function SideColor({ api }: { api: CubeApi }) {
  const side = api.project.side;
  const fallback = api.available.find((f) => f.id === "white") ?? api.available[0];
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-xs">
        <input type="checkbox" checked={!!side} onChange={(e) => api.setSide(e.target.checked ? fallback : null)} />
        Same color on all other sides
      </label>
      {side ? (
        <div className="flex flex-wrap gap-1">
          {api.available.map((f) => (
            <button key={f.id} title={f.name} onClick={() => api.setSide(f)}
              className={`h-5 w-5 rounded-sm border ${f.id === side.id ? "scale-110 border-[var(--accent)] ring-1 ring-[var(--accent)]" : "border-white/20"}`}
              style={{ background: f.hex }} />
          ))}
        </div>
      ) : (
        <p className="text-[10px] text-[var(--muted)]">Each side gets its own image or painting.</p>
      )}
    </div>
  );
}
