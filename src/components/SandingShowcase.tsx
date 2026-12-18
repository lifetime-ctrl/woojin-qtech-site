import { useState } from "react";
import type { Product } from "../data/products";

export default function SandingShowcase({ product }: { product: Product }) {
  const pairs = product.beforeAfter ?? [];
  const [activeId, setActiveId] = useState(pairs[0]?.id ?? "");
  const [pos, setPos] = useState(50);
  const active = pairs.find((p) => p.id === activeId) ?? pairs[0];
  if (!active) return null;

  return (
    <section className="sanding-showcase" aria-labelledby="ba-title">
      <div className="photo-gallery-heading">
        <div>
          <p className="eyebrow">BEFORE · AFTER</p>
          <h2 id="ba-title">샌딩 가공 전 · 후 비교</h2>
        </div>
        <span>좌우로 밀어서 비교</span>
      </div>

      <div className="ba-stage" style={{ ["--pos" as string]: `${pos}%` }}>
        <img className="ba-img" src={active.before} alt={`${active.label} 가공 전 (3D 예시)`} />
        <img className="ba-img ba-after" src={active.after} alt={`${active.label} 가공 후 (3D 예시)`} />
        <span className="ba-tag ba-tag-before">BEFORE · 가공 전 (절삭 광택)</span>
        <span className="ba-tag ba-tag-after">AFTER · 샌딩 후 (무광)</span>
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
      <p className="ba-note">{active.note}</p>

      <div className="ba-tabs" role="group" aria-label="비교 품목 선택">
        {pairs.map((p) => (
          <button
            key={p.id}
            type="button"
            className={p.id === active.id ? "is-active" : ""}
            onClick={() => {
              setActiveId(p.id);
              setPos(50);
            }}
          >
            <img src={p.after} alt="" loading="lazy" />
            <span>{p.label}</span>
          </button>
        ))}
      </div>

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
