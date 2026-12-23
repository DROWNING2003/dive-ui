"use client";

/**
 * Monochrome 35mm ambient backdrop.
 * Pure CSS radial wash — avoids full-viewport SVG feTurbulence filters that
 * exhaust iOS Safari GPU tile memory during momentum scrolling.
 */
export function AbyssBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[460px] overflow-hidden"
    >
      <div className="size-full bg-[radial-gradient(ellipse_65%_90%_at_50%_0%,rgba(0,0,0,0.035)_0%,transparent_72%)] dark:bg-[radial-gradient(ellipse_65%_90%_at_50%_0%,rgba(255,255,255,0.055)_0%,transparent_72%)]" />
    </div>
  );
}
