"use client";

import Link from "next/link";
import * as React from "react";
import { HeroCliPill } from "@/components/home/hero-cli-pill";
import type { Locale } from "@/lib/i18n";
import { TextShimmer } from "@/registry/default/blocks/text-shimmer";
import TypewriterTitle from "@/registry/default/blocks/type-writer";

const HERO_TITLE_SEQUENCES = [
  { text: "DIVE", deleteAfter: true, pauseAfter: 2600 },
  { text: "BASE UI", deleteAfter: true, pauseAfter: 2000 },
  { text: "A2UI", deleteAfter: true, pauseAfter: 2000 },
  { text: "DIVE UI", deleteAfter: true, pauseAfter: 2400 },
];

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
  const [scrollY, setScrollY] = React.useState(0);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        setScrollY(Math.min(window.scrollY, 900));
        raf = 0;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const translateY = scrollY * 0.08;
  const scale = 1.18 + scrollY * 0.00008;

  return (
    <section className="relative isolate flex min-h-[82svh] w-full items-center overflow-hidden bg-[#0c0c0e] text-white sm:min-h-[88svh]">
      {/* Monochrome 35mm underwater statue still — full-bleed with right-shifted framing */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 overflow-hidden"
      >
        <img
          src="/brand/dive-hero-still.jpg"
          alt=""
          style={{
            transform: `translate3d(6%, ${translateY}px, 0) scale(${scale})`,
          }}
          className="size-full object-cover object-[42%_38%] grayscale contrast-[1.08] brightness-[0.9] will-change-transform"
        />
      </div>

      {/* Directional left-side shadow + bottom abyssal dissolve into page background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#0c0c0e]/85 via-[#0c0c0e]/35 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0c0c0e]/60 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-background via-[#0c0c0e]/80 to-transparent dark:from-background dark:via-background/75" />
      </div>

      {/* Left-aligned editorial poster block */}
      <div className="mx-auto w-full max-w-6xl px-6 py-24 sm:px-10 sm:py-32">
        <div className="flex max-w-lg flex-col items-start">
          <TypewriterTitle
            as="h1"
            sequences={HERO_TITLE_SEQUENCES}
            autoLoop
            deleteMode="select"
            naturalVariance
            typingSpeed={95}
            startDelay={200}
            loopDelay={600}
            className="w-auto justify-start font-[family-name:var(--font-display)] text-white/95 dark:text-white/95"
            textClassName="pr-0 text-[clamp(4.5rem,3.1rem+5.8vw,7.25rem)] leading-[0.9] font-light tracking-[0.12em]"
          />

          <TextShimmer
            as="p"
            duration={5.5}
            spread={20}
            className="mt-5 max-w-md text-pretty text-[15px] leading-relaxed font-normal [--foreground:rgba(255,255,255,0.96)] [--muted-foreground:rgba(255,255,255,0.58)] sm:text-base"
          >
            {subtitle}
          </TextShimmer>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={`/${locale}/docs/components/button`}
              className="inline-flex h-10 items-center justify-center rounded-md bg-white px-5 text-sm font-medium text-zinc-950 transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.98]"
            >
              {ctaPrimary}
            </Link>
            <HeroCliPill
              locale={locale}
              copiedLabel={copiedLabel}
              variant="hero"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
