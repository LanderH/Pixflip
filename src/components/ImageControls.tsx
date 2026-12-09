import { ImagePlus, RotateCw } from "lucide-react";
import type { CubeApi } from "@/hooks/useCubeProject";
import { ComparePreview } from "./ComparePreview";
import { Btn, Slider } from "./ui";

function load(file: File, done: (img: HTMLImageElement) => void) {
  const img = new Image();
  img.onload = () => done(img);
  img.src = URL.createObjectURL(file);
}

export function ImageControls({ api }: { api: CubeApi }) {
  const src = api.sources[api.face];
  const p = src?.params;
  return (
    <div className="space-y-2">
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) load(f, api.setImage); }}
        className="flex cursor-pointer items-center justify-center gap-2 rounded border border-dashed border-[var(--border)] py-4 text-xs text-[var(--muted)] hover:border-[var(--accent)]">
        <ImagePlus size={16} /> Drop image for <b className="text-[var(--text)]">{api.face}</b>
        <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) load(f, api.setImage); e.target.value = ""; }} />
      </label>
      {src && p && (
        <>
          <ComparePreview img={src.img} params={p} matrix={api.project.faces[api.face]} filaments={api.project.filaments} />
          <Slider label="Zoom" value={p.zoom} min={1} max={4} step={0.05} onChange={(zoom) => api.setParams({ zoom })} />
          <Slider label="Pan X" value={p.panX} min={-1} max={1} step={0.02} onChange={(panX) => api.setParams({ panX })} />
          <Slider label="Pan Y" value={p.panY} min={-1} max={1} step={0.02} onChange={(panY) => api.setParams({ panY })} />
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
