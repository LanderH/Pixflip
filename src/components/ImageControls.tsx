import { ImagePlus, RotateCw, Wand2 } from "lucide-react";
import type { CubeApi } from "@/hooks/useCubeProject";
import { Btn, Slider } from "./ui";

function load(file: File, done: (img: HTMLImageElement) => void) {
  const img = new Image();
  const url = URL.createObjectURL(file);
  img.onload = () => { done(img); URL.revokeObjectURL(url); };
  img.src = url;
}

export function ImageControls({ api }: { api: CubeApi }) {
  const p = api.sources[api.face]?.params;
  const locked = !!api.project.side && api.face !== "front";
  return (
    <div className="space-y-2">
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) load(f, api.setImage); }}
        className="flex cursor-pointer items-center justify-center gap-2 rounded border border-dashed border-[var(--border)] py-4 text-xs text-[var(--muted)] hover:border-[var(--accent)]">
        <ImagePlus size={16} /> Drop image for <b className="text-[var(--text)]">{api.face}</b> side
        <input type="file" accept="image/*" hidden disabled={locked} onChange={(e) => { const f = e.target.files?.[0]; if (f) load(f, api.setImage); e.target.value = ""; }} />
      </label>
      {locked && <p className="text-[10px] text-[var(--muted)]">This side uses the solid color. Untick "Same color" to design it.</p>}
      {p && !locked && (
        <>
          <Btn className="flex w-full items-center justify-center gap-1.5" onClick={api.autoFit}><Wand2 size={12} /> Auto best settings</Btn>
          <Slider label="Zoom (crop)" value={p.zoom} min={0.3} max={4} step={0.05} onChange={(zoom) => api.setParams({ zoom })} />
          <Slider label="Move X" value={p.panX} min={-1} max={1} step={0.02} onChange={(panX) => api.setParams({ panX })} />
          <Slider label="Move Y" value={p.panY} min={-1} max={1} step={0.02} onChange={(panY) => api.setParams({ panY })} />
          <Slider label="Rotate" value={p.rotate} min={-180} max={180} step={1} onChange={(rotate) => api.setParams({ rotate })} />
          <div className="flex gap-1.5">
            <Btn onClick={() => api.setParams({ rotate: ((p.rotate + 90 + 180) % 360) - 180 })}><RotateCw size={12} /></Btn>
            <Btn active={!p.dither} onClick={() => api.setParams({ dither: false })}>Crisp</Btn>
            <Btn active={p.dither} onClick={() => api.setParams({ dither: true })}>Floyd-Steinberg</Btn>
          </div>
        </>
      )}
    </div>
  );
}
