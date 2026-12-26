"use client";

import Link from "next/link";
import { useState } from "react";
import { SanityImage } from "@/components/ui/SanityImage";
import { BulbIcon } from "@/components/quote/icons";
import { finishKind, finishWord, photoFor, shortName } from "@/lib/catalog";
import { swatchBg } from "@/lib/light";
import { usePrice } from "@/components/product/PriceProvider";
import { warmViewer } from "@/components/product/warmViewer";
import type { ProductCardData } from "@/types";

const SIZES = "(max-width: 620px) 100vw, (max-width: 1000px) 50vw, 400px";

export function ProductCard({ p, sizes = SIZES, priority }: { p: ProductCardData; sizes?: string; priority?: boolean }) {
  const [finishId, setFinishId] = useState(p.finishes?.[0]?._id);
  const [loaded, setLoaded] = useState(false);
  // Hovered swatch: its photo is rendered hidden with the same sizes, so the click swaps to a cached image.
  const [nextFinishId, setNextFinishId] = useState<string>();
  // The night photo is fetched only once the visitor shows interest in this card, not for all 100+ on the page.
  const [wantNight, setWantNight] = useState(false);
  const [lit, setLit] = useState(false);
  const href = `/urun/${p.slug.current}`;
  const name = shortName(p.name, p.category?.title);
  const word = finishWord(p.finishes);
  const { image } = photoFor(p.variantPhotos, p.cover, finishId);
  const nextImage = nextFinishId && photoFor(p.variantPhotos, p.cover, nextFinishId).image;
  const wantNightPhoto = () => {
    if (p.night) setWantNight(true);
  };
  const price = usePrice(p.priceUsd, p.premiumPriceUsd);

  return (
    // Mouse or keyboard interest also starts the 3D viewer's download, ahead of the product page. Touch doesn't: a
    // finger lands on a card with every scroll.
    <div
      className={`card${lit ? " lit" : ""}`}
      onPointerEnter={(e) => {
        wantNightPhoto();
        if (e.pointerType === "mouse") warmViewer();
      }}
      onFocus={(e) => {
        wantNightPhoto();
        if (e.target.matches(":focus-visible")) warmViewer();
      }}
      onTouchStart={wantNightPhoto}
    >
      <div className="card-media" data-loading={image && !loaded ? "" : undefined}>
        <Link className="card-cover" href={href} prefetch={false} tabIndex={-1} aria-hidden="true" />
        {image && <SanityImage image={image} alt={p.name} fill sizes={sizes} objectFit="cover" className="card-ph" priority={priority} onLoad={() => setLoaded(true)} />}
        {nextImage && nextImage !== image && <SanityImage image={nextImage} alt="" fill sizes={sizes} objectFit="cover" className="card-ph preload" />}
        {p.night && (
          <>
            {wantNight && <SanityImage image={p.night} alt="" fill sizes={sizes} className="night" />}
            {p.kelvin && <span className="card-tag">{p.kelvin} K</span>}
            <button
              className="card-light"
              type="button"
              aria-pressed={lit}
              aria-label={`${name} ışığını yak`}
              onClick={() => {
                setWantNight(true);
                setLit(!lit);
              }}
            >
              <BulbIcon />
            </button>
          </>
        )}
      </div>
      <div className="card-body">
        <h3>
          <Link href={href} prefetch={false}>{name}</Link>
        </h3>
        {price.text && <span className={`price${price.pending ? " wait" : ""}`}>Başlangıç fiyatı {price.text}</span>}
        <span className="meta">{p.summary || p.category?.title}</span>
        {!!p.finishes?.length && (
          <div className="dots">
            {p.finishes.map((f) => (
              <button
                key={f._id}
                type="button"
                aria-pressed={f._id === finishId}
                aria-label={`${f.name} ${word}`}
                title={f.name}
                onClick={() => setFinishId(f._id)}
                onPointerEnter={() => setNextFinishId(f._id)}
              >
                <i style={{ background: swatchBg(f.hex ?? "#888888", finishKind(f) === "metal") }} />
              </button>
            ))}
            <span>
              {p.finishes.length} {word} rengi
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

// `priority`: how many leading cards load eagerly (the first row is the page's largest paint)
export function ProductGrid({ products, sizes, priority = 0 }: { products: ProductCardData[]; sizes?: string; priority?: number }) {
  return (
    <div className="pgrid">
      {products.map((p, i) => (
        <ProductCard key={p._id} p={p} sizes={sizes} priority={i < priority} />
      ))}
    </div>
  );
}
