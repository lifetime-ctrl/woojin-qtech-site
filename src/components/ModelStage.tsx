// 화면에 보일 때만 그리는 회전 3D 모델
import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Studio } from "../three/kit";
import { ProductModel } from "../three/Models";
import type { ModelKind } from "../data/products";

export default function ModelStage({ kind }: { kind: ModelKind }) {
  const box = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      setVis(e.isIntersecting);
      if (e.isIntersecting) setSeen(true);
    }, { rootMargin: "200px" });
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);
  return (
    <div className="stage" ref={box}>
      {seen && (
        <Canvas dpr={[1, 1.6]} frameloop={vis ? "always" : "never"} camera={{ position: [2.2, 1.2, 2.6], fov: 35 }}>
          <Suspense fallback={null}>
            <Studio />
          </Suspense>
          <ambientLight intensity={0.3} />
          <directionalLight position={[3, 4, 3]} intensity={1.4} />
          <group scale={1.15}>
            <ProductModel kind={kind} />
          </group>
          <ContactShadows position={[0, -0.78, 0]} opacity={0.55} scale={6} blur={2.2} far={2} />
          <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={0.9} target={[0, -0.05, 0]} />
        </Canvas>
      )}
      <span className="stage-hint">드래그해서 돌려보기</span>
    </div>
  );
}
