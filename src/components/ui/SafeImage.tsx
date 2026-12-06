"use client";

import * as React from "react";
import Image, { type ImageProps } from "next/image";

interface SafeImageProps extends Omit<ImageProps, "src" | "onError"> {
  src?: string;
  fallback: React.ReactNode;
}

/**
 * Renders a local asset from `/public` and gracefully falls back to a styled placeholder
 * until the actual image file has been dropped into the mapped folder.
 */
export function SafeImage({
  src,
  alt,
  fallback,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 480px",
  quality = 82,
  decoding = "async",
  ...props
}: SafeImageProps) {
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);

  if (!src || failedSrc === src) {
    return <>{fallback}</>;
  }

  return (
    <Image
      src={src}
      alt={alt}
      sizes={sizes}
      quality={quality}
      decoding={decoding}
      onError={() => setFailedSrc(src)}
      {...props}
    />
  );
}

