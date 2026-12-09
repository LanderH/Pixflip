"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { useCubeProject } from "@/hooks/useCubeProject";
import { ExportModal } from "@/components/ExportModal";
import { FaceNetSelector } from "@/components/FaceNetSelector";
import { FaceEditor } from "@/components/FaceEditor";
import { FilamentPanel } from "@/components/FilamentPanel";
import { PaletteManager } from "@/components/PaletteManager";
import { SideColor } from "@/components/SideColor";
import { ImageControls } from "@/components/ImageControls";
import { TopBar } from "@/components/TopBar";
import { Section } from "@/components/ui";

const CubeViewport = dynamic(() => import("@/components/CubeViewport"), { ssr: false });

export default function Page() {
  const api = useCubeProject();
  const [exporting, setExporting] = useState(false);
  return (
    <div className="flex h-full flex-col">
      <TopBar api={api} onExport={() => setExporting(true)} />
      <div className="flex min-h-0 flex-1">
        <aside className="w-80 shrink-0 overflow-y-auto border-r border-[var(--border)] bg-[var(--panel)]">
          <Section title="Sides"><FaceNetSelector api={api} /></Section>
          <Section title="Layout"><FaceEditor api={api} /></Section>
          <Section title="Image"><ImageControls api={api} /></Section>
          <Section title="Other sides"><SideColor api={api} /></Section>
          <Section title="Filaments"><FilamentPanel api={api} /></Section>
          <Section title="Palette"><PaletteManager api={api} /></Section>
        </aside>
        <main className="min-w-0 flex-1"><CubeViewport api={api} /></main>
      </div>
      {exporting && <ExportModal api={api} onClose={() => setExporting(false)} />}
    </div>
  );
}
