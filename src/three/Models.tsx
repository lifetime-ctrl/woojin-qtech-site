// 제품별 3D 모델 (메인 볼 · 제품소개에서 사용)
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Bx, Cy, M, Pipe, Profile, WindowPanel, partMaterial, setFinish, span } from "./kit";
import IndexMachine, { type SimClock } from "./IndexMachine";
import ConveyorMachine from "./ConveyorMachine";
import type { ModelKind } from "../data/products";

function useLocalClock() {
  const c = useRef<SimClock>({ t: 4, speed: 1, playing: true });
  useFrame((_, dt) => (c.current.t += Math.min(dt, 0.05)));
  return c;
}

/* 방전침 가공기 */
function NeedleGrinder() {
  const wheel = useRef<THREE.Group>(null!);
  const collet = useRef<THREE.Group>(null!);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    wheel.current.rotation.x += 0.35;
    collet.current.position.x = -0.12 + Math.sin(t * 0.9) * 0.05;
    collet.current.rotation.x = t * 6;
  });
  return (
    <group>
      {[[-0.45, -0.3], [0.45, -0.3], [-0.45, 0.3], [0.45, 0.3]].map(([x, z], i) => (
        <Cy key={i} p={[x, 0.04, z]} rad={0.04} h={0.08} m={M.rubber} />
      ))}
      <Bx p={[0, 0.48, 0]} s={[1.05, 0.8, 0.72]} m={M.alu} />
      <WindowPanel p={[-0.24, 0.5, 0.362]} w={0.46} h={0.62} glass={false} m={M.aluSoft} />
      <WindowPanel p={[0.25, 0.5, 0.362]} w={0.46} h={0.62} glass={false} m={M.aluSoft} />
      <Bx p={[0, 0.9, 0]} s={[1.1, 0.04, 0.76]} m={M.anodDark} />
      {/* 스핀들 헤드 */}
      <group position={[-0.25, 1.08, 0.05]}>
        <Bx s={[0.34, 0.26, 0.26]} m={M.anodBlue} />
        <group ref={collet}>
          <Cy p={[0.24, 0, 0]} rad={0.05} rad2={0.035} h={0.16} r={[0, 0, Math.PI / 2]} m={M.chrome} />
          <Cy p={[0.4, 0, 0]} rad={0.006} rad2={0.006} h={0.18} r={[0, 0, Math.PI / 2]} m={M.chrome} />
        </group>
      </group>
      {/* 다이아몬드 휠 */}
      <group position={[0.3, 1.08, 0.05]}>
        <Bx p={[0.15, -0.02, 0]} s={[0.22, 0.24, 0.26]} m={M.anodBlue} />
        <group ref={wheel} position={[-0.03, 0, 0]}>
          <Cy rad={0.16} h={0.03} r={[0, 0, Math.PI / 2]} m={M.chrome} seg={48} />
          <Cy rad={0.165} h={0.02} r={[0, 0, Math.PI / 2]} m={M.anodDark} seg={48} />
          <Bx p={[0, 0.12, 0]} s={[0.032, 0.03, 0.02]} m={M.yellow} />
        </group>
        <Bx p={[-0.03, 0.2, 0]} s={[0.08, 0.06, 0.08]} m={M.alu} />
      </group>
      {/* 투명 커버 */}
      <mesh position={[0, 1.18, 0.05]} material={M.glass}>
        <boxGeometry args={[1.0, 0.5, 0.6]} />
      </mesh>
      <Profile a={[0.5, 0.92, -0.25]} b={[0.5, 1.6, -0.25]} w={0.04} />
      <group position={[0.5, 1.62, -0.2]} rotation={[-0.3, -0.4, 0]}>
        <Bx s={[0.3, 0.22, 0.05]} m={M.alu} />
        <Bx p={[0, 0.01, 0.027]} s={[0.24, 0.15, 0.004]} m={M.anodBlue} />
      </group>
    </group>
  );
}

/* 오토로딩 시스템 */
function AutoLoader() {
  const carriage = useRef<THREE.Group>(null!);
  const zAxis = useRef<THREE.Group>(null!);
  const held = useRef<THREE.Mesh>(null!);
  const chain = useRef<THREE.Group>(null!);
  const mat = useMemo(() => partMaterial(), []);
  const done = useMemo(() => { const m = partMaterial(); setFinish(m, 1); return m; }, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime % 6;
    // 0 집기 위치 → 내림 → 들어올림 → 이동 → 내림 → 복귀
    const x = -0.55 + 1.1 * (span(t, 1.4, 2.6) - span(t, 4.2, 5.6));
    const down = Math.max(span(t, 0.2, 0.7) * (1 - span(t, 0.9, 1.4)), span(t, 2.7, 3.2) * (1 - span(t, 3.5, 4.0)));
    carriage.current.position.x = x;
    zAxis.current.position.y = -down * 0.3;
    held.current.visible = t > 0.8 && t < 3.4;
    chain.current.position.x = ((clock.elapsedTime * 0.06) % 0.2) - 0.1;
    setFinish(mat, 0);
  });
  return (
    <group>
      {[[-0.85, -0.4], [0.85, -0.4], [-0.85, 0.4], [0.85, 0.4]].map(([x, z], i) => (
        <Profile key={i} a={[x, 0, z]} b={[x, 1.6, z]} w={0.06} />
      ))}
      <Profile a={[-0.9, 1.6, -0.4]} b={[0.9, 1.6, -0.4]} w={0.06} />
      <Profile a={[-0.9, 1.6, 0.4]} b={[0.9, 1.6, 0.4]} w={0.06} />
      <Profile a={[-0.85, 1.6, -0.4]} b={[-0.85, 1.6, 0.4]} w={0.06} />
      <Profile a={[0.85, 1.6, -0.4]} b={[0.85, 1.6, 0.4]} w={0.06} />
      {/* X축 레일 */}
      <Bx p={[0, 1.55, 0]} s={[1.7, 0.1, 0.14]} m={M.anodDark} />
      <Bx p={[0, 1.62, 0]} s={[1.7, 0.02, 0.06]} m={M.chrome} />
      <group ref={carriage} position={[0, 1.55, 0]}>
        <Bx p={[0, 0, 0.11]} s={[0.22, 0.18, 0.08]} m={M.alu} />
        <Cy p={[0, 0.16, 0.11]} rad={0.05} h={0.14} m={M.anodBlue} />
        <group ref={zAxis}>
          <Bx p={[0, -0.32, 0.17]} s={[0.07, 0.6, 0.07]} m={M.alu} />
          <Bx p={[0, -0.64, 0.17]} s={[0.16, 0.05, 0.1]} m={M.anodBlue} />
          <Bx p={[-0.05, -0.7, 0.17]} s={[0.02, 0.08, 0.05]} m={M.chrome} />
          <Bx p={[0.05, -0.7, 0.17]} s={[0.02, 0.08, 0.05]} m={M.chrome} />
          <mesh ref={held} position={[0, -0.74, 0.17]} material={mat} castShadow>
            <cylinderGeometry args={[0.045, 0.045, 0.06, 24]} />
          </mesh>
        </group>
      </group>
      {/* 체인 컨베이어 */}
      <Bx p={[-0.55, 0.62, 0.17]} s={[0.5, 0.06, 0.28]} m={M.alu} />
      <group ref={chain}>
        {Array.from({ length: 4 }, (_, i) => (
          <mesh key={i} position={[-0.7 + i * 0.12, 0.69, 0.17]} material={mat} castShadow>
            <cylinderGeometry args={[0.045, 0.045, 0.06, 24]} />
          </mesh>
        ))}
      </group>
      <Profile a={[-0.55, 0, 0.17]} b={[-0.55, 0.6, 0.17]} w={0.05} />
      {/* 설비 투입 지그 */}
      <Bx p={[0.55, 0.45, 0.17]} s={[0.4, 0.9, 0.4]} m={M.aluSoft} />
      <Cy p={[0.55, 0.92, 0.17]} rad={0.08} h={0.04} m={M.chrome} />
      <mesh position={[0.55, 0.97, 0.17]} material={done}>
        <cylinderGeometry args={[0.045, 0.045, 0.06, 24]} />
      </mesh>
    </group>
  );
}

/* 수동 · 직압식 캐비닛 */
function Cabinet() {
  const lamp = useRef<THREE.MeshStandardMaterial>(null!);
  useFrame(({ clock }) => (lamp.current.emissiveIntensity = 1.2 + Math.sin(clock.elapsedTime * 2) * 0.2));
  return (
    <group>
      {[[-0.45, -0.35], [0.45, -0.35], [-0.45, 0.3], [0.45, 0.3]].map(([x, z], i) => (
        <Profile key={i} a={[x, 0, z]} b={[x, 0.78, z]} w={0.05} />
      ))}
      <mesh position={[0, 0.62, -0.03]} rotation={[0, Math.PI / 4, 0]} material={M.aluSoft}>
        <cylinderGeometry args={[0.6, 0.1, 0.32, 4, 1, true]} />
      </mesh>
      <Bx p={[0, 1.15, -0.1]} s={[0.98, 0.74, 0.55]} m={M.alu} />
      {/* 경사 관찰창 */}
      <group position={[0, 1.36, 0.25]} rotation={[-0.55, 0, 0]}>
        <WindowPanel p={[0, 0, 0]} w={0.98} h={0.42} />
      </group>
      <Bx p={[0, 0.96, 0.2]} s={[0.98, 0.36, 0.02]} m={M.alu} />
      {[-0.22, 0.22].map((x) => (
        <group key={x}>
          <Cy p={[x, 0.98, 0.23]} rad={0.08} h={0.06} r={[Math.PI / 2, 0, 0]} m={M.rubber} />
          <Cy p={[x, 0.98, 0.27]} rad={0.085} h={0.02} r={[Math.PI / 2, 0, 0]} m={M.chrome} />
        </group>
      ))}
      <mesh position={[0, 1.48, -0.05]}>
        <boxGeometry args={[0.5, 0.02, 0.06]} />
        <meshStandardMaterial ref={lamp} color="#ffffff" emissive="#eaf4ff" emissiveIntensity={1.2} />
      </mesh>
      {/* 집진기 */}
      <Bx p={[0.82, 0.75, -0.15]} s={[0.4, 1.5, 0.4]} m={M.aluSoft} />
      <Cy p={[0.82, 1.56, -0.15]} rad={0.13} h={0.12} m={M.anodBlue} />
      <Pipe a={[0.48, 1.4, -0.15]} b={[0.62, 1.4, -0.15]} rad={0.06} />
      <Bx p={[0, 0.03, 0.42]} s={[0.22, 0.04, 0.16]} m={M.anodDark} />
      <Bx p={[-0.44, 1.48, 0.12]} s={[0.12, 0.18, 0.08]} m={M.anodDark} />
    </group>
  );
}

/* 샌딩 임가공 — 가공 전 / 후 부품 */
function SandingShowcase() {
  const g = useRef<THREE.Group>(null!);
  const [raw, done] = useMemo(() => {
    const a = partMaterial();
    const b = partMaterial();
    setFinish(b, 1);
    return [a, b];
  }, []);
  useFrame((_, dt) => (g.current.rotation.y += dt * 0.3));
  const Part = ({ m, x }: { m: THREE.Material; x: number }) => (
    <group position={[x, 0, 0]}>
      <mesh position={[0, 0.12, 0]} material={m} castShadow>
        <boxGeometry args={[0.5, 0.12, 0.34]} />
      </mesh>
      <mesh position={[-0.16, 0.25, 0]} material={m} castShadow>
        <boxGeometry args={[0.14, 0.16, 0.34]} />
      </mesh>
      <mesh position={[0.16, 0.25, 0]} material={m} castShadow>
        <boxGeometry args={[0.14, 0.16, 0.34]} />
      </mesh>
      <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]} material={m} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 0.36, 24]} />
      </mesh>
    </group>
  );
  return (
    <group ref={g}>
      <Cy p={[0, 0.02, 0]} rad={0.75} h={0.04} m={M.anodDark} seg={64} />
      <Part m={raw} x={-0.32} />
      <Part m={done} x={0.32} />
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0.32 + (i - 1) * 0.2, 0.06, 0.42]} material={done} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 0.08, 24]} />
        </mesh>
      ))}
    </group>
  );
}

/** 볼(구) 안에 맞게 크기 · 위치 조정된 제품 모델 */
export function ProductModel({ kind }: { kind: ModelKind }) {
  const clock = useLocalClock();
  switch (kind) {
    case "index":
      return (
        <group scale={0.44} position={[-0.2, -0.66, 0.05]}>
          <IndexMachine clock={clock} mode="lite" />
        </group>
      );
    case "conveyor":
      return (
        <group scale={0.36} position={[-0.12, -0.5, 0.1]}>
          <ConveyorMachine clock={clock} mode="lite" />
        </group>
      );
    case "needle":
      return (
        <group scale={0.82} position={[0, -0.6, 0]}>
          <NeedleGrinder />
        </group>
      );
    case "loader":
      return (
        <group scale={0.78} position={[0, -0.62, 0]}>
          <AutoLoader />
        </group>
      );
    case "cabinet":
      return (
        <group scale={0.8} position={[-0.12, -0.66, 0]}>
          <Cabinet />
        </group>
      );
    default:
      return (
        <group scale={1.05} position={[0, -0.2, 0]}>
          <SandingShowcase />
        </group>
      );
  }
}
