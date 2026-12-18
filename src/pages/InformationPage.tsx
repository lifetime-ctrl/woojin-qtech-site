import { ArrowUpRight } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import PageTransition from "../components/PageTransition";

const pageContent: Record<
  string,
  { english: string; title: string; description: string }
> = {
  "/404": {
    english: "404 / NOT FOUND",
    title: "페이지를 찾을 수 없습니다",
    description: "주소를 확인하거나 제품 목록으로 이동해 주세요.",
  },
};

export default function InformationPage() {
  const { pathname } = useLocation();
  const content = pageContent[pathname] ?? pageContent["/404"];

  return (
    <PageTransition>
      <section className="page-hero page-hero-short">
        <div className="page-hero-inner">
          <p className="eyebrow">{content.english}</p>
          <h1>{content.title}</h1>
          <p>{content.description}</p>
          <span className="page-hero-index">WOOJIN Q&amp;TECH</span>
        </div>
      </section>
      <section className="info-placeholder">
        <div className="info-placeholder-mark" aria-hidden="true">
          WJ
        </div>
        <div>
          <p className="eyebrow">CONTENT UPDATE</p>
          <h2>확인된 정보부터 정확하게 안내하겠습니다</h2>
          <p>
            회사 정보, 제품 사양, 실제 문의 접수 기능은 관련 자료와 연결
            정보가 준비된 뒤 반영합니다.
          </p>
          <Link className="text-link" to="/products">
            제품 둘러보기 <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}
