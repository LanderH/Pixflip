import { useLayoutEffect, useMemo, useRef } from "react";
import { Color, Matrix4, Vector3, type InstancedMesh } from "three";
import type { ThreeEvent } from "@react-three/fiber";
import { PHYSICAL } from "@/config/physical";
import type { CubeApi } from "@/hooks/useCubeProject";
import { cellCenter, cubeOfCell, faceBasis } from "@/lib/faceMapping";
import { FACE_IDS } from "@/types/cube";

export function CubeAssembly({ api }: { api: CubeApi }) {
  const { project, explode, mode } = api;
  const { n, mm, r } = project.grid;
  const size = n * r;
  const tiles = useRef<InstancedMesh>(null);
  const chassis = useRef<InstancedMesh>(null);
  const center = (i: number) => (i - (n - 1) / 2) * mm;

  const surface = useMemo(() => {
    const out: Vector3[] = [];
    for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++)
      if ([x, y, z].some((v) => v === 0 || v === n - 1)) out.push(new Vector3(center(x), center(y), center(z)));
    return out;
  }, [n, mm]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    const m = new Matrix4();
    const k = (mm - PHYSICAL.gapMm) / mm;
    surface.forEach((c, i) => {
      m.makeScale(mm - PHYSICAL.gapMm - 0.05, mm - PHYSICAL.gapMm - 0.05, mm - PHYSICAL.gapMm - 0.05);
      m.setPosition(c.x * (1 + explode), c.y * (1 + explode), c.z * (1 + explode));
      chassis.current!.setMatrixAt(i, m);
      chassis.current!.setColorAt(i, new Color(PHYSICAL.chassisColor));
    });
    chassis.current!.instanceMatrix.needsUpdate = true;
    chassis.current!.instanceColor!.needsUpdate = true;
    FACE_IDS.forEach((id, f) => {
      const { normal, u, v } = faceBasis(id);
      const un = new Vector3(...u), vn = new Vector3(...v).negate(), nn = new Vector3(...normal);
      for (let row = 0; row < size; row++) for (let col = 0; col < size; col++) {
        const p = new Vector3(...cellCenter(id, row, col, size, n * mm));
        const [cx, cy, cz] = cubeOfCell(id, row, col, project.grid).cube;
        const c = new Vector3(center(cx), center(cy), center(cz));
        p.sub(c).multiplyScalar(k).add(c).addScaledVector(nn, -PHYSICAL.tileMm / 2).add(c.multiplyScalar(explode));
        const px = (mm / r) * k - 0.02;
        m.makeBasis(un.clone().multiplyScalar(px), vn.clone().multiplyScalar(px), nn.clone().multiplyScalar(PHYSICAL.tileMm));
        m.setPosition(p);
        tiles.current!.setMatrixAt(f * size * size + row * size + col, m);
      }
    });
    tiles.current!.instanceMatrix.needsUpdate = true;
  }, [surface, explode, size, mm, r, n, project.grid]);

  useLayoutEffect(() => {
    const col = new Color();
    FACE_IDS.forEach((id, f) => project.faces[id].forEach((row, ri) => row.forEach((v, ci) =>
      tiles.current!.setColorAt(f * size * size + ri * size + ci, col.set(project.filaments[v]?.hex ?? "#000")))));
    tiles.current!.instanceColor!.needsUpdate = true;
  }, [project.faces, project.filaments, size]);

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (mode !== "paint" || e.delta > 4 || e.instanceId === undefined) return;
    e.stopPropagation();
    const f = Math.floor(e.instanceId / (size * size)), rem = e.instanceId % (size * size);
    api.paint(FACE_IDS[f], Math.floor(rem / size), rem % size);
  };

  return (
    <group>
      <instancedMesh key={`c${surface.length}`} ref={chassis} args={[undefined, undefined, surface.length]}>
        <boxGeometry /><meshStandardMaterial roughness={0.7} />
      </instancedMesh>
      <instancedMesh key={`t${size}`} ref={tiles} args={[undefined, undefined, 6 * size * size]} onClick={onClick}>
        <boxGeometry /><meshStandardMaterial roughness={0.45} />
      </instancedMesh>
    </group>
  );
}
