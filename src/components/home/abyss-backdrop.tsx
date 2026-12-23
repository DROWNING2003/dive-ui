"use client";

/**
 * Monochrome 35mm silver-halide ambient backdrop.
 * Subtle overhead water-surface diffusion + fine analog film grain.
 */
export function AbyssBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Subtle monochrome overhead light diffusion */}
      <div className="absolute inset-x-0 -top-24 h-[460px] bg-[radial-gradient(ellipse_65%_90%_at_50%_0%,rgba(0,0,0,0.035)_0%,transparent_72%)] dark:bg-[radial-gradient(ellipse_65%_90%_at_50%_0%,rgba(255,255,255,0.055)_0%,transparent_72%)]" />

      {/* Ultra-fine 35mm film grain overlay */}
      <svg
        className="absolute inset-0 size-full opacity-[0.028] mix-blend-overlay dark:opacity-[0.045]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id="dive-film-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#dive-film-grain)" />
      </svg>
    </div>
  );
}
