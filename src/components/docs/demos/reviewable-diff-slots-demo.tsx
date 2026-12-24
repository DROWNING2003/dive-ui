"use client";

import { CopyIcon, MessageSquareIcon } from "lucide-react";
import { useState } from "react";
import {
  ReviewableDiff,
  ReviewableDiffAction,
  type DiffHunk,
} from "@/registry/default/blocks/reviewable-diff";

const HUNKS: readonly DiffHunk[] = [
  {
    id: "h1",
    range: "@@ -42,4 +42,5 @@",
    decision: "pending",
    lines: [
      { kind: "context", text: "  export const revalidate = 60;" },
      { kind: "removed", text: '  export const dynamic = "force-dynamic";' },
      { kind: "added", text: '  export const dynamic = "force-static";' },
    ],
  },
];

export function ReviewableDiffSlotsDemo() {
  const [note, setNote] = useState<string | null>(null);

  return (
    <ReviewableDiff
      filename="src/app/page.tsx"
      footer={
        <div className="flex items-center justify-between font-mono text-[11px]">
          <span>Branch · feat/static-cache</span>
          <span>{note ?? "Ready to merge"}</span>
        </div>
      }
      headerAction={
        <ReviewableDiffAction onClick={() => setNote("Copied patch")}>
          <CopyIcon className="size-3" />
          Copy
        </ReviewableDiffAction>
      }
      hunks={HUNKS}
      renderHunkActions={(hunk) => (
        <ReviewableDiffAction
          onClick={() => setNote(`Commented on ${hunk.range}`)}
        >
          <MessageSquareIcon className="size-3" />
        </ReviewableDiffAction>
      )}
    />
  );
}

export default ReviewableDiffSlotsDemo;
