import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import type { InstancedMesh, Quaternion } from "three";
import type { CubeApi } from "@/hooks/useCubeProject";
import { faceQuat, flush, writeColors, writeCube, writeLayout } from "@/lib/instanceLayout";
import { FACE_IDS } from "@/types/cube";

export function CubeAssembly({ api }: { api: CubeApi }) {
  const { project, shown, explode, mode } = api;
  const { cols, rows, r } = project.grid;
  const w = cols * r, h = rows * r;
  const chassis = useRef<InstancedMesh>(null);
  const tiles = useRef<InstancedMesh>(null);
  const cur = useRef<Quaternion[]>([]);
  const targets = useMemo(() => shown.map(faceQuat), [shown]);

  useLayoutEffect(() => {
    if (cur.current.length !== targets.length) cur.current = targets.map((q) => q.clone());
    writeColors(chassis.current!, tiles.current!, project);
  }, [project]);

  useLayoutEffect(() => {
    if (cur.current.length !== targets.length) cur.current = targets.map((q) => q.clone());
    writeLayout(chassis.current!, tiles.current!, project.grid, cur.current, explode);
  }, [project.grid, explode, targets, project.faces]);

  useFrame(() => {
    let moving = false;
    cur.current.forEach((q, i) => {
      if (q.angleTo(targets[i]) < 0.002) return;
      q.rotateTowards(targets[i], 0.22);
      writeCube(chassis.current!, tiles.current!, project.grid, i % cols, Math.floor(i / cols), q, explode);
      moving = true;
    });
    if (moving) flush(chassis.current!, tiles.current!);
  });

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 4 || e.instanceId === undefined) return;
    e.stopPropagation();
    const f = Math.floor(e.instanceId / (w * h)), rem = e.instanceId % (w * h);
    const row = Math.floor(rem / w), col = rem % w;
    if (mode === "rotate") api.rotateCube(Math.floor(row / r) * cols + Math.floor(col / r));
    else api.applyCell(FACE_IDS[f], row, col);
  };

  return (
    <group>
      <instancedMesh key={`c${cols}x${rows}`} ref={chassis} args={[undefined, undefined, cols * rows]}>
        <boxGeometry /><meshStandardMaterial roughness={0.7} />
      </instancedMesh>
      <instancedMesh key={`t${w}x${h}`} ref={tiles} args={[undefined, undefined, 6 * w * h]} onClick={onClick}>
        <boxGeometry /><meshStandardMaterial roughness={0.45} />
      </instancedMesh>
    </group>
  );
}
