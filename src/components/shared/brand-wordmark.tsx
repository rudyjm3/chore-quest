import Image from "next/image";

import { brandAssets } from "@/lib/brand-assets";

interface BrandWordmarkProps {
  /** Rendered width in CSS pixels; height follows the manifest aspect ratio. */
  width?: number;
  className?: string;
  priority?: boolean;
}

/** The Chore Quest wordmark. Brand art, not theme art, so it lives in `public/brand`. */
export function BrandWordmark({ width = 240, className, priority = false }: BrandWordmarkProps) {
  return (
    <Image
      src={brandAssets.wordmark.path}
      alt={brandAssets.wordmark.alt}
      width={width}
      height={Math.round((width * brandAssets.wordmark.height) / brandAssets.wordmark.width)}
      className={className}
      priority={priority}
    />
  );
}
