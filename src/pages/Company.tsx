import { Link } from "react-router-dom";
import { businessAreas, strengths, vision } from "../data/business";
import { company, mailHref, mapHref, telHref } from "../data/company";

export default function Company() {
  return (
    <main className="page">
      <section className="pg-hero wrap">
        <p className="kicker">COMPANY</p>
        <h1>
          표면을 다루는 기술,
          <br />
          <em>자동화</em>로 완성합니다.
        </h1>
        <p className="lead">
          우진큐앤텍은 경남 김해 진례 테크노밸리에서 샌드블라스트 자동화 설비를 설계 · 제작하고, 직접 만든 장비로 샌딩 임가공까지 수행하는
          표면처리 자동화 전문기업입니다. 장비를 쓰는 입장과 만드는 입장을 모두 알기에, 현장에서 바로 쓰이는 설비를 만듭니다.
        </p>
      </section>

      <section className="wrap areas">
        {businessAreas.map((a, i) => (
          <article key={a.t} className="area">
            <span className="n">{String(i + 1).padStart(2, "0")}</span>
            <small>{a.en}</small>
            <h3>{a.t}</h3>
            <p>{a.d}</p>
          </article>
        ))}
      </section>

      <section className="band">
        <div className="wrap">
          <div className="band-head">
            <p className="kicker">HOW WE WORK</p>
            <h2>한 대의 장비가 완성되기까지</h2>
          </div>
          <ol className="timeline">
            {strengths.map((s, i) => (
              <li key={s.k}>
                <span className="dot">{i + 1}</span>
                <div>
                  <b>{s.k}</b>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap vision">
        <div>
          <p className="kicker">VISION {vision.year}</p>
          <h2>{vision.title}</h2>
        </div>
        <ul>
          {vision.goals.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      </section>

      <section className="wrap visit">
        <div className="visit-card">
          <p className="kicker">LOCATION</p>
          <h2>오시는 길</h2>
          <dl>
            <dt>주소</dt>
            <dd>{company.address}</dd>
            <dt>전화</dt>
            <dd><a href={telHref}>{company.tel}</a></dd>
            <dt>팩스</dt>
            <dd>{company.fax}</dd>
            <dt>메일</dt>
            <dd><a href={mailHref}>{company.email}</a></dd>
          </dl>
          <div className="row">
            <a className="btn pri" href={mapHref} target="_blank" rel="noreferrer">네이버 지도에서 보기</a>
            <Link className="btn ghost" to="/contact">문의하기</Link>
          </div>
        </div>
        <div className="visit-map" aria-hidden="true">
          <svg viewBox="0 0 400 300">
            <defs>
              <pattern id="gridp" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M20 0H0V20" fill="none" stroke="#23303d" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="400" height="300" fill="url(#gridp)" />
            <path d="M0 210 C120 190 210 230 400 170" stroke="#3a4a5c" strokeWidth="14" fill="none" />
            <path d="M210 0 C200 120 230 200 250 300" stroke="#2f3d4c" strokeWidth="10" fill="none" />
            <circle cx="226" cy="150" r="34" fill="#3b8bff" opacity=".16" />
            <circle cx="226" cy="150" r="9" fill="#3b8bff" />
            <text x="244" y="140" fill="#dfe7ef" fontSize="15" fontWeight="700">우진큐앤텍</text>
            <text x="244" y="160" fill="#8a98a8" fontSize="12">테크노밸리1로 191 C동</text>
          </svg>
        </div>
      </section>
    </main>
  );
}
