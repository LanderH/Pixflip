export type FaceId = "front" | "back" | "left" | "right" | "top" | "bottom";
export const FACE_IDS: FaceId[] = ["front", "back", "left", "right", "top", "bottom"];
export const mapFaces = <T,>(fn: (id: FaceId, i: number) => T) =>
  Object.fromEntries(FACE_IDS.map((id, i) => [id, fn(id, i)])) as Record<FaceId, T>;

export interface GridConfig {
  cols: number;
  rows: number;
  mm: 20 | 25 | 30;
  r: number;
}

export type Lab = [number, number, number];

export interface Filament {
  id: string;
  name: string;
  hex: string;
  lab: Lab;
}

export type FaceMatrix = number[][];

export interface CubeProject {
  grid: GridConfig;
  faces: Record<FaceId, FaceMatrix>;
  filaments: Filament[];
  side: Filament | null;
}

export interface MeshData {
  vertices: number[];
  triangles: number[];
}

export interface MeshObject {
  name: string;
  color: string;
  mesh: MeshData;
}
