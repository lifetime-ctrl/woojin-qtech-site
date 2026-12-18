import { useState } from "react";
import type { Product } from "../data/products";

export default function SandingShowcase({ product }: { product: Product }) {
  const pair = product.beforeAfter?.[0];
  const [pos, setPos] = useState(50);
  if (!pair) return null;

  return (
    <section className="sanding-showcase" aria-labelledby="ba-title">
      <div className="photo-gallery-heading">
        <div>
          <p className="eyebrow">BEFORE · AFTER</p>
          <h2 id="ba-title">샌딩 가공 전 · 후 비교</h2>
        </div>
        <span>{pair.label}</span>
      </div>

      <div className="ba-stage" style={{ ["--pos" as string]: `${pos}%` }}>
        <img className="ba-img" src={pair.before} alt={`${pair.label} 샌딩 가공 전 (실제 사진)`} />
        <img className="ba-img ba-after" src={pair.after} alt={`${pair.label} 샌딩 가공 후 (예상 이미지)`} />
        <span className="ba-tag ba-tag-before">BEFORE · 절삭 가공 직후</span>
        <span className="ba-tag ba-tag-after">AFTER · 샌딩 가공 후</span>
        <div className="ba-handle" aria-hidden="true">
          <span>◀ ▶</span>
        </div>
        <input
          className="ba-range"
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label="가공 전 · 후 비교 위치"
        />
      </div>

      {pair.beforeDetail && pair.afterDetail && (
        <div className="ba-details">
          <div>
            <img className="ba-detail" src={pair.beforeDetail} alt="가공 전 표면 확대" />
            <span>
              <strong>가공 전 · 공구 자국 · 강한 반사</strong>
              지문과 미세 흠집이 잘 보이는 광택면
            </span>
          </div>
          <div>
            <img className="ba-detail" src={pair.afterDetail} alt="가공 후 표면 확대" />
            <span>
              <strong>가공 후 · 균일한 무광 샌딩 결</strong>
              반사 없이 고른 새틴 질감
            </span>
          </div>
        </div>
      )}
      <p className="ba-note">{pair.note}</p>
      <p className="ba-disclaimer">
        가공 전은 실제 부품 사진이며, 가공 후는 같은 부품에 샌딩 결과를 적용한 예상 이미지입니다.
      </p>

      {product.handledItems ? (
        <div className="handled-items">
          <div className="photo-gallery-heading">
            <div>
              <p className="eyebrow">HANDLED ITEMS</p>
              <h2>샌딩 가공 취급 품목</h2>
            </div>
          </div>
          <div className="handled-grid">
            {product.handledItems.map((item, i) => (
              <article key={item.title} className="handled-card">
                <span className="handled-index">{String(i + 1).padStart(2, "0")}</span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
                <small>{item.examples}</small>
              </article>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
