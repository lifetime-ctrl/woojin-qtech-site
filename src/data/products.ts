export type ProductView = {
  id: "front" | "side" | "rear";
  label: string;
  image: string;
  alt: string;
};

export type ProductPhoto = {
  id: string;
  label: string;
  image: string;
  alt: string;
};

export type ProductSpec = { label: string; value: string };

export type BeforeAfter = {
  id: string;
  label: string;
  before: string;
  after: string;
  note: string;
};

export type HandledItem = { title: string; desc: string; examples: string };

export type Product = {
  slug: string;
  name: string;
  englishName: string;
  category: "index" | "conveyor" | "sanding";
  categoryLabel: string;
  summary: string;
  overview: string;
  flow?: string[];
  features: string[];
  specs: ProductSpec[];
  specNote: string;
  views: ProductView[];
  photos?: ProductPhoto[];
  beforeAfter?: BeforeAfter[];
  handledItems?: HandledItem[];
  quoteItem?: string;
};

const publicAsset = (path: string) => `${import.meta.env.BASE_URL}${path}`;

export const products: Product[] = [
  {
    slug: "index-sandblast",
    name: "인덱스 샌드블라스트",
    englishName: "AUTO INDEX SAND BLAST M/C",
    category: "index",
    categoryLabel: "INDEX",
    summary:
      "6분할 턴테이블이 돌며 투입 · 1·2차 투사 · 에어 블로우 · 배출을 한 번에 처리하는 자동 표면 클리닝 장비",
    overview:
      "열처리를 마친 제품 표면의 스케일과 이물질을 제거하는 오토 인덱스 샌드블라스트입니다. 턴테이블이 6분할로 회전하며 각 스테이션에서 대기, 1차 투사, 2차 투사, 에어 블로우가 동시에 진행되고, 투사 중에는 멀티 유니트가 제품을 회전시켜 전체 면을 고르게 처리합니다. 테이블이 돌 때는 격벽 도어가 올라가고 작업 중에는 내려와 연마재 비산을 막습니다.",
    flow: ["제품 투입", "대기", "1차 투사", "2차 투사", "에어 블로우", "제품 배출"],
    features: [
      "6분할 인덱스 턴테이블, 택트 타임 18초",
      "멀티 유니트가 제품을 회전시켜 균일하게 투사",
      "에어 실린더 격벽 도어 4개소로 연마재 · 분진 비산 차단",
      "투사 시간 · 회전 속도 · 노즐을 터치스크린에서 설정, 작업 조건 4가지 저장",
      "제품 투입 · 배출 수동/자동 전환",
      "측면 도어 닫힘 감지 · 비상정지 등 안전 인터록",
    ],
    specs: [
      { label: "용도", value: "열처리 후 제품 표면 클리닝" },
      { label: "이송 방식", value: "6분할 인덱스 턴테이블 · 택트 18초" },
      { label: "투사 노즐", value: "16개 (1차 #1~#8 / 2차 #9~#16, 개별 선택)" },
      { label: "부대 장치", value: "멀티 유니트 · 아이들 · 격벽 도어 · 오실레이터 · 사이클론 · 에어 블로우" },
      { label: "집진 설비", value: "터보 팬 5HP · 흡출 덕트 Ø300 · 건조 히터" },
      { label: "입력 전원", value: "AC 220V 3상 60Hz · 10kW 이상" },
      { label: "공급 에어", value: "6 bar 이상 · 10 m³/min 이상 (건조 공기)" },
      { label: "제어 장치", value: "LS PLC XBC-DR64H + XGT Panel 터치스크린" },
      { label: "외형 치수", value: "W 1,678 × D 2,074 × H 3,345 mm" },
    ],
    specNote: "납품 장비 사용 설명서 기준 사양입니다. 제품과 생산량에 맞춰 맞춤 제작되므로 사양은 달라질 수 있습니다.",
    views: [
      {
        id: "front",
        label: "정면",
        image: publicAsset("images/products/index/front.png"),
        alt: "인덱스 샌드블라스트 3D 정면 렌더링",
      },
      {
        id: "side",
        label: "측면",
        image: publicAsset("images/products/index/side.png"),
        alt: "인덱스 샌드블라스트 3D 측면 렌더링",
      },
      {
        id: "rear",
        label: "후면",
        image: publicAsset("images/products/index/rear.png"),
        alt: "인덱스 샌드블라스트 3D 후면 렌더링",
      },
    ],
  },
  {
    slug: "conveyor-sandblast",
    name: "컨베어 샌드블라스트",
    englishName: "AUTO CONVEYOR SAND BLAST M/C",
    category: "conveyor",
    categoryLabel: "CONVEYOR",
    summary:
      "메쉬벨트 컨베어로 제품을 연속 이송하며 1·2차 투사와 에어 블로우를 자동으로 진행하는 연속 처리형 장비",
    overview:
      "열처리를 마친 제품을 메쉬벨트 컨베어에 올려 이송하면서 샌드블라스트와 에어 블로우를 자동으로 진행한 뒤 배출하는 오토 컨베어 샌드블라스트입니다. 상부 오실레이터가 노즐을 좌우로 흔들어 제품 전체에 고르게 투사하고, 하부 스크류 유니트가 떨어진 연마재를 모아 사이클론으로 회수합니다. 이송 속도, 투사 시간, 사용 노즐은 터치스크린에서 조절합니다.",
    flow: ["제품 투입", "컨베어 이송", "1차 투사", "2차 투사", "에어 블로우", "제품 배출"],
    features: [
      "열처리 메쉬벨트 컨베어 연속 이송, 인버터 속도 조절",
      "오실레이터로 노즐을 요동시켜 균일하게 투사",
      "스크류 유니트 · 사이클론으로 연마재 회수 및 재사용",
      "이송 속도 · 투사 시간 · 노즐을 터치스크린에서 설정, 작업 조건 4가지 저장",
      "제품 투입 · 배출 수동/자동 전환",
      "비상정지 · 집진기 연동 등 안전 인터록",
    ],
    specs: [
      { label: "용도", value: "열처리 후 제품 표면 클리닝" },
      { label: "이송 방식", value: "열처리 메쉬벨트 컨베어 (인버터 속도 조절)" },
      { label: "투사 노즐", value: "16개 (1차 #1~#8 / 2차 #9~#16, 개별 선택)" },
      { label: "부대 장치", value: "오실레이터 · 스크류 유니트 · 사이클론 · 집진기 · 에어 블로우 · 챔버 조명" },
      { label: "입력 전원", value: "AC 220V 3상 60Hz · 10kW 이상" },
      { label: "공급 에어", value: "6 bar 이상 · 10 m³/min 이상 (건조 공기)" },
      { label: "제어 장치", value: "LS PLC XBC-DR64H + XGT Panel 터치스크린" },
    ],
    specNote: "납품 장비 사용 설명서 기준 사양입니다. 제품과 생산량에 맞춰 맞춤 제작되므로 사양은 달라질 수 있습니다.",
    views: [
      {
        id: "front",
        label: "정면",
        image: publicAsset("images/products/conveyor/gallery/conveyor-photo-front.jpg"),
        alt: "컨베어 샌드블라스트 실제 장비 (배경 제거)",
      },
      {
        id: "side",
        label: "측면",
        image: publicAsset("images/products/conveyor/gallery/conveyor-3d-side.jpg"),
        alt: "컨베어 샌드블라스트 3D 렌더링 측면",
      },
      {
        id: "rear",
        label: "후면",
        image: publicAsset("images/products/conveyor/gallery/conveyor-3d-rear.jpg"),
        alt: "컨베어 샌드블라스트 3D 렌더링 후면",
      },
    ],
    photos: [
      {
        id: "conveyor-photo-front",
        label: "실제 장비",
        image: publicAsset("images/products/conveyor/gallery/conveyor-photo-front.jpg"),
        alt: "컨베어 샌드블라스트 실제 장비 정면 (배경 제거)",
      },
      {
        id: "conveyor-3d-front",
        label: "3D 정면",
        image: publicAsset("images/products/conveyor/gallery/conveyor-3d-front.jpg"),
        alt: "컨베어 샌드블라스트 3D 렌더링 정면",
      },
      {
        id: "conveyor-3d-side",
        label: "3D 측면",
        image: publicAsset("images/products/conveyor/gallery/conveyor-3d-side.jpg"),
        alt: "컨베어 샌드블라스트 3D 렌더링 측면",
      },
      {
        id: "conveyor-3d-rear",
        label: "3D 후면",
        image: publicAsset("images/products/conveyor/gallery/conveyor-3d-rear.jpg"),
        alt: "컨베어 샌드블라스트 3D 렌더링 후면",
      },
    ],
  },
  {
    slug: "sanding-service",
    name: "샌딩 가공",
    englishName: "SANDBLAST FINISHING SERVICE",
    category: "sanding",
    categoryLabel: "SANDING",
    quoteItem: "샌딩 가공 (임가공)",
    summary:
      "가공을 마친 금속 부품의 광택 표면을 균일한 무광 샌딩 면으로 — 시제품 1개부터 양산 물량까지 샌딩 임가공",
    overview:
      "우진큐앤텍은 장비 제작뿐 아니라 샌딩 임가공도 직접 수행합니다. 절삭 가공 후 공구 자국과 광택이 남은 부품 표면을 연마재로 고르게 처리해, 지문과 미세 흠집이 덜 보이는 균일한 무광 질감을 만들고 도장 · 도금 · 아노다이징 전에 필요한 표면 상태를 맞춥니다. 하우징과 케이스, 대형 판재, 방열판, 튜브, 소형 정밀 부품까지 형상과 수량에 맞는 장비와 연마재를 골라 작업하고, 부품별 트레이에 담아 출고합니다.",
    flow: ["입고 · 검수", "전처리 세척", "샌드블라스트", "에어 블로우", "외관 검사", "포장 · 출고"],
    features: [
      "절삭 자국 · 광택을 없애고 균일한 무광(새틴) 표면 구현",
      "도장 · 도금 · 아노다이징 전처리용 표면 조도 확보",
      "녹 · 스케일 · 기존 도막 제거 및 재생 · 재도금 전처리",
      "자체 제작 장비로 소형 정밀 부품부터 대형 판재까지 처리",
      "글라스 비드 · 금강사 등 요구 질감에 맞는 연마재 선택",
      "부품별 트레이 포장으로 찍힘 · 긁힘 없이 출고",
    ],
    specs: [
      { label: "가공 방식", value: "샌드블라스트 (직압식 · 흡입식)" },
      { label: "처리 소재", value: "알루미늄 · 스테인리스 · 철강 · 엔지니어링 플라스틱" },
      { label: "처리 크기", value: "소형 정밀 부품 ~ 600mm급 판재" },
      { label: "처리 수량", value: "시제품 1개부터 양산 물량까지" },
      { label: "연마재", value: "글라스 비드 · 금강사 등 (요구 질감별 선택)" },
      { label: "부가 작업", value: "도막 · 도금 제거, 재도금 전처리" },
      { label: "주요 분야", value: "방산 · 광학 · 전장 · 모터 · 자동화 설비" },
    ],
    specNote: "전 · 후 비교 이미지는 실제 작업 품목 유형을 바탕으로 만든 3D 예시입니다. 실제 결과는 소재와 연마재 조건에 따라 달라집니다.",
    beforeAfter: [
      { id: "block", label: "블록형 하우징", before: publicAsset("images/products/sanding/block-before.jpg"), after: publicAsset("images/products/sanding/block-after.jpg"), note: "밸브 바디 · 하우징 몸체처럼 보어와 포트가 많은 블록형 부품" },
      { id: "plate", label: "알루미늄 판재", before: publicAsset("images/products/sanding/plate-before.jpg"), after: publicAsset("images/products/sanding/plate-after.jpg"), note: "포켓 · 홀 가공이 들어간 대형 판재와 전면판" },
      { id: "heatsink", label: "방열판", before: publicAsset("images/products/sanding/heatsink-before.jpg"), after: publicAsset("images/products/sanding/heatsink-after.jpg"), note: "핀 사이까지 고르게 처리해야 하는 방열판" },
      { id: "motor", label: "원통형 모터 하우징", before: publicAsset("images/products/sanding/motor-before.jpg"), after: publicAsset("images/products/sanding/motor-after.jpg"), note: "냉각 핀과 플랜지가 있는 모터 · 발전기 하우징" },
      { id: "tube", label: "튜브 · 경통", before: publicAsset("images/products/sanding/tube-before.jpg"), after: publicAsset("images/products/sanding/tube-after.jpg"), note: "단차와 플랜지가 있는 광학 경통 · 튜브 케이스" },
      { id: "caps", label: "소형 정밀 부품", before: publicAsset("images/products/sanding/caps-before.jpg"), after: publicAsset("images/products/sanding/caps-after.jpg"), note: "캡 · 노브처럼 수량이 많은 소형 부품을 트레이 단위로 처리" },
    ],
    handledItems: [
      { title: "하우징 · 케이스 · 커버", desc: "모터 · 발전기 하우징, 전장품 케이스와 덮개, 광학 하우징, 방폭 바디 · 커버", examples: "몸체 · 덮개 세트 단위 처리" },
      { title: "판재 · 플레이트 · 전면판", desc: "포켓 · 홀 가공 알루미늄 판재와 장비 전면판, 600mm급 대형 판재", examples: "두께 5~10T 판재 다수" },
      { title: "방열판 · 브래킷 · 프레임", desc: "핀형 방열판, 각종 브래킷, 사각 프레임과 틀", examples: "핀 사이 · 모서리까지 균일 처리" },
      { title: "튜브 · 파이프 · 배관", desc: "광학 경통, 튜브 케이스 · 가이드, 용접 배관과 파이프", examples: "내 · 외경 단차 부품" },
      { title: "팬 · 송풍기 · 축", desc: "냉각팬과 송풍기 부품, 팬 하우징, 축 부품", examples: "회전체 부품" },
      { title: "소형 정밀 부품", desc: "캡 · 노브, 핀, 기어, 레일, 가이드 등 소형 가공품", examples: "트레이 단위 대량 처리" },
      { title: "압출 프로파일 · 쫄대", desc: "알루미늄 압출 프로파일과 장척 쫄대", examples: "긴 부품도 균일한 질감" },
      { title: "재생 · 재도금 전처리", desc: "기존 도막 · 도금을 벗겨내고 재도금 · 재도장 전 표면을 정리", examples: "재생 부품 처리" },
    ],
    views: [
      { id: "front", label: "가공 후", image: publicAsset("images/products/sanding/block-after.jpg"), alt: "샌딩 가공 후 블록형 하우징 (3D 예시)" },
      { id: "side", label: "가공 전", image: publicAsset("images/products/sanding/block-before.jpg"), alt: "샌딩 가공 전 블록형 하우징 (3D 예시)" },
      { id: "rear", label: "판재", image: publicAsset("images/products/sanding/plate-after.jpg"), alt: "샌딩 가공 후 알루미늄 판재 (3D 예시)" },
    ],
  },
];

export function getProduct(slug: string | undefined): Product | undefined {
  return products.find((product) => product.slug === slug);
}
