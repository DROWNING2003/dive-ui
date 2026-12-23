"use client";

import { ChevronsUpDown, Layers, ShieldCheck, Terminal } from "lucide-react";
import { useState } from "react";
import { Button } from "@/registry/default/ui/button";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/registry/default/ui/collapsible";

const ITEMS = [
  {
    icon: Layers,
    name: "@base-ui/react/collapsible",
    meta: "Accessible primitive",
  },
  {
    icon: ShieldCheck,
    name: "data-[starting-style] / data-[ending-style]",
    meta: "CSS transitions",
  },
  {
    icon: Terminal,
    name: "pnpm dlx shadcn@latest add @dive/collapsible",
    meta: "Source-owned",
  },
];

export function CollapsibleDemo() {
  const [open, setOpen] = useState(true);

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="w-full max-w-md rounded-xl border border-border bg-card p-3.5 shadow-xs"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-sm font-medium text-card-foreground">
            Component Architecture
          </p>
          <p className="text-xs text-muted-foreground">
            3 core design principles across @dive
          </p>
        </div>
        <CollapsibleTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Toggle details"
            >
              <ChevronsUpDown className="size-4" />
            </Button>
          }
        />
      </div>

      <CollapsiblePanel>
        <div className="mt-3 space-y-2 border-t border-border pt-3">
          {ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.name}
                className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-background/60 px-3 py-2 text-xs"
              >
                <span className="inline-flex min-w-0 items-center gap-2 font-mono text-foreground">
                  <Icon className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate">{item.name}</span>
                </span>
                <span className="shrink-0 text-muted-foreground">
                  {item.meta}
                </span>
              </div>
            );
          })}
        </div>
      </CollapsiblePanel>
    </Collapsible>
  );
}
