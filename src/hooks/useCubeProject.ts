"use client";
import { useCallback, useState } from "react";
import { PRESETS } from "@/config/presets";
import { FILAMENTS } from "@/config/filaments";
import { DEFAULT_PARAMS, type ImageParams, type Img } from "@/lib/quantizer";
import {
  defaultProject, fromPreset, paletteFrom, renderFaces, resizeProject, withFilamentCount,
  type Sources,
} from "@/lib/projectOps";
import type { CubeProject, FaceId, Filament, GridConfig } from "@/types/cube";

interface State { project: CubeProject; sources: Sources }
export type Mode = "orbit" | "paint";

export function useCubeProject() {
  const [s, setS] = useState<State>(() => ({ project: defaultProject(), sources: {} }));
  const [face, setFaceState] = useState<FaceId>("front");
  const [snap, setSnap] = useState(0);
  const [maxColors, setMax] = useState(4);
  const [brush, setBrush] = useState(0);
  const [mode, setMode] = useState<Mode>("orbit");
  const [explode, setExplode] = useState(0);

  const selectFace = useCallback((f: FaceId) => { setFaceState(f); setSnap((n) => n + 1); }, []);

  const setGrid = (patch: Partial<GridConfig>) =>
    setS(({ project, sources }) => ({ sources, project: resizeProject(project, { ...project.grid, ...patch }, sources) }));

  const setImage = (img: Img) => {
    const src = { img, params: DEFAULT_PARAMS };
    setS(({ project, sources }) => {
      const filaments = paletteFrom(src, maxColors);
      return { sources: { ...sources, [face]: src }, project: renderFaces({ ...project, filaments }, { ...sources, [face]: src }) };
    });
    setBrush(0);
  };

  const setParams = (patch: Partial<ImageParams>) =>
    setS(({ project, sources }) => {
      const cur = sources[face];
      if (!cur) return { project, sources };
      const next = { ...sources, [face]: { ...cur, params: { ...cur.params, ...patch } } };
      return { sources: next, project: renderFaces(project, next, [face]) };
    });

  const setMaxColors = (k: number) => {
    setMax(k);
    setBrush((b) => Math.min(b, k - 1));
    setS(({ project, sources }) => {
      const src = sources[face];
      const base = src ? { ...project, filaments: paletteFrom(src, k) } : withFilamentCount(project, k);
      return { sources, project: renderFaces(base, sources) };
    });
  };

  const swapFilament = (index: number, f: Filament) =>
    setS(({ project, sources }) => ({
      sources, project: { ...project, filaments: project.filaments.map((x, i) => (i === index ? f : x)) },
    }));

  const paint = (id: FaceId, row: number, col: number) =>
    setS(({ project, sources }) => {
      const m = project.faces[id].map((r) => [...r]);
      m[row][col] = brush;
      return { sources, project: { ...project, faces: { ...project.faces, [id]: m } } };
    });

  const applyPreset = (i: number) => {
    setS(({ project }) => ({ sources: {}, project: fromPreset(PRESETS[i], project.grid) }));
    setMax(PRESETS[i].filaments.length);
    setBrush(0);
  };

  return {
    ...s, face, snap, maxColors, brush, mode, explode, library: FILAMENTS,
    selectFace, setGrid, setImage, setParams, setMaxColors, swapFilament, paint, applyPreset,
    setBrush, setMode, setExplode,
  };
}
export type CubeApi = ReturnType<typeof useCubeProject>;
