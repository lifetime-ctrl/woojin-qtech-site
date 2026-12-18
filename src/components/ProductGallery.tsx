import EquipmentViewer from "./EquipmentViewer";
import ProductPhotoGallery from "./ProductPhotoGallery";
import type { Product } from "../data/products";

export default function ProductGallery({ product }: { product: Product }) {
  return (
    <section className="product-gallery" aria-label={`${product.name} 이미지`}>
      <EquipmentViewer product={product} />
      <ProductPhotoGallery product={product} />
    </section>
  );
}
