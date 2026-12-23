"use client";

import { useState } from "react";
import { RunActivity } from "@/registry/default/blocks/run-activity";

const ENTRIES = [
  {
    id: "1",
    kind: "commentary" as const,
    label: "Scanning registry dependencies across 24 component files",
    content: "Scanning registry dependencies across 24 component files.",
  },
  {
    id: "2",
    kind: "tool" as const,
    label: "Ran typecheck on @dive/run-activity",
    content: (
      <span className="font-mono text-xs text-muted-foreground">
        pnpm types:check → 0 errors (1.4s)
      </span>
    ),
  },
];

export default function RunActivityDemo() {
  const [open, setOpen] = useState(true);

  return (
    <div className="w-full max-w-lg p-2">
      <RunActivity
        status="complete"
        statusLabel="Worked for"
        durationLabel="4.2s"
        entries={ENTRIES}
        open={open}
        onOpenChange={setOpen}
      >
        <p className="text-sm leading-relaxed">
          All registry entries verified with clean Base UI primitives and zero type errors.
        </p>
      </RunActivity>
    </div>
  );
}
