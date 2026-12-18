import { ArrowUpRight } from "lucide-react";
import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import type { Product } from "../data/products";

const ConveyorPreview = lazy(() =>
  import("./EquipmentViewer").then(({ EquipmentPreview }) => ({
    default: EquipmentPreview,
  })),
);

export default function ProductCard({ product }: { product: Product }) {
  const frontView = product.views[0];
  const isConveyor = product.category === "conveyor";
  const usePreview = isConveyor;
  const isSanding = product.category === "sanding";

  return (
    <article className="product-card">
      <Link
        className="product-card-image"
        to={`/products/${product.slug}`}
        aria-label={`${product.name} 상세 보기`}
      >
        <span className="image-index">{product.categoryLabel}</span>
        {usePreview ? (
          <Suspense
            fallback={
              <span className="equipment-preview-loading" aria-hidden="true" />
            }
          >
            <ConveyorPreview conveyor />
          </Suspense>
        ) : (
          isSanding ? (
            <span className="card-ba">
              <img src={product.views[1].image} alt={product.views[1].alt} loading="lazy" />
              <img src={frontView.image} alt={frontView.alt} loading="lazy" />
              <em>BEFORE</em>
              <em>AFTER</em>
            </span>
          ) : (
            <img src={frontView.image} alt={frontView.alt} loading="lazy" />
          )
        )}
        <span className="product-image-action" aria-hidden="true">
          <ArrowUpRight size={18} />
        </span>
      </Link>
      <div className="product-card-copy">
        <div>
          <span className="eyebrow">PRODUCT / {product.categoryLabel}</span>
          <h3>
            <Link to={`/products/${product.slug}`}>{product.name}</Link>
          </h3>
          <p>
            {product.summary}
          </p>
        </div>
        <Link
          className="text-link"
          to={`/products/${product.slug}`}
          aria-label={`${product.name} 자세히 보기`}
        >
          자세히 보기 <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
