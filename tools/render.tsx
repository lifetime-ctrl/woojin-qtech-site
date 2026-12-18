import ReactDOM from "react-dom/client";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect } from "react";
import * as THREE from "three";
import { ConveyorMachine, IndexMachine } from "../src/components/SandblastMachines";
import { StudioEnvironment } from "../src/components/realism";

const q = new URLSearchParams(location.search);
const kind = q.get("kind") ?? "conveyor";
const cam = (q.get("cam") ?? "8,5,12").split(",").map(Number) as [number, number, number];
const tgt = (q.get("tgt") ?? "0,0,0").split(",").map(Number) as [number, number, number];
const fov = Number(q.get("fov") ?? 30);

function Setup() {
  const { camera, gl } = useThree();
  useEffect(() => {
    camera.lookAt(...tgt);
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    setTimeout(() => ((window as unknown as { __ready: boolean }).__ready = true), 1500);
  }, [camera, gl]);
  return null;
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <Canvas
    shadows
    dpr={2}
    camera={{ position: cam, fov, near: 0.1, far: 100 }}
    gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
  >
    <Setup />
    <StudioEnvironment />
    <ambientLight intensity={0.3} />
    <hemisphereLight args={["#ffffff", "#9aa6b4", 0.5]} />
    <directionalLight
      position={[5, 11, 8]}
      intensity={2.0}
      castShadow
      shadow-mapSize-width={4096}
      shadow-mapSize-height={4096}
      shadow-camera-left={-9}
      shadow-camera-right={9}
      shadow-camera-top={9}
      shadow-camera-bottom={-9}
      shadow-bias={-0.0004}
      shadow-radius={6}
    />
    <directionalLight position={[-7, 5, -4]} intensity={0.8} />
    <directionalLight position={[-4, 3, 9]} intensity={0.5} />
    {kind === "conveyor" ? <ConveyorMachine /> : <IndexMachine />}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.995, 0]} receiveShadow>
      <planeGeometry args={[60, 60]} />
      <shadowMaterial opacity={0} />
    </mesh>
  </Canvas>,
);
