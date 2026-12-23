"use client";

import { Code2, Eye, Terminal } from "lucide-react";
import * as React from "react";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/registry/default/ui/segmented-control";

const VIEWS = [
  { id: "preview", label: "Preview", icon: Eye },
  { id: "code", label: "Code", icon: Code2 },
  { id: "cli", label: "CLI", icon: Terminal },
] as const;

export default function SegmentedControlDemo() {
  const [active, setActive] = React.useState<string>("preview");

  return (
    <div className="flex flex-col items-center gap-3">
      <SegmentedControl role="tablist" aria-label="View mode">
        {VIEWS.map((item) => {
          const Icon = item.icon;
          const isSelected = active === item.id;
          return (
            <SegmentedControlItem
              key={item.id}
              role="tab"
              aria-selected={isSelected}
              data-checked={isSelected ? "" : undefined}
              onClick={() => setActive(item.id)}
            >
              <Icon />
              <span>{item.label}</span>
            </SegmentedControlItem>
          );
        })}
      </SegmentedControl>
      <p className="text-muted-foreground text-xs">
        Selected mode: <span className="font-medium text-foreground">{active}</span>
      </p>
    </div>
  );
}
