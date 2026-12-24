// 조작반(HMI 터치스크린 · 버튼 · 비상정지), 시그널 타워, 명판
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Bx, Cy, M, Profile, type V3 } from "./kit";

export type HmiInfo = { title: string; status: string; ok: boolean; lines: [string, string][]; nozzles?: boolean[] };

export function useCanvasTexture(w: number, h: number) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return { c, g: c.getContext("2d")!, tex };
  }, [w, h]);
}

function drawHmi(g: CanvasRenderingContext2D, w: number, h: number, info: HmiInfo) {
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, "#0e2a4a");
  grd.addColorStop(1, "#06121f");
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#1d4f86";
  g.fillRect(0, 0, w, 44);
  g.fillStyle = "#fff";
  g.font = "bold 24px sans-serif";
  g.fillText(info.title, 16, 30);
  g.fillStyle = info.ok ? "#2fd67b" : "#ffc233";
  g.beginPath();
  g.arc(w - 30, 22, 10, 0, Math.PI * 2);
  g.fill();
  g.font = "bold 34px sans-serif";
  g.fillText(info.status, 16, 92);
  g.font = "22px sans-serif";
  info.lines.forEach(([a, b], i) => {
    g.fillStyle = "#8fb3d9";
    g.fillText(a, 16, 136 + i * 34);
    g.fillStyle = "#ffffff";
    g.fillText(b, 200, 136 + i * 34);
  });
  if (info.nozzles) {
    info.nozzles.forEach((on, i) => {
      const x = 16 + (i % 8) * 58;
      const y = h - 70 + Math.floor(i / 8) * 30;
      g.fillStyle = on ? "#2fd67b" : "#23384f";
      g.fillRect(x, y, 50, 22);
      g.fillStyle = on ? "#062" : "#6d85a0";
      g.font = "15px sans-serif";
      g.fillText(`#${i + 1}`, x + 10, y + 17);
    });
  }
}

/** 받침대에 올린 조작반 */
export function ControlPanel({ p, ry = 0, info, pressed }: { p: V3; ry?: number; info: () => HmiInfo; pressed?: () => number }) {
  const hmi = useCanvasTexture(512, 340);
  const last = useRef(-1);
  const btn = useRef<THREE.Mesh>(null!);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (t - last.current > 0.25) {
      last.current = t;
      drawHmi(hmi.g, 512, 340, info());
      hmi.tex.needsUpdate = true;
    }
    if (btn.current && pressed) btn.current.position.z = 0.075 - pressed() * 0.012;
  });
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Profile a={[0, 0, 0]} b={[0, 1.0, 0]} w={0.07} m={M.ivory} />
      <Bx p={[0, 0.01, 0]} s={[0.32, 0.02, 0.32]} m={M.anodDark} />
      <group position={[0, 1.18, 0]} rotation={[-0.35, 0, 0]}>
        <Bx s={[0.52, 0.4, 0.13]} m={M.ivory} />
        <mesh position={[0, 0.03, 0.066]}>
          <planeGeometry args={[0.36, 0.24]} />
          <meshBasicMaterial map={hmi.tex} toneMapped={false} />
        </mesh>
        <Bx p={[0, 0.03, 0.062]} s={[0.39, 0.27, 0.005]} m={M.rubber} />
        {/* 운전 · 정지 · 비상정지 */}
        <mesh ref={btn} position={[-0.15, -0.155, 0.075]} rotation={[Math.PI / 2, 0, 0]} material={M.green}>
          <cylinderGeometry args={[0.02, 0.02, 0.02, 20]} />
        </mesh>
        <Cy p={[-0.08, -0.155, 0.075]} rad={0.02} h={0.02} r={[Math.PI / 2, 0, 0]} m={M.red} />
        <Cy p={[0.16, -0.15, 0.07]} rad={0.038} h={0.01} r={[Math.PI / 2, 0, 0]} m={M.yellow} />
        <mesh position={[0.16, -0.15, 0.09]} rotation={[Math.PI / 2, 0, 0]} material={M.red}>
          <sphereGeometry args={[0.03, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
      </group>
    </group>
  );
}

/** 적 · 황 · 녹 시그널 타워 */
export function SignalTower({ p, state }: { p: V3; state: () => { r: number; y: number; g: number } }) {
  const mats = useMemo(
    () =>
      ["#ff3b30", "#ffc800", "#22d36b"].map(
        (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0, transparent: true, opacity: 0.85, roughness: 0.3 }),
      ),
    [],
  );
  useFrame(() => {
    const s = state();
    mats[0].emissiveIntensity = s.r * 2.5;
    mats[1].emissiveIntensity = s.y * 2.5;
    mats[2].emissiveIntensity = s.g * 2.5;
  });
  return (
    <group position={p}>
      <Cy p={[0, 0.06, 0]} rad={0.012} h={0.12} m={M.anodDark} />
      {mats.map((m, i) => (
        <mesh key={i} position={[0, 0.32 - i * 0.07, 0]} material={m}>
          <cylinderGeometry args={[0.035, 0.035, 0.065, 20]} />
        </mesh>
      ))}
      <Cy p={[0, 0.37, 0]} rad={0.036} h={0.02} m={M.anodDark} />
    </group>
  );
}

/** 브랜드 명판 */
export function NamePlate({ p, w = 0.7, h = 0.16, r }: { p: V3; w?: number; h?: number; r?: V3 }) {
  const t = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = Math.round((1024 * h) / w);
    const g = c.getContext("2d")!;
    g.fillStyle = "#11161c";
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#e9eef3";
    g.font = `800 ${c.height * 0.5}px sans-serif`;
    g.textBaseline = "middle";
    g.fillText("WOOJIN Q&T", c.height * 0.4, c.height * 0.52);
    g.fillStyle = "#3b8bff";
    g.fillRect(c.width - c.height * 1.1, c.height * 0.3, c.height * 0.7, c.height * 0.4);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [w, h]);
  return (
    <mesh position={p} rotation={r}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={t} metalness={0.4} roughness={0.35} />
    </mesh>
  );
}
