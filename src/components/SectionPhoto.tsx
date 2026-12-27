"use client";

import { useEffect, useRef, useState } from "react";
import { sectionImages, unsplashSrcSet, unsplashUrl } from "@/data/images";
import { asset, cx } from "@/lib/format";

/**
 * Responsive section photo. Picks the right size for the screen (up to 4K), lazy-loads, and fades in.
 * If a section has no photo, or the photo fails to load, it falls back to a cream panel with the logo.
 */
export default function SectionPhoto({
  sectionId,
  ratio = 4 / 3,
  sizes,
  priority,
  className,
  maxWidth,
}: {
  sectionId: string;
  ratio?: number;
  sizes: string;
  priority?: boolean;
  className?: string;
  maxWidth?: number;
}) {
  const img = sectionImages[sectionId];
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el?.complete) return;
    if (el.naturalWidth > 0) setLoaded(true);
    else if (el.currentSrc) setFailed(true);
  }, []);

  return (
    <div className={cx("relative overflow-hidden bg-cream-2", className)} style={{ aspectRatio: String(ratio) }}>
      {img && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={ref}
          src={unsplashUrl(img.id, 960, ratio)}
          srcSet={unsplashSrcSet(img.id, ratio, maxWidth)}
          sizes={sizes}
          alt={img.alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cx("absolute inset-0 h-full w-full object-cover transition duration-700 ease-out", loaded ? "scale-100 opacity-100" : "scale-[1.02] opacity-0")}
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/brand/logo.webp")} alt="" aria-hidden className="h-1/2 max-h-24 w-auto rounded-2xl opacity-20" />
        </div>
      )}
    </div>
  );
}
