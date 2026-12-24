"use client";

import {
  ReviewableDiff,
  type DiffHunk,
} from "@/registry/default/blocks/reviewable-diff";

const HUNKS: readonly DiffHunk[] = [
  {
    id: "h1",
    range: "@@ -18,4 +18,4 @@",
    decision: "pending",
    lines: [
      { kind: "context", text: "  <DialogTrigger" },
      { kind: "removed", text: "    asChild" },
      { kind: "added", text: '    render={<Button variant="outline" />}' },
      { kind: "context", text: "  >" },
    ],
  },
];

export function ReviewableDiffVariantsDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          tray · default
        </p>
        <ReviewableDiff
          filename="dialog-trigger.tsx"
          hunks={HUNKS}
          variant="tray"
        />
      </div>

      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          surface
        </p>
        <ReviewableDiff
          filename="dialog-trigger.tsx"
          hunks={HUNKS}
          variant="surface"
        />
      </div>

      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          minimal
        </p>
        <ReviewableDiff
          filename="dialog-trigger.tsx"
          hunks={HUNKS}
          variant="minimal"
        />
      </div>
    </div>
  );
}

export default ReviewableDiffVariantsDemo;
