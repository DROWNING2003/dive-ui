"use client";

import {
  ReviewableDiff,
  type DiffHunk,
} from "@/registry/default/blocks/reviewable-diff";

const HUNKS: readonly DiffHunk[] = [
  {
    id: "h1",
    range: "@@ -8,3 +8,4 @@",
    decision: "pending",
    lines: [
      { kind: "context", text: "  export function useTheme() {" },
      { kind: "added", text: '    return useContext(ThemeContext) ?? "dark";' },
      { kind: "context", text: "  }" },
    ],
  },
];

export function ReviewableDiffSizingDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          sm
        </p>
        <ReviewableDiff filename="theme.ts" hunks={HUNKS} size="sm" />
      </div>

      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          default
        </p>
        <ReviewableDiff filename="theme.ts" hunks={HUNKS} size="default" />
      </div>

      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          lg
        </p>
        <ReviewableDiff filename="theme.ts" hunks={HUNKS} size="lg" />
      </div>
    </div>
  );
}

export default ReviewableDiffSizingDemo;
