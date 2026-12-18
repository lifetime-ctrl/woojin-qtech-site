import { ArrowDown, ArrowRight, ArrowUpRight, MoveRight } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import PageTransition from "../components/PageTransition";
import ProductCard from "../components/ProductCard";
import { products } from "../data/products";
import { businessAreas, vision } from "../data/business";

export default function HomePage() {
  return (
    <PageTransition>
      <section className="hero-section">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="hero-kicker">
              <span className="kicker-line" />
              SURFACE TREATMENT AUTOMATION
            </p>
            <h1>
              표면처리 공정의
              <br />
              자동화를 설계하다
            </h1>
            <p className="hero-subtitle">
              샌딩 · 블라스팅 · 연마 자동화 설비부터 로봇 · PLC 기반 공정
              자동화, 부품 샌딩 임가공까지. 표면처리 자동화 솔루션
              전문기업 우진큐앤텍입니다.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" to="/products">
                제품 둘러보기 <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link className="button button-quiet" to="/quote">
                견적 문의 <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <div className="hero-scroll">
              <ArrowDown size={14} aria-hidden="true" />
              <span>SCROLL TO EXPLORE</span>
            </div>
          </div>

          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <div className="hero-visual-top">
              <span>PRODUCT VISUALIZATION</span>
              <span>01 / 02</span>
            </div>
            <div className="hero-image-frame">
              <img src={products[0].views[0].image} alt={products[0].views[0].alt} />
              <span className="hero-image-label">INDEX SANDBLAST</span>
            </div>
            <div className="hero-visual-bottom">
              <span>INDEX SANDBLAST</span>
              <Link to={`/products/${products[0].slug}`}>
                이미지 보기 <MoveRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </div>
        <div className="hero-watermark" aria-hidden="true">
          WOOJIN
        </div>
      </section>

      <section className="intro-strip" aria-label="회사 소개 요약">
        <div className="intro-strip-label">WOOJIN Q&amp;TECH</div>
        <p>
          수작업 표면처리 공정을 <strong>자동화 설비 · 로봇 · 제어 시스템</strong>
          으로 바꿉니다.
        </p>
        <Link to="/company" aria-label="회사소개로 이동">
          <ArrowUpRight size={19} />
        </Link>
      </section>

      <section className="section business-section" id="business">
        <div className="section-heading">
          <div>
            <p className="eyebrow">CORE BUSINESS</p>
            <h2>핵심 사업 분야</h2>
            <p className="section-description">
              표면처리 공정의 설비 제작부터 로봇 · 제어 자동화, 스마트공장
              구축까지 한 곳에서 해결합니다.
            </p>
          </div>
          <Link className="text-link" to="/quote">
            사업 문의 <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="business-grid">
          {businessAreas.map(({ title, english, summary, detail, tags, icon: Icon, link }, i) => {
            const inner = (
              <>
                <div className="business-card-top">
                  <span className="business-icon" aria-hidden="true">
                    <Icon size={22} />
                  </span>
                  <span className="business-index">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <p className="eyebrow">{english}</p>
                <h3>{title}</h3>
                <strong className="business-summary">{summary}</strong>
                <p>{detail}</p>
                <ul>
                  {tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </>
            );
            return link ? (
              <Link className="business-card" to={link} key={title}>
                {inner}
              </Link>
            ) : (
              <div className="business-card" key={title}>
                {inner}
              </div>
            );
          })}
        </div>
      </section>

      <section className="vision-band">
        <div className="vision-band-inner">
          <div>
            <p className="eyebrow">{vision.year} BUSINESS VISION</p>
            <h2>{vision.title}</h2>
          </div>
          <ol className="vision-goals">
            {vision.goals.map((goal, i) => (
              <li key={goal}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {goal}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section-products" id="products">
        <div className="section-heading">
          <div>
            <p className="eyebrow">PRODUCT LINEUP</p>
            <h2>제품을 선택하세요</h2>
            <p className="section-description">
              표면처리 자동화 설비와 샌딩 임가공 서비스를 확인하세요.
            </p>
          </div>
          <Link className="text-link" to="/products">
            전체 제품 보기 <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>

      <section className="view-feature">
        <div className="view-feature-copy">
          <p className="eyebrow">A CLEARER PRODUCT VIEW</p>
          <h2>
            필요한 각도에서
            <br />
            장비를 살펴보세요
          </h2>
          <p>
            제품 상세 화면에서 3D 모델을 직접 돌려보고, 실제 장비 사진과
            주요 사양을 함께 확인할 수 있습니다. 웹 시각화는 납품 장비
            자료를 바탕으로 구성했으며 정밀 CAD 형상과 다를 수 있습니다.
          </p>
          <Link className="button button-light" to="/products">
            제품 목록 보기 <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="view-feature-side">
          {products[1].views.map((view, index) => (
            <div className="view-feature-tile" key={view.id}>
              <img src={view.image} alt={view.alt} loading="lazy" />
              <span>0{index + 1} / {view.label}</span>
            </div>
          ))}
        </div>
      </section>
    </PageTransition>
  );
}
