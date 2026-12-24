"use client";

import Link from "next/link";
import * as React from "react";
import { HeroCliPill } from "@/components/home/hero-cli-pill";
import type { Locale } from "@/lib/i18n";
import { TextShimmer } from "@/registry/default/blocks/text-shimmer";

interface AbyssHeroProps {
  locale: Locale;
  subtitle: string;
  ctaPrimary: string;
  copiedLabel: string;
}

export function AbyssHero({
  locale,
  subtitle,
  ctaPrimary,
  copiedLabel,
}: AbyssHeroProps) {
  const lightImgRef = React.useRef<HTMLImageElement>(null);
  const darkImgRef = React.useRef<HTMLImageElement>(null);

  React.useEffect(() => {
    // Skip JS scroll parallax on reduced motion or touch/mobile devices so iOS
    // momentum scrolling stays locked on the native compositor.
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (reduced.matches || !finePointer.matches) return;

    let raf = 0;
    const applyTransform = () => {
      const y = Math.min(window.scrollY, 900);
      const tx = `translate3d(6%, ${y * 0.08}px, 0) scale(${1.18 + y * 0.00008})`;
      if (lightImgRef.current) lightImgRef.current.style.transform = tx;
      if (darkImgRef.current) darkImgRef.current.style.transform = tx;
      raf = 0;
    };

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(applyTransform);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const initialTransform = "translate3d(6%, 0px, 0) scale(1.18)";

  return (
    <section className="relative isolate flex min-h-[72svh] w-full items-center overflow-hidden bg-[#ececee] text-zinc-950 sm:min-h-[88svh] dark:bg-[#0c0c0e] dark:text-white">
      {/* Monochrome 35mm underwater statue still — theme-paired light & dark plates */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 overflow-hidden"
      >
        <img
          ref={lightImgRef}
          src="/brand/dive-hero-still-light.jpg"
          alt=""
          style={{ transform: initialTransform }}
          className="size-full object-cover object-[42%_38%] grayscale contrast-[1.04] brightness-[1.02] dark:hidden"
        />
        <img
          ref={darkImgRef}
          src="/brand/dive-hero-still.jpg"
          alt=""
          style={{ transform: initialTransform }}
          className="hidden size-full object-cover object-[42%_38%] grayscale contrast-[1.08] brightness-[0.9] dark:block"
        />
      </div>

      {/* Directional left-side veil + bottom dissolve into page background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#f6f6f7]/88 via-[#f6f6f7]/38 to-transparent dark:from-[#0c0c0e]/85 dark:via-[#0c0c0e]/35 dark:to-transparent" />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#f6f6f7]/55 to-transparent dark:from-[#0c0c0e]/60 dark:to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-background via-background/75 to-transparent dark:from-background dark:via-background/75" />
      </div>

      {/* Left-aligned editorial poster block */}
      <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-10 sm:py-32">
        <div className="flex max-w-lg flex-col items-start">
          <h1 className="font-[family-name:var(--font-display)] text-[clamp(4rem,2.6rem+7vw,8rem)] leading-[0.88] font-light tracking-[0.12em] text-zinc-950/92 dark:text-white/95">
            DIVE
          </h1>

          <TextShimmer
            as="p"
            duration={5.5}
            spread={20}
            className="mt-4 max-w-md text-pretty text-sm leading-relaxed font-normal [--foreground:rgba(9,9,11,0.92)] [--muted-foreground:rgba(9,9,11,0.52)] sm:mt-5 sm:text-base dark:[--foreground:rgba(255,255,255,0.96)] dark:[--muted-foreground:rgba(255,255,255,0.58)]"
          >
            {subtitle}
          </TextShimmer>

          <div className="mt-7 flex w-full flex-wrap items-center gap-2.5 sm:mt-8 sm:w-auto sm:gap-3">
            <Link
              href={`/${locale}/docs/components/button`}
              className="inline-flex h-10 items-center justify-center rounded-[var(--radius)] bg-primary px-5 text-sm font-medium text-primary-foreground transition-[background-color,color,opacity,transform] duration-150 hover:opacity-90 active:scale-[0.98]"
            >
              {ctaPrimary}
            </Link>
            <HeroCliPill
              locale={locale}
              copiedLabel={copiedLabel}
              variant="hero-adaptive"
              className="max-w-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
