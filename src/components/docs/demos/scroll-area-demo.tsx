"use client";

import { ScrollArea } from "@/registry/default/ui/scroll-area";

const RELEASES = [
  { version: "v0.1.0", title: "Base UI Core Primitives", tag: "button / collapsible / scroll-area" },
  { version: "v0.1.1", title: "Tailwind CSS v4 Semantic Tokens", tag: "OKLCH dark-first palette" },
  { version: "v0.1.2", title: "shadcn Registry Pipeline", tag: "public/r/*.json" },
  { version: "v0.1.3", title: "Source-as-Docs Preview", tag: "Zero duplicated code" },
  { version: "v0.1.4", title: "llms.txt Knowledge Export", tag: "AI-native docs" },
  { version: "v0.2.0", title: "Floating Primitives", tag: "popover / dialog / menu" },
  { version: "v0.2.1", title: "AI Conversation Blocks", tag: "chat-container / prompt-input" },
  { version: "v0.2.2", title: "Execution Plan Surface", tag: "ai-plan / tool-call" },
];

export function ScrollAreaDemo() {
  return (
    <div className="w-full max-w-md rounded-xl border border-border bg-card shadow-xs">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <span className="text-xs font-medium text-card-foreground">
          Dive UI Roadmap Feed
        </span>
        <span className="font-mono text-[11px] text-muted-foreground">
          scrollFade + scrollbarGutter
        </span>
      </div>
      <ScrollArea scrollFade scrollbarGutter className="h-56">
        <div className="space-y-1.5 p-3">
          {RELEASES.map((release) => (
            <div
              key={release.version}
              className="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-background/50 px-3 py-2"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {release.title}
                </p>
                <p className="truncate font-mono text-[11px] text-muted-foreground">
                  {release.tag}
                </p>
              </div>
              <span className="shrink-0 rounded-md bg-secondary px-2 py-0.5 font-mono text-[11px] text-secondary-foreground">
                {release.version}
              </span>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
