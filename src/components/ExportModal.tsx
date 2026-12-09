import { useMemo, useState } from "react";
import { X, Magnet } from "lucide-react";
import { BRAND } from "@/config/brand";
import { PHYSICAL } from "@/config/physical";
import { computeBom } from "@/lib/bom";
import { buildModel } from "@/lib/meshBuilder";
import { export3mf, exportStl } from "@/lib/exporter3mf";
import type { CubeApi } from "@/hooks/useCubeProject";
import { Btn } from "./ui";

function save(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function ExportModal({ api, onClose }: { api: CubeApi; onClose: () => void }) {
  const { project } = api;
  const { cols, rows, mm, r } = project.grid;
  const model = useMemo(() => buildModel(project), [project]);
  const bom = useMemo(() => computeBom(project, model), [project, model]);
  const [busy, setBusy] = useState(false);
  const name = `${BRAND.slug}-${cols}x${rows}-${mm}mm-r${r}`;
  const run = async (kind: "3mf" | "stl") => {
    setBusy(true);
    await new Promise((resolve) => setTimeout(resolve));
    save(kind === "3mf" ? await export3mf(model, name) : exportStl(model), `${name}.${kind}`);
    setBusy(false);
  };
  return (
    <div className="fixed inset-0 z-10 grid place-items-center bg-black/60" onClick={onClose}>
      <div className="w-[420px] rounded border border-[var(--border)] bg-[var(--panel)] p-5" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-mono text-sm font-bold uppercase tracking-wider">Bill of materials</h2>
          <button onClick={onClose}><X size={16} /></button>
        </div>
        <dl className="space-y-1.5 font-mono text-xs">
          <Row k="Printed cubes" v={`${bom.cubes} × ${mm}mm`} />
          <Row k={`Magnets ${PHYSICAL.magnetDiameterMm}×${PHYSICAL.magnetThicknessMm}mm`} v={String(bom.magnets)} icon />
          <Row k="Chassis (neutral)" v={`${bom.chassisGrams.toFixed(1)} g`} />
          {bom.spools.map((s) => <Row key={s.name} k={s.name} v={`${s.grams.toFixed(1)} g`} color={s.hex} />)}
          <Row k="Total filament" v={`${bom.totalGrams.toFixed(1)} g`} bold />
        </dl>
        <div className="mt-5 flex gap-2">
          <Btn active disabled={busy} className="flex-1 py-2 font-semibold" onClick={() => run("3mf")}>Download .3MF</Btn>
          <Btn disabled={busy} className="flex-1 py-2" onClick={() => run("stl")}>Download .STL</Btn>
        </div>
      </div>
    </div>
  );
}

const Row = ({ k, v, color, bold, icon }: { k: string; v: string; color?: string; bold?: boolean; icon?: boolean }) => (
  <div className={`flex items-center justify-between ${bold ? "border-t border-[var(--border)] pt-1.5 font-bold" : ""}`}>
    <dt className="flex items-center gap-2">
      {color && <span className="h-3 w-3 rounded-sm" style={{ background: color }} />}
      {icon && <Magnet size={12} />}{k}
    </dt>
    <dd>{v}</dd>
  </div>
);
