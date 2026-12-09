import { useEffect, useRef, useState } from "react";
import { sample, type ImageParams, type Img } from "@/lib/quantizer";
import type { FaceMatrix, Filament } from "@/types/cube";

const PX = 192;

export function ComparePreview({ img, params, matrix, filaments }: {
  img: Img; params: ImageParams; matrix: FaceMatrix; filaments: Filament[];
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [split, setSplit] = useState(0.5);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    const src = sample(img, PX, params);
    const tmp = document.createElement("canvas");
    tmp.width = tmp.height = PX;
    tmp.getContext("2d")!.putImageData(src, 0, 0);
    g.imageSmoothingEnabled = false;
    g.drawImage(tmp, 0, 0);
    const s = matrix.length, cell = PX / s, x0 = split * PX;
    g.save();
    g.beginPath();
    g.rect(x0, 0, PX - x0, PX);
    g.clip();
    matrix.forEach((row, r) => row.forEach((v, c) => { g.fillStyle = filaments[v]?.hex ?? "#000"; g.fillRect(c * cell, r * cell, cell + 0.5, cell + 0.5); }));
    g.restore();
    g.fillStyle = "#ff6a13";
    g.fillRect(x0 - 1, 0, 2, PX);
  }, [img, params, matrix, filaments, split]);
  return (
    <div>
      <canvas ref={ref} width={PX} height={PX} className="pixel w-full rounded border border-[var(--border)]" />
      <input type="range" min={0} max={1} step={0.01} value={split} onChange={(e) => setSplit(+e.target.value)} />
    </div>
  );
}
