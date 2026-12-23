"use client";

import { ImageZoom } from "@/registry/default/blocks/image-zoom";

export default function ImageZoomDemo() {
  return (
    <ImageZoom>
      <img
        alt="Dive UI Emblem"
        className="h-auto w-48 rounded-2xl border bg-card p-6"
        src="/brand/dive-ip-filled-dark.png"
      />
    </ImageZoom>
  );
}
