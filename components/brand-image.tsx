"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Classes de l'image. */
  className?: string;
  /** Classes du cadre : taille, arrondi, marge. */
  containerClassName?: string;
};

/** Image avec un indicateur de chargement, puis un fondu à l'arrivée. */
export function BrandImage({
  src,
  alt,
  width,
  height,
  className = "",
  containerClassName = "",
}: Props) {
  const [loaded, setLoaded] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  // Image déjà en cache : l'événement load peut arriver avant l'hydratation.
  useEffect(() => {
    const image = ref.current;
    if (!image?.complete || image.naturalWidth === 0) return;
    const frame = requestAnimationFrame(() => setLoaded(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <span className={`relative block overflow-hidden ${containerClassName}`}>
      {!loaded && (
        <span className="absolute inset-0 flex items-center justify-center bg-zinc-200/70">
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-400 border-t-transparent"
          />
        </span>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={ref}
        src={src}
        alt={alt}
        width={width}
        height={height}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`${className} transition-opacity duration-300 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </span>
  );
}
