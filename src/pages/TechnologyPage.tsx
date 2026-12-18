import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import PageTransition from "../components/PageTransition";

const principle = [
  {
    step: "01",
    title: "압축공기 공급",
    text: "컴프레서에서 만든 압축공기를 샌딩건(노즐)으로 보냅니다.",
  },
  {
    step: "02",
    title: "연마재 분사",
    text: "흡입식 또는 직압식으로 연마재를 공기 흐름에 실어 고속으로 분사합니다.",
  },
  {
    step: "03",
    title: "표면 가공",
    text: "연마재 입자가 표면을 타격해 녹·스케일·버를 제거하고 원하는 거칠기를 만듭니다.",
  },
  {
    step: "04",
    title: "회수 · 분리",
    text: "사용한 연마재는 사이클론에서 분진과 분리되어 다시 순환 사용됩니다.",
  },
  {
    step: "05",
    title: "집진",
    text: "미세 분진은 집진기 백필터로 포집해 깨끗한 작업 환경을 유지합니다.",
  },
];

const automation = [
  {
    title: "로봇 연계 자동화",
    english: "ROBOT INTEGRATION",
    text: "산업용 로봇이 샌딩 설비에 제품을 투입 · 배출하도록 연계해, 작업자가 붙어 있어야 하던 공정을 무인화합니다.",
    points: ["로봇 로딩 · 언로딩", "지그 · 그리퍼 설계", "안전 펜스 · 인터록"],
  },
  {
    title: "PLC · HMI 제어",
    english: "PLC · HMI",
    text: "LS PLC와 터치스크린으로 투사 시간, 이송 속도, 노즐을 설정하고 작업 조건을 저장해 품종 교체를 빠르게 합니다.",
    points: ["작업 조건 저장", "수동 / 자동 전환", "한 · 영 화면"],
  },
  {
    title: "센서 · 안전 제어",
    english: "SENSOR · SAFETY",
    text: "제품 감지, 도어 닫힘, 차압 · 압력 센서로 공정 상태를 확인하고 이상 시 설비를 안전하게 정지시킵니다.",
    points: ["제품 · 도어 감지", "비상정지", "알람 이력"],
  },
  {
    title: "스마트공장 연계",
    english: "SMART FACTORY",
    text: "설비 단위 자동화를 넘어 전 · 후 공정과 이송을 연결하고, 생산 데이터를 관리할 수 있는 라인 구성을 제안합니다.",
    points: ["공정 간 이송 연계", "생산 수량 관리", "라인 레이아웃 설계"],
  },
];

const applications = [
  {
    title: "표면청정",
    english: "CLEAN",
    text: "부스러기, 불순물, 스케일, 녹을 제거하는 2차 작업용 표면처리입니다.",
    examples: "철금 · 철판 · 몰드 · 파이프 · 용접 부위 · 주조품 · 기계 부품 · 공구",
  },
  {
    title: "바리 제거",
    english: "DEBURRING",
    text: "프레스 가공품, 다이캐스팅, 플라스틱 사출, 고무 제품에 붙은 미세한 바리를 제거합니다.",
    examples: "프레스품 · 다이캐스팅 · 사출품 · 고무 제품 · 정밀 홀 가공부",
  },
  {
    title: "표면처리",
    english: "FINISHING",
    text: "광택, 페인트 제거, 얼룩 제거 등 재생 처리와 코팅·도금·아노다이징 전처리에 사용합니다.",
    examples: "코팅 전처리 · 아노다이징 전처리 · 도금 전처리 · 재생 처리",
  },
  {
    title: "마름질(피닝)",
    english: "PEENING",
    text: "표면에 압축 응력을 주어 피로 강도와 부식 저항을 높이고 금속의 수명을 늘립니다.",
    examples: "축 · 기어 · 스프링 · 금속 · 비철금속 부품",
  },
  {
    title: "유리 · 돌 조각",
    english: "ETCHING",
    text: "유리, 돌, 목재 표면에 패턴과 문양을 새기는 에칭 작업에 활용합니다.",
    examples: "유리 에칭 · 돌 조각 · 목조각",
  },
];

const lineup = [
  {
    type: "INDEX TYPE",
    model: "WJDX-150",
    method: "수동 · 자동 / 연속 또는 분할 회전하면서 작업",
    industry: "자동차 · 전자 · 방산 · 생활용품",
    use: "표면청정 · 바리 제거 · 표면처리 · 마름질",
  },
  {
    type: "CONVEYOR TYPE",
    model: "-",
    method: "컨베이어로 제품을 연속 투입하며 작업",
    industry: "대량 생산 라인",
    use: "표면청정 · 바리 제거 · 표면처리",
  },
  {
    type: "CABINET TYPE",
    model: "WJCA-800 / WJCA-TK-1200",
    method: "수동 · 자동 / 챔버에 제품을 넣고 작업",
    industry: "자동차 · 전자 · 방산 · 생활용품",
    use: "표면청정 · 바리 제거 · 표면처리 · 마름질",
  },
  {
    type: "APRON TYPE",
    model: "WJAP-800",
    method: "수동 · 자동 / 드럼 속에서 제품을 회전시키며 작업",
    industry: "자동차 · 전자 · 방산 · 생활용품",
    use: "표면청정 · 바리 제거 · 표면처리 · 마름질",
  },
  {
    type: "PORTABLE TYPE",
    model: "WJPO-400",
    method: "수동 / 대형물 · 고정물 샌딩, 습식 가능",
    industry: "교각 · 기계 대형물 · 건물 외벽 · 조각",
    use: "녹 제거 · 페인트 제거 · 표면청정 · 바리 제거",
  },
  {
    type: "DUST COLLECTOR",
    model: "WJDU-10HP",
    method: "자동 운전 · 방폭 장치 · 자동 펄스",
    industry: "공장 · 클린룸 · 샌딩 머신 · 공작기계",
    use: "분진 포집 · 청결 환경 유지 · 소형물 이송",
  },
];

const media = [
  {
    name: "글라스 비드",
    english: "Glass Beads",
    text: "소다라임 유리로 만든 구형 비드로 충격에 잘 깨지지 않고 내마모성이 좋습니다. 습식·건식 모두 사용 가능합니다.",
    uses: "스테인리스 표면 정리 · 금형 세척 · 광택 조도 · 버 제거 · 피닝",
  },
  {
    name: "금강사",
    english: "Aluminum Oxide",
    text: "순수 산화알루미늄으로 만든 연마재로 입도가 선명하고 경도가 높아 소모량이 적습니다.",
    uses: "도장 · 코팅 전처리 · 녹 · 오염 제거 · 유리 · 금속 에칭 · PCB 전처리",
  },
  {
    name: "실리콘 카바이드",
    english: "Silicon Carbide (SiC)",
    text: "인장 강도가 높고 날카로우며 고경도 · 내화성 · 화학적 안정성이 뛰어납니다.",
    uses: "고강도 비금속 재료 · 실 · 코팅 제거 · 세라믹 연마",
  },
  {
    name: "플라스틱 미디어",
    english: "Plastic Media",
    text: "모재 손상을 줄이면서 도막과 이물을 제거하는 부드러운 연마재입니다.",
    uses: "도장 박리 · 금형 세척 · 정밀 부품 디버링",
  },
  {
    name: "세라믹 비드",
    english: "Ceramic Beads",
    text: "강도와 내구성이 좋아 반복 사용에 유리하며 균일한 표면을 얻을 수 있습니다.",
    uses: "피닝 · 표면 정리 · 광택 처리",
  },
  {
    name: "호두껍질",
    english: "Walnut Shell",
    text: "천연 유기질 연마재로 모재에 흠집을 내지 않고 오염만 부드럽게 제거합니다.",
    uses: "정밀 부품 세척 · 엔진 부품 · 몰드 세척",
  },
];

const consumables = [
  { name: "샌딩건", spec: "흡입식 · 보론 노즐 + 제트 노즐 + 건" },
  { name: "흡입식 샌딩 호스", spec: "ø25 · ø32" },
  { name: "직압식 샌딩 호스", spec: "ø28×13 · ø26×16" },
  { name: "내마모 호스", spec: "연마재(미디어) 이송용" },
  { name: "집진기 백필터", spec: "카트리지 필터" },
];

const process = [
  { title: "상담", text: "제품 형상 · 재질 · 생산량과 원하는 표면 품질을 확인합니다." },
  { title: "설계", text: "작업 방식과 연마재를 정하고 장비를 맞춤 설계합니다." },
  { title: "제작", text: "설계에 따라 장비를 제작하고 출고 전 점검합니다." },
  { title: "설치 · 시운전", text: "현장에 설치하고 실제 제품으로 시운전합니다." },
  { title: "A/S", text: "소모품 공급과 유지보수로 안정적인 가동을 지원합니다." },
];

export default function TechnologyPage() {
  return (
    <PageTransition>
      <section className="page-hero">
        <div className="page-hero-inner">
          <p className="eyebrow">TECHNOLOGY</p>
          <h1>기술소개</h1>
          <p>
            샌드블라스트 공정 기술에 로봇 · PLC · 센서 제어를 더해 표면처리
            공정을 자동화합니다. 장비부터 연마재, 소모품까지 공정에 맞게
            함께 제안합니다.
          </p>
          <span className="page-hero-index">WOOJIN Q&amp;TECH</span>
        </div>
      </section>

      {/* 원리 */}
      <section className="section content-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">PRINCIPLE</p>
            <h2>샌드블라스트 작동 원리</h2>
            <p className="section-description">
              분사부터 연마재 회수, 집진까지 하나의 순환 시스템으로 작동합니다.
            </p>
          </div>
        </div>
        <ol className="step-grid">
          {principle.map((item) => (
            <li className="step-card" key={item.step}>
              <span className="step-number">{item.step}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 자동화 기술 */}
      <section className="section content-section tinted-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">AUTOMATION</p>
            <h2>공정 자동화 기술</h2>
            <p className="section-description">
              설비 한 대의 자동 운전부터 로봇 연계 무인 라인까지 단계별로
              구성합니다.
            </p>
          </div>
        </div>
        <div className="media-grid automation-grid">
          {automation.map((item) => (
            <article className="media-card" key={item.title}>
              <p className="eyebrow">{item.english}</p>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <small>
                <strong>구성</strong> {item.points.join(" · ")}
              </small>
            </article>
          ))}
        </div>
      </section>

      {/* 활용 분야 */}
      <section className="band-section">
        <div className="band-inner band-stack">
          <div>
            <p className="eyebrow">APPLICATIONS</p>
            <h2 className="content-title light">샌딩 활용 분야</h2>
          </div>
          <div className="application-grid">
            {applications.map((item) => (
              <article className="application-card" key={item.title}>
                <p className="eyebrow">{item.english}</p>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <small>{item.examples}</small>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 장비 라인업 */}
      <section className="section content-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">EQUIPMENT LINEUP</p>
            <h2>장비 라인업</h2>
            <p className="section-description">
              작업물의 크기와 생산 방식에 맞춰 장비 타입을 선택할 수 있습니다.
            </p>
          </div>
          <Link className="text-link" to="/products">
            제품소개 보기 <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <div className="table-wrap">
          <table className="spec-table">
            <thead>
              <tr>
                <th>타입</th>
                <th>모델명</th>
                <th>운전 방식</th>
                <th>적용 산업</th>
                <th>사용 용도</th>
              </tr>
            </thead>
            <tbody>
              {lineup.map((item) => (
                <tr key={item.type}>
                  <th scope="row">{item.type}</th>
                  <td>{item.model}</td>
                  <td>{item.method}</td>
                  <td>{item.industry}</td>
                  <td>{item.use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 연마재 */}
      <section className="section content-section tinted-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ABRASIVE MEDIA</p>
            <h2>연마재</h2>
            <p className="section-description">
              재질과 목적에 맞는 연마재를 고르는 것이 품질의 절반입니다.
            </p>
          </div>
        </div>
        <div className="media-grid">
          {media.map((item) => (
            <article className="media-card" key={item.name}>
              <p className="eyebrow">{item.english}</p>
              <h3>{item.name}</h3>
              <p>{item.text}</p>
              <small>
                <strong>적용</strong> {item.uses}
              </small>
            </article>
          ))}
        </div>
      </section>

      {/* 소모품 + 프로세스 */}
      <section className="section content-section">
        <div className="two-col">
          <div>
            <p className="eyebrow">CONSUMABLES</p>
            <h2 className="content-title">소모품</h2>
            <ul className="consumable-list">
              {consumables.map((item) => (
                <li key={item.name}>
                  <strong>{item.name}</strong>
                  <span>{item.spec}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow">PROCESS</p>
            <h2 className="content-title">맞춤 제작 과정</h2>
            <ol className="process-list">
              {process.map((item, index) => (
                <li key={item.title}>
                  <span>{index + 1}</span>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className="content-cta">
          <p>어떤 장비와 연마재가 맞을지 고민되신다면 작업물 정보를 알려 주세요. 맞춤으로 안내해 드립니다.</p>
          <Link className="button button-primary" to="/contact">
            기술 상담 문의 <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}
