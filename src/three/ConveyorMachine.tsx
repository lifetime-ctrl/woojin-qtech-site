// 알루미늄 오토 컨베어 샌드블라스트 — 작업자 조작 / 기계 작동 시뮬레이션
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { Bx, Cy, M, Pipe, Profile, WindowPanel, partMaterial, setFinish, span, type V3 } from "./kit";
import { ControlPanel, NamePlate, SignalTower } from "./Panel";
import Sand, { SprayCone, type Emitter } from "./Sand";
import Flow from "./Flow";
import Worker, { newWorkerState, poseAt, type Act, type Key } from "./Worker";
import { Cart, type Mode, type SimClock } from "./IndexMachine";

const BELT = 0.85;
const X0 = -1.45;
const XEND = 1.66;
const V = 0.075; // m/s
export const CYCLE = 6;
const PLACE = 2.6;
const NOZ_X = [-0.38, 0.12];
const AIR_X = 0.5;

const partX = (k: number, t: number) => X0 + V * (t - (k * CYCLE + PLACE));
const finishAt = (x: number) => (x < -0.5 ? 0 : x < -0.18 ? 0.55 * span(x, -0.5, -0.18) : x < 0.0 ? 0.55 : x < 0.3 ? 0.55 + 0.45 * span(x, 0.0, 0.3) : 1);

export const CONVEYOR_STEPS = [
  { x: -9, t: "제품 투입", d: "작업자가 메쉬벨트 투입부에 제품을 올립니다." },
  { x: -0.75, t: "투사실 진입", d: "고무 커튼을 지나 투사실로 들어갑니다. 커튼이 연마재 비산을 막습니다." },
  { x: -0.55, t: "1차 투사", d: "오실레이터가 노즐을 좌우로 흔들며 제품 위에서 고르게 투사합니다." },
  { x: 0.0, t: "2차 투사", d: "두 번째 노즐 바가 남은 면을 마무리합니다." },
  { x: 0.38, t: "에어 블로우", d: "에어 나이프로 제품에 붙은 연마재를 털어냅니다." },
  { x: 0.75, t: "배출", d: "샌딩이 끝난 제품이 배출부로 나와 박스에 담깁니다." },
];
/** 기계 작동 모드에서 따라가는 제품 */
export function followPart(t: number) {
  const k = 7 * Math.floor((t - PLACE) / (7 * CYCLE));
  return { k, x: partX(k, t) };
}
export const conveyorStep = (x: number) => {
  let i = 0;
  CONVEYOR_STEPS.forEach((s, j) => x >= s.x && (i = j));
  return i;
};

const W0 = { x: -1.98, z: 0.78 };
const W1 = { x: -1.45, z: 0.74 };
const KEYS: Key[] = [
  { t: 0, ...W0, face: -Math.PI / 2 },
  { t: 1, ...W0, face: -Math.PI / 2 },
  { t: 2, ...W1, face: Math.PI },
  { t: 3, ...W1, face: Math.PI },
  { t: 4, ...W0, face: Math.PI },
  { t: 6, ...W0, face: -Math.PI / 2 },
];
const ACTS: Act[] = [
  { a: 0, b: 1, kind: "reach" },
  { a: 0.7, b: PLACE, kind: "carry", finish: 0 },
  { a: 2, b: 3, kind: "reach" },
  { a: 4, b: 6, kind: "look" },
];
export const CONVEYOR_OP_STEPS = [
  { a: 0, b: 1, t: "원재료 집기", d: "원재료 박스에서 제품을 하나 집습니다." },
  { a: 1, b: 2, t: "투입부로 이동", d: "컨베어 투입부 앞으로 이동합니다." },
  { a: 2, b: 3, t: "메쉬벨트에 올리기", d: "제품 간격을 맞춰 벨트 위에 올립니다." },
  { a: 3, b: 6, t: "복귀 · 상태 확인", d: "다음 제품을 준비하며 조작반과 투사 상태를 확인합니다." },
];
export const conveyorOpStep = (tau: number) => CONVEYOR_OP_STEPS.findIndex((s) => tau >= s.a && tau < s.b);

function beltTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#4a525b";
  g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "#9aa4ae";
  g.lineWidth = 5;
  for (let i = 0; i <= 128; i += 32) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke();
    g.beginPath(); g.moveTo(0, i + 16); g.lineTo(128, i + 16); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(40, 6);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Bracket({ mat }: { mat: THREE.Material }) {
  return (
    <group>
      <mesh material={mat} castShadow position={[0, 0.03, 0]}>
        <boxGeometry args={[0.16, 0.06, 0.12]} />
      </mesh>
      <mesh material={mat} castShadow position={[-0.05, 0.08, 0]}>
        <boxGeometry args={[0.05, 0.05, 0.12]} />
      </mesh>
    </group>
  );
}

export default function ConveyorMachine({ clock, mode = "operator" }: { clock: React.MutableRefObject<SimClock>; mode?: Mode }) {
  const lite = mode === "lite";
  const cut = mode === "machine";
  const POOL = 9;
  const parts = useRef<(THREE.Group | null)[]>([]);
  const mats = useMemo(() => Array.from({ length: POOL }, () => partMaterial()), []);
  const rawMat = useMemo(() => partMaterial(), []);
  const doneMat = useMemo(() => { const m = partMaterial(); setFinish(m, 1); return m; }, []);
  const binParts = useRef<(THREE.Group | null)[]>([]);
  const bars = useRef<(THREE.Group | null)[]>([]);
  const curtains = useRef<(THREE.Mesh | null)[]>([]);
  const marker = useRef<THREE.Mesh>(null!);
  const belt = useMemo(() => beltTexture(), []);
  const beltMat = useMemo(() => new THREE.MeshStandardMaterial({ map: belt, metalness: 0.7, roughness: 0.45 }), [belt]);
  const worker = useRef(newWorkerState());
  const emitters = useRef<Emitter[]>([]);

  useFrame(() => {
    const t = clock.current.t;
    belt.offset.x = -((t * V) / 3.4) * 40;
    const kLast = Math.floor((t - PLACE) / CYCLE);
    const follow = followPart(t);
    for (let i = 0; i < POOL; i++) {
      const k = kLast - i;
      const g = parts.current[i];
      if (!g) continue;
      const x = partX(k, t);
      g.visible = x <= XEND;
      g.position.x = x;
      g.position.z = ((((k % 3) + 3) % 3) - 1) * 0.07;
      setFinish(mats[i], finishAt(x));
      if (cut && k === follow.k && marker.current) marker.current.position.x = x;
    }
    if (marker.current) marker.current.visible = cut && follow.x < XEND;
    bars.current.forEach((b, i) => b && (b.position.z = Math.sin(t * 2.2 + i * 1.3) * 0.13));
    curtains.current.forEach((c, i) => c && (c.rotation.x = Math.sin(t * 4 + i) * 0.06));
    const done = (kLast % 12 + 12) % 12;
    binParts.current.forEach((g, i) => g && (g.visible = i < Math.max(3, done)));
    if (!lite) {
      const list: Emitter[] = [];
      bars.current.forEach((b, bi) => {
        const z = b ? b.position.z : 0;
        [-0.09, -0.03, 0.03, 0.09].forEach((dx) => {
          const x = NOZ_X[bi] + dx;
          list.push({ o: [x, 1.28, z], t: [x + 0.02, BELT + 0.05, z * 0.6], on: 1, rate: cut ? 120 : 80, spread: 0.08 });
        });
      });
      list.push({ o: [AIR_X, 1.15, 0], t: [AIR_X + 0.05, BELT + 0.05, 0], on: 1, rate: 50, air: true, spread: 0.4 });
      emitters.current = list;
    }
    if (mode === "operator") poseAt(t % CYCLE, KEYS, ACTS, worker.current);
  });

  const info = () => {
    const t = clock.current.t;
    return {
      title: "AUTO CONVEYOR SAND BLAST",
      status: "연속 자동 운전",
      ok: true,
      lines: [
        ["벨트 속도", `${(V * 60).toFixed(1)} m/min`],
        ["오실레이터", "ON"],
        ["처리 수량", `${860 + Math.floor((t - PLACE) / CYCLE)} EA`],
      ] as [string, string][],
      nozzles: Array.from({ length: 16 }, () => true),
    };
  };

  const legsX = [-1.6, -0.95, 0.95, 1.6];
  const flowSand: V3[] = [[0, 0.22, 0], [0, 0.22, -0.72], [0, 2.32, -0.72], [0, 2.32, -0.24], [0, 2.1, 0], [-0.1, 1.4, 0]];
  const flowDust: V3[] = [[0, 2.5, 0], [0, 2.75, 0], [0, 2.75, -1.25], [0.6, 2.75, -1.25], [0.6, 1.95, -1.25]];

  return (
    <group>
      {/* ===== 컨베어 프레임 ===== */}
      {legsX.map((x) =>
        [-0.32, 0.32].map((z) => (
          <group key={`${x}${z}`}>
            <Profile a={[x, 0, z]} b={[x, BELT - 0.06, z]} w={0.05} />
            <Bx p={[x, 0.015, z]} s={[0.1, 0.03, 0.1]} m={M.anodDark} />
          </group>
        )),
      )}
      {[-0.32, 0.32].map((z) => (
        <group key={z}>
          <Profile a={[-1.75, BELT - 0.04, z]} b={[1.75, BELT - 0.04, z]} w={0.06} />
          <Profile a={[-1.65, 0.15, z]} b={[1.65, 0.15, z]} w={0.04} />
        </group>
      ))}
      <mesh position={[0, BELT, 0]} rotation={[-Math.PI / 2, 0, 0]} material={beltMat} receiveShadow>
        <planeGeometry args={[3.4, 0.56]} />
      </mesh>
      {[-1.72, 1.72].map((x) => (
        <Cy key={x} p={[x, BELT - 0.05, 0]} rad={0.05} h={0.62} r={[Math.PI / 2, 0, 0]} m={M.chrome} />
      ))}
      <Cy p={[-1.72, BELT - 0.05, 0.37]} rad={0.07} h={0.12} r={[Math.PI / 2, 0, 0]} m={M.anodBlue} />
      {/* 배출 슈트 */}
      <Bx p={[1.92, BELT - 0.12, 0]} s={[0.3, 0.02, 0.5]} r={[0, 0, -0.5]} m={M.aluSoft} />

      {/* ===== 제품 ===== */}
      {Array.from({ length: POOL }, (_, i) => (
        <group key={i} ref={(g) => (parts.current[i] = g)} position={[0, BELT, ((i % 3) - 1) * 0.07]}>
          <Bracket mat={mats[i]} />
        </group>
      ))}
      <mesh ref={marker} position={[0, BELT + 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.13, 0.155, 40]} />
        <meshBasicMaterial color="#5fd0ff" toneMapped={false} />
      </mesh>

      {/* ===== 투사 캐비닛 ===== */}
      {/* 입구 · 출구 벽 (터널 개구부) */}
      {[-0.75, 0.75].map((x) => (
        <group key={x}>
          <Bx p={[x, 1.52, 0]} s={[0.02, 0.66, 1.1]} />
          <Bx p={[x, 0.93, 0.44]} s={[0.02, 0.5, 0.22]} />
          <Bx p={[x, 0.93, -0.44]} s={[0.02, 0.5, 0.22]} />
          {/* 고무 커튼 */}
          {Array.from({ length: 6 }, (_, i) => (
            <mesh key={i} ref={(m) => (curtains.current[(x > 0 ? 6 : 0) + i] = m)} position={[x + (x > 0 ? 0.02 : -0.02), 1.18, -0.25 + i * 0.1]} material={M.rubber}>
              <boxGeometry args={[0.006, 0.0001 + 0.3, 0.095]} />
            </mesh>
          ))}
        </group>
      ))}
      {!cut && <WindowPanel p={[0, 1.22, 0.55]} w={1.52} h={1.25} />}
      <WindowPanel p={[0, 1.22, -0.55]} w={1.52} h={1.25} glass={false} m={M.ivory} />
      {!cut && (
        <>
          <Bx p={[0, 1.86, 0]} s={[1.54, 0.03, 1.12]} m={M.ivory2} />
          <NamePlate p={[0, 1.72, 0.565]} w={0.5} h={0.1} />
        </>
      )}
      {[[-0.75, -0.55], [0.75, -0.55], [-0.75, 0.55], [0.75, 0.55]].map(([x, z], i) => (
        <Profile key={i} a={[x, 0.6, z]} b={[x, 1.87, z]} w={0.05} m={M.ivory} />
      ))}
      <Bx p={[0, 0.6, 0]} s={[1.52, 0.02, 1.1]} m={M.ivory2} />
      {/* 호퍼 · 스크류 */}
      <group position={[0, 0.4, 0]} scale={[1, 1, 0.72]}>
        <mesh rotation={[0, Math.PI / 4, 0]} material={M.ivory2} castShadow>
          <cylinderGeometry args={[1.0, 0.13, 0.4, 4, 1, true]} />
        </mesh>
      </group>
      <Pipe a={[0, 0.2, 0.05]} b={[0, 0.2, -0.75]} rad={0.07} m={M.aluSoft} />
      <Pipe a={[0, 0.16, -0.72]} b={[0, 2.36, -0.72]} rad={0.075} />
      <Pipe a={[0, 2.32, -0.76]} b={[0, 2.32, -0.2]} rad={0.07} />

      {/* 노즐 바 (오실레이터) */}
      {NOZ_X.map((x, bi) => (
        <group key={bi}>
          <Pipe a={[x - 0.15, 1.45, -0.5]} b={[x - 0.15, 1.45, 0.5]} rad={0.018} m={M.chrome} />
          <group ref={(g) => (bars.current[bi] = g)}>
            <Bx p={[x, 1.38, 0]} s={[0.26, 0.04, 0.05]} m={M.anodDark} />
            {[-0.09, -0.03, 0.03, 0.09].map((dx) => (
              <Cy key={dx} p={[x + dx, 1.32, 0]} rad={0.013} rad2={0.009} h={0.08} m={M.chrome} />
            ))}
            {!lite && [-0.09, -0.03, 0.03, 0.09].map((dx) => <SprayCone key={`s${dx}`} o={[x + dx, 1.28, 0]} t={[x + dx + 0.02, BELT + 0.04, 0]} on={() => 1} r={0.06} />)}
          </group>
        </group>
      ))}
      <Bx p={[AIR_X, 1.18, 0]} s={[0.05, 0.04, 0.5]} m={M.chrome} />

      {/* 사이클론 · 집진기 */}
      <Cy p={[0, 1.98, 0]} rad={0.06} rad2={0.22} h={0.24} m={M.ivory} seg={40} />
      <Cy p={[0, 2.3, 0]} rad={0.22} h={0.4} m={M.ivory} seg={40} />
      <Pipe a={[0, 2.5, 0]} b={[0, 2.75, 0]} rad={0.08} />
      <Pipe a={[0, 2.75, 0.05]} b={[0, 2.75, -1.3]} rad={0.08} />
      <Pipe a={[-0.05, 2.75, -1.25]} b={[0.65, 2.75, -1.25]} rad={0.08} />
      <Pipe a={[0.6, 2.8, -1.25]} b={[0.6, 2.0, -1.25]} rad={0.08} />
      <Bx p={[0.6, 1.0, -1.25]} s={[0.62, 1.6, 0.62]} m={M.ivory} />
      <Cy p={[0.6, 1.9, -1.25]} rad={0.2} h={0.2} m={M.anodBlue} />

      <ControlPanel p={[1.12, 0, 0.82]} ry={-0.35} info={info} />
      <SignalTower p={[0.66, 1.88, 0.45]} state={() => ({ r: 0, y: 0, g: 1 })} />

      {/* 배출 박스 */}
      <group position={[2.22, 0, 0]}>
        <Bx p={[0, 0.2, 0]} s={[0.5, 0.4, 0.55]} m={M.anodBlue} />
        <Bx p={[0, 0.41, 0]} s={[0.46, 0.02, 0.51]} m={M.anodDark} />
        {Array.from({ length: 12 }, (_, i) => (
          <group key={i} ref={(g) => (binParts.current[i] = g)} position={[((i % 3) - 1) * 0.14, 0.42 + Math.floor(i / 9) * 0.07, (Math.floor(i / 3) % 3 - 1) * 0.15]}>
            <Bracket mat={doneMat} />
          </group>
        ))}
      </group>

      {mode === "operator" && (
        <>
          <Worker state={worker} />
          <Cart p={[-2.38, 0, 0.78]}>
            {Array.from({ length: 6 }, (_, i) => (
              <group key={i} position={[((i % 3) - 1) * 0.15, 0, (Math.floor(i / 3) - 0.5) * 0.15]} scale={0.8}>
                <Bracket mat={rawMat} />
              </group>
            ))}
          </Cart>
        </>
      )}

      {!lite && <Sand emitters={emitters} floorY={BELT - 0.02} />}

      {cut && (
        <>
          <Flow path={flowSand} color="#ffcf6e" count={60} speed={0.45} />
          <Flow path={flowDust} color="#9fb3c8" count={30} speed={0.6} size={0.02} />
          {[
            ["투입", -1.4], ["1차 투사", NOZ_X[0]], ["2차 투사", NOZ_X[1]], ["에어 블로우", AIR_X], ["배출", 1.4],
          ].map(([l, x], i) => (
            <Html key={i} position={[x as number, i === 0 || i === 4 ? BELT + 0.35 : 1.62, 0.3]} center distanceFactor={3.2} zIndexRange={[20, 0]}>
              <div className={`sim-tag ${i >= 1 && i <= 3 ? "hot" : ""}`}>{l}</div>
            </Html>
          ))}
          <Html position={[0, 2.85, 0]} center distanceFactor={3.2} zIndexRange={[20, 0]}>
            <div className="sim-tag">사이클론 · 연마재 재사용</div>
          </Html>
          <Html position={[0.0, 0.3, -0.45]} center distanceFactor={3.2} zIndexRange={[20, 0]}>
            <div className="sim-tag">스크류 회수</div>
          </Html>
        </>
      )}
    </group>
  );
}
