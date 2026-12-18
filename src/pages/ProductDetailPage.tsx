import { ArrowLeft, ArrowUpRight, Check, ChevronRight } from "lucide-react";
import { lazy, Suspense } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import PageTransition from "../components/PageTransition";
import { getProduct, products } from "../data/products";

const ProductGallery = lazy(() => import("../components/ProductGallery"));
const SandingShowcase = lazy(() => import("../components/SandingShowcase"));

export default function ProductDetailPage() {
  const { slug } = useParams();
  const product = getProduct(slug);

  if (!product) {
    return <Navigate to="/404" replace />;
  }

  return (
    <PageTransition>
      <div className="detail-breadcrumb">
        <Link to="/products">
          <ArrowLeft size={15} aria-hidden="true" /> 제품 목록
        </Link>
        <span aria-hidden="true">/</span>
        <span>{product.name}</span>
      </div>

      <section className="product-detail">
        <div className="detail-main">
          <Suspense
            fallback={<div className="product-gallery-loading" role="status">제품 3D 뷰어를 불러오는 중입니다.</div>}
          >
            {product.category === "sanding" ? (
              <SandingShowcase product={product} />
            ) : (
              <ProductGallery product={product} />
            )}
          </Suspense>
        </div>
        <aside className="detail-sidebar">
          <p className="eyebrow">{product.englishName}</p>
          <h1>{product.name}</h1>
          <p className="detail-description">{product.summary}</p>
          <div className="detail-divider" />

          <div className="detail-data">
            {product.specs.map((spec) => (
              <div className="detail-data-row" key={spec.label}>
                <span>{spec.label}</span>
                <strong>{spec.value}</strong>
              </div>
            ))}
          </div>

          <div className="detail-note">
            <Check size={16} aria-hidden="true" />
            <p>{product.specNote}</p>
          </div>

          <Link
            className="button button-primary detail-contact"
            to={`/quote?item=${encodeURIComponent(product.quoteItem ?? product.name)}`}
          >
            견적 문의하기 <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
          <Link className="back-to-products" to="/products">
            다른 제품 보기 <ChevronRight size={15} aria-hidden="true" />
          </Link>
        </aside>
      </section>

      <section className="detail-lower">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h2>제품 개요</h2>
        </div>
        <div className="detail-overview">
          <p>{product.overview}</p>
          {product.flow ? (
            <ol className="flow-steps" aria-label="작업 흐름">
              {product.flow.map((step, index) => (
                <li key={step}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {step}
                </li>
              ))}
            </ol>
          ) : null}
          <ul className="feature-list">
            {product.features.map((feature) => (
              <li key={feature}>
                <Check size={15} aria-hidden="true" />
                {feature}
              </li>
            ))}
          </ul>
          <p className="detail-viz-note">
            {product.category === "sanding"
              ? "전 · 후 비교 이미지는 실제 고객사 부품이 아닌, 작업 품목 유형을 바탕으로 만든 3D 예시입니다."
              : `3D 화면은 ${product.photos ? "실제 장비 사진과 " : ""}제공 자료를 참고해 만든 웹용 시각화이며, 정밀 CAD 형상 · 치수와는 차이가 있을 수 있습니다.`}
          </p>
        </div>
      </section>

      <section className="related-products">
        <div className="section-heading">
          <div>
            <p className="eyebrow">MORE PRODUCTS</p>
            <h2>다른 제품도 살펴보세요</h2>
          </div>
          <Link className="text-link" to="/products">
            전체 제품 <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <div className="product-grid">
          {products
            .filter((item) => item.slug !== product.slug)
            .map((item) => (
              <Link
                className="related-product-card"
                to={`/products/${item.slug}`}
                key={item.slug}
              >
                <img
                  src={item.views[0].image}
                  alt={item.views[0].alt}
                  loading="lazy"
                />
                <span>
                  {item.name} <ArrowUpRight size={15} aria-hidden="true" />
                </span>
              </Link>
            ))}
        </div>
      </section>
    </PageTransition>
  );
}
