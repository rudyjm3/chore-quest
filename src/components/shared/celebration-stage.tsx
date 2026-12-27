import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Fixed positions so server and client render the same confetti (no randomness during render). */
const CONFETTI = [
  { left: "6%", delay: "0s", hue: "bg-brand" },
  { left: "14%", delay: "0.4s", hue: "bg-success" },
  { left: "23%", delay: "0.15s", hue: "bg-danger" },
  { left: "31%", delay: "0.7s", hue: "bg-brand" },
  { left: "40%", delay: "0.25s", hue: "bg-success" },
  { left: "48%", delay: "0.55s", hue: "bg-danger" },
  { left: "57%", delay: "0.1s", hue: "bg-brand" },
  { left: "65%", delay: "0.6s", hue: "bg-success" },
  { left: "74%", delay: "0.3s", hue: "bg-danger" },
  { left: "82%", delay: "0.8s", hue: "bg-brand" },
  { left: "90%", delay: "0.2s", hue: "bg-success" },
  { left: "96%", delay: "0.5s", hue: "bg-danger" },
] as const;

/**
 * Decorative celebration backdrop: slowly turning light rays and falling confetti behind its
 * children. Purely visual (aria-hidden layers, disabled for reduced motion in globals.css) and
 * theme-neutral: callers pass the theme colours through `className` and `raysClassName`.
 */
export function CelebrationStage({
  children,
  className,
  raysClassName,
  confetti = true,
}: {
  children: ReactNode;
  className?: string;
  /** Colour for the rays, e.g. `text-pirate-gold`. Rays use `currentColor`. */
  raysClassName?: string;
  confetti?: boolean;
}) {
  return (
    <div className={cn("relative isolate overflow-hidden", className)}>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 flex justify-center">
        <div
          className={cn("cq-rays aspect-square h-[220%] shrink-0 -translate-y-1/4", raysClassName)}
        />
      </div>
      {confetti ? (
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          {CONFETTI.map((c) => (
            <span
              key={c.left}
              className={cn("cq-confetti absolute top-0 h-3 w-2 rounded-sm", c.hue)}
              style={{ left: c.left, animationDelay: c.delay }}
            />
          ))}
        </div>
      ) : null}
      {children}
    </div>
  );
}
