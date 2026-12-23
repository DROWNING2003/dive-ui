"use client";

import dynamic from "next/dynamic";

const HeroHelmetScene = dynamic(
  () => import("./hero-helmet-scene").then((m) => m.HeroHelmetScene),
  {
    ssr: false,
    loading: () => (
      <div className="relative mx-auto flex h-[440px] w-full max-w-[640px] items-center justify-center sm:h-[520px] lg:-my-20 lg:h-[600px] lg:max-w-none">
        <img
          src="/brand/dive-favicon-dark.png"
          alt="Dive UI Helmet"
          width={140}
          height={140}
          className="size-28 rounded-3xl opacity-60"
        />
      </div>
    ),
  },
);

export function HeroHelmet3D() {
  return <HeroHelmetScene />;
}
