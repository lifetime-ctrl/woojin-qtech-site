// 샌딩 가공 전·후 비교 이미지 렌더링용 (사이트 빌드에는 포함되지 않음)
import ReactDOM from "react-dom/client";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const q = new URLSearchParams(location.search);
const part = q.get("part") ?? "block";
const finish = (q.get("finish") ?? "before") as "before" | "after";
const cam = (q.get("cam") ?? "4,3,5").split(",").map(Number) as [number, number, number];
const tgt = (q.get("tgt") ?? "0,0,0").split(",").map(Number) as [number, number, number];

/* ---------- 표면 텍스처 ---------- */
function noiseTexture(size: number, strength: number, seed = 1) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < size * size; i++) {
    const v = 128 + (rnd() - 0.5) * 255 * strength;
    img.data[i * 4] = v;
    img.data[i * 4 + 1] = 128 + (rnd() - 0.5) * 255 * strength;
    img.data[i * 4 + 2] = 255;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function streakTexture(size: number) {
  // 절삭 가공 결(공구 자국) — 가는 줄무늬 거칠기 맵
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#2a2a2a";
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 1) {
    const v = 30 + Math.floor(Math.random() * 40);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, size, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function useMaterials() {
  return useMemo(() => {
    if (finish === "before") {
      const rough = streakTexture(256);
      rough.repeat.set(1, 6);
      const metal = new THREE.MeshPhysicalMaterial({
        color: "#e3e6e9",
        metalness: 1,
        roughness: 0.16,
        roughnessMap: rough,
        clearcoat: 0.25,
        clearcoatRoughness: 0.1,
        envMapIntensity: 1.25,
      });
      return { metal };
    }
    const normal = noiseTexture(1024, 0.5, 7);
    normal.repeat.set(16, 16);
    const rough = noiseTexture(256, 0.25, 3);
    const metal = new THREE.MeshPhysicalMaterial({
      color: "#d6d9dc",
      metalness: 0.82,
      roughness: 0.52,
      roughnessMap: rough,
      normalMap: normal,
      normalScale: new THREE.Vector2(0.3, 0.3),
      envMapIntensity: 0.95,
      sheen: 0.25,
      sheenColor: new THREE.Color("#ffffff"),
      sheenRoughness: 0.8,
    });
    return { metal };
  }, []);
}

const hole = new THREE.MeshStandardMaterial({ color: "#3a3f45", metalness: 0.6, roughness: 0.5, side: THREE.BackSide });

/* ---------- 형상 유틸 ---------- */
function rectShape(w: number, h: number, r = 0.06) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function circlePath(cx: number, cy: number, r: number) {
  const p = new THREE.Path();
  p.absarc(cx, cy, r, 0, Math.PI * 2, true);
  return p;
}
function slotPath(cx: number, cy: number, len: number, r: number) {
  const p = new THREE.Path();
  p.moveTo(cx - len / 2, cy - r);
  p.lineTo(cx + len / 2, cy - r);
  p.absarc(cx + len / 2, cy, r, -Math.PI / 2, Math.PI / 2, false);
  p.lineTo(cx - len / 2, cy + r);
  p.absarc(cx - len / 2, cy, r, Math.PI / 2, (Math.PI * 3) / 2, false);
  return p;
}
const bevel = { bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 48 };

function Extrude({ shape, depth, m, pos = [0, 0, 0], rot = [0, 0, 0] }: { shape: THREE.Shape; depth: number; m: THREE.Material; pos?: number[]; rot?: number[] }) {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(shape, { depth, ...bevel });
    g.translate(0, 0, -depth / 2);
    return g;
  }, [shape, depth]);
  return <mesh geometry={geo} material={m} position={pos as [number, number, number]} rotation={rot as [number, number, number]} castShadow receiveShadow />;
}

function Lathe({ pts, m, pos = [0, 0, 0], rot = [0, 0, 0] }: { pts: [number, number][]; m: THREE.Material; pos?: number[]; rot?: number[] }) {
  const geo = useMemo(() => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 96), [pts]);
  return <mesh geometry={geo} material={m} position={pos as [number, number, number]} rotation={rot as [number, number, number]} castShadow receiveShadow />;
}

function Bore({ r, depth, pos, rot = [0, 0, 0] }: { r: number; depth: number; pos: number[]; rot?: number[] }) {
  return (
    <mesh position={pos as [number, number, number]} rotation={rot as [number, number, number]} material={hole}>
      <cylinderGeometry args={[r, r, depth, 40, 1, true]} />
    </mesh>
  );
}

/* ---------- 부품 ---------- */
function Block({ m }: { m: THREE.Material }) {
  // 블록형 하우징(유압·공압 밸브 바디 유형)
  const front = useMemo(() => {
    const s = rectShape(2.4, 1.2, 0.08);
    s.holes.push(circlePath(-0.3, 0, 0.36), circlePath(0.75, 0.05, 0.2));
    return s;
  }, []);
  return (
    <group>
      <Extrude shape={front} depth={1.1} m={m} />
      {/* 앞면 보스 링 */}
      <Lathe pts={[[0.36, 0], [0.5, 0], [0.52, 0.02], [0.52, 0.12], [0.36, 0.12]]} m={m} pos={[-0.3, 0, 0.56]} rot={[Math.PI / 2, 0, 0]} />
      <Bore r={0.36} depth={1.3} pos={[-0.3, 0, 0]} rot={[Math.PI / 2, 0, 0]} />
      <Bore r={0.2} depth={1.2} pos={[0.75, 0.05, 0]} rot={[Math.PI / 2, 0, 0]} />
      {/* 측면 원통 소켓 */}
      <Lathe pts={[[0.42, 0], [0.55, 0], [0.57, 0.03], [0.57, 0.42], [0.42, 0.42]]} m={m} pos={[-1.2, 0, 0]} rot={[0, 0, Math.PI / 2]} />
      <Bore r={0.42} depth={0.5} pos={[-1.4, 0, 0]} rot={[0, 0, Math.PI / 2]} />
      {/* 상부 포트 */}
      <Lathe pts={[[0.14, 0], [0.24, 0], [0.24, 0.1], [0.14, 0.1]]} m={m} pos={[0.75, 0.6, 0.15]} />
      <Bore r={0.14} depth={0.3} pos={[0.75, 0.6, 0.15]} />
      {/* 하부 받침 */}
      <Extrude shape={rectShape(1.6, 0.25, 0.04)} depth={0.8} m={m} pos={[0.1, -0.72, 0]} />
    </group>
  );
}

function Plate({ m }: { m: THREE.Material }) {
  // 대형 알루미늄 판재 · 전면판 (포켓 · 홀 가공)
  const shape = useMemo(() => {
    const s = rectShape(3.2, 2.2, 0.12);
    s.holes.push(slotPath(0, 0.45, 1.4, 0.22), circlePath(-1.1, -0.5, 0.28), circlePath(1.1, -0.5, 0.28));
    [[-1.45, 0.95], [1.45, 0.95], [-1.45, -0.95], [1.45, -0.95], [0, -0.95], [0, 0.95]].forEach(([x, y]) => s.holes.push(circlePath(x, y, 0.06)));
    return s;
  }, []);
  const pocket = useMemo(() => rectShape(1.2, 0.7, 0.1), []);
  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <Extrude shape={shape} depth={0.16} m={m} />
      <Extrude shape={pocket} depth={0.05} m={m} pos={[0, -0.45, 0.1]} />
    </group>
  );
}

function Heatsink({ m }: { m: THREE.Material }) {
  // 방열판 (핀형)
  const fins = Array.from({ length: 11 }, (_, i) => -1.25 + i * 0.25);
  return (
    <group>
      <Extrude shape={rectShape(2.8, 1.8, 0.05)} depth={0.16} m={m} rot={[-Math.PI / 2, 0, 0]} />
      {fins.map((x) => (
        <Extrude key={x} shape={rectShape(0.07, 0.75, 0.02)} depth={1.7} m={m} pos={[x, 0.45, 0]} />
      ))}
    </group>
  );
}

function MotorHousing({ m }: { m: THREE.Material }) {
  // 원통형 모터 · 발전기 하우징 (냉각 핀 · 플랜지)
  const pts: [number, number][] = [[0.78, 0], [1.05, 0], [1.05, 0.12], [0.9, 0.12]];
  for (let i = 0; i < 9; i++) {
    const y = 0.2 + i * 0.2;
    pts.push([0.9, y], [1.0, y + 0.03], [1.0, y + 0.09], [0.9, y + 0.12]);
  }
  pts.push([0.9, 2.0], [1.05, 2.0], [1.05, 2.12], [0.78, 2.12]);
  return (
    <group position={[0, -1.06, 0]}>
      <Lathe pts={pts} m={m} />
      <Bore r={0.78} depth={2.12} pos={[0, 1.06, 0]} />
      {/* 단자함 */}
      <Extrude shape={rectShape(0.6, 0.7, 0.05)} depth={0.4} m={m} pos={[0, 1.2, 0.98]} />
    </group>
  );
}

function Tube({ m }: { m: THREE.Material }) {
  // 광학 경통 · 튜브 (단차 · 플랜지)
  const pts: [number, number][] = [[0.42, 0], [0.62, 0], [0.62, 0.18], [0.5, 0.2], [0.5, 1.6], [0.58, 1.62], [0.58, 1.85], [0.5, 1.87], [0.5, 2.6], [0.66, 2.62], [0.66, 2.8], [0.42, 2.8]];
  return (
    <group rotation={[0, 0, Math.PI / 2]} position={[1.4, 0, 0]}>
      <Lathe pts={pts} m={m} />
      <Bore r={0.42} depth={2.8} pos={[0, 1.4, 0]} />
    </group>
  );
}

function Caps({ m }: { m: THREE.Material }) {
  // 소형 정밀 부품 — 일자 홈 캡 (노브)
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.absarc(0, 0, 0.42, 0, Math.PI * 2, false);
    return s;
  }, []);
  const pts: [number, number][] = [[0, 0], [0.4, 0], [0.42, 0.04], [0.42, 0.34], [0.38, 0.4], [0.44, 0.42], [0.46, 0.46], [0.46, 0.62], [0.43, 0.66], [0, 0.66]];
  const slot = useMemo(() => {
    const s = new THREE.Shape();
    const len = 0.26;
    const r = 0.045;
    s.moveTo(-len / 2, -r);
    s.lineTo(len / 2, -r);
    s.absarc(len / 2, 0, r, -Math.PI / 2, Math.PI / 2, false);
    s.lineTo(-len / 2, r);
    s.absarc(-len / 2, 0, r, Math.PI / 2, (Math.PI * 3) / 2, false);
    return s;
  }, []);
  void shape;
  const grid = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) grid.push([(i - 1) * 1.05, (j - 1) * 1.05, (i * 3 + j) * 0.7]);
  return (
    <group position={[0, -0.33, 0]}>
      {grid.map(([x, z, a]) => (
        <group key={`${x}${z}`} position={[x, 0, z]} rotation={[0, a, 0]}>
          <Lathe pts={pts} m={m} />
          <mesh position={[0, 0.663, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <shapeGeometry args={[slot]} />
            <meshStandardMaterial color="#2f3439" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function FanShaft({ m }: { m: THREE.Material }) {
  // 팬 허브 · 축
  const blades = Array.from({ length: 7 }, (_, i) => (i / 7) * Math.PI * 2);
  return (
    <group>
      <Lathe pts={[[0, 0], [0.45, 0], [0.48, 0.04], [0.48, 0.42], [0.2, 0.46], [0, 0.46]]} m={m} pos={[0, -0.23, 0]} />
      {blades.map((a) => (
        <group key={a} rotation={[0, a, 0]}>
          <mesh position={[0.95, 0, 0]} rotation={[0.45, 0, 0]} material={m} castShadow>
            <boxGeometry args={[1.0, 0.4, 0.05]} />
          </mesh>
        </group>
      ))}
      <Lathe pts={[[0, 0], [0.12, 0], [0.12, 1.4], [0.1, 1.45], [0, 1.45]]} m={m} pos={[0, 0.2, 0]} />
    </group>
  );
}

const parts: Record<string, (p: { m: THREE.Material }) => JSX.Element> = {
  block: Block,
  plate: Plate,
  heatsink: Heatsink,
  motor: MotorHousing,
  tube: Tube,
  caps: Caps,
  fan: FanShaft,
};

function Scene() {
  const { scene, gl, camera } = useThree();
  const { metal } = useMaterials();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    camera.lookAt(...tgt);
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    setTimeout(() => ((window as unknown as { __ready: boolean }).__ready = true), 1500);
  }, [scene, gl, camera]);
  const Part = parts[part];
  return <Part m={metal} />;
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <Canvas
    shadows
    dpr={2}
    camera={{ position: cam, fov: 30, near: 0.1, far: 100 }}
    gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 }}
  >
    <ambientLight intensity={0.25} />
    <directionalLight position={[4, 8, 6]} intensity={1.6} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
    <directionalLight position={[-6, 3, -2]} intensity={0.5} />
    <Scene />
  </Canvas>,
);
