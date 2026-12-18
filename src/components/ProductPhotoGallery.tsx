import { useState } from "react";
import type { Product, ProductPhoto } from "../data/products";

export default function ProductPhotoGallery({ product }: { product: Product }) {
  const [activePhotoId, setActivePhotoId] = useState<string>(
    product.photos?.[0]?.id ?? "",
  );
  const photos = product.photos ?? [];

  if (photos.length === 0) {
    return null;
  }

  const activePhoto =
    photos.find((photo) => photo.id === activePhotoId) ?? photos[0];

  return (
    <section className="product-photo-gallery" aria-labelledby="photo-gallery-title">
      <div className="photo-gallery-heading">
        <div>
          <p className="eyebrow">PRODUCT GALLERY</p>
          <h2 id="photo-gallery-title">장비 사진 · 3D 렌더링</h2>
        </div>
        <span>
          {String(photos.indexOf(activePhoto) + 1).padStart(2, "0")} /{" "}
          {String(photos.length).padStart(2, "0")}
        </span>
      </div>

      <div className="actual-photo-stage">
        <img key={activePhoto.image} src={activePhoto.image} alt={activePhoto.alt} />
        <span>{activePhoto.label}</span>
      </div>

      <div className="actual-photo-strip" role="group" aria-label="장비 이미지 선택">
        {photos.map((photo: ProductPhoto) => (
          <button
            key={photo.id}
            className={photo.id === activePhotoId ? "is-active" : ""}
            type="button"
            aria-pressed={photo.id === activePhotoId}
            aria-label={`${photo.label} 사진 보기`}
            onClick={() => setActivePhotoId(photo.id)}
          >
            <img src={photo.image} alt="" loading="lazy" />
            <span>{photo.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
