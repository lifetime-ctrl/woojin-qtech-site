import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { products, type Product } from "../data/products";
import ModelStage from "../components/ModelStage";

function Gallery({ p }: { p: Product }) {
  const [i, setI] = useState(0);
  if (!p.images?.length) return null;
  return (
    <div className="gal">
      <img src={p.images[i].src} alt={`${p.name} ${p.images[i].label}`} loading="lazy" />
      <div className="gal-tabs">
        {p.images.map((im, k) => (
          <button key={im.src} className={k === i ? "on" : ""} onClick={() => setI(k)}>
            {im.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Products() {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  }, [hash]);

  return (
    <main className="page">
      <section className="pg-hero wrap">
        <p className="kicker">PRODUCTS</p>
        <h1>
          우진큐앤텍이 만드는 <em>6가지</em>
        </h1>
        <p className="lead">표면처리 자동화 설비부터 전용기, 로딩 자동화, 샌딩 임가공까지. 모든 장비는 고객 제품과 생산량에 맞춰 제작합니다.</p>
        <nav className="chips">
          {products.map((p) => (
            <a key={p.slug} href={`#${p.slug}`} onClick={(e) => { e.preventDefault(); document.getElementById(p.slug)?.scrollIntoView({ behavior: "smooth" }); }}>
              <span>{p.no}</span> {p.name}
            </a>
          ))}
        </nav>
      </section>

      {products.map((p, idx) => (
        <section key={p.slug} id={p.slug} className={`prod wrap ${idx % 2 ? "rev" : ""}`}>
          <div className="prod-vis">
            <ModelStage kind={p.model} />
            <Gallery p={p} />
          </div>
          <div className="prod-txt">
            <p className="eyebrow">
              <span>{p.no}</span> · {p.category}
            </p>
            <h2>{p.name}</h2>
            <p className="en">{p.englishName}</p>
            <p className="tagline">{p.tagline}</p>
            <p>{p.summary}</p>
            {p.flow && (
              <ol className="flow">
                {p.flow.map((f, i) => (
                  <li key={f}>
                    <span>{i + 1}</span>
                    {f}
                  </li>
                ))}
              </ol>
            )}
            <ul className="feat">
              {p.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            {p.specs && (
              <table className="spec">
                <tbody>
                  {p.specs.map((s) => (
                    <tr key={s.label}>
                      <th>{s.label}</th>
                      <td>{s.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <p className="note">{p.note ?? "납품 장비 사용 설명서 기준입니다. 제품과 생산량에 맞춰 맞춤 제작되므로 사양은 달라질 수 있습니다."}</p>
            <div className="row">
              {p.simulation && (
                <Link className="btn pri" to={`/simulation?m=${p.simulation}`}>작동 시뮬레이션</Link>
              )}
              <Link className={`btn ${p.simulation ? "ghost" : "pri"}`} to={`/contact?item=${encodeURIComponent(p.name)}`}>이 제품 문의하기</Link>
            </div>
          </div>
        </section>
      ))}
    </main>
  );
}
