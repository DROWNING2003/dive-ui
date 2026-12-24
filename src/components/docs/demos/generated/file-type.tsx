"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  FileType,
  type FileTypeName,
  type FileTypeVariant,
} from "@/registry/default/ui/file-type";

const FORMATS = [
  "tsx",
  "json",
  "md",
  "pdf",
  "fig",
  "png",
  "mp4",
  "mp3",
  "zip",
  "csv",
] as const satisfies readonly FileTypeName[];

const VARIANTS: readonly FileTypeVariant[] = [
  "mono",
  "outline",
  "light",
  "solid",
];

export default function FileTypeDemo() {
  const [variant, setVariant] = useState<FileTypeVariant>("mono");

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <div className="inline-flex items-center rounded-full bg-foreground/[0.04] p-0.5 ring-1 ring-border/70">
        {VARIANTS.map((item) => {
          const active = variant === item;
          return (
            <button
              aria-pressed={active}
              className={cn(
                "cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] transition-colors duration-150",
                "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground",
              )}
              key={item}
              onClick={() => setVariant(item)}
              type="button"
            >
              {item}
            </button>
          );
        })}
      </div>

      <div className="w-full rounded-[22px] bg-black/[0.04] p-1 dark:bg-white/[0.04]">
        <div className="grid grid-cols-5 justify-items-center gap-x-4 gap-y-5 rounded-[18px] bg-card px-5 py-6 ring-1 ring-border/80 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_6px_20px_-10px_rgb(0_0_0/0.12)]">
          {FORMATS.map((type) => (
            <div className="flex flex-col items-center gap-1.5" key={type}>
              <FileType type={type} variant={variant} />
              <span className="font-mono text-[10px] uppercase text-muted-foreground/75">
                {type}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
