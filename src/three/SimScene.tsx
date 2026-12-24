// 시뮬레이션 캔버스 — 공장 바닥 · 조명 · 장비 · 카메라
import { Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { Grid, OrbitControls } from "@react-three/drei";
import { M, Studio } from "./kit";
import IndexMachine, { type SimClock } from "./IndexMachine";
import ConveyorMachine from "./ConveyorMachine";

function Driver({ clock }: { clock: React.MutableRefObject<SimClock> }) {
  useFrame((_, dt) => {
    if (clock.current.playing) clock.current.t += Math.min(dt, 0.05) * clock.current.speed;
  });
  return null;
}

/** 세로 화면에서는 카메라를 뒤로 빼서 장비 전체가 보이게 */
function FitCamera({ target }: { target: readonly number[] }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / size.height;
    if (aspect >= 1.2) return;
    const k = Math.min(1.9, 1.2 / Math.max(aspect, 0.4));
    camera.position.set(
      target[0] + (camera.position.x - target[0]) * k,
      target[1] + (camera.position.y - target[1]) * k,
      target[2] + (camera.position.z - target[2]) * k,
    );
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

const CAM = {
  "index-operator": { pos: [3.4, 2.9, 5.0], target: [0.1, 1.2, 0.3] },
  "index-machine": { pos: [-2.0, 3.5, 2.7], target: [0, 1.1, -0.25] },
  "conveyor-operator": { pos: [0.4, 2.7, 5.6], target: [-0.2, 1.1, 0.1] },
  "conveyor-machine": { pos: [1.6, 2.7, 3.4], target: [0.1, 1.2, -0.1] },
} as const;

function SafetyLines({ w, d, cx = 0, cz = 0 }: { w: number; d: number; cx?: number; cz?: number }) {
  const t = 0.06;
  return (
    <group position={[cx, 0.003, cz]}>
      {[
        [0, d / 2, w, t],
        [0, -d / 2, w, t],
        [w / 2, 0, t, d],
        [-w / 2, 0, t, d],
      ].map(([x, z, sx, sz], i) => (
        <mesh key={i} position={[x, 0, z]} rotation={[-Math.PI / 2, 0, 0]} material={M.yellow}>
          <planeGeometry args={[sx, sz]} />
        </mesh>
      ))}
    </group>
  );
}

export default function SimScene({ machine, mode, clock }: { machine: "index" | "conveyor"; mode: "operator" | "machine"; clock: React.MutableRefObject<SimClock> }) {
  const cam = CAM[`${machine}-${mode}`];
  return (
    <Canvas shadows dpr={[1, 1.75]} camera={{ position: cam.pos as unknown as [number, number, number], fov: 40, near: 0.05, far: 60 }}>
      <color attach="background" args={["#0d1116"]} />
      <fog attach="fog" args={["#0d1116", 9, 22]} />
      <Driver clock={clock} />
      <FitCamera target={cam.target} />
      <Suspense fallback={null}>
        <Studio />
      </Suspense>
      <hemisphereLight args={["#dfe9f5", "#20252c", 0.45]} />
      <directionalLight
        position={[4, 7, 5]}
        intensity={2.1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0004}
      />
      <spotLight position={[-3, 4.5, 3]} angle={0.6} penumbra={0.8} intensity={30} distance={12} color="#cfe3ff" />
      {/* 공장 바닥 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={M.floor}>
        <planeGeometry args={[40, 40]} />
      </mesh>
      <Grid position={[0, 0.002, 0]} args={[40, 40]} cellSize={0.5} cellThickness={0.6} cellColor="#39424d" sectionSize={2} sectionThickness={1} sectionColor="#4a5663" fadeDistance={18} fadeStrength={1.5} infiniteGrid />
      {machine === "index" ? (
        <>
          <SafetyLines w={4.3} d={3.3} cx={0.15} cz={0.25} />
          <IndexMachine clock={clock} mode={mode} />
        </>
      ) : (
        <>
          <SafetyLines w={5.6} d={3.2} cx={0} cz={-0.15} />
          <ConveyorMachine clock={clock} mode={mode} />
        </>
      )}
      <OrbitControls makeDefault target={cam.target as unknown as [number, number, number]} enableDamping maxPolarAngle={Math.PI * 0.49} minDistance={1.2} maxDistance={10} autoRotate={mode === "machine"} autoRotateSpeed={0.35} />
    </Canvas>
  );
}
