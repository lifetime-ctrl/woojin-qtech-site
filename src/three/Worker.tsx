// 가상 작업자 — 안전모 · 보안경 · 작업복 · 장갑
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { partMaterial, setFinish } from "./kit";

export type WorkerState = {
  x: number;
  z: number;
  yaw: number;
  walk: number; // 0~1 걷는 정도
  phase: number; // 걸음 위상
  reach: number; // 0~1 앞으로 뻗어 집기/놓기
  carry: number; // 0~1 들고 다니기
  press: number; // 0~1 버튼 누르기(오른팔)
  look: number; // 고개 숙임
  holding: boolean;
  holdFinish: number; // 들고 있는 부품 0=원재료 1=샌딩 완료
};

export const newWorkerState = (): WorkerState => ({ x: 0, z: 1.5, yaw: Math.PI, walk: 0, phase: 0, reach: 0, carry: 0, press: 0, look: 0, holding: false, holdFinish: 0 });

/** 키프레임: 위치/바라보는 방향, 그 사이를 걸어서 이동 */
export type Key = { t: number; x: number; z: number; face?: number };
export type Act = { a: number; b: number; kind: "reach" | "press" | "carry" | "look"; finish?: number };

export function poseAt(t: number, keys: Key[], acts: Act[], st: WorkerState) {
  let i = 0;
  while (i < keys.length - 1 && keys[i + 1].t <= t) i++;
  const k0 = keys[i];
  const k1 = keys[Math.min(i + 1, keys.length - 1)];
  const moving = k1 !== k0 && (k1.x !== k0.x || k1.z !== k0.z) && t < k1.t;
  if (moving) {
    const u = (t - k0.t) / (k1.t - k0.t);
    const s = u * u * (3 - 2 * u);
    st.x = k0.x + (k1.x - k0.x) * s;
    st.z = k0.z + (k1.z - k0.z) * s;
    const dist = Math.hypot(k1.x - k0.x, k1.z - k0.z) * s;
    st.phase = dist * 9;
    st.walk = Math.min(1, Math.sin(Math.PI * u) * 2.2);
    const targetYaw = Math.atan2(k1.x - k0.x, k1.z - k0.z);
    st.yaw = lerpAngle(st.yaw, targetYaw, 0.2);
  } else {
    const k = t >= k1.t ? k1 : k0;
    st.x = k.x;
    st.z = k.z;
    st.walk = 0;
    if (k.face !== undefined) st.yaw = lerpAngle(st.yaw, k.face, 0.15);
  }
  st.reach = st.press = st.carry = st.look = 0;
  st.holding = false;
  for (const a of acts) {
    if (t < a.a || t > a.b) continue;
    const e = Math.min(1, (t - a.a) / 0.35, (a.b - t) / 0.35);
    if (a.kind === "carry") {
      st.carry = Math.max(st.carry, Math.min(1, (t - a.a) / 0.25, (a.b - t) / 0.25 + 1));
      st.holding = true;
      st.holdFinish = a.finish ?? 0;
    } else if (a.kind === "reach") st.reach = Math.max(st.reach, e);
    else if (a.kind === "press") st.press = Math.max(st.press, e);
    else st.look = Math.max(st.look, e);
  }
}

function lerpAngle(a: number, b: number, k: number) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * k;
}

const mat = (c: string, r = 0.75, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });

export default function Worker({ state }: { state: React.MutableRefObject<WorkerState> }) {
  const root = useRef<THREE.Group>(null!);
  const torso = useRef<THREE.Group>(null!);
  const head = useRef<THREE.Group>(null!);
  const legL = useRef<THREE.Group>(null!);
  const legR = useRef<THREE.Group>(null!);
  const kneeL = useRef<THREE.Group>(null!);
  const kneeR = useRef<THREE.Group>(null!);
  const armL = useRef<THREE.Group>(null!);
  const armR = useRef<THREE.Group>(null!);
  const elbL = useRef<THREE.Group>(null!);
  const elbR = useRef<THREE.Group>(null!);
  const held = useRef<THREE.Mesh>(null!);

  const m = useMemo(
    () => ({
      jacket: mat("#24364f"),
      pants: mat("#1c2533"),
      vest: mat("#ff7a1a", 0.6),
      reflect: mat("#e8eef2", 0.3, 0.4),
      skin: mat("#e2b796", 0.6),
      hat: mat("#f4c21b", 0.35),
      glove: mat("#3a3f46", 0.9),
      boot: mat("#15181c", 0.6),
      lens: new THREE.MeshStandardMaterial({ color: "#2a3b4c", roughness: 0.05, metalness: 0.6 }),
      part: partMaterial(),
    }),
    [],
  );

  useFrame(() => {
    const s = state.current;
    root.current.position.set(s.x, 0, s.z);
    root.current.rotation.y = s.yaw;
    const sw = Math.sin(s.phase) * 0.55 * s.walk;
    legL.current.rotation.x = -sw;
    legR.current.rotation.x = sw;
    kneeL.current.rotation.x = Math.max(0, Math.sin(s.phase + Math.PI)) * 0.8 * s.walk + 0.05;
    kneeR.current.rotation.x = Math.max(0, Math.sin(s.phase)) * 0.8 * s.walk + 0.05;
    root.current.position.y = Math.abs(Math.cos(s.phase)) * 0.025 * s.walk;

    const bend = s.reach * 0.42 + s.press * 0.08;
    torso.current.rotation.x = bend;
    head.current.rotation.x = s.look * 0.35 + s.reach * 0.25;

    // 기본 팔 흔들기
    let lS = sw * 0.7, lE = -0.18, rS = -sw * 0.7, rE = -0.18;
    const mix = (a: number, b: number, k: number) => a + (b - a) * k;
    lS = mix(lS, -0.75, s.carry); lE = mix(lE, -1.1, s.carry);
    rS = mix(rS, -0.75, s.carry); rE = mix(rE, -1.1, s.carry);
    lS = mix(lS, -1.05, s.reach); lE = mix(lE, -0.35, s.reach);
    rS = mix(rS, -1.05, s.reach); rE = mix(rE, -0.35, s.reach);
    rS = mix(rS, -1.35, s.press); rE = mix(rE, -0.25, s.press);
    armL.current.rotation.x = lS;
    elbL.current.rotation.x = lE;
    armR.current.rotation.x = rS;
    elbR.current.rotation.x = rE;
    armL.current.rotation.z = 0.08 + s.carry * 0.18 + s.reach * 0.15;
    armR.current.rotation.z = -0.08 - s.carry * 0.18 - s.reach * 0.15;

    held.current.visible = s.holding;
    if (s.holding) setFinish(m.part, s.holdFinish);
    // 들고 있는 부품: 양손 사이
    const reachK = s.reach;
    held.current.position.set(0, 1.0 + s.carry * 0.08 - reachK * 0.12, 0.3 + reachK * 0.2);
  });

  const C = ({ r, h, mm, p = [0, 0, 0] as [number, number, number] }: { r: number; h: number; mm: THREE.Material; p?: [number, number, number] }) => (
    <mesh position={p} material={mm} castShadow>
      <capsuleGeometry args={[r, h, 6, 14]} />
    </mesh>
  );

  return (
    <group ref={root}>
      {/* 다리 */}
      {[
        [legL, kneeL, -0.1],
        [legR, kneeR, 0.1],
      ].map(([leg, knee, x], i) => (
        <group key={i} ref={leg as React.RefObject<THREE.Group>} position={[x as number, 0.94, 0]}>
          <C r={0.075} h={0.32} mm={m.pants} p={[0, -0.22, 0]} />
          <group ref={knee as React.RefObject<THREE.Group>} position={[0, -0.45, 0]}>
            <C r={0.065} h={0.3} mm={m.pants} p={[0, -0.21, 0]} />
            <mesh position={[0, -0.44, 0.05]} material={m.boot} castShadow>
              <boxGeometry args={[0.12, 0.09, 0.27]} />
            </mesh>
          </group>
        </group>
      ))}
      {/* 몸통 */}
      <group ref={torso} position={[0, 0.94, 0]}>
        <mesh position={[0, 0.06, 0]} material={m.pants} castShadow>
          <boxGeometry args={[0.34, 0.14, 0.2]} />
        </mesh>
        <C r={0.17} h={0.3} mm={m.jacket} p={[0, 0.33, 0]} />
        {/* 안전 조끼 */}
        <mesh position={[0, 0.33, 0]} material={m.vest} castShadow>
          <cylinderGeometry args={[0.185, 0.18, 0.4, 20, 1, true]} />
        </mesh>
        {[0.25, 0.4].map((y) => (
          <mesh key={y} position={[0, y, 0]} material={m.reflect}>
            <cylinderGeometry args={[0.188, 0.188, 0.025, 20, 1, true]} />
          </mesh>
        ))}
        {/* 머리 */}
        <group ref={head} position={[0, 0.66, 0]}>
          <mesh position={[0, -0.06, 0]} material={m.skin}>
            <cylinderGeometry args={[0.045, 0.05, 0.08, 12]} />
          </mesh>
          <mesh position={[0, 0.06, 0]} material={m.skin} castShadow>
            <sphereGeometry args={[0.105, 24, 18]} />
          </mesh>
          <mesh position={[0, 0.075, 0.085]} material={m.lens}>
            <boxGeometry args={[0.17, 0.04, 0.04]} />
          </mesh>
          {/* 안전모 */}
          <mesh position={[0, 0.11, 0]} material={m.hat} castShadow>
            <sphereGeometry args={[0.125, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
          <mesh position={[0, 0.11, 0.03]} material={m.hat}>
            <cylinderGeometry args={[0.15, 0.15, 0.012, 24]} />
          </mesh>
        </group>
        {/* 팔 */}
        {[
          [armL, elbL, -0.23],
          [armR, elbR, 0.23],
        ].map(([arm, elb, x], i) => (
          <group key={i} ref={arm as React.RefObject<THREE.Group>} position={[x as number, 0.53, 0]}>
            <C r={0.058} h={0.2} mm={m.jacket} p={[0, -0.15, 0]} />
            <group ref={elb as React.RefObject<THREE.Group>} position={[0, -0.3, 0]}>
              <C r={0.05} h={0.18} mm={m.jacket} p={[0, -0.13, 0]} />
              <mesh position={[0, -0.3, 0]} material={m.glove} castShadow>
                <sphereGeometry args={[0.055, 14, 10]} />
              </mesh>
            </group>
          </group>
        ))}
      </group>
      {/* 들고 있는 부품 */}
      <mesh ref={held} material={m.part} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 0.1, 28]} />
      </mesh>
    </group>
  );
}
