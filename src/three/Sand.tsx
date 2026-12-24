// 연마재 분사 입자 — 노즐에서 제품으로 날아가 부딪힌 뒤 아래로 떨어짐
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { V3 } from "./kit";

export type Emitter = { o: V3; t: V3; on: number; rate?: number; spread?: number; air?: boolean };

const N = 2600;

const vert = /* glsl */ `
attribute float alpha;
attribute float size;
uniform float uScale;
varying float vA;
void main(){
  vA = alpha;
  vec4 mv = modelViewMatrix * vec4(position,1.0);
  gl_PointSize = size * uScale / -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const frag = /* glsl */ `
uniform vec3 color;
varying float vA;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if(d>0.5) discard;
  gl_FragColor = vec4(color, vA * smoothstep(0.5,0.1,d));
}`;

export default function Sand({ emitters, floorY = 0.4, color = "#ffcf73", scale = 1 }: { emitters: React.MutableRefObject<Emitter[]>; floorY?: number; color?: string; scale?: number }) {
  const pts = useRef<THREE.Points>(null!);
  const data = useMemo(() => {
    const pos = new Float32Array(N * 3);
    const vel = new Float32Array(N * 3);
    const life = new Float32Array(N);
    const max = new Float32Array(N);
    const kind = new Uint8Array(N); // 0 없음 1 분사 2 낙하 3 에어
    const alpha = new Float32Array(N);
    const size = new Float32Array(N);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute("alpha", new THREE.BufferAttribute(alpha, 1).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute("size", new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);
    const mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, uniforms: { color: { value: new THREE.Color(color) }, uScale: { value: 800 } } });
    return { pos, vel, life, max, kind, alpha, size, geo, mat, cursor: 0, acc: [] as number[] };
  }, [color]);

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const d = data;
    const cam = state.camera as THREE.PerspectiveCamera;
    d.mat.uniforms.uScale.value = (state.size.height * state.gl.getPixelRatio()) / (2 * Math.tan(((cam.fov ?? 40) * Math.PI) / 360));
    const em = emitters.current;
    // 생성
    em.forEach((e, ei) => {
      if (e.on <= 0) return;
      d.acc[ei] = (d.acc[ei] ?? 0) + (e.rate ?? 260) * e.on * dt;
      while (d.acc[ei] >= 1) {
        d.acc[ei] -= 1;
        const i = d.cursor;
        d.cursor = (d.cursor + 1) % N;
        const sp = e.spread ?? 0.06;
        const tx = e.t[0] + (Math.random() - 0.5) * sp, ty = e.t[1] + (Math.random() - 0.5) * sp, tz = e.t[2] + (Math.random() - 0.5) * sp;
        const dx = tx - e.o[0], dy = ty - e.o[1], dz = tz - e.o[2];
        const dist = Math.hypot(dx, dy, dz);
        const speed = (e.air ? 3 : 7) * scale;
        d.pos[i * 3] = e.o[0];
        d.pos[i * 3 + 1] = e.o[1];
        d.pos[i * 3 + 2] = e.o[2];
        d.vel[i * 3] = (dx / dist) * speed;
        d.vel[i * 3 + 1] = (dy / dist) * speed;
        d.vel[i * 3 + 2] = (dz / dist) * speed;
        d.life[i] = 0;
        d.max[i] = dist / speed;
        d.kind[i] = e.air ? 3 : 1;
        d.size[i] = (e.air ? 0.06 : 0.017) * scale;
      }
    });
    // 갱신
    for (let i = 0; i < N; i++) {
      const k = d.kind[i];
      if (!k) {
        d.alpha[i] = 0;
        continue;
      }
      d.life[i] += dt;
      const j = i * 3;
      if (k === 1 && d.life[i] >= d.max[i]) {
        // 부딪힘 → 튕겨서 떨어짐
        d.kind[i] = 2;
        d.life[i] = 0;
        d.max[i] = 0.9 + Math.random() * 0.4;
        d.vel[j] = -d.vel[j] * 0.08 + (Math.random() - 0.5) * 0.9 * scale;
        d.vel[j + 1] = Math.random() * 0.6 * scale;
        d.vel[j + 2] = -d.vel[j + 2] * 0.08 + (Math.random() - 0.5) * 0.9 * scale;
      }
      if (d.kind[i] === 2) d.vel[j + 1] -= 9.8 * scale * dt;
      d.pos[j] += d.vel[j] * dt;
      d.pos[j + 1] += d.vel[j + 1] * dt;
      d.pos[j + 2] += d.vel[j + 2] * dt;
      if (d.kind[i] === 2 && d.pos[j + 1] < floorY) d.life[i] = d.max[i];
      const u = d.life[i] / d.max[i];
      if (u >= 1 && d.kind[i] !== 1) {
        d.kind[i] = 0;
        d.alpha[i] = 0;
        continue;
      }
      d.alpha[i] = d.kind[i] === 1 ? 0.85 : d.kind[i] === 3 ? 0.12 * (1 - u) : 0.7 * (1 - u);
      if (d.kind[i] === 3) d.size[i] = (0.06 + u * 0.14) * scale;
    }
    d.geo.attributes.position.needsUpdate = true;
    d.geo.attributes.alpha.needsUpdate = true;
    d.geo.attributes.size.needsUpdate = true;
  });

  return <points ref={pts} geometry={data.geo} material={data.mat} frustumCulled={false} />;
}

/** 노즐 → 제품 분사 원뿔 (빛나는 반투명) */
export function SprayCone({ o, t, on, r = 0.045 }: { o: V3; t: V3; on: () => number; r?: number }) {
  const ref = useRef<THREE.Mesh>(null!);
  const { mat, pos, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...o);
    const b = new THREE.Vector3(...t);
    const len = a.distanceTo(b);
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), b.clone().sub(a).normalize());
    const mat = new THREE.MeshBasicMaterial({ color: "#ffc766", transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    return { mat, pos: a.clone().add(b).multiplyScalar(0.5), quat, len };
  }, [o, t]);
  useFrame(({ clock }) => {
    const v = on();
    ref.current.visible = v > 0.01;
    mat.opacity = v * (0.22 + Math.sin(clock.elapsedTime * 40 + o[0] * 10) * 0.06);
  });
  return (
    <mesh ref={ref} position={pos} quaternion={quat} material={mat}>
      <cylinderGeometry args={[0.006, r, len, 16, 1, true]} />
    </mesh>
  );
}
