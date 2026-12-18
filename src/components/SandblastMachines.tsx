// 인덱스 · 컨베어 샌드블라스트 3D — 납품 장비 메뉴얼 사양과 실제 사진을 참고한 웹용 근사 모델
import { SheetEdges, materialProps } from "./realism";

type P3 = [number, number, number];

const S = 1.35; // m → 화면 단위
const FLOOR = -2;
const Y = (m: number) => FLOOR + m * S;

const body = "#e8e7e1";
const bodyShade = "#d9d8d1";
const doorBlue = "#1a4ab8";
const frameBlue = "#1d4aa8";
const stainless = "#c5cad0";
const dark = "#20262d";
const black = "#14181d";

function B({ p, s, c = body, m = 0.05, r = 0.6, edge = true }: { p: P3; s: P3; c?: string; m?: number; r?: number; edge?: boolean }) {
  return (
    <mesh position={[p[0] * S, Y(p[1]), p[2] * S]} castShadow receiveShadow>
      <boxGeometry args={[s[0] * S, s[1] * S, s[2] * S]} />
      <meshStandardMaterial {...materialProps(c, m, r)} />
      {edge && Math.max(...s) * S > 0.08 && <SheetEdges dark={c === black || c === dark} />}
    </mesh>
  );
}

function C({ p, rad, h, c = body, rot = [0, 0, 0], seg = 40, m = 0.05, r = 0.55, rad2 }: { p: P3; rad: number; h: number; c?: string; rot?: P3; seg?: number; m?: number; r?: number; rad2?: number }) {
  return (
    <mesh position={[p[0] * S, Y(p[1]), p[2] * S]} rotation={rot} castShadow receiveShadow>
      <cylinderGeometry args={[rad * S, (rad2 ?? rad) * S, h * S, seg]} />
      <meshStandardMaterial {...materialProps(c, m, r)} />
      {rad * S > 0.06 && <SheetEdges threshold={30} />}
    </mesh>
  );
}

/** 각진 호퍼(사각 피라미드) */
function Hopper({ p, top, bottom, h, c = body }: { p: P3; top: number; bottom: number; h: number; c?: string }) {
  return (
    <mesh position={[p[0] * S, Y(p[1]), p[2] * S]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[(top / Math.SQRT2) * S, (bottom / Math.SQRT2) * S, h * S, 4, 1]} />
      <meshStandardMaterial {...materialProps(c, 0.05, 0.6)} flatShading />
      <SheetEdges threshold={10} />
    </mesh>
  );
}

function Bolt({ p, axis = "z" }: { p: P3; axis?: "x" | "z" | "y" }) {
  const rot: P3 = axis === "z" ? [Math.PI / 2, 0, 0] : axis === "x" ? [0, 0, Math.PI / 2] : [0, 0, 0];
  return (
    <mesh position={[p[0] * S, Y(p[1]), p[2] * S]} rotation={rot}>
      <cylinderGeometry args={[0.012 * S, 0.012 * S, 0.012 * S, 6]} />
      <meshStandardMaterial color="#9aa2aa" metalness={0.8} roughness={0.3} />
    </mesh>
  );
}

/** 관찰창이 있는 파란 도어 (z+ 방향 기준, rotY로 회전) */
function Door({ p, w, h, win = 0.32, rotY = 0, latch = true }: { p: P3; w: number; h: number; win?: number; rotY?: number; latch?: boolean }) {
  return (
    <group position={[p[0] * S, Y(p[1]), p[2] * S]} rotation={[0, rotY, 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w * S, h * S, 0.025 * S]} />
        <meshStandardMaterial {...materialProps(doorBlue, 0.1, 0.42)} />
        <SheetEdges dark />
      </mesh>
      {/* 관찰창: 스테인리스 테 + 유리 */}
      <mesh position={[0, h * 0.08 * S, 0.016 * S]}>
        <boxGeometry args={[win * S, win * 0.72 * S, 0.012 * S]} />
        <meshStandardMaterial color={stainless} metalness={0.9} roughness={0.28} />
      </mesh>
      <mesh position={[0, h * 0.08 * S, 0.024 * S]}>
        <boxGeometry args={[win * 0.72 * S, win * 0.48 * S, 0.006 * S]} />
        <meshStandardMaterial color="#5c7083" metalness={0.5} roughness={0.08} />
      </mesh>
      {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sy]) => (
        <mesh key={`${sx}${sy}`} position={[sx * win * 0.42 * S, h * 0.08 * S + sy * win * 0.3 * S, 0.024 * S]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.01 * S, 0.01 * S, 0.01 * S, 6]} />
          <meshStandardMaterial color="#cfd4d9" metalness={0.9} roughness={0.3} />
        </mesh>
      ))}
      {/* 경첩 */}
      {[0.34, -0.34].map((y) => (
        <mesh key={y} position={[-w * 0.52 * S, h * y * S, 0.01 * S]}>
          <boxGeometry args={[0.035 * S, 0.09 * S, 0.03 * S]} />
          <meshStandardMaterial color={stainless} metalness={0.9} roughness={0.25} />
        </mesh>
      ))}
      {latch && (
        <mesh position={[w * 0.4 * S, 0, 0.03 * S]}>
          <boxGeometry args={[0.03 * S, 0.16 * S, 0.03 * S]} />
          <meshStandardMaterial color={stainless} metalness={0.9} roughness={0.25} />
        </mesh>
      )}
    </group>
  );
}

function StackLight({ p }: { p: P3 }) {
  return (
    <group>
      <C p={[p[0], p[1] + 0.2, p[2]]} rad={0.012} h={0.4} c={stainless} m={0.9} r={0.25} seg={12} />
      <C p={[p[0], p[1] + 0.42, p[2]]} rad={0.035} h={0.05} c="#e8e8e4" seg={20} />
      <C p={[p[0], p[1] + 0.48, p[2]]} rad={0.033} h={0.065} c="#2f9e5b" seg={20} r={0.25} />
      <C p={[p[0], p[1] + 0.545, p[2]]} rad={0.033} h={0.065} c="#e0ae32" seg={20} r={0.25} />
      <C p={[p[0], p[1] + 0.61, p[2]]} rad={0.033} h={0.065} c="#d33b37" seg={20} r={0.25} />
      <C p={[p[0], p[1] + 0.655, p[2]]} rad={0.03} h={0.025} c="#e8e8e4" seg={20} />
    </group>
  );
}

function ControlPanelBox({ p, rotY = 0, pole = true }: { p: P3; rotY?: number; pole?: boolean }) {
  return (
    <group position={[p[0] * S, 0, p[2] * S]} rotation={[0, rotY, 0]}>
      <group position={[-p[0] * S, 0, -p[2] * S]}>
        <B p={[p[0], p[1], p[2]]} s={[0.4, 0.55, 0.2]} c={body} />
        <B p={[p[0], p[1] + 0.09, p[2] + 0.101]} s={[0.28, 0.2, 0.01]} c={black} m={0.3} r={0.3} />
        <B p={[p[0], p[1] + 0.095, p[2] + 0.107]} s={[0.23, 0.15, 0.004]} c="#33485c" m={0.4} r={0.12} edge={false} />
        {["#d33b37", "#2f9e5b", "#e0ae32", "#2f56c9"].map((col, i) => (
          <C key={col} p={[p[0] - 0.105 + i * 0.07, p[1] - 0.12, p[2] + 0.11]} rad={0.018} h={0.02} c={col} rot={[Math.PI / 2, 0, 0]} seg={16} />
        ))}
        <C p={[p[0] + 0.12, p[1] - 0.2, p[2] + 0.11]} rad={0.026} h={0.03} c="#e53b5a" rot={[Math.PI / 2, 0, 0]} seg={16} />
        {pole && <B p={[p[0], (p[1] - 0.275) / 2, p[2] - 0.02]} s={[0.06, p[1] - 0.275, 0.06]} c={bodyShade} />}
        {pole && <B p={[p[0], 0.01, p[2] - 0.02]} s={[0.3, 0.02, 0.3]} c={stainless} m={0.8} r={0.3} />}
      </group>
    </group>
  );
}

/* ============================ INDEX ============================ */
export function IndexMachine() {
  const W = 1.3;
  const bodyBottom = 0.95;
  const bodyTop = 2.05;
  const bh = bodyTop - bodyBottom;
  const bodyMid = (bodyTop + bodyBottom) / 2;
  const legs: [number, number][] = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  return (
    <group>
      {/* 프레임 다리 · 브레이싱 */}
      {legs.map(([sx, sz]) => (
        <group key={`${sx}${sz}`}>
          <B p={[sx * (W / 2 - 0.05), bodyBottom / 2, sz * (W / 2 - 0.05)]} s={[0.08, bodyBottom, 0.08]} c={frameBlue} r={0.45} />
          <B p={[sx * (W / 2 - 0.05), 0.012, sz * (W / 2 - 0.05)]} s={[0.18, 0.024, 0.18]} c={stainless} m={0.7} r={0.35} />
        </group>
      ))}
      {[-1, 1].map((sz) => (
        <B key={`bx${sz}`} p={[0, 0.2, sz * (W / 2 - 0.05)]} s={[W - 0.1, 0.06, 0.06]} c={frameBlue} r={0.45} />
      ))}
      {[-1, 1].map((sx) => (
        <B key={`bz${sx}`} p={[sx * (W / 2 - 0.05), 0.2, 0]} s={[0.06, 0.06, W - 0.1]} c={frameBlue} r={0.45} />
      ))}
      <B p={[0, bodyBottom - 0.04, 0]} s={[W + 0.04, 0.08, W + 0.04]} c={frameBlue} r={0.45} />

      {/* 하부 호퍼 · 배출 */}
      <Hopper p={[0, bodyBottom - 0.3, 0]} top={1.15} bottom={0.24} h={0.52} />
      <B p={[0, 0.33, 0]} s={[0.24, 0.12, 0.24]} />
      <B p={[0.25, 0.28, -0.1]} s={[0.36, 0.22, 0.3]} c="#cfa12e" r={0.5} />
      <C p={[-0.35, 0.3, 0.15]} rad={0.07} h={0.75} rot={[0, 0, 1.2]} />
      <C p={[0.45, 0.3, -0.45]} rad={0.09} h={0.5} rot={[Math.PI / 2, 0, 0]} c="#9aa3ab" m={0.3} />

      {/* 챔버 본체 */}
      <B p={[0, bodyMid, 0]} s={[W, bh, W]} />
      {/* 프레임 띠 */}
      <B p={[0, bodyTop - 0.04, 0]} s={[W + 0.03, 0.08, W + 0.03]} />
      <B p={[0, bodyBottom + 0.035, 0]} s={[W + 0.02, 0.07, W + 0.02]} />
      {/* 정면 · 좌측 · 우측 · 후면 도어 */}
      {[0, Math.PI / 2, -Math.PI / 2, Math.PI].map((rot) => {
        const dx = Math.sin(rot);
        const dz = Math.cos(rot);
        return [-0.29, 0.29].map((o) => {
          const ox = Math.cos(rot) * o;
          const oz = -Math.sin(rot) * o;
          return (
            <Door
              key={`${rot}${o}`}
              p={[dx * (W / 2 + 0.013) + ox, bodyMid - 0.02, dz * (W / 2 + 0.013) + oz]}
              w={0.54}
              h={0.82}
              win={0.28}
              rotY={rot}
              latch={o > 0}
            />
          );
        });
      })}
      {/* 상판 */}
      <B p={[0, bodyTop + 0.03, 0]} s={[W + 0.06, 0.06, W + 0.06]} />
      {/* 상부 오실레이터 포스트 · 실린더 */}
      {[[-0.35, 0.3], [0.1, 0.42], [0.38, -0.2]].map(([x, z]) => (
        <group key={`${x}${z}`}>
          <C p={[x, bodyTop + 0.26, z]} rad={0.045} h={0.46} c="#dfe2e5" m={0.6} r={0.3} />
          <C p={[x, bodyTop + 0.5, z]} rad={0.05} h={0.03} c="#3a4048" />
        </group>
      ))}
      {[[-0.15, 0.5], [0.45, 0.15], [-0.48, -0.1]].map(([x, z]) => (
        <C key={`r${x}`} p={[x, bodyTop + 0.08, z]} rad={0.03} h={0.04} c="#c63a35" />
      ))}

      {/* 사이클론 */}
      <C p={[0, bodyTop + 0.12, 0]} rad={0.13} h={0.12} c={frameBlue} />
      <C p={[0, bodyTop + 0.38, 0]} rad={0.32} rad2={0.12} h={0.42} />
      <C p={[0, bodyTop + 0.89, 0]} rad={0.32} h={0.6} />
      <C p={[0, bodyTop + 1.21, 0]} rad={0.36} h={0.04} c={frameBlue} />
      <C p={[0, bodyTop + 1.3, 0]} rad={0.15} h={0.18} />
      {/* 흡입 덕트 Ø300 → 집진기 */}
      <C p={[0.3, bodyTop + 1.42, 0]} rad={0.15} h={0.7} rot={[0, 0, Math.PI / 2]} />
      <C p={[0.65, bodyTop + 1.42, 0]} rad={0.17} h={0.06} rot={[0, 0, Math.PI / 2]} c={bodyShade} />
      <C p={[1.0, bodyTop + 1.42, 0]} rad={0.15} h={0.74} rot={[0, 0, Math.PI / 2]} />
      <mesh position={[1.37 * S, Y(bodyTop + 1.42), 0]} castShadow>
        <sphereGeometry args={[0.15 * S, 32, 16]} />
        <meshStandardMaterial {...materialProps(body, 0.05, 0.55)} />
      </mesh>
      <C p={[1.37, (bodyTop + 1.42 + 0.75) / 2, 0]} rad={0.15} h={bodyTop + 1.42 - 0.75} />
      <C p={[1.37, 1.6, 0]} rad={0.17} h={0.06} c={bodyShade} />
      <C p={[1.37, 0.78, 0]} rad={0.17} h={0.06} c={bodyShade} />

      {/* 경광등 · 조작반 */}
      <StackLight p={[-0.55, bodyTop + 0.06, 0.55]} />
      <ControlPanelBox p={[-0.95, 1.35, 0.5]} rotY={0.25} />
      {/* 볼트 디테일 */}
      {Array.from({ length: 7 }, (_, i) => -0.6 + i * 0.2).map((x) => (
        <Bolt key={x} p={[x, bodyTop - 0.04, W / 2 + 0.017]} />
      ))}
    </group>
  );
}

/* ============================ CONVEYOR ============================ */
export function ConveyorMachine() {
  const cw = 1.2; // 챔버 폭(x)
  const cd = 1.0; // 깊이(z)
  const cBottom = 0.75;
  const cTop = 2.0;
  const bedTop = 1.0;
  const half = 2.55;
  return (
    <group>
      {/* 챔버 다리 · 하부 */}
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => (
        <group key={`${sx}${sz}`}>
          <B p={[sx * (cw / 2 - 0.04), cBottom / 2, sz * (cd / 2 - 0.04)]} s={[0.08, cBottom, 0.08]} />
          <B p={[sx * (cw / 2 - 0.04), 0.012, sz * (cd / 2 - 0.04)]} s={[0.16, 0.024, 0.16]} c={stainless} m={0.7} r={0.35} />
        </group>
      ))}
      <B p={[0, 0.15, 0]} s={[cw, 0.06, cd - 0.1]} />
      <Hopper p={[0, cBottom - 0.22, 0]} top={0.9} bottom={0.22} h={0.4} />
      <B p={[0, 0.25, 0.05]} s={[0.36, 0.18, 0.3]} c={bodyShade} />
      <C p={[0, 0.15, 0.3]} rad={0.04} h={0.2} rot={[Math.PI / 2, 0, 0]} c="#9aa3ab" m={0.4} />

      {/* 챔버 본체 */}
      <B p={[0, (cBottom + cTop) / 2, 0]} s={[cw, cTop - cBottom, cd]} />
      <B p={[0, cTop - 0.03, 0]} s={[cw + 0.03, 0.06, cd + 0.03]} />
      {/* 정면 블루 도어 2개 + 하부 셸프 */}
      {[-0.3, 0.3].map((x) => (
        <group key={x}>
          <Door p={[x, 1.42, cd / 2 + 0.013]} w={0.44} h={0.4} win={0.26} latch />
          <B p={[x, 1.12, cd / 2 + 0.05]} s={[0.5, 0.05, 0.1]} c={bodyShade} />
        </group>
      ))}
      {/* 명판 */}
      <B p={[0.42, 1.85, cd / 2 + 0.006]} s={[0.24, 0.14, 0.01]} c={black} m={0.3} r={0.3} />
      {/* 후면 도어 */}
      {[-0.3, 0.3].map((x) => (
        <Door key={`r${x}`} p={[x, 1.42, -cd / 2 - 0.013]} w={0.44} h={0.4} win={0.26} rotY={Math.PI} />
      ))}

      {/* 사이클론 스택 */}
      <C p={[-0.15, cTop + 0.08, -0.1]} rad={0.2} h={0.16} c={bodyShade} />
      <C p={[-0.15, cTop + 0.62, -0.1]} rad={0.24} h={0.95} />
      <C p={[-0.15, cTop + 1.1, -0.1]} rad={0.27} h={0.04} c={bodyShade} />
      <C p={[-0.15, cTop + 1.32, -0.1]} rad={0.24} h={0.4} />
      <C p={[-0.15, cTop + 1.53, -0.1]} rad={0.25} h={0.03} c={bodyShade} />
      <C p={[-0.32, cTop + 1.4, -0.1]} rad={0.11} h={0.25} rot={[0, 0, Math.PI / 2]} />
      {/* 상부 오실레이터 박스 */}
      <B p={[0.35, cTop + 0.12, 0.05]} s={[0.4, 0.18, 0.45]} />

      {/* 좌 · 우 컨베어 터널 */}
      {[-1, 1].map((side) => {
        const x0 = side * (cw / 2);
        const len = half - cw / 2;
        const xm = x0 + side * len / 2;
        return (
          <group key={side}>
            {/* 커버 박스 (챔버 인접 구간) */}
            <B p={[x0 + side * 0.4, bedTop + 0.22, 0]} s={[0.8, 0.36, 0.72]} />
            {/* 컨베어 베드 측판 */}
            <B p={[xm, bedTop - 0.06, 0.36]} s={[len, 0.16, 0.04]} />
            <B p={[xm, bedTop - 0.06, -0.36]} s={[len, 0.16, 0.04]} />
            {/* 메쉬 벨트 */}
            <B p={[xm + side * 0.2, bedTop - 0.005, 0]} s={[len - 0.4, 0.02, 0.66]} c="#4b5259" m={0.75} r={0.35} edge={false} />
            {Array.from({ length: 14 }, (_, i) => i).map((i) => (
              <B key={i} p={[x0 + side * (0.85 + i * ((len - 0.9) / 14)), bedTop + 0.008, 0]} s={[0.012, 0.006, 0.66]} c="#7b838b" m={0.8} r={0.3} edge={false} />
            ))}
            {/* 하부 스크류 트러프 */}
            <B p={[xm, bedTop - 0.32, 0]} s={[len, 0.3, 0.5]} c={bodyShade} />
            <C p={[xm, bedTop - 0.48, 0]} rad={0.09} h={len} rot={[0, 0, Math.PI / 2]} c={body} />
            {/* 다리 */}
            {[0.95, len - 0.05].map((d) => (
              <group key={d}>
                {[-0.3, 0.3].map((z) => (
                  <group key={z}>
                    <B p={[x0 + side * d, (bedTop - 0.5) / 2, z]} s={[0.07, bedTop - 0.5, 0.07]} />
                    <B p={[x0 + side * d, 0.012, z]} s={[0.14, 0.024, 0.14]} c={stainless} m={0.7} r={0.35} />
                  </group>
                ))}
              </group>
            ))}
            {/* 끝단 풀리 · 구동부 */}
            <C p={[x0 + side * (len - 0.02), bedTop - 0.04, 0]} rad={0.07} h={0.72} rot={[Math.PI / 2, 0, 0]} c={stainless} m={0.85} r={0.3} />
            {side > 0 && (
              <group>
                <B p={[x0 + side * (len - 0.2), bedTop - 0.12, 0.47]} s={[0.24, 0.2, 0.16]} c="#8f989f" m={0.4} r={0.4} />
                <C p={[x0 + side * (len - 0.2), bedTop - 0.12, 0.6]} rad={0.08} h={0.16} rot={[Math.PI / 2, 0, 0]} c="#7d868d" m={0.4} />
              </group>
            )}
          </group>
        );
      })}

      {/* 조작반 · 경광등 */}
      <ControlPanelBox p={[-1.05, 1.55, 0.55]} pole={false} />
      <B p={[-1.05, 1.22, 0.5]} s={[0.06, 0.12, 0.06]} c={bodyShade} />
      <StackLight p={[0.5, cTop, -0.35]} />
    </group>
  );
}
