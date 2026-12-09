"use client";
import { useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Vector3 } from "three";
import { THEME } from "@/config/theme";
import type { CubeApi } from "@/hooks/useCubeProject";
import { CubeAssembly } from "./CubeAssembly";
import { ViewToolbar } from "./ViewToolbar";

function SnapRig({ api, dist }: { api: CubeApi; dist: number }) {
  const target = useRef<Vector3 | null>(null);
  const last = useRef(api.snap);
  const camera = useThree((s) => s.camera);
  if (last.current !== api.snap) {
    last.current = api.snap;
    target.current = new Vector3(0, dist * 0.12, dist);
  }
  useFrame(() => {
    if (!target.current) return;
    camera.position.lerp(target.current, 0.15);
    camera.lookAt(0, 0, 0);
    if (camera.position.distanceTo(target.current) < 0.5) target.current = null;
  });
  return null;
}

export default function CubeViewport({ api }: { api: CubeApi }) {
  const { cols, rows, mm } = api.project.grid;
  const span = Math.max(cols, rows) * mm;
  const floor = -(rows * mm) / 2 - mm;
  const dist = span * 2.4;
  const L = THEME.viewport.lights;
  return (
    <div className="relative h-full w-full" style={{ background: THEME.viewport.background }}>
      <Canvas camera={{ position: [dist * 0.35, dist * 0.25, dist], fov: 35, near: 5, far: 1500 }} dpr={[1, 2]}>
        <ambientLight intensity={L.ambient} />
        <directionalLight position={[80, 120, 100]} intensity={L.key} />
        <directionalLight position={[-100, 40, 60]} intensity={L.fill} />
        <directionalLight position={[0, 60, -120]} intensity={L.rim} />
        <CubeAssembly api={api} />
        <ContactShadows position={[0, floor, 0]} scale={span * 4} blur={2.5} opacity={0.5} far={span * 2} />
        <gridHelper args={[span * 6, 24, THEME.viewport.gridAccent, THEME.viewport.grid]} position={[0, floor, 0]} />
        <SnapRig api={api} dist={dist} />
        <OrbitControls makeDefault enableDamping enablePan={false} minDistance={span} maxDistance={span * 6} />
      </Canvas>
      <ViewToolbar api={api} />
    </div>
  );
}
