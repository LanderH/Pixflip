"use client";
import { useMemo, useState } from "react";
import { PALETTES } from "@/config/filaments";
import { START } from "@/config/presets";
import { hexToLab } from "@/lib/colorMath";
import { DEFAULT_PARAMS, type ImageParams, type Img } from "@/lib/quantizer";
import { cubeCount, dims } from "@/lib/faceMapping";
import { DEFAULT_GRID, autoSettings, availableFilaments, paintCell, refit, renderFaces, resizeProject, type Source, type Sources } from "@/lib/projectOps";
import type { CubeProject, FaceId, Filament, GridConfig } from "@/types/cube";

export type Mode = "rotate" | "brush" | "bucket";
const TURN: Record<FaceId, FaceId> = { front: "right", right: "back", back: "left", left: "top", top: "bottom", bottom: "front" };

const pickById = (id: string) => PALETTES[0].filaments.find((f) => f.id === id)!;

const fromStart = (grid: GridConfig, side: Filament | null): CubeProject => {
  const p = START;
  const { w, h } = dims(grid);
  return renderFaces({ grid, side, faces: p.build(w, h), filaments: p.filaments.map(pickById) }, {});
};

export function useCubeProject() {
  const [s, setS] = useState<{ project: CubeProject; sources: Sources }>(() => ({ project: fromStart(DEFAULT_GRID, pickById("white")), sources: {} }));
  const [face, setFace] = useState<FaceId>("front");
  const [shown, setShown] = useState<FaceId[]>(() => Array(cubeCount(DEFAULT_GRID)).fill("front"));
  const [snap, setSnap] = useState(0);
  const [maxColors, setMax] = useState(4);
  const [brush, setBrush] = useState(0);
  const [mode, setMode] = useState<Mode>("rotate");
  const [explode, setExplode] = useState(0);
  const [paletteId, setPaletteId] = useState(PALETTES[0].id);
  const [custom, setCustom] = useState<Filament[]>([]);
  const [disabled, setDisabled] = useState<string[]>([]);
  const available = useMemo(() => availableFilaments(paletteId, custom, disabled), [paletteId, custom, disabled]);

  const refitWith = (avail: Filament[], k = maxColors) =>
    setS(({ project, sources }) => ({ sources, project: refit(project, sources, avail, k) }));

  const showAll = (f: FaceId, grid: GridConfig) => { setShown(Array(cubeCount(grid)).fill(f)); setSnap((n) => n + 1); };
  const selectFace = (f: FaceId) => { setFace(f); showAll(f, s.project.grid); };
  const rotateCube = (i: number) => setShown((a) => a.map((v, j) => (j === i ? TURN[v] : v)));

  const setGrid = (patch: Partial<GridConfig>) => {
    const grid = { ...s.project.grid, ...patch };
    showAll(face, grid);
    setS(({ project, sources }) => ({ sources, project: resizeProject(project, grid, sources) }));
  };

  const fit = (sources: Sources, grid: GridConfig, k: number, f: FaceId = face) => {
    showAll(f, grid);
    setS(({ project }) => ({ sources, project: refit(resizeProject(project, grid, {}), sources, available, k) }));
    setMax(k);
    setBrush(0);
  };

  const setImage = (img: Img) => {
    const first = Object.keys(s.sources).length === 0;
    const src: Source = { img, params: DEFAULT_PARAMS };
    const sources = { ...s.sources, [face]: src };
    const auto = first ? autoSettings(img, sources, s.project.grid, available) : { grid: s.project.grid, k: maxColors };
    fit(sources, auto.grid, auto.k);
  };

  const autoFit = () => {
    const cur = s.sources[face];
    if (!cur) return;
    const auto = autoSettings(cur.img, s.sources, s.project.grid, available);
    fit(s.sources, auto.grid, auto.k);
  };

  const setParams = (patch: Partial<ImageParams>) =>
    setS(({ project, sources }) => {
      const cur = sources[face];
      if (!cur) return { project, sources };
      const next = { ...sources, [face]: { ...cur, params: { ...cur.params, ...patch } } };
      return { sources: next, project: renderFaces(project, next, [face]) };
    });

  const setMaxColors = (k: number) => { setMax(k); setBrush((b) => Math.min(b, k - 1)); refitWith(available, k); };
  const setPalette = (id: string) => { setPaletteId(id); setDisabled([]); refitWith(availableFilaments(id, custom, [])); };

  const toggleFilament = (id: string) => {
    const next = disabled.includes(id) ? disabled.filter((d) => d !== id) : [...disabled, id];
    const avail = availableFilaments(paletteId, custom, next);
    if (avail.length < 2) return;
    setDisabled(next);
    refitWith(avail);
  };

  const addCustom = (name: string, hex: string) =>
    setCustom((c) => [...c, { id: `custom-${Date.now()}`, name: name || hex, hex, lab: hexToLab(hex) }]);

  const swapFilament = (index: number, f: Filament) =>
    setS(({ project, sources }) => {
      const wasSide = project.side?.id === project.filaments[index].id;
      return { sources, project: { ...project, side: wasSide ? f : project.side, filaments: project.filaments.map((x, i) => (i === index ? f : x)) } };
    });

  const setSide = (side: Filament | null) =>
    setS(({ project, sources }) => ({ sources, project: renderFaces({ ...project, side }, sources) }));

  const applyCell = (id: FaceId, row: number, col: number) =>
    setS(({ project, sources }) => ({ sources, project: paintCell(project, id, row, col, brush, mode === "bucket") }));

  const applyTemplate = (img: Img) => {
    setFace("front");
    const sources: Sources = { front: { img, params: DEFAULT_PARAMS } };
    const auto = autoSettings(img, sources, s.project.grid, available);
    fit(sources, auto.grid, auto.k, "front");
  };

  return {
    ...s, face, shown, snap, maxColors, brush, mode, explode, paletteId, custom, disabled, available,
    selectFace, rotateCube, setGrid, setImage, autoFit, setSide, setParams, setMaxColors, setPalette, toggleFilament, addCustom,
    swapFilament, applyCell, applyTemplate, setBrush, setMode, setExplode,
  };
}
export type CubeApi = ReturnType<typeof useCubeProject>;
