// 3D 공용 재질 · 도형 · 조명
import * as THREE from "three";
import { Environment, Lightformer } from "@react-three/drei";
import type { ReactNode } from "react";

export type V3 = [number, number, number];

/* ---------- 헤어라인(브러시드) 알루미늄 텍스처 ---------- */
let brushed: THREE.CanvasTexture | null = null;
function brushedTexture() {
  if (brushed) return brushed;
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#c4c4c4";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const y = Math.random() * 512;
    const v = 150 + Math.random() * 90;
    g.strokeStyle = `rgba(${v},${v},${v},${0.18 + Math.random() * 0.3})`;
    g.lineWidth = Math.random() * 1.4 + 0.2;
    const x = Math.random() * 512;
    g.beginPath();
    g.moveTo(x - 200, y);
    g.lineTo(x + 200 + Math.random() * 200, y + (Math.random() - 0.5) * 1.5);
    g.stroke();
  }
  brushed = new THREE.CanvasTexture(c);
  brushed.wrapS = brushed.wrapT = THREE.RepeatWrapping;
  brushed.repeat.set(2, 2);
  brushed.colorSpace = THREE.NoColorSpace;
  return brushed;
}

const cache = new Map<string, THREE.Material>();
function once<T extends THREE.Material>(key: string, make: () => T): T {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as T;
}

export const M = {
  get alu() {
    return once("alu", () => new THREE.MeshPhysicalMaterial({ color: "#d6dbe0", metalness: 0.92, roughness: 0.5, roughnessMap: brushedTexture(), clearcoat: 0.15, clearcoatRoughness: 0.4, envMapIntensity: 1.15 }));
  },
  get aluSoft() {
    return once("aluSoft", () => new THREE.MeshPhysicalMaterial({ color: "#bcc3ca", metalness: 0.9, roughness: 0.62, roughnessMap: brushedTexture(), envMapIntensity: 1 }));
  },
  get profile() {
    return once("profile", () => new THREE.MeshStandardMaterial({ color: "#b8c0c8", metalness: 0.9, roughness: 0.42, envMapIntensity: 1 }));
  },
  /* 도장 색상: 몸통 아이보리 · 문/프레임 파랑 */
  get ivory() {
    return once("ivory", () => new THREE.MeshPhysicalMaterial({ color: "#efe9d8", metalness: 0.05, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3 }));
  },
  get ivory2() {
    return once("ivory2", () => new THREE.MeshPhysicalMaterial({ color: "#e3dcc8", metalness: 0.05, roughness: 0.5, clearcoat: 0.2 }));
  },
  get blue() {
    return once("blue", () => new THREE.MeshPhysicalMaterial({ color: "#1f58c8", metalness: 0.15, roughness: 0.38, clearcoat: 0.45, clearcoatRoughness: 0.25 }));
  },
  get anodDark() {
    return once("anodDark", () => new THREE.MeshStandardMaterial({ color: "#3d434b", metalness: 0.85, roughness: 0.38 }));
  },
  get anodBlue() {
    return once("anodBlue", () => new THREE.MeshStandardMaterial({ color: "#2563d6", metalness: 0.75, roughness: 0.3 }));
  },
  get chrome() {
    return once("chrome", () => new THREE.MeshStandardMaterial({ color: "#e8ecf0", metalness: 1, roughness: 0.12 }));
  },
  get glass() {
    return once("glass", () => new THREE.MeshPhysicalMaterial({ color: "#d7e9f5", metalness: 0, roughness: 0.04, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.6 }));
  },
  get ghost() {
    return once("ghost", () => new THREE.MeshStandardMaterial({ color: "#d4dce6", metalness: 0.2, roughness: 0.3, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }));
  },
  get rubber() {
    return once("rubber", () => new THREE.MeshStandardMaterial({ color: "#1b1f24", metalness: 0, roughness: 0.85 }));
  },
  get yellow() {
    return once("yellow", () => new THREE.MeshStandardMaterial({ color: "#f2c230", metalness: 0.1, roughness: 0.5 }));
  },
  get red() {
    return once("red", () => new THREE.MeshStandardMaterial({ color: "#d8312b", metalness: 0.1, roughness: 0.4 }));
  },
  get green() {
    return once("green", () => new THREE.MeshStandardMaterial({ color: "#2bb35a", metalness: 0.1, roughness: 0.4 }));
  },
  get floor() {
    return once("floor", () => new THREE.MeshStandardMaterial({ color: "#2b3038", metalness: 0.2, roughness: 0.72 }));
  },
};

/* 원재료(광택 · 공구자국) → 샌딩 후(무광) 색 */
const RAW = new THREE.Color("#7f7a72");
const DONE = new THREE.Color("#c3c6ca");
export function partMaterial() {
  return new THREE.MeshStandardMaterial({ color: RAW.clone(), metalness: 0.9, roughness: 0.22 });
}
export function setFinish(m: THREE.MeshStandardMaterial, f: number) {
  m.color.copy(RAW).lerp(DONE, f);
  m.metalness = 0.9 - 0.45 * f;
  m.roughness = 0.22 + 0.62 * f;
}

/* ---------- 도형 ---------- */
type Common = { p?: V3; r?: V3; m?: THREE.Material; shadow?: boolean; children?: ReactNode };

export function Bx({ p = [0, 0, 0], s, r, m = M.ivory, shadow = true }: Common & { s: V3 }) {
  return (
    <mesh position={p} rotation={r} material={m} castShadow={shadow} receiveShadow>
      <boxGeometry args={s} />
    </mesh>
  );
}

export function Cy({ p = [0, 0, 0], rad, rad2, h, r, m = M.alu, seg = 32, shadow = true }: Common & { rad: number; rad2?: number; h: number; seg?: number }) {
  return (
    <mesh position={p} rotation={r} material={m} castShadow={shadow} receiveShadow>
      <cylinderGeometry args={[rad, rad2 ?? rad, h, seg]} />
    </mesh>
  );
}

/** 알루미늄 압출 프로파일 (두 점 사이) */
export function Profile({ a, b, w = 0.045, m = M.blue }: { a: V3; b: V3; w?: number; m?: THREE.Material }) {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return (
    <group position={mid} quaternion={q}>
      <mesh material={m} castShadow receiveShadow>
        <boxGeometry args={[w, len, w]} />
      </mesh>
      {/* T슬롯 홈 */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} rotation={[0, (i * Math.PI) / 2, 0]} position={[Math.sin((i * Math.PI) / 2) * w * 0.5, 0, Math.cos((i * Math.PI) / 2) * w * 0.5]} material={M.anodDark}>
          <boxGeometry args={[w * 0.22, len * 0.999, 0.002]} />
        </mesh>
      ))}
    </group>
  );
}

/** 두 점 사이 원형 파이프 */
export function Pipe({ a, b, rad = 0.05, m = M.alu }: { a: V3; b: V3; rad?: number; m?: THREE.Material }) {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return (
    <mesh position={mid} quaternion={q} material={m} castShadow>
      <cylinderGeometry args={[rad, rad, len, 24]} />
    </mesh>
  );
}

/** 관찰창 패널: 알루미늄 테두리 + 유리 (XY 평면, 두께는 z) */
export function WindowPanel({ p, w, h, r, frame = 0.06, glass = true, m = M.blue }: { p: V3; w: number; h: number; r?: V3; frame?: number; glass?: boolean; m?: THREE.Material }) {
  const t = 0.02;
  return (
    <group position={p} rotation={r}>
      <Bx p={[0, h / 2 - frame / 2, 0]} s={[w, frame, t]} m={m} />
      <Bx p={[0, -h / 2 + frame / 2, 0]} s={[w, frame, t]} m={m} />
      <Bx p={[-w / 2 + frame / 2, 0, 0]} s={[frame, h - frame * 2, t]} m={m} />
      <Bx p={[w / 2 - frame / 2, 0, 0]} s={[frame, h - frame * 2, t]} m={m} />
      {glass ? (
        <mesh material={M.glass} renderOrder={2}>
          <planeGeometry args={[w - frame * 2, h - frame * 2]} />
        </mesh>
      ) : (
        <Bx s={[w - frame * 2, h - frame * 2, t * 0.6]} m={m} />
      )}
    </group>
  );
}

/* ---------- 스튜디오 조명(네트워크 없이 반사광 생성) ---------- */
export function Studio({ intensity = 1 }: { intensity?: number }) {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={["#3a434e"]} />
      <Lightformer form="rect" intensity={1.2 * intensity} position={[0, 0, -9]} scale={[20, 8, 1]} color="#aab8c8" />
      <Lightformer form="rect" intensity={3 * intensity} position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[12, 4, 1]} />
      <Lightformer form="rect" intensity={2 * intensity} position={[-6, 2, 2]} rotation={[0, Math.PI / 2, 0]} scale={[8, 3, 1]} />
      <Lightformer form="rect" intensity={1.6 * intensity} position={[6, 2.5, -1]} rotation={[0, -Math.PI / 2, 0]} scale={[8, 2, 1]} color="#cfe4ff" />
      <Lightformer form="rect" intensity={1.2 * intensity} position={[0, 1.5, 7]} scale={[10, 1.5, 1]} />
      <Lightformer form="ring" intensity={2 * intensity} position={[3, 4, -5]} scale={2} color="#9cc7ff" />
    </Environment>
  );
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const ease = (v: number) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};
/** t가 [a,b] 사이에서 0→1 */
export const span = (t: number, a: number, b: number) => ease((t - a) / (b - a));
/** [a,b] 동안 1, 앞뒤 f초 페이드 */
export const win = (t: number, a: number, b: number, f = 0.3) => Math.min(span(t, a, a + f), 1 - span(t, b - f, b));
