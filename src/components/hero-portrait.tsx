"use client";

import Image from "next/image";
import { useState } from "react";

type HeroPortraitProps = {
  src: string | null;
  alt: string;
  initials: string;
  fallbackLabel: string;
  buildLabel: string;
};

export function HeroPortrait({
  src,
  alt,
  initials,
  fallbackLabel,
  buildLabel,
}: HeroPortraitProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const showPhoto = src !== null && src !== failedSource;

  return (
    <div className="hero-portrait" data-build={buildLabel} data-build-kind="photo">
      {showPhoto ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 82rem) 269px, (min-width: 56rem) 20.4vw, 183px"
          loading="eager"
          fetchPriority="high"
          className="hero-photo"
          onError={() => setFailedSource(src)}
        />
      ) : (
        <div className="portrait-initials" role="img" aria-label={fallbackLabel}>
          <span aria-hidden="true">{initials}</span>
        </div>
      )}
    </div>
  );
}
