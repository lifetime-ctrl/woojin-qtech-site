import type { LucideIcon } from "lucide-react";
import { Bot, Cpu, Factory, Network, Sparkles, Wrench } from "lucide-react";

export const companyTagline = "표면처리 자동화 솔루션 전문기업";

export const vision = {
  year: "2027",
  title: "표면처리 공정의 자동화 혁신을 선도하는 전문기업",
  goals: [
    "표면처리 자동화 설비 개발 및 제작",
    "고객 맞춤형 자동화 생산라인 구축",
    "로봇 및 PLC 기반 공정 자동화",
    "스마트공장 구축 솔루션 제공",
    "기존 수작업 공정의 무인화 및 생산성 향상",
  ],
};

export type BusinessArea = {
  title: string;
  english: string;
  summary: string;
  detail: string;
  tags: string[];
  icon: LucideIcon;
  link?: string;
};

export const businessAreas: BusinessArea[] = [
  {
    title: "표면처리 자동화",
    english: "SURFACE TREATMENT",
    summary: "샌딩 · 블라스팅 · 연마 자동화",
    detail: "인덱스 · 컨베어 타입 샌드블라스트로 표면청정, 바리 제거, 표면처리 공정을 자동화합니다.",
    tags: ["샌딩", "블라스팅", "연마"],
    icon: Sparkles,
    link: "/products",
  },
  {
    title: "자동화 설비 제작",
    english: "CUSTOM MACHINERY",
    summary: "전용기 및 컨베이어 제작",
    detail: "제품 형상과 생산량에 맞춘 전용기와 이송 컨베이어를 설계부터 제작 · 설치까지 직접 수행합니다.",
    tags: ["전용기", "컨베이어", "턴테이블"],
    icon: Factory,
    link: "/products",
  },
  {
    title: "로봇 자동화",
    english: "ROBOTICS",
    summary: "산업용 로봇 공정 적용",
    detail: "산업용 로봇과 샌딩 설비를 연계해 제품 투입 · 배출과 핸들링 공정을 무인화합니다.",
    tags: ["로봇 로딩", "핸들링", "무인화"],
    icon: Bot,
  },
  {
    title: "제어 시스템",
    english: "CONTROL SYSTEM",
    summary: "PLC · HMI · 센서 제어",
    detail: "PLC와 터치스크린(HMI), 각종 센서로 작업 조건 저장, 인터록, 자동 운전을 구성합니다.",
    tags: ["PLC", "HMI", "센서"],
    icon: Cpu,
    link: "/technology",
  },
  {
    title: "스마트공장",
    english: "SMART FACTORY",
    summary: "생산공정 자동화 및 시스템 구축",
    detail: "설비 자동화를 넘어 생산 공정 전체의 흐름을 연결하는 스마트공장 구축을 지원합니다.",
    tags: ["공정 연계", "데이터", "생산성"],
    icon: Network,
  },
  {
    title: "맞춤형 솔루션",
    english: "CUSTOM SOLUTION",
    summary: "고객사별 공정 개선 및 설비 개발",
    detail: "현장의 수작업 공정을 분석해 고객사에 꼭 맞는 개선안과 설비를 제안하고 개발합니다.",
    tags: ["공정 분석", "개선 제안", "설비 개발"],
    icon: Wrench,
    link: "/quote",
  },
];
