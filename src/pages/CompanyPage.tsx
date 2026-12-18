import {
  ArrowUpRight,
  Building2,
  Factory,
  Lightbulb,
  Mail,
  MapPin,
  Phone,
  Printer,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import PageTransition from "../components/PageTransition";
import { company, mailHref, mapHref, telHref } from "../data/company";
import { businessAreas, vision } from "../data/business";

const highlights = [
  { value: "2011", label: "설립", note: "우진테크로 출발" },
  { value: "6대", label: "핵심 사업", note: "표면처리 · 설비 · 로봇 · 제어 · 스마트공장 · 맞춤형" },
  { value: "One-Stop", label: "개발부터 A/S", note: "설계 · 제작 · 설치 · 사후관리" },
  { value: "R&D", label: "연구개발전담부서", note: "2018년 11월 설립" },
];

const history = [
  { date: "2011. 04", title: "우진테크 설립" },
  { date: "2011. 06", title: "자동화 샌딩 M/C 개발 및 납품" },
  { date: "2017. 12", title: "사업장 이전" },
  { date: "2018. 05", title: "특허 출원" },
  { date: "2018. 07", title: "상호 변경(우진큐앤텍) 및 사업장 이전" },
  { date: "2018. 11", title: "연구개발전담부서 설립" },
];

const philosophy = [
  {
    title: "고객중심",
    english: "CUSTOMER FIRST",
    text: "고객 감동과 고객 행복을 최우선으로, 현장의 요구에 맞는 장비와 서비스를 제공합니다.",
  },
  {
    title: "주인의식",
    english: "OWNERSHIP",
    text: "긍정적인 사고와 자율성, 창의성을 바탕으로 맡은 일에 끝까지 책임을 다합니다.",
  },
  {
    title: "지식경영",
    english: "KNOWLEDGE",
    text: "축적된 기술 노하우로 부가가치를 극대화하고 최고의 품질을 지향합니다.",
  },
];

const organization = [
  { head: "영업", items: ["총무"], icon: Users },
  { head: "설계", items: ["개발"], icon: Lightbulb },
  { head: "생산", items: ["제작", "A/S"], icon: Factory },
];

export default function CompanyPage() {
  return (
    <PageTransition>
      <section className="page-hero">
        <div className="page-hero-inner">
          <p className="eyebrow">COMPANY</p>
          <h1>회사소개</h1>
          <p>
            표면처리 자동화 솔루션 전문기업. 기본과 원칙에 충실한 기술로
            고객의 표면처리 공정을 자동화합니다.
          </p>
          <span className="page-hero-index">WOOJIN Q&amp;TECH</span>
        </div>
      </section>

      {/* 인사말 */}
      <section className="section content-section">
        <div className="content-split">
          <div>
            <p className="eyebrow">GREETING</p>
            <h2 className="content-title">
              “기본과 원칙에 충실한
              <br />
              전문기술 서비스”
            </h2>
          </div>
          <div className="content-body">
            <p>
              안녕하십니까? 우진큐앤텍을 찾아주셔서 진심으로 감사드립니다.
            </p>
            <p>
              우진큐앤텍은 2011년 설립 이후 국내 자동차, 중공업, 반도체 및
              환경 분야의 자동화 시스템을 개발해 왔습니다. 고객사의 공정을
              직접 분석하는 것에서 출발해 설계와 제작, 현장 설치, A/S까지
              한 곳에서 책임지는 것이 저희의 방식입니다.
            </p>
            <p>
              특히 샌딩 · 블라스팅 · 연마 공정에서는 인덱스, 컨베어, 캐비닛,
              에이프런, 포터블 타입과 집진기에 이르기까지 제품의 형상과
              생산량에 맞춘 장비를 공급하며 다년간 노하우를 쌓아 왔습니다.
              여기에 산업용 로봇과 PLC · HMI 제어를 더해, 사람이 직접 하던
              표면처리 공정을 자동화 생산라인으로 바꾸고 있습니다.
            </p>
            <p>
              2027년, 우진큐앤텍은 표면처리 공정의 자동화 혁신을 선도하는
              전문기업을 목표로 합니다. 고객 맞춤형 자동화 라인과 스마트공장
              솔루션으로 수작업 공정의 무인화와 생산성 향상을 약속드립니다.
            </p>
            <p className="content-sign">우진큐앤텍 임직원 일동</p>
          </div>
        </div>

        <div className="highlight-grid">
          {highlights.map((item) => (
            <div className="highlight-card" key={item.label}>
              <strong>{item.value}</strong>
              <span>{item.label}</span>
              <small>{item.note}</small>
            </div>
          ))}
        </div>
      </section>

      {/* 연혁 */}
      <section className="band-section">
        <div className="band-inner">
          <div>
            <p className="eyebrow">HISTORY</p>
            <h2 className="content-title light">연혁</h2>
            <p className="band-lead">
              어제와 다른 오늘, 미래 최고가 되기 위한 우진큐앤텍의 노력은
              계속됩니다.
            </p>
          </div>
          <ol className="timeline">
            {history.map((item) => (
              <li key={item.date}>
                <span className="timeline-date">{item.date}</span>
                <span className="timeline-title">{item.title}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 경영이념 */}
      <section className="section content-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">MANAGEMENT PHILOSOPHY</p>
            <h2>경영이념</h2>
          </div>
        </div>
        <div className="philosophy-grid">
          {philosophy.map((item, index) => (
            <article className="philosophy-card" key={item.title}>
              <span className="philosophy-index">0{index + 1}</span>
              <p className="eyebrow">{item.english}</p>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
        <div className="vision-grid">
          <div className="vision-card">
            <p className="eyebrow">VISION</p>
            <h3>인간 · 환경 · 기술을 중시하는 기업</h3>
          </div>
          <div className="vision-card">
            <p className="eyebrow">MISSION</p>
            <h3>혁신적인 아이디어와 프로세스로 현장 중심의 서비스를 제공하는 기업</h3>
          </div>
        </div>
      </section>

      {/* 2027 비전 · 핵심 사업 */}
      <section className="band-section">
        <div className="band-inner">
          <div>
            <p className="eyebrow">{vision.year} BUSINESS VISION</p>
            <h2 className="content-title light">{vision.title}</h2>
          </div>
          <ol className="timeline">
            {vision.goals.map((goal, i) => (
              <li key={goal}>
                <span className="timeline-date">{String(i + 1).padStart(2, "0")}</span>
                <span className="timeline-title">{goal}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section content-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">CORE BUSINESS</p>
            <h2>핵심 사업 분야</h2>
          </div>
        </div>
        <div className="table-wrap">
          <table className="spec-table business-table">
            <thead>
              <tr>
                <th>사업 분야</th>
                <th>주요 내용</th>
                <th>세부 설명</th>
              </tr>
            </thead>
            <tbody>
              {businessAreas.map((area) => (
                <tr key={area.title}>
                  <th scope="row">{area.title}</th>
                  <td>{area.summary}</td>
                  <td>{area.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 조직도 */}
      <section className="section content-section org-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ORGANIZATION</p>
            <h2>조직도</h2>
            <p className="section-description">
              영업부터 설계, 제작, A/S까지 각 부서가 하나의 흐름으로 움직입니다.
            </p>
          </div>
        </div>
        <div className="org-chart">
          <div className="org-ceo">
            <Building2 size={20} aria-hidden="true" />
            대표
          </div>
          <div className="org-line" aria-hidden="true" />
          <div className="org-teams">
            {organization.map(({ head, items, icon: Icon }) => (
              <div className="org-team" key={head}>
                <div className="org-team-head">
                  <Icon size={18} aria-hidden="true" />
                  {head}
                </div>
                <ul>
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 찾아오시는 길 */}
      <section className="section content-section location-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">LOCATION</p>
            <h2>찾아오시는 길</h2>
          </div>
          <a className="text-link" href={mapHref} target="_blank" rel="noreferrer">
            네이버 지도에서 보기 <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
        <dl className="location-list">
          <div>
            <dt>
              <MapPin size={17} aria-hidden="true" /> 주소
            </dt>
            <dd>{company.address}</dd>
          </div>
          <div>
            <dt>
              <Phone size={17} aria-hidden="true" /> 전화
            </dt>
            <dd>
              <a href={telHref}>{company.tel}</a>
            </dd>
          </div>
          <div>
            <dt>
              <Printer size={17} aria-hidden="true" /> 팩스
            </dt>
            <dd>{company.fax}</dd>
          </div>
          <div>
            <dt>
              <Mail size={17} aria-hidden="true" /> 이메일
            </dt>
            <dd>
              <a href={mailHref}>{company.email}</a>
            </dd>
          </div>
        </dl>
        <div className="content-cta">
          <p>장비 도입이나 견적 상담이 필요하시면 편하게 연락 주세요.</p>
          <Link className="button button-primary" to="/contact">
            제품 문의하기 <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}
