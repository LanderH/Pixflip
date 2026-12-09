import { useEffect, useRef } from "react";
import type { CubeApi } from "@/hooks/useCubeProject";
import type { FaceId, FaceMatrix, Filament } from "@/types/cube";

const NET: Record<FaceId, [number, number]> = {
  top: [1, 0], left: [0, 1], front: [1, 1], right: [2, 1], back: [3, 1], bottom: [1, 2],
};

function FaceCanvas({ m, filaments }: { m: FaceMatrix; filaments: Filament[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    cv.width = m[0].length;
    cv.height = m.length;
    const g = cv.getContext("2d")!;
    m.forEach((row, r) => row.forEach((v, c) => { g.fillStyle = filaments[v]?.hex ?? "#000"; g.fillRect(c, r, 1, 1); }));
  }, [m, filaments]);
  return <canvas ref={ref} className="pixel h-full w-full" />;
}

export function FaceNetSelector({ api }: { api: CubeApi }) {
  const { cols, rows } = api.project.grid;
  return (
    <div className="mx-auto grid w-full grid-cols-4 gap-0.5">
      {(Object.keys(NET) as FaceId[]).map((id) => (
        <button key={id} onClick={() => api.selectFace(id)} title={`Show ${id} side on every cube`}
          style={{ gridColumn: NET[id][0] + 1, gridRow: NET[id][1] + 1, aspectRatio: `${cols} / ${rows}` }}
          className={`relative overflow-hidden border-2 ${api.face === id ? "border-[var(--accent)]" : "border-[var(--border)]"}`}>
          <FaceCanvas m={api.project.faces[id]} filaments={api.project.filaments} />
          <span className="absolute bottom-0 left-0 bg-black/60 px-1 font-mono text-[8px] uppercase">{id}</span>
        </button>
      ))}
    </div>
  );
}
