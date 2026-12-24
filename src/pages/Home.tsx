import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { products } from "../data/products";
import { strengths } from "../data/business";

const OrbCarousel = lazy(() => import("../components/OrbCarousel"));

export default function Home() {
  const [active, setActive] = useState(0);
  const idle = useRef(Date.now());
  const p = products[active];
  const go = useCallback((d: number) => {
    idle.current = Date.now();
    setActive((a) => (a + d + products.length) % products.length);
  }, []);
  const pick = useCallback((i: number) => {
    idle.current = Date.now();
    setActive(i);
  }, []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", key);
    const auto = window.setInterval(() => {
      if (Date.now() - idle.current > 9000) setActive((a) => (a + 1) % products.length);
    }, 7000);
    return () => {
      window.removeEventListener("keydown", key);
      window.clearInterval(auto);
    };
  }, [go]);

  // 스와이프
  const sx = useRef<number | null>(null);

  return (
    <main>
      <section
        className="hero"
        onTouchStart={(e) => (sx.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (sx.current === null) return;
          const d = e.changedTouches[0].clientX - sx.current;
          if (Math.abs(d) > 50) go(d < 0 ? 1 : -1);
          sx.current = null;
        }}
      >
        <div className="hero-canvas">
          <Suspense fallback={<div className="hero-loading">3D 쇼룸을 불러오는 중…</div>}>
            <OrbCarousel active={active} onSelect={pick} />
          </Suspense>
        </div>
        <div className="hero-glow" />
        <div className="hero-copy" key={p.slug}>
          <p className="eyebrow">
            <span>{p.no}</span> / {String(products.length).padStart(2, "0")} · {p.category}
          </p>
          <h1>{p.name}</h1>
          <p className="hero-en">{p.englishName}</p>
          <p className="hero-tag">{p.tagline}</p>
          <p className="hero-sum">{p.summary}</p>
          <div className="hero-cta">
            <Link className="btn pri" to={`/products#${p.slug}`}>
              제품 자세히 보기
            </Link>
            {p.simulation ? (
              <Link className="btn ghost" to={`/simulation?m=${p.simulation}`}>
                작동 시뮬레이션
              </Link>
            ) : (
              <Link className="btn ghost" to={`/contact?item=${encodeURIComponent(p.name)}`}>
                제작 문의
              </Link>
            )}
          </div>
        </div>
        <div className="hero-ctrl">
          <button className="arrow" aria-label="이전 제품" onClick={() => go(-1)}>
            <svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <div className="dots">
            {products.map((q, i) => (
              <button key={q.slug} className={i === active ? "on" : ""} aria-label={q.name} onClick={() => pick(i)}>
                <span>{q.name}</span>
              </button>
            ))}
          </div>
          <button className="arrow next" aria-label="다음 제품" onClick={() => go(1)}>
            <svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
        <p className="hero-hint">← → 버튼 또는 볼을 눌러 제품을 넘겨 보세요</p>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="band-head">
            <p className="kicker">WHY WOOJIN</p>
            <h2>
              설계부터 AS까지,
              <br />
              만든 사람이 끝까지 책임집니다.
            </h2>
          </div>
          <ol className="steps4">
            {strengths.map((s, i) => (
              <li key={s.k}>
                <span className="n">0{i + 1}</span>
                <b>{s.k}</b>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="facts wrap">
        {[
          ["5", "초까지", "인덱스 샌드블라스트 택트 설정"],
          ["16", "개", "1 · 2차 개별 선택 투사 노즐"],
          ["4", "가지", "터치스크린에 저장하는 작업 조건"],
          ["1", "개부터", "시제품부터 받는 샌딩 임가공"],
        ].map(([n, u, d]) => (
          <div key={d} className="fact">
            <b>
              {n}
              <small>{u}</small>
            </b>
            <p>{d}</p>
          </div>
        ))}
      </section>

      <section className="split wrap">
        <Link to="/simulation" className="tile tile-sim">
          <p className="kicker">SIMULATION</p>
          <h3>기계가 일하는 모습을 미리 보세요</h3>
          <p>실제 장비 색상의 3D 장비와 가상 작업자로 투입부터 배출까지 한 사이클을 재생합니다.</p>
          <span className="go">시뮬레이션 보기 →</span>
        </Link>
        <Link to="/contact" className="tile tile-contact">
          <p className="kicker">CONTACT</p>
          <h3>우리 공정에도 맞을까?</h3>
          <p>부품 사진과 수량만 알려 주시면 맞는 장비 · 가공 방법을 제안드립니다.</p>
          <span className="go">문의하기 →</span>
        </Link>
      </section>
    </main>
  );
}
