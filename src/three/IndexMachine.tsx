// 알루미늄 오토 인덱스 샌드블라스트 — 작업자 조작 / 기계 작동 시뮬레이션
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { Bx, Cy, M, Pipe, Profile, WindowPanel, partMaterial, setFinish, span, type V3 } from "./kit";
import { ControlPanel, NamePlate, SignalTower } from "./Panel";
import Sand, { SprayCone, type Emitter } from "./Sand";
import Flow from "./Flow";
import Worker, { newWorkerState, poseAt, type Act, type Key } from "./Worker";

export type SimClock = { t: number; speed: number; playing: boolean; tact?: number };
export type Mode = "operator" | "machine" | "lite";

export const TACT = 18; // 사용 설명서 기준 택트
export const TACT_OPTIONS = [5, 10, 18];
const TABLE_Y = 0.95;
const R_PART = 0.52;
const deg = Math.PI / 180;
const posAngle = (p: number) => (-30 - 60 * p) * deg;
const at = (p: number, r = R_PART, y = TABLE_Y): V3 => [r * Math.sin(posAngle(p)), y, r * Math.cos(posAngle(p))];

/**
 * 택트 T초 한 사이클의 시간표.
 * 0 ~ I: 도어 상승 → 60° 인덱스 → 도어 하강
 * I ~ T: 투사 (그동안 작업자가 한 자리에서 꺼내기 · 넣기 · 버튼)
 * 작업자가 투입 완료 버튼을 누르고, 투사가 끝나면 다음 인덱스
 */
export function indexTiming(T: number) {
  const I = Math.min(2.5, 0.3 * T);
  const W = Math.min(5, T - I - 0.25);
  const s = W / 5;
  const e = (x: number) => I + x * s;
  return {
    T, I,
    doorUp: I * 0.2, rotEnd: I * 0.8,
    blastA: I, blastB: T - 0.25,
    e,
    pick: e(0.9), drop: e(1.9), grab: e(2.9), place: e(3.9), press: e(4.75), workEnd: e(5),
  };
}
export const tactOf = (c: SimClock) => c.tact ?? 10;

export function indexSteps(T: number) {
  const m = indexTiming(T);
  return [
    { a: 0, b: m.doorUp, t: "격벽 도어 상승", d: "테이블이 돌 수 있도록 도어가 올라갑니다." },
    { a: m.doorUp, b: m.rotEnd, t: "테이블 60° 인덱스", d: "6분할 턴테이블이 한 칸 회전해 제품을 다음 스테이션으로 보냅니다." },
    { a: m.rotEnd, b: m.I, t: "격벽 도어 하강", d: "도어가 내려와 투사실을 막아 연마재가 밖으로 튀지 않습니다." },
    { a: m.I, b: m.blastB, t: "1 · 2차 투사 · 에어 블로우", d: "멀티 유니트가 제품을 돌리고, 노즐 16개가 전체 면을 고르게 투사합니다. 다음 칸에서는 에어로 잔여 연마재를 털어냅니다." },
    { a: m.blastB, b: T, t: "투사 정지 · 다음 인덱스", d: "투입 완료 버튼 신호가 들어와 있으면 바로 다음 인덱스로 넘어갑니다." },
  ];
}
export function operatorSteps(T: number) {
  const m = indexTiming(T);
  return [
    { a: 0, b: m.I, t: "인덱스 확인", d: "테이블이 한 칸 돌아 완성품이 앞쪽 배출 위치에 옵니다." },
    { a: m.I, b: m.e(2.1), t: "완성품 빼기 → 오른쪽", d: "제자리에서 배출 지그의 완성품을 빼서 몸만 돌려 오른쪽 트레이에 놓습니다." },
    { a: m.e(2.1), b: m.e(4.1), t: "원재료 집기 → 끼우기", d: "왼쪽 박스에서 원재료를 집어 투입 지그에 끼웁니다." },
    { a: m.e(4.1), b: m.workEnd, t: "투입 완료 버튼", d: "앞쪽 버튼을 눌러야 다음 인덱스로 넘어갑니다." },
    { a: m.workEnd, b: T, t: "투사 완료 대기", d: "투사가 끝나면 테이블이 돌고 같은 동작을 반복합니다." },
  ];
}
export const stepAt = (steps: { a: number; b: number }[], tau: number) => Math.max(0, steps.findIndex((s) => tau >= s.a && tau < s.b));

/* 작업자: 한 자리에 서서 방향만 돌림 */
const STAND = { x: 0, z: 1.14 };
const F_FRONT = Math.PI;
const F_RIGHT = Math.PI / 2; // 완성품 트레이 (+x)
const F_LEFT = -Math.PI / 2; // 원재료 박스 (-x)
const F_FR = Math.atan2(at(5)[0] - STAND.x, at(5)[2] - STAND.z);
const F_FL = Math.atan2(at(0)[0] - STAND.x, at(0)[2] - STAND.z);
function workerPlan(T: number) {
  const m = indexTiming(T);
  const e = m.e;
  const keys: Key[] = [
    { t: 0, ...STAND, face: F_FRONT },
    { t: e(0), ...STAND, face: F_FR },
    { t: e(1.1), ...STAND, face: F_RIGHT },
    { t: e(2.1), ...STAND, face: F_LEFT },
    { t: e(3.1), ...STAND, face: F_FL },
    { t: e(4.1), ...STAND, face: F_FRONT },
    { t: T, ...STAND, face: F_FRONT },
  ];
  const acts: Act[] = [
    { a: 0, b: m.I, kind: "look" },
    { a: e(0.5), b: e(1.1), kind: "reach" },
    { a: m.pick, b: m.drop, kind: "carry", finish: 1 },
    { a: e(1.5), b: e(2.1), kind: "reach" },
    { a: e(2.5), b: e(3.1), kind: "reach" },
    { a: m.grab, b: m.place, kind: "carry", finish: 0 },
    { a: e(3.5), b: e(4.1), kind: "reach" },
    { a: e(4.4), b: e(5), kind: "press" },
  ];
  return { keys, acts };
}

const STATION_LABEL = ["투입", "대기", "1차 투사", "2차 투사", "에어 블로우", "배출"];

/** 공작물: 기어 블랭크 모양 */
function PartShape({ mat }: { mat: THREE.Material }) {
  return (
    <group>
      <mesh material={mat} castShadow position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.08, 32]} />
      </mesh>
      <mesh material={mat} castShadow position={[0, 0.115, 0]}>
        <cylinderGeometry args={[0.035, 0.04, 0.05, 24]} />
      </mesh>
    </group>
  );
}

export default function IndexMachine({ clock, mode = "operator" }: { clock: React.MutableRefObject<SimClock>; mode?: Mode }) {
  const lite = mode === "lite";
  const cut = mode === "machine";
  const T = tactOf(clock.current);
  const tm = useMemo(() => indexTiming(T), [T]);
  const plan = useMemo(() => workerPlan(T), [T]);
  const table = useRef<THREE.Group>(null!);
  const slots = useRef<(THREE.Group | null)[]>([]);
  const spindles = useRef<(THREE.Group | null)[]>([]);
  const doors = useRef<(THREE.Group | null)[]>([]);
  const nozzleRefs = useRef<(THREE.Group | null)[]>([]);
  const trayParts = useRef<(THREE.Group | null)[]>([]);
  const btn = useRef<THREE.Mesh>(null!);
  const btnMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2bb35a", emissive: "#2bff6a", emissiveIntensity: 0, roughness: 0.4 }), []);
  const mats = useMemo(() => Array.from({ length: 6 }, () => partMaterial()), []);
  const trayMat = useMemo(() => { const m = partMaterial(); setFinish(m, 1); return m; }, []);
  const rawMat = useMemo(() => partMaterial(), []);
  const worker = useRef(newWorkerState());
  const emitters = useRef<Emitter[]>([]);

  // 노즐 배치 (스테이션 2 · 3 각 4개 + 에어 1개)
  const nozzles = useMemo(() => {
    const list: { st: number; o: V3; t: V3 }[] = [];
    [2, 3].forEach((st) => {
      const a = posAngle(st);
      const u = [Math.sin(a), Math.cos(a)];
      const v = [Math.cos(a), -Math.sin(a)];
      const c = at(st, R_PART, TABLE_Y + 0.09);
      [[0.25, 0.3, 0.09], [0.25, 0.3, -0.09], [-0.2, 0.34, 0.08], [-0.2, 0.34, -0.08]].forEach(([du, dy, dv]) => {
        list.push({ st, o: [c[0] + u[0] * du + v[0] * dv, c[1] + dy, c[2] + u[1] * du + v[1] * dv], t: c });
      });
    });
    return list;
  }, []);
  const airPos = at(4, R_PART, TABLE_Y + 0.42);

  const phase = () => {
    const t = clock.current.t;
    const n = Math.floor(t / T);
    return { t, n, tau: t - n * T };
  };
  const isBlast = (tau: number) => tau > tm.blastA && tau < tm.blastB;

  useFrame(() => {
    const { t, n, tau } = phase();
    const rot = span(tau, tm.doorUp, tm.rotEnd);
    table.current.rotation.y = -(n - 1 + rot) * 60 * deg;
    const blasting = isBlast(tau) ? 1 : 0;
    for (let k = 0; k < 6; k++) {
      const pos = (k + n) % 6;
      const g = slots.current[k];
      if (!g) continue;
      const show = lite ? true : !((pos === 5 && tau >= tm.pick) || (pos === 0 && tau < tm.place));
      g.visible = show;
      const f = lite
        ? pos >= 3 ? 1 : 0
        : pos <= 1 ? 0 : pos === 2 ? 0.55 * span(tau, tm.blastA, tm.blastB) : pos === 3 ? 0.55 + 0.45 * span(tau, tm.blastA, tm.blastB) : 1;
      setFinish(mats[k], f);
      const sp = spindles.current[k];
      if (sp && (pos === 2 || pos === 3)) sp.rotation.y += blasting * 0.12;
    }
    const lift = span(tau, 0, tm.doorUp) * (1 - span(tau, tm.rotEnd, tm.I));
    doors.current.forEach((d) => d && (d.position.y = TABLE_Y + 0.29 + lift * 0.5));
    nozzleRefs.current.forEach((g, i) => g && (g.position.x = Math.sin(t * 3 + i) * 0.025 * blasting));
    const done = (n % 8) + (tau > tm.drop ? 1 : 0);
    trayParts.current.forEach((g, i) => g && (g.visible = i < done));
    // 투입 완료 버튼: 눌림 + 누른 뒤 다음 인덱스까지 점등
    const down = tau > tm.press - 0.15 && tau < tm.press + 0.15 ? 1 : 0;
    if (btn.current) btn.current.position.y = 0.075 - down * 0.012;
    btnMat.emissiveIntensity = tau > tm.press ? 1.6 : 0;
    if (!lite) {
      emitters.current = nozzles
        .map((nz): Emitter => ({ o: nz.o, t: nz.t, on: blasting, rate: cut ? 220 : 150 }))
        .concat([{ o: airPos, t: at(4, R_PART, TABLE_Y + 0.1), on: blasting, rate: 60, air: true, spread: 0.2 } as Emitter]);
    }
    if (mode === "operator") poseAt(tau, plan.keys, plan.acts, worker.current);
  });

  const blastOn = () => (isBlast(phase().tau) ? 1 : 0);
  const info = () => {
    const { n, tau } = phase();
    const blasting = isBlast(tau);
    return {
      title: "AUTO INDEX SAND BLAST",
      status: tau < tm.I ? "인덱스 중" : blasting ? "자동 투사 중" : "인덱스 대기",
      ok: true,
      lines: [
        ["택트 타임", `${T.toFixed(1)} s`],
        ["사이클", `${tau.toFixed(1)} s`],
        ["투입 완료", tau > tm.press ? "ON" : "대기"],
        ["생산 수량", `${1240 + n} EA`],
      ] as [string, string][],
      nozzles: Array.from({ length: 16 }, () => blasting),
    };
  };
  const light = () => {
    const { t, tau } = phase();
    return { r: 0, y: tau > tm.I && tau < tm.press ? 0.6 + 0.4 * Math.sin(t * 6) : 0, g: 1 };
  };
  const doorAngles = [-60, 60].map((d) => d * deg);
  const flowSand: V3[] = [[0, 0.32, 0], [0, 0.32, -1.05], [0.55, 0.32, -1.05], [0.55, 2.55, -1.05], [0.55, 2.55, -0.82], [0.55, 2.45, -0.6], [0.55, 2.05, -0.6], [0.2, 1.75, -0.45]];
  const flowDust: V3[] = [[0.55, 2.7, -0.6], [0.55, 2.95, -0.6], [1.55, 2.95, -0.6], [1.55, 2.2, -0.6]];

  return (
    <group>
      {/* ===== 프레임 · 다리 ===== */}
      {[[-0.92, -0.92], [0.92, -0.92], [-0.92, 0.37], [0.92, 0.37]].map(([x, z], i) => (
        <group key={i}>
          <Profile a={[x, 0, z]} b={[x, TABLE_Y - 0.04, z]} w={0.06} />
          <Bx p={[x, 0.02, z]} s={[0.12, 0.04, 0.12]} m={M.anodDark} />
        </group>
      ))}
      <Profile a={[-0.92, 0.12, -0.92]} b={[0.92, 0.12, -0.92]} />
      <Profile a={[-0.92, 0.12, 0.37]} b={[0.92, 0.12, 0.37]} />
      <Profile a={[-0.92, 0.12, -0.92]} b={[-0.92, 0.12, 0.37]} />
      <Profile a={[0.92, 0.12, -0.92]} b={[0.92, 0.12, 0.37]} />
      <Profile a={[-0.92, TABLE_Y - 0.06, -0.92]} b={[0.92, TABLE_Y - 0.06, -0.92]} />
      <Profile a={[-0.92, TABLE_Y - 0.06, 0.37]} b={[0.92, TABLE_Y - 0.06, 0.37]} />
      {/* 앞쪽 테이블 받침 */}
      <Profile a={[-0.4, 0, 0.72]} b={[-0.4, TABLE_Y - 0.08, 0.72]} w={0.05} />
      <Profile a={[0.4, 0, 0.72]} b={[0.4, TABLE_Y - 0.08, 0.72]} w={0.05} />
      <Profile a={[-0.4, TABLE_Y - 0.1, 0.72]} b={[0.4, TABLE_Y - 0.1, 0.72]} w={0.05} />

      {/* ===== 호퍼 · 스크류 ===== */}
      <mesh position={[0, 0.63, -0.25]} rotation={[0, Math.PI / 4, 0]} material={M.ivory2} castShadow receiveShadow>
        <cylinderGeometry args={[1.0, 0.14, 0.56, 4, 1, true]} />
      </mesh>
      <Cy p={[0, 0.62, 0]} rad={0.05} h={0.66} m={M.chrome} />
      <Pipe a={[0, 0.3, -0.25]} b={[0, 0.3, -1.05]} rad={0.07} m={M.aluSoft} />
      <Pipe a={[-0.05, 0.3, -1.05]} b={[0.62, 0.3, -1.05]} rad={0.07} m={M.aluSoft} />
      <Cy p={[-0.12, 0.3, -1.05]} rad={0.09} h={0.18} r={[0, 0, Math.PI / 2]} m={M.anodBlue} />
      {/* 회수 엘리베이터 */}
      <Pipe a={[0.55, 0.3, -1.05]} b={[0.55, 2.55, -1.05]} rad={0.075} />
      <Pipe a={[0.55, 2.55, -1.08]} b={[0.55, 2.55, -0.78]} rad={0.07} />

      {/* ===== 턴테이블 (회전) ===== */}
      <group ref={table}>
        <Cy p={[0, TABLE_Y - 0.02, 0]} rad={0.79} h={0.04} m={M.anodDark} seg={64} />
        <Cy p={[0, TABLE_Y + 0.01, 0]} rad={0.8} h={0.012} m={M.alu} seg={64} />
        <Cy p={[0, TABLE_Y + 0.22, 0]} rad={0.12} h={0.44} m={M.alu} seg={40} />
        {Array.from({ length: 6 }, (_, k) => {
          const sa = (-30 - 60 * k) * deg;
          return (
            <group key={k}>
              {/* 멀티 유니트 + 제품 */}
              <group position={[R_PART * Math.sin(sa), TABLE_Y + 0.01, R_PART * Math.cos(sa)]}>
                <group ref={(g) => (spindles.current[k] = g)}>
                  <Cy p={[0, 0.02, 0]} rad={0.08} h={0.03} m={M.chrome} />
                  {[0, 1, 2].map((j) => (
                    <Bx key={j} p={[Math.sin((j * 2 * Math.PI) / 3) * 0.06, 0.04, Math.cos((j * 2 * Math.PI) / 3) * 0.06]} s={[0.02, 0.02, 0.02]} m={M.anodDark} />
                  ))}
                  <group ref={(g) => (slots.current[k] = g)} position={[0, 0.035, 0]}>
                    <PartShape mat={mats[k]} />
                  </group>
                </group>
              </group>
            </group>
          );
        })}
      </group>

      {/* ===== 격벽 도어 (상승/하강) ===== */}
      {doorAngles.map((a, i) => (
        <group key={i} ref={(g) => (doors.current[i] = g)} position={[0, TABLE_Y + 0.29, 0]}>
          <group position={[0.45 * Math.sin(a), 0, 0.45 * Math.cos(a)]} rotation={[0, a, 0]}>
            <Bx s={[0.02, 0.56, 0.68]} m={cut ? M.ghost : M.blue} shadow={!cut} />
            <mesh position={[0.012, 0.05, 0]} rotation={[0, Math.PI / 2, 0]} material={M.glass}>
              <planeGeometry args={[0.42, 0.28]} />
            </mesh>
          </group>
        </group>
      ))}
      {/* 도어 실린더 */}
      {doorAngles.map((a, i) => (
        <Cy key={i} p={[0.55 * Math.sin(a), 1.84, 0.55 * Math.cos(a)]} rad={0.03} h={0.3} m={M.chrome} />
      ))}

      {/* ===== 캐비닛 (알루미늄 패널 + 관찰창) ===== */}
      {!cut && <WindowPanel p={[-0.95, 1.5, -0.28]} w={1.34} h={1.1} r={[0, Math.PI / 2, 0]} />}
      <WindowPanel p={[0.95, 1.5, -0.28]} w={1.34} h={1.1} r={[0, Math.PI / 2, 0]} />
      <WindowPanel p={[0, 1.5, -0.95]} w={1.9} h={1.1} />
      <Bx p={[-0.81, 1.5, 0.39]} s={[0.28, 1.1, 0.02]} />
      <Bx p={[0.81, 1.5, 0.39]} s={[0.28, 1.1, 0.02]} />
      {!cut && (
        <>
          <Bx p={[0, 1.79, 0.39]} s={[1.35, 0.52, 0.02]} />
          <NamePlate p={[0, 1.86, 0.402]} w={0.62} h={0.13} />
          <Bx p={[0, 2.06, -0.28]} s={[1.94, 0.03, 1.38]} m={M.ivory2} />
          {/* 쐐기 천장 */}
          <mesh position={[0, 1.53, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M.ivory2}>
            <shapeGeometry args={[new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.69, -0.4), new THREE.Vector2(-0.69, -0.4)])]} />
          </mesh>
        </>
      )}
      {/* 모서리 프로파일 */}
      {[[-0.95, -0.95], [0.95, -0.95], [-0.95, 0.39], [0.95, 0.39]].map(([x, z], i) => (
        <Profile key={i} a={[x, TABLE_Y - 0.02, z]} b={[x, 2.07, z]} w={0.05} m={M.ivory} />
      ))}

      {/* ===== 노즐 · 오실레이터 ===== */}
      {[2, 3].map((st, si) => (
        <group key={st} ref={(g) => (nozzleRefs.current[si] = g)}>
          {nozzles.filter((n) => n.st === st).map((nz, i) => {
            const dir = new THREE.Vector3(nz.t[0] - nz.o[0], nz.t[1] - nz.o[1], nz.t[2] - nz.o[2]).normalize();
            const back: V3 = [nz.o[0] - dir.x * 0.12, nz.o[1] - dir.y * 0.12, nz.o[2] - dir.z * 0.12];
            return (
              <group key={i}>
                <Pipe a={back} b={nz.o} rad={0.014} m={M.chrome} />
                <Pipe a={back} b={[back[0], 2.05, back[2]]} rad={0.008} m={M.rubber} />
              </group>
            );
          })}
        </group>
      ))}
      <Pipe a={[airPos[0], airPos[1], airPos[2]]} b={[airPos[0], 2.05, airPos[2]]} rad={0.012} m={M.chrome} />

      {/* ===== 사이클론 · 집진기 ===== */}
      <Cy p={[0.55, 2.5, -0.6]} rad={0.22} h={0.4} m={M.ivory} seg={40} />
      <Cy p={[0.55, 2.18, -0.6]} rad={0.22} rad2={0.06} h={0.24} m={M.ivory} seg={40} />
      <Cy p={[0.55, 2.72, -0.6]} rad={0.09} h={0.06} m={M.anodDark} />
      <Pipe a={[0.55, 2.7, -0.6]} b={[0.55, 2.95, -0.6]} rad={0.08} />
      <Pipe a={[0.5, 2.95, -0.6]} b={[1.6, 2.95, -0.6]} rad={0.08} />
      <Pipe a={[1.55, 3.0, -0.6]} b={[1.55, 2.12, -0.6]} rad={0.08} />
      <Bx p={[1.55, 1.05, -0.6]} s={[0.62, 1.6, 0.62]} m={M.ivory} />
      <WindowPanel p={[1.55, 1.25, -0.285]} w={0.5} h={0.9} glass={false} m={M.blue} />
      <Cy p={[1.55, 2.0, -0.6]} rad={0.2} h={0.22} m={M.anodBlue} />
      <mesh position={[1.55, 0.18, -0.6]} rotation={[0, Math.PI / 4, 0]} material={M.ivory2}>
        <cylinderGeometry args={[0.44, 0.1, 0.25, 4]} />
      </mesh>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
        <Profile key={i} a={[1.55 + sx * 0.28, 0, -0.6 + sz * 0.28]} b={[1.55 + sx * 0.28, 0.26, -0.6 + sz * 0.28]} w={0.04} />
      ))}

      {/* ===== 조작반 · 시그널 타워 ===== */}
      <ControlPanel p={[-1.32, 0, 0.42]} ry={0.6} info={info} />
      {/* 투입 완료 버튼 (테이블 앞, 작업자 정면) */}
      <group position={[0, 0.84, 0.9]}>
        <Profile a={[0, -0.84, -0.06]} b={[0, -0.03, -0.06]} w={0.04} />
        <Bx s={[0.26, 0.1, 0.12]} m={M.yellow} />
        <mesh ref={btn} position={[-0.05, 0.075, 0]} material={btnMat}>
          <cylinderGeometry args={[0.028, 0.028, 0.03, 24]} />
        </mesh>
        <Cy p={[0.06, 0.065, 0]} rad={0.022} h={0.02} m={M.red} />
      </group>
      <SignalTower p={[-0.86, 2.08, 0.3]} state={light} />

      {/* ===== 작업자 · 원재료 박스 · 완성품 트레이 ===== */}
      {mode === "operator" && (
        <>
          <Worker state={worker} />
          <Cart p={[-0.66, 0, 1.22]} r={Math.PI / 2}>
            {Array.from({ length: 6 }, (_, i) => (
              <group key={i} position={[((i % 3) - 1) * 0.14, 0.02, (Math.floor(i / 3) - 0.5) * 0.14]}>
                <PartShape mat={rawMat} />
              </group>
            ))}
          </Cart>
          <Cart p={[0.66, 0, 1.22]} r={Math.PI / 2} label>
            {Array.from({ length: 9 }, (_, i) => (
              <group key={i} ref={(g) => (trayParts.current[i] = g)} position={[((i % 3) - 1) * 0.14, 0.02, (Math.floor(i / 3) - 1) * 0.12]}>
                <PartShape mat={trayMat} />
              </group>
            ))}
          </Cart>
        </>
      )}

      {!lite && <Sand emitters={emitters} floorY={0.5} />}
      {!lite && nozzles.map((nz, i) => <SprayCone key={i} o={nz.o} t={nz.t} on={blastOn} />)}

      {/* ===== 기계 작동 모드: 라벨 · 연마재 흐름 ===== */}
      {cut && (
        <>
          <Flow path={flowSand} color="#ffcf6e" count={70} speed={0.45} />
          <Flow path={flowDust} color="#9fb3c8" count={30} speed={0.6} size={0.02} />
          {STATION_LABEL.map((l, p) => (
            <Html key={p} position={at(p, 1.0, TABLE_Y + 0.08)} center distanceFactor={3.2} zIndexRange={[20, 0]}>
              <div className={`sim-tag ${p >= 2 && p <= 4 ? "hot" : ""}`}>{String(p + 1).padStart(2, "0")} {l}</div>
            </Html>
          ))}
          <Html position={[0.55, 3.05, -0.6]} center distanceFactor={3.2} zIndexRange={[20, 0]}>
            <div className="sim-tag">사이클론 · 연마재 재사용</div>
          </Html>
          <Html position={[1.55, 2.35, -0.25]} center distanceFactor={3.2} zIndexRange={[20, 0]}>
            <div className="sim-tag">집진기</div>
          </Html>
          <Html position={[0.1, 0.32, -0.7]} center distanceFactor={3.2} zIndexRange={[20, 0]}>
            <div className="sim-tag">스크류 회수</div>
          </Html>
        </>
      )}
    </group>
  );
}

/** 바퀴 달린 작업대 + 박스 */
export function Cart({ p, r = 0, children, label }: { p: V3; r?: number; children?: React.ReactNode; label?: boolean }) {
  const top = 0.78;
  return (
    <group position={p} rotation={[0, r, 0]}>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
        <group key={i}>
          <Profile a={[sx * 0.24, 0.06, sz * 0.2]} b={[sx * 0.24, top, sz * 0.2]} w={0.035} m={M.profile} />
          <Cy p={[sx * 0.24, 0.035, sz * 0.2]} rad={0.035} h={0.025} r={[Math.PI / 2, 0, 0]} m={M.rubber} />
        </group>
      ))}
      <Bx p={[0, top + 0.01, 0]} s={[0.56, 0.02, 0.48]} m={M.alu} />
      <Bx p={[0, 0.25, 0]} s={[0.5, 0.015, 0.42]} m={M.aluSoft} />
      <group position={[0, top + 0.02, 0]}>
        <Bx p={[0, 0.005, 0]} s={[0.48, 0.01, 0.4]} m={label ? M.anodBlue : M.anodDark} />
        <Bx p={[0, 0.04, -0.2]} s={[0.48, 0.08, 0.01]} m={label ? M.anodBlue : M.anodDark} />
        <Bx p={[0, 0.04, 0.2]} s={[0.48, 0.08, 0.01]} m={label ? M.anodBlue : M.anodDark} />
        <Bx p={[-0.24, 0.04, 0]} s={[0.01, 0.08, 0.4]} m={label ? M.anodBlue : M.anodDark} />
        <Bx p={[0.24, 0.04, 0]} s={[0.01, 0.08, 0.4]} m={label ? M.anodBlue : M.anodDark} />
        {children}
      </group>
    </group>
  );
}
