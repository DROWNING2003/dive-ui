"use client";

import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";
import {
  PreviewCard,
  PreviewCardPopup,
  PreviewCardTrigger,
} from "@/registry/default/ui/preview-card";

export type GlimpseProps = ComponentProps<typeof PreviewCard>;

export const Glimpse = (props: GlimpseProps) => {
  return <PreviewCard {...props} />;
};

export type GlimpseContentProps = ComponentProps<typeof PreviewCardPopup>;

export const GlimpseContent = (props: GlimpseContentProps) => (
  <PreviewCardPopup {...props} />
);

export type GlimpseTriggerProps = ComponentProps<typeof PreviewCardTrigger>;

export const GlimpseTrigger = (props: GlimpseTriggerProps) => (
  <PreviewCardTrigger {...props} />
);

export type GlimpseTitleProps = ComponentProps<"p">;

export const GlimpseTitle = ({ className, ...props }: GlimpseTitleProps) => {
  return (
    <p className={cn("truncate font-semibold text-sm", className)} {...props} />
  );
};

export type GlimpseDescriptionProps = ComponentProps<"p">;

export const GlimpseDescription = ({
  className,
  ...props
}: GlimpseDescriptionProps) => {
  return (
    <p
      className={cn("line-clamp-2 text-muted-foreground text-sm", className)}
      {...props}
    />
  );
};

export type GlimpseImageProps = ComponentProps<"img">;

export const GlimpseImage = ({
  className,
  alt,
  ...props
}: GlimpseImageProps) => (
  // biome-ignore lint/performance/noImgElement: "Dive UI is framework agnostic"
  <img
    alt={alt ?? ""}
    className={cn(
      "mb-4 aspect-[120/63] w-full rounded-md border object-cover",
      className
    )}
    {...props}
  />
);
