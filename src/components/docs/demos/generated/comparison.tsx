"use client";

import {
  Comparison,
  ComparisonHandle,
  ComparisonItem,
} from "@/registry/default/blocks/comparison";

export default function ComparisonDemo() {
  return (
    <Comparison className="aspect-video w-full max-w-xl overflow-hidden rounded-xl border">
      <ComparisonItem position="left" className="bg-zinc-950">
        <div className="flex size-full flex-col items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-black p-6 text-zinc-100">
          <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-xs">
            Dark Theme
          </span>
        </div>
      </ComparisonItem>
      <ComparisonItem position="right" className="bg-zinc-100">
        <div className="flex size-full flex-col items-center justify-center bg-gradient-to-br from-white via-zinc-100 to-zinc-200 p-6 text-zinc-900">
          <span className="rounded-full border border-black/15 bg-black/5 px-3 py-1 font-mono text-xs">
            Light Theme
          </span>
        </div>
      </ComparisonItem>
      <ComparisonHandle />
    </Comparison>
  );
}
