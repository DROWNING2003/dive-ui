"use client";

import {
  Glimpse,
  GlimpseContent,
  GlimpseDescription,
  GlimpseImage,
  GlimpseTitle,
  GlimpseTrigger,
} from "@/registry/default/blocks/glimpse";

const PREVIEW = {
  url: "https://dive-ui.top",
  title: "Dive UI — Base UI Component Registry",
  description:
    "Accessible React primitives and AI UI blocks built exclusively on @base-ui/react and Tailwind CSS v4 semantic tokens.",
  image: "/brand/dive-hero-still.jpg",
};

export default function GlimpseDemo() {
  return (
    <p className="text-sm text-muted-foreground">
      Explore{" "}
      <Glimpse>
        <GlimpseTrigger
          render={
            <a
              className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
              href={PREVIEW.url}
              rel="noreferrer"
              target="_blank"
            >
              dive-ui.top
            </a>
          }
        />
        <GlimpseContent className="w-80 overflow-hidden rounded-2xl border-border/80 bg-card p-3">
          <GlimpseImage
            alt={PREVIEW.title}
            className="mb-3 aspect-video rounded-xl border-border/60"
            src={PREVIEW.image}
          />
          <GlimpseTitle className="text-sm font-medium text-foreground">
            {PREVIEW.title}
          </GlimpseTitle>
          <GlimpseDescription className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {PREVIEW.description}
          </GlimpseDescription>
        </GlimpseContent>
      </Glimpse>{" "}
      for copy-paste React components.
    </p>
  );
}
