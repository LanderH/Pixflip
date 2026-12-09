import { useEffect, useRef, useState } from "react";
import type { CubeApi } from "@/hooks/useCubeProject";
import { sample } from "@/lib/quantizer";

const PX = 8;

export function FaceEditor({ api }: { api: CubeApi }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [split, setSplit] = useState(0.5);
  const last = useRef("");
  const { project, face, mode } = api;
  const { cols, rows, r } = project.grid;
  const m = project.faces[face];
  const w = m[0].length, h = m.length, cell = 12;
  const src = api.sources[face];
  const x0 = src ? split * w * cell : 0;

  useEffect(() => {
    const cv = ref.current!;
    const g = cv.getContext("2d")!;
    g.imageSmoothingEnabled = false;
    if (src) {
      const d = sample(src.img, w * PX, h * PX, src.params, 1);
      const tmp = document.createElement("canvas");
      tmp.width = d.width; tmp.height = d.height;
      tmp.getContext("2d")!.putImageData(d, 0, 0);
      g.drawImage(tmp, 0, 0, w * cell, h * cell);
    }
    m.forEach((row, ri) => row.forEach((v, ci) => {
      if (ci * cell + cell <= x0) return;
      g.fillStyle = project.filaments[v]?.hex ?? "#000";
      g.fillRect(Math.max(ci * cell, x0), ri * cell, ci * cell + cell - Math.max(ci * cell, x0), cell);
    }));
    g.strokeStyle = "rgba(255,106,19,0.85)";
    g.lineWidth = 1.5;
    for (let x = 0; x <= cols; x++) { g.beginPath(); g.moveTo(x * r * cell, 0); g.lineTo(x * r * cell, h * cell); g.stroke(); }
    for (let y = 0; y <= rows; y++) { g.beginPath(); g.moveTo(0, y * r * cell); g.lineTo(w * cell, y * r * cell); g.stroke(); }
    if (src) { g.fillStyle = "#fff"; g.fillRect(x0 - 1, 0, 2, h * cell); }
  }, [m, project.filaments, src, cols, rows, r, w, h, x0]);

  const paint = (e: React.PointerEvent, down: boolean) => {
    if (mode === "rotate") return;
    if (!down && ((e.buttons & 1) === 0 || mode === "bucket")) return;
    const b = ref.current!.getBoundingClientRect();
    const px = ((e.clientX - b.left) / b.width) * w * cell;
    const col = Math.floor(px / cell), row = Math.floor(((e.clientY - b.top) / b.height) * h);
    if (col < 0 || col >= w || row < 0 || row >= h || px < x0) return;
    const key = `${face}${row},${col}`;
    if (!down && key === last.current) return;
    last.current = key;
    api.applyCell(face, row, col);
  };

  return (
    <div>
      <canvas ref={ref} width={w * cell} height={h * cell} className="pixel w-full cursor-crosshair rounded border border-[var(--border)] touch-none"
        onPointerDown={(e) => { last.current = ""; paint(e, true); }} onPointerMove={(e) => paint(e, false)} />
      {src && <input type="range" min={0} max={1} step={0.01} value={split} onChange={(e) => setSplit(+e.target.value)} />}
      <p className="mt-1 text-[10px] text-[var(--muted)]">Orange lines mark cube boundaries.{mode === "rotate" ? " Pick brush or bucket to paint." : ""}</p>
    </div>
  );
}
