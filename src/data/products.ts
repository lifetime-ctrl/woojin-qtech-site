// 홍보관 제품 데이터 — 사양은 납품 장비 사용 설명서 기준이며, 확인되지 않은 수치는 적지 않습니다.
export type ModelKind = "index" | "conveyor" | "needle" | "loader" | "cabinet" | "sanding";

export type Product = {
  slug: string;
  no: string;
  name: string;
  englishName: string;
  category: string;
  model: ModelKind;
  tagline: string;
  summary: string;
  flow?: string[];
  features: string[];
  specs?: { label: string; value: string }[];
  images?: { src: string; label: string }[];
  simulation?: "index" | "conveyor";
  note?: string;
};

const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`;

export const products: Product[] = [
  {
    slug: "index",
    no: "01",
    name: "인덱스 샌드블라스트",
    englishName: "AUTO INDEX SAND BLAST",
    category: "표면처리 자동화 설비",
    model: "index",
    tagline: "6분할 턴테이블, 최소 5초마다 한 개씩",
    summary:
      "작업자가 제품을 끼우고 투입 완료 버튼을 누르면 턴테이블이 한 칸씩 회전하며 투입 · 대기 · 1차 투사 · 2차 투사 · 에어 블로우 · 배출을 동시에 진행합니다. 투사 중에는 멀티 유니트가 제품을 회전시켜 전체 면을 고르게 처리합니다.",
    flow: ["제품 투입", "대기", "1차 투사", "2차 투사", "에어 블로우", "제품 배출"],
    features: [
      "6분할 인덱스 턴테이블 · 택트 타임 5초까지 설정",
      "작업자 한 명이 제자리에서 투입 · 배출 · 투입 완료 버튼",
      "멀티 유니트 회전으로 균일한 투사",
      "격벽 도어로 연마재 · 분진 비산 차단",
      "터치스크린에서 투사 시간 · 회전 속도 · 노즐 설정, 작업 조건 4가지 저장",
      "도어 닫힘 감지 · 비상정지 안전 인터록",
    ],
    specs: [
      { label: "용도", value: "열처리 후 제품 표면 클리닝" },
      { label: "이송 방식", value: "6분할 인덱스 턴테이블 · 투입 완료 버튼 후 인덱스" },
      { label: "택트 타임", value: "18초 (납품 기준) · 최소 5초까지 설정" },
      { label: "투사 노즐", value: "16개 (1차 8 / 2차 8, 개별 선택)" },
      { label: "집진 설비", value: "터보 팬 5HP · 흡출 덕트 Ø300" },
      { label: "입력 전원", value: "AC 220V 3상 60Hz · 10kW 이상" },
      { label: "공급 에어", value: "6 bar 이상 · 10 m³/min 이상" },
      { label: "제어 장치", value: "LS PLC + XGT Panel 터치스크린" },
      { label: "외형 치수", value: "W 1,678 × D 2,074 × H 3,345 mm" },
    ],
    images: [
      { src: asset("images/products/index/front.png"), label: "정면" },
      { src: asset("images/products/index/side.png"), label: "측면" },
      { src: asset("images/products/index/rear.png"), label: "후면" },
    ],
    simulation: "index",
  },
  {
    slug: "conveyor",
    no: "02",
    name: "컨베어 샌드블라스트",
    englishName: "AUTO CONVEYOR SAND BLAST",
    category: "표면처리 자동화 설비",
    model: "conveyor",
    tagline: "올려두면 끝까지, 연속 처리",
    summary:
      "메쉬벨트 컨베어가 제품을 연속으로 이송하며 1 · 2차 투사와 에어 블로우를 자동으로 진행합니다. 오실레이터가 노즐을 좌우로 흔들고, 떨어진 연마재는 스크류와 사이클론으로 회수해 다시 씁니다.",
    flow: ["제품 투입", "컨베어 이송", "1차 투사", "2차 투사", "에어 블로우", "제품 배출"],
    features: [
      "메쉬벨트 연속 이송 · 인버터 속도 조절",
      "오실레이터 노즐 요동으로 균일한 투사",
      "스크류 유니트 · 사이클론 연마재 회수",
      "터치스크린 작업 조건 4가지 저장",
      "비상정지 · 집진기 연동 인터록",
    ],
    specs: [
      { label: "용도", value: "열처리 후 제품 표면 클리닝" },
      { label: "이송 방식", value: "메쉬벨트 컨베어 (인버터 속도 조절)" },
      { label: "투사 노즐", value: "16개 (1차 8 / 2차 8, 개별 선택)" },
      { label: "입력 전원", value: "AC 220V 3상 60Hz · 10kW 이상" },
      { label: "공급 에어", value: "6 bar 이상 · 10 m³/min 이상" },
      { label: "제어 장치", value: "LS PLC + XGT Panel 터치스크린" },
    ],
    images: [
      { src: asset("images/products/conveyor/gallery/conveyor-photo-front.jpg"), label: "실제 장비" },
      { src: asset("images/products/conveyor/gallery/conveyor-3d-side.jpg"), label: "3D 측면" },
      { src: asset("images/products/conveyor/gallery/conveyor-3d-rear.jpg"), label: "3D 후면" },
    ],
    simulation: "conveyor",
  },
  {
    slug: "needle",
    no: "03",
    name: "방전침 가공기",
    englishName: "EDM NEEDLE GRINDING M/C",
    category: "정밀 가공 설비",
    model: "needle",
    tagline: "끝단 하나까지 같은 모양으로",
    summary:
      "콜렛으로 방전침을 물고 다이아몬드 휠로 끝단을 연삭하는 전용 가공기입니다. 콜렛 전진 위치와 휠 보정 깊이, 드레싱 주기를 조절해 결 모양 · 광택 · 끝단 형상을 일정하게 맞춥니다.",
    features: [
      "콜렛 척킹 + 다이아몬드 휠 연삭",
      "콜렛 전진 위치 · 휠 보정 깊이 설정",
      "드레싱으로 휠 상태 유지",
      "고객 공정에 맞춘 호기별 맞춤 제작",
    ],
    note: "고객사 공정에 맞춰 제작하는 전용기입니다. 사양은 문의해 주세요.",
  },
  {
    slug: "loader",
    no: "04",
    name: "오토로딩 시스템",
    englishName: "AUTO LOADING SYSTEM",
    category: "공정 자동화",
    model: "loader",
    tagline: "사람 손이 하던 투입을 기계로",
    summary:
      "서보 모터와 전동 액추에이터로 제품을 집어 설비에 투입하고 꺼내는 자동 로딩 장치입니다. 기존 장비 옆에 붙여 투입 · 배출 공정을 무인화합니다.",
    features: [
      "서보 · 전동 액추에이터 기반 정밀 이송",
      "공압 그리퍼 · 체인 컨베이어 조합",
      "기존 설비 PLC와 신호 연동",
      "현장 레이아웃에 맞춘 설계 · 제작 · 설치",
    ],
    note: "현장과 제품에 맞춰 설계하는 맞춤 설비입니다.",
  },
  {
    slug: "cabinet",
    no: "05",
    name: "수동 · 직압식 샌드블라스트",
    englishName: "MANUAL BLAST CABINET",
    category: "표면처리 설비",
    model: "cabinet",
    tagline: "다품종 소량, 작업자의 손으로",
    summary:
      "작업자가 장갑 포트에 손을 넣어 직접 노즐을 다루는 캐비닛형 샌드블라스트입니다. 모양이 제각각인 부품이나 시제품, 부분 처리에 맞습니다.",
    features: [
      "흡입식 · 직압식 선택",
      "관찰창 · 내부 조명 · 풋 스위치",
      "집진기 연결로 깨끗한 작업 환경",
      "연마재에 맞춘 노즐 구성",
    ],
    note: "사양은 처리 부품에 맞춰 협의합니다.",
  },
  {
    slug: "sanding",
    no: "06",
    name: "샌딩 임가공",
    englishName: "SANDBLAST FINISHING SERVICE",
    category: "가공 서비스",
    model: "sanding",
    tagline: "시제품 1개부터 양산까지",
    summary:
      "장비를 만드는 회사가 직접 샌딩합니다. 절삭 자국과 광택이 남은 금속 부품을 균일한 무광 표면으로 만들고, 도장 · 도금 · 아노다이징 전 표면 상태를 맞춥니다.",
    flow: ["입고 · 검수", "전처리 세척", "샌드블라스트", "에어 블로우", "외관 검사", "포장 · 출고"],
    features: [
      "균일한 무광(새틴) 표면",
      "도장 · 도금 · 아노다이징 전처리",
      "녹 · 스케일 · 기존 도막 제거",
      "글라스 비드 · 금강사 등 연마재 선택",
      "부품별 트레이 포장 출고",
    ],
    specs: [
      { label: "가공 방식", value: "샌드블라스트 (직압식 · 흡입식)" },
      { label: "처리 소재", value: "알루미늄 · 스테인리스 · 철강 · 엔지니어링 플라스틱" },
      { label: "처리 크기", value: "소형 정밀 부품 ~ 600mm급 판재" },
      { label: "처리 수량", value: "시제품 1개부터 양산 물량까지" },
      { label: "주요 분야", value: "방산 · 광학 · 전장 · 모터 · 자동화 설비" },
    ],
    images: [
      { src: asset("images/products/sanding/bracket-before.jpg"), label: "가공 전 (실제)" },
      { src: asset("images/products/sanding/bracket-after.jpg"), label: "가공 후 (예상)" },
    ],
  },
];
