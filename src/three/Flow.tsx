// 배관을 따라 흐르는 점 (연마재 회수 · 분진 흐름 표시)
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { V3 } from "./kit";

export default function Flow({ path, color = "#ffd27a", count = 40, speed = 0.5, size = 0.025, visible = true }: { path: V3[]; color?: string; count?: number; speed?: number; size?: number; visible?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const { curve, mat, geo } = useMemo(() => {
    const pts = path.map((p) => new THREE.Vector3(...p));
    const curve = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 0; i < pts.length - 1; i++) curve.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
    return {
      curve,
      mat: new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, toneMapped: false }),
      geo: new THREE.SphereGeometry(size, 10, 8),
    };
  }, [path, color, size]);
  const o = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const len = curve.getLength();
    for (let i = 0; i < count; i++) {
      const u = (((clock.elapsedTime * speed) / len + i / count) % 1 + 1) % 1;
      o.position.copy(curve.getPointAt(u));
      o.scale.setScalar(0.6 + 0.4 * Math.sin(u * 40));
      o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, mat, count]} visible={visible} frustumCulled={false} />;
}
