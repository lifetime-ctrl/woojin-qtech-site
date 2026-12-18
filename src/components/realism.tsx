// 3D 장비를 실제 기계처럼 보이게 하는 공통 요소: 스튜디오 반사 환경, 분체도장 질감, 각진 모서리선
import { Edges } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** 공장 조명처럼 부드러운 반사를 만드는 환경맵 (외부 HDR 없이 생성) */
export function StudioEnvironment({ intensity = 0.55 }: { intensity?: number }) {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    (scene as unknown as { environmentIntensity: number }).environmentIntensity = intensity;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.0;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, intensity]);
  return null;
}

let paintNormal: THREE.Texture | null = null;
/** 분체도장(오렌지필) 특유의 미세한 요철 노멀맵 */
export function getPaintNormal() {
  if (paintNormal || typeof document === "undefined") return paintNormal;
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  let s = 12345;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  // 저주파 + 고주파 혼합
  const low = Array.from({ length: (size / 8) * (size / 8) }, () => rnd());
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const l = low[Math.floor(y / 8) * (size / 8) + Math.floor(x / 8)];
      const n = (rnd() - 0.5) * 0.6 + (l - 0.5) * 0.4;
      const i = (y * size + x) * 4;
      img.data[i] = 128 + n * 90;
      img.data[i + 1] = 128 + (rnd() - 0.5) * 60 + (l - 0.5) * 30;
      img.data[i + 2] = 255;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  paintNormal = new THREE.CanvasTexture(c);
  paintNormal.wrapS = paintNormal.wrapT = THREE.RepeatWrapping;
  paintNormal.repeat.set(3, 3);
  return paintNormal;
}

/** 판금 모서리 윤곽선 */
export function SheetEdges({ dark = false, threshold = 20 }: { dark?: boolean; threshold?: number }) {
  return (
    <Edges
      threshold={threshold}
      color={dark ? "#0d1219" : "#6f7781"}
      transparent
      opacity={dark ? 0.55 : 0.42}
    />
  );
}

/** 재질 종류 판별: 금속(스테인리스)·도장면·유리 */
export function materialProps(color: string, metalness: number, roughness: number) {
  const isMetal = metalness >= 0.5;
  if (isMetal) {
    return { color, metalness: Math.min(1, metalness + 0.15), roughness: Math.max(0.22, roughness * 0.9) };
  }
  return {
    color,
    metalness: 0.02,
    roughness: Math.max(0.55, roughness + 0.12),
    normalMap: getPaintNormal() ?? undefined,
    normalScale: new THREE.Vector2(0.12, 0.12),
  };
}
