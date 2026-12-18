import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useEffect, useState } from "react";
import type { Product } from "../data/products";
import { ConveyorMachine, IndexMachine } from "./SandblastMachines";
import { SheetEdges, StudioEnvironment, materialProps } from "./realism";

type Point3 = [number, number, number];
type ModelProps = { conveyor: boolean };
type CameraPreset = "front" | "side" | "rear";
type Kind = "index" | "conveyor";

const cameraSets: Record<Kind, Record<CameraPreset, Point3>> = {
  index: { front: [5.4, 3.2, 8.8], side: [9.6, 2.6, 1.4], rear: [-5.4, 3.2, -8.8] },
  conveyor: { front: [6.5, 4.2, 10.5], side: [12, 3.2, 2.4], rear: [-6.5, 4.2, -10.5] },
};
const targets: Record<Kind, Point3> = {
  index: [0.3, 0.2, 0],
  conveyor: [0, -0.3, 0],
};

const paint = "#ecebe6";
const white = "#efeee9";
const steel = "#9ca5ae";
const blue = "#1b4fbf";
const dark = "#27323c";
const glass = "#253949";

function Box({
  position,
  size,
  color = paint,
  metalness = 0.08,
  roughness = 0.52,
}: {
  position: Point3;
  size: Point3;
  color?: string;
  metalness?: number;
  roughness?: number;
}) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial {...materialProps(color, metalness, roughness)} />
      {Math.max(...size) > 0.08 && <SheetEdges />}
    </mesh>
  );
}

function Cylinder({
  position,
  radius,
  height,
  color = paint,
  rotation = [0, 0, 0],
  segments = 32,
  metalness = 0.12,
}: {
  position: Point3;
  radius: number;
  height: number;
  color?: string;
  rotation?: Point3;
  segments?: number;
  metalness?: number;
}) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <cylinderGeometry args={[radius, radius, height, segments]} />
      <meshStandardMaterial {...materialProps(color, metalness, 0.4)} />
      {radius > 0.06 && <SheetEdges threshold={30} />}
    </mesh>
  );
}

function MachineFrame({ conveyor }: ModelProps) {
  const bodyWidth = conveyor ? 2.8 : 2.45;

  return (
    <group>
      <Box position={[0, 0, 0]} size={[bodyWidth, 1.92, 1.82]} color={white} />
      <Box
        position={[0, -0.94, 0]}
        size={[bodyWidth + 0.12, 0.12, 1.9]}
        color="#e1e5e7"
      />
      <Box
        position={[0, 0.84, 0.91]}
        size={[bodyWidth - 0.12, 0.095, 0.04]}
        color="#ffffff"
      />

      {[-1, 1].map((side) => {
        const x = conveyor ? (side < 0 ? -0.64 : 0.68) : side * 0.59;
        const doorWidth = conveyor
          ? side < 0
            ? 1.12
            : 0.82
          : 1.03;
        const windowWidth = conveyor && side > 0 ? 0.42 : 0.54;

        return (
          <group key={side}>
            <Box
              position={[x, 0.03, 0.932]}
              size={[doorWidth, 1.25, 0.075]}
              color={blue}
              metalness={0.24}
              roughness={0.32}
            />
            <Box
              position={[x, 0.03, 0.976]}
              size={[windowWidth, 0.42, 0.025]}
              color={steel}
              metalness={0.58}
              roughness={0.28}
            />
            <Box
              position={[x, 0.04, 0.993]}
              size={[windowWidth - 0.12, 0.3, 0.018]}
              color={glass}
              metalness={0.34}
              roughness={0.18}
            />
            <Box
              position={[x + side * 0.36, -0.38, 0.985]}
              size={[0.052, 0.2, 0.055]}
              color="#aeb6bd"
              metalness={0.75}
              roughness={0.22}
            />

            {[-0.43, 0.43].map((hingeY) => (
              <Box
                key={hingeY}
                position={[x - side * (doorWidth * 0.47), hingeY, 0.98]}
                size={[0.075, 0.2, 0.055]}
                color="#a5adb4"
                metalness={0.78}
                roughness={0.24}
              />
            ))}
          </group>
        );
      })}

      {[-1, 1].map((xSide) =>
        [-1, 1].map((zSide) => {
          const x = xSide * (bodyWidth / 2 - 0.16);
          const z = zSide * 0.69;

          return (
            <group key={`${xSide}-${zSide}`}>
              <Box
                position={[x, -1.42, z]}
                size={[0.13, 1.02, 0.13]}
                color={conveyor ? white : blue}
                metalness={0.2}
              />
              <Box
                position={[x, -1.94, z]}
                size={[0.35, 0.075, 0.31]}
                color={steel}
                metalness={0.6}
              />
              <Cylinder
                position={[x, -1.98, z]}
                radius={0.062}
                height={0.12}
                color={dark}
                segments={16}
              />
            </group>
          );
        }),
      )}

      {[-1, 1].map((side) => (
        <Box
          key={side}
          position={[0, -1.46, side * 0.7]}
          size={[bodyWidth - 0.15, 0.105, 0.11]}
          color={conveyor ? white : blue}
        />
      ))}
    </group>
  );
}

function ConveyorLine() {
  const slats = Array.from({ length: 19 }, (_, index) => -3.25 + index * 0.36);

  return (
    <group>
      <Box position={[0, -0.69, 0]} size={[7.55, 0.18, 1.13]} color={steel} metalness={0.55} />
      <Box position={[0, -0.575, 0]} size={[7.38, 0.075, 0.94]} color={dark} metalness={0.15} />
      {slats.map((x) => (
        <Box
          key={x}
          position={[x, -0.524, 0]}
          size={[0.24, 0.022, 0.87]}
          color="#7f8991"
          metalness={0.52}
        />
      ))}
      {[-0.61, 0.61].map((z) => (
        <Box
          key={z}
          position={[0, -0.42, z]}
          size={[7.7, 0.21, 0.085]}
          color={white}
          metalness={0.2}
        />
      ))}

      {[-3.1, -1.05, 1.05, 3.1].map((x) => (
        <group key={x}>
          <Box position={[x, -1.35, 0]} size={[0.1, 1.22, 0.11]} color={white} />
          <Box position={[x, -1.96, 0]} size={[0.29, 0.07, 0.32]} color={steel} metalness={0.55} />
        </group>
      ))}

      {[-3.68, 3.68].map((x) => (
        <Cylinder
          key={x}
          position={[x, -0.62, 0]}
          radius={0.16}
          height={0.96}
          color="#aeb6bd"
          rotation={[Math.PI / 2, 0, 0]}
          metalness={0.62}
        />
      ))}

      <Box position={[4.03, -0.64, 0]} size={[0.16, 0.54, 1.18]} color="#c6ccd1" />
      <Box position={[-3.92, -0.66, 0]} size={[0.17, 0.46, 1.15]} color={white} />
    </group>
  );
}

function DustCollector({ conveyor }: ModelProps) {
  const collectorX = conveyor ? -0.48 : 0.23;

  return (
    <group>
      <Cylinder
        position={[collectorX, 1.38, 0]}
        radius={0.64}
        height={1.18}
        color={white}
        metalness={0.18}
      />
      <mesh position={[collectorX, 0.65, 0]} rotation={[Math.PI, 0, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.63, 0.36, 40]} />
        <meshStandardMaterial color="#edf0f1" metalness={0.22} roughness={0.4} />
      </mesh>
      <Cylinder
        position={[collectorX, 1.99, 0]}
        radius={0.67}
        height={0.1}
        color="#e5e9ec"
        metalness={0.38}
      />
      <Cylinder
        position={[collectorX, 0.44, 0]}
        radius={0.29}
        height={0.18}
        color="#e9edef"
      />
      <Cylinder
        position={[collectorX, 2.24, 0]}
        radius={0.24}
        height={0.42}
        color="#e5e9ec"
      />
      <Cylinder
        position={[collectorX, 2.47, 0]}
        radius={0.3}
        height={0.055}
        color="#c5ccd1"
        metalness={0.48}
      />

      {conveyor && (
        <>
          <Cylinder
            position={[collectorX + 1.02, 0.95, -0.18]}
            radius={0.22}
            height={2.2}
            color="#e3e7e9"
            metalness={0.3}
          />
          <Cylinder
            position={[collectorX + 0.56, 2.02, -0.18]}
            radius={0.22}
            height={0.94}
            color="#e3e7e9"
            rotation={[0, 0, Math.PI / 2]}
            metalness={0.3}
          />
          <Cylinder
            position={[collectorX + 1.02, 1.94, -0.18]}
            radius={0.255}
            height={0.09}
            color="#c5ccd1"
            metalness={0.48}
          />
        </>
      )}

      {[-0.47, 0, 0.47].map((x) => (
        <Cylinder
          key={x}
          position={[collectorX + x, 0.49, 0.36]}
          radius={0.035}
          height={0.44}
          color={blue}
          rotation={[0, 0, -0.26]}
        />
      ))}
    </group>
  );
}

function ControlStation({ conveyor }: ModelProps) {
  const x = conveyor ? -1.83 : -1.47;

  return (
    <group position={[x, 0.05, 1.16]}>
      <Box position={[0, 0, 0]} size={[0.4, 0.86, 0.2]} color="#eaedef" metalness={0.38} />
      <Box position={[0, 0.2, 0.111]} size={[0.31, 0.3, 0.045]} color="#465361" />
      <Box position={[0, 0.21, 0.14]} size={[0.25, 0.23, 0.02]} color="#182532" />
      {[-0.1, 0, 0.1].map((buttonX, index) => (
        <Cylinder
          key={buttonX}
          position={[buttonX, -0.12, 0.15]}
          radius={0.027}
          height={0.04}
          color={["#d8423e", "#36a86c", "#e0b93c"][index]}
          rotation={[Math.PI / 2, 0, 0]}
          segments={16}
        />
      ))}
      <Box position={[0, -0.61, 0]} size={[0.095, 0.53, 0.095]} color="#6f7880" />
    </group>
  );
}

function StackLight({ conveyor }: ModelProps) {
  const x = conveyor ? -1.25 : -0.95;

  return (
    <group position={[x, 1.12, 0.78]}>
      <Cylinder position={[0, 0.48, 0]} radius={0.023} height={0.8} color={steel} segments={12} />
      <Cylinder position={[0, 0.86, 0]} radius={0.08} height={0.22} color="#c84540" segments={16} />
      <Cylinder position={[0, 0.68, 0]} radius={0.08} height={0.15} color="#e0b439" segments={16} />
      <Cylinder position={[0, 0.53, 0]} radius={0.08} height={0.14} color="#359b69" segments={16} />
      <Cylinder position={[0, 0.39, 0]} radius={0.09} height={0.1} color="#4d5964" segments={16} />
    </group>
  );
}

export function MachineModel({ conveyor }: ModelProps) {
  return (
    <group position={[0, 0.1, 0]}>
      <MachineFrame conveyor={conveyor} />
      {conveyor && <ConveyorLine />}

      <Box
        position={[0, 0.94, 0]}
        size={[conveyor ? 2.9 : 2.55, 0.11, 1.88]}
        color={white}
        metalness={0.18}
      />
      <DustCollector conveyor={conveyor} />
      <ControlStation conveyor={conveyor} />
      <StackLight conveyor={conveyor} />

      {!conveyor && (
        <>
          <Box position={[0.95, -0.52, -0.48]} size={[0.43, 0.4, 0.36]} color="#d5aa38" />
          <Cylinder
            position={[0.75, -0.61, -0.87]}
            radius={0.16}
            height={0.62}
            color="#c5cbd0"
            rotation={[Math.PI / 2, 0, 0]}
          />
        </>
      )}
    </group>
  );
}

function CameraPreset({
  preset,
  resetCount,
  kind,
}: {
  preset: CameraPreset;
  resetCount: number;
  kind: Kind;
}) {
  const { camera } = useThree();

  useEffect(() => {
    const [x, y, z] = cameraSets[kind][preset];
    camera.position.set(x, y, z);
    camera.lookAt(...targets[kind]);
    camera.updateProjectionMatrix();
  }, [camera, kind, preset, resetCount]);

  return null;
}

const presets: { id: CameraPreset; label: string }[] = [
  { id: "front", label: "정면" },
  { id: "side", label: "측면" },
  { id: "rear", label: "후면" },
];

export default function EquipmentViewer({ product }: { product: Product }) {
  const kind: Kind = product.category === "sanding" ? "index" : product.category;
  const conveyor = kind === "conveyor";
  const [preset, setPreset] = useState<CameraPreset>("front");
  const [autoRotate, setAutoRotate] = useState(false);
  const [resetCount, setResetCount] = useState(0);

  return (
    <section className="equipment-viewer" aria-label={`${product.name} 3D 시각화`}>
      <div className="model-viewer">
        <Canvas
          shadows
          dpr={[1, 1.6]}
          camera={{
            position: cameraSets[kind].front,
            fov: 37,
            near: 0.1,
            far: 100,
          }}
          gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
          aria-label={`${product.name} 회전 가능한 3D 시각화`}
          fallback={<div className="viewer-fallback" role="status">이 브라우저에서는 3D 모델을 표시할 수 없습니다.</div>}
        >
          <color attach="background" args={["#eef1f4"]} />
          <StudioEnvironment />
          <ambientLight intensity={0.35} />
          <hemisphereLight args={["#f5f8ff", "#8d99a8", 0.55]} />
          <directionalLight
            position={[6, 9, 7]}
            intensity={2.0}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-left={-9}
            shadow-camera-right={9}
            shadow-camera-top={9}
            shadow-camera-bottom={-9}
            shadow-bias={-0.0004}
          />
          <directionalLight position={[-5, 4, -5]} intensity={0.75} />
          <CameraPreset preset={preset} resetCount={resetCount} kind={kind} />
          {conveyor ? <ConveyorMachine /> : <IndexMachine />}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.995, 0]} receiveShadow>
            <planeGeometry args={[60, 60]} />
            <shadowMaterial opacity={0.16} />
          </mesh>
          <OrbitControls
            makeDefault
            target={targets[kind]}
            enableDamping
            dampingFactor={0.07}
            minDistance={5}
            maxDistance={18}
            minPolarAngle={0.22}
            maxPolarAngle={Math.PI / 2 - 0.05}
            autoRotate={autoRotate}
            autoRotateSpeed={0.55}
          />
        </Canvas>
        <div className="model-viewer-stamp">3D PRODUCT VISUALIZATION</div>
        <span className="model-viewer-hint">드래그하여 회전 · 휠로 확대/축소</span>
      </div>

      <div className="model-toolbar">
        <div className="model-angle-tabs" role="group" aria-label="기준 시점">
          {presets.map((view) => (
            <button
              key={view.id}
              type="button"
              className={preset === view.id ? "is-active" : ""}
              aria-pressed={preset === view.id}
              onClick={() => setPreset(view.id)}
            >
              {view.label}
            </button>
          ))}
        </div>
        <div className="model-controls">
          <button
            type="button"
            aria-pressed={autoRotate}
            onClick={() => setAutoRotate((current) => !current)}
          >
            자동 회전 {autoRotate ? "ON" : "OFF"}
          </button>
          <button type="button" onClick={() => setResetCount((count) => count + 1)}>
            초기화
          </button>
        </div>
      </div>

      <p className="model-disclaimer">
        {product.photos ? "실제 제품 사진과 " : ""}
        제공된 3D 이미지를 참고한 웹 시각화입니다. 정밀 CAD 모델과 동일한 형상은
        아닙니다.
      </p>
    </section>
  );
}

export function EquipmentPreview({ conveyor = false }: { conveyor?: boolean }) {
  const previewCamera: [number, number, number] = conveyor ? [8, 5.2, 11] : [5.2, 3.8, 8.8];
  const previewTarget: Point3 = [0, 0.25, 0];

  return (
    <Canvas
      className="equipment-preview-canvas"
      dpr={[1, 1.4]}
      camera={{ position: previewCamera, fov: 34, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: false, powerPreference: "low-power" }}
      fallback={<div className="viewer-fallback" role="status">3D 미리보기를 사용할 수 없습니다.</div>}
      aria-label={conveyor ? "컨베어 샌드블라스트 3D 미리보기" : "인덱스 샌드블라스트 3D 미리보기"}
    >
      <color attach="background" args={["#f2f4f6"]} />
      <StudioEnvironment />
      <ambientLight intensity={0.4} />
      <hemisphereLight args={["#ffffff", "#9aa6b4", 0.55]} />
      <directionalLight position={[6, 8, 7]} intensity={2} />
      <directionalLight position={[-5, 3, -4]} intensity={0.65} />
      {conveyor ? <ConveyorMachine /> : <IndexMachine />}
      <OrbitControls
        makeDefault
        target={previewTarget}
        enableZoom={false}
        enablePan={false}
        enableDamping
        autoRotate
        autoRotateSpeed={0.32}
      />
    </Canvas>
  );
}
