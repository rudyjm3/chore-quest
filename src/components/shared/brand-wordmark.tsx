import Image from "next/image";

interface BrandWordmarkProps {
  /** Rendered width in CSS pixels; the 1600x400 source keeps its 4:1 ratio. */
  width?: number;
  className?: string;
  priority?: boolean;
}

/** The Chore Quest wordmark. Brand art, not theme art, so it lives in `public/brand`. */
export function BrandWordmark({ width = 240, className, priority = false }: BrandWordmarkProps) {
  return (
    <Image
      src="/brand/wordmark.png"
      alt="Chore Quest"
      width={width}
      height={Math.round(width / 4)}
      className={className}
      priority={priority}
    />
  );
}
