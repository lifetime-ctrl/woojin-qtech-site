import { ArrowUpRight, Search } from "lucide-react";
import { useMemo, useState } from "react";
import PageTransition from "../components/PageTransition";
import ProductCard from "../components/ProductCard";
import { products } from "../data/products";

type CategoryFilter = "all" | "index" | "conveyor" | "sanding";

const filters: { id: CategoryFilter; label: string }[] = [
  { id: "all", label: "전체 제품" },
  { id: "index", label: "인덱스" },
  { id: "conveyor", label: "컨베어" },
  { id: "sanding", label: "샌딩 가공" },
];

export default function ProductsPage() {
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [query, setQuery] = useState("");

  const visibleProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("ko");

    return products.filter((product) => {
      const matchesCategory =
        category === "all" || product.category === category;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        `${product.name} ${product.categoryLabel} ${product.summary}`
          .toLocaleLowerCase("ko")
          .includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [category, query]);

  return (
    <PageTransition>
      <section className="page-hero">
        <div className="page-hero-inner">
          <p className="eyebrow">PRODUCTS / 제품소개</p>
          <h1>제품을 선택하세요</h1>
          <p>
            인덱스 · 컨베어 샌드블라스트 같은 표면처리 자동화 장비 제작은 물론,
            부품 샌딩 임가공까지 의뢰하실 수 있습니다.
          </p>
          <span className="page-hero-index">02 — PRODUCT</span>
        </div>
      </section>

      <section className="section catalog-section">
        <div className="catalog-toolbar">
          <div
            className="filter-list"
            role="group"
            aria-label="제품 종류 필터"
          >
            {filters.map((filter) => (
              <button
                className={`filter-button${category === filter.id ? " is-active" : ""}`}
                key={filter.id}
                type="button"
                aria-pressed={category === filter.id}
                onClick={() => setCategory(filter.id)}
              >
                {filter.label}
              </button>
            ))}
          </div>
          <label className="product-search">
            <Search size={17} aria-hidden="true" />
            <span className="sr-only">제품 검색</span>
            <input
              type="search"
              placeholder="제품명 검색"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <ArrowUpRight size={15} aria-hidden="true" />
          </label>
        </div>

        <div className="catalog-count" aria-live="polite">
          <span>PRODUCTS</span>
          <strong>{String(visibleProducts.length).padStart(2, "0")}</strong>
          <span>건</span>
        </div>

        {visibleProducts.length > 0 ? (
          <div className="product-grid">
            {visibleProducts.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        ) : (
          <div className="empty-state" role="status">
            <Search size={25} aria-hidden="true" />
            <h2>검색 결과가 없습니다</h2>
            <p>다른 제품명이나 분류를 선택해 주세요.</p>
            <button
              className="text-link"
              type="button"
              onClick={() => {
                setCategory("all");
                setQuery("");
              }}
            >
              검색 초기화
            </button>
          </div>
        )}
      </section>
    </PageTransition>
  );
}
