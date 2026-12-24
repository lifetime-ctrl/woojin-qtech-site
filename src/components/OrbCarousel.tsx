// 메인 — 제품이 들어 있는 입체 유리 볼 캐러셀
import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { ProductModel } from "../three/Models";
import { products } from "../data/products";

const N = products.length;

const rimMat = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  uniforms: { c: { value: new THREE.Color("#8fd0ff") }, k: { value: 1 } },
  vertexShader: `varying vec3 vN; varying vec3 vV;
    void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform vec3 c; uniform float k; varying vec3 vN; varying vec3 vV;
    void main(){ float f = pow(1.0-abs(dot(vN,vV)), 2.6); gl_FragColor = vec4(c*f*1.4*k, f*k); }`,
});
const R = 3.3;

function Orb({ i, active, onSelect }: { i: number; active: number; onSelect: (i: number) => void }) {
  const inner = useRef<THREE.Group>(null!);
  const ring = useRef<THREE.MeshBasicMaterial>(null!);
  const shell = useRef<THREE.Group>(null!);
  const glass = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#ffffff",
        metalness: 0,
        roughness: 0,
        transmission: 1,
        thickness: 0.18,
        ior: 1.2,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        specularIntensity: 1,
        envMapIntensity: 1,
      }),
    [],
  );
  const a = (i / N) * Math.PI * 2;
  useFrame((_, dt) => {
    inner.current.rotation.y += dt * (i === active ? 0.35 : 0.15);
    const on = i === active ? 1 : 0;
    ring.current.opacity += (0.25 + on * 0.75 - ring.current.opacity) * 0.08;
    const s = shell.current.scale.x + ((i === active ? 1 : 0.78) - shell.current.scale.x) * 0.08;
    shell.current.scale.setScalar(s);
  });
  return (
    <group position={[R * Math.sin(a), 0, R * Math.cos(a)]}>
      <group ref={shell}>
        <Float speed={1.4} rotationIntensity={0.08} floatIntensity={0.35}>
          <group
            onClick={(e) => {
              e.stopPropagation();
              onSelect(i);
            }}
            onPointerOver={() => (document.body.style.cursor = "pointer")}
            onPointerOut={() => (document.body.style.cursor = "")}
          >
            <mesh material={glass}>
              <sphereGeometry args={[1.12, 64, 48]} />
            </mesh>
            <mesh material={rimMat} renderOrder={3}>
              <sphereGeometry args={[1.125, 64, 48]} />
            </mesh>
            <group ref={inner}>
              <ProductModel kind={products[i].model} />
            </group>
          </group>
        </Float>
        {/* 받침 */}
        <mesh position={[0, -1.33, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.62, 0.7, 64]} />
          <meshBasicMaterial ref={ring} color="#4fb3ff" transparent opacity={0.3} toneMapped={false} />
        </mesh>
        <mesh position={[0, -1.36, 0]}>
          <cylinderGeometry args={[0.6, 0.66, 0.05, 64]} />
          <meshStandardMaterial color="#9aa3ad" metalness={1} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}

function Ring({ active, onSelect }: { active: number; onSelect: (i: number) => void }) {
  const g = useRef<THREE.Group>(null!);
  const cur = useRef(-(active / N) * Math.PI * 2);
  const { camera, pointer, size } = useThree();
  const wide = size.width > 760;
  const look = useRef(new THREE.Vector3(0, -0.1, 1.6));
  look.current.set(wide ? -1.15 : 0, wide ? -0.05 : -0.55, 1.6);
  useFrame(() => {
    // 가장 가까운 방향으로 회전
    let target = -(active / N) * Math.PI * 2;
    while (target - cur.current > Math.PI) target -= Math.PI * 2;
    while (target - cur.current < -Math.PI) target += Math.PI * 2;
    cur.current += (target - cur.current) * 0.07;
    g.current.rotation.y = cur.current;
    camera.position.x += (pointer.x * 0.5 - camera.position.x) * 0.04;
    camera.position.y += (0.55 + pointer.y * 0.25 - camera.position.y) * 0.04;
    camera.position.z += ((wide ? 11 : 15) - camera.position.z) * 0.08;
    camera.lookAt(look.current);
  });
  return (
    <group ref={g}>
      {products.map((_, i) => (
        <Orb key={i} i={i} active={active} onSelect={onSelect} />
      ))}
    </group>
  );
}

let _glow: THREE.CanvasTexture | null = null;
function glowTex() {
  if (_glow) return _glow;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, "rgba(70,130,220,0.55)");
  r.addColorStop(0.45, "rgba(40,80,150,0.18)");
  r.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 256, 256);
  _glow = new THREE.CanvasTexture(c);
  _glow.colorSpace = THREE.SRGBColorSpace;
  return _glow;
}

export default function OrbCarousel({ active, onSelect }: { active: number; onSelect: (i: number) => void }) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0.55, 11], fov: 30 }} gl={{ antialias: true }}>
      <color attach="background" args={["#090c10"]} />
      <fog attach="fog" args={["#090c10", 10, 19]} />
      <Suspense fallback={null}>
        <Environment resolution={256} frames={1}>
          <color attach="background" args={["#1a222d"]} />
          <Lightformer form="rect" intensity={1.4} position={[0, 2, -6]} scale={[12, 5, 1]} color="#9fb6d0" />
          <Lightformer form="rect" intensity={4} position={[0, 5, 2]} rotation={[Math.PI / 2, 0, 0]} scale={[3, 1.2, 1]} />
          <Lightformer form="rect" intensity={2.4} position={[-5, 1, 3]} rotation={[0, Math.PI / 2.5, 0]} scale={[0.5, 5, 1]} />
          <Lightformer form="rect" intensity={2.4} position={[5, 1, 3]} rotation={[0, -Math.PI / 2.5, 0]} scale={[0.5, 5, 1]} color="#bfe0ff" />
          <Lightformer form="rect" intensity={1.2} position={[0, 0, 8]} scale={[6, 0.6, 1]} />
          <Lightformer form="circle" intensity={3} position={[2, 3, -4]} scale={1.2} color="#6fb6ff" />
        </Environment>
      </Suspense>
      {/* 쇼룸 배경 빛 */}
      <mesh position={[0, 0.6, -2.4]}>
        <planeGeometry args={[16, 10]} />
        <meshBasicMaterial map={glowTex()} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <ambientLight intensity={0.35} />
      <hemisphereLight args={["#e6f0ff", "#1a1f26", 0.9]} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} />
      <pointLight position={[0, 0.5, 5]} intensity={6} color="#7cc4ff" distance={6} />
      <Ring active={active} onSelect={onSelect} />
      <ContactShadows position={[0, -1.39, 0]} opacity={0.5} scale={14} blur={2.4} far={2} />
      <mesh position={[0, -1.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[9, 64]} />
        <meshStandardMaterial color="#0e1217" metalness={0.6} roughness={0.5} />
      </mesh>
    </Canvas>
  );
}
