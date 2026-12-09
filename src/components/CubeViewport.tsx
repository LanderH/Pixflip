"use client";
import { useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Vector3 } from "three";
import { THEME } from "@/config/theme";
import type { CubeApi } from "@/hooks/useCubeProject";
import { faceBasis } from "@/lib/faceMapping";
import { CubeAssembly } from "./CubeAssembly";
import { ViewToolbar } from "./ViewToolbar";

function SnapRig({ api, dist }: { api: CubeApi; dist: number }) {
  const target = useRef<Vector3 | null>(null);
  const last = useRef(api.snap);
  const camera = useThree((s) => s.camera);
  if (last.current !== api.snap) {
    last.current = api.snap;
    const nrm = faceBasis(api.face).normal;
    const lift = api.face === "top" || api.face === "bottom" ? 0 : 0.25;
    target.current = new Vector3(...nrm).multiplyScalar(dist).add(new Vector3(0, lift * dist, 0));
    if (api.face === "top" || api.face === "bottom") target.current.z += 0.01;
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
  const { n, mm } = api.project.grid;
  const dist = n * mm * 3.2;
  const L = THEME.viewport.lights;
  return (
    <div className="relative h-full w-full" style={{ background: THEME.viewport.background }}>
      <Canvas camera={{ position: [dist * 0.7, dist * 0.55, dist * 0.9], fov: 35, far: 2000 }} dpr={[1, 2]}>
        <ambientLight intensity={L.ambient} />
        <directionalLight position={[80, 120, 100]} intensity={L.key} />
        <directionalLight position={[-100, 40, 60]} intensity={L.fill} />
        <directionalLight position={[0, 60, -120]} intensity={L.rim} />
        <CubeAssembly api={api} />
        <ContactShadows position={[0, -n * mm * 0.8, 0]} scale={n * mm * 4} blur={2.5} opacity={0.5} far={n * mm * 2} />
        <gridHelper args={[n * mm * 6, 24, THEME.viewport.gridAccent, THEME.viewport.grid]} position={[0, -n * mm * 0.8, 0]} />
        <SnapRig api={api} dist={dist} />
        <OrbitControls makeDefault enableDamping enablePan={false} minDistance={n * mm} maxDistance={n * mm * 6} />
      </Canvas>
      <ViewToolbar api={api} />
    </div>
  );
}
