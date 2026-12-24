"use client";

import {
  Reel,
  ReelContent,
  ReelControls,
  ReelHeader,
  ReelImage,
  ReelItem,
  ReelMuteButton,
  ReelNavigation,
  ReelNextButton,
  ReelPlayButton,
  ReelPreviousButton,
  ReelProgress,
  ReelVideo,
} from "@/registry/default/blocks/reel";

const REELS: ReelItem[] = [
  {
    id: 1,
    type: "video",
    src: "/brand/dive-hero.mp4",
    duration: 6,
    title: "01 · Abyss Loop",
    description: "35mm monochrome underwater study",
  },
  {
    id: 2,
    type: "image",
    src: "/brand/dive-plume-still.jpg",
    alt: "Rising air bubbles in monochrome water",
    duration: 4,
    title: "02 · Rising Plume",
    description: "Silver-gelatin bubble refraction",
  },
  {
    id: 3,
    type: "image",
    src: "/brand/dive-hero-still-light.jpg",
    alt: "Daylight underwater statue plate",
    duration: 4,
    title: "03 · Surface Light",
    description: "Daylight still frame",
  },
];

export default function ReelDemo() {
  return (
    <div className="rounded-[22px] bg-black/[0.04] p-1 dark:bg-white/[0.04]">
      <Reel
        className="h-[420px] w-[260px] overflow-hidden rounded-[18px] bg-zinc-950 ring-1 ring-border/80 shadow-[0_8px_28px_-12px_rgb(0_0_0/0.35)]"
        data={REELS}
      >
        <ReelProgress />
        <ReelContent>
          {(reel) => (
            <ReelItem key={reel.id}>
              {reel.type === "video" ? (
                <ReelVideo poster="/brand/dive-hero-still.jpg" src={reel.src} />
              ) : (
                <ReelImage alt={reel.alt ?? reel.title ?? ""} src={reel.src} />
              )}
              <ReelHeader className="pt-8">
                <p className="font-mono text-[11px] font-medium text-white/95">
                  {reel.title}
                </p>
                <p className="text-[11px] text-white/65">{reel.description}</p>
              </ReelHeader>
            </ReelItem>
          )}
        </ReelContent>
        <ReelNavigation />
        <ReelControls>
          <ReelPreviousButton />
          <div className="flex gap-1.5">
            <ReelPlayButton />
            <ReelMuteButton />
          </div>
          <ReelNextButton />
        </ReelControls>
      </Reel>
    </div>
  );
}
