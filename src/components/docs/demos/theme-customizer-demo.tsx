"use client";

import * as React from "react";
import { ThemeCustomizer } from "@/registry/default/blocks/theme-customizer";
import { Badge } from "@/registry/default/ui/badge";
import { Button } from "@/registry/default/ui/button";
import { Switch } from "@/registry/default/ui/switch";

export default function ThemeCustomizerDemo() {
  const [enabled, setEnabled] = React.useState(true);

  return (
    <div className="flex w-full flex-col items-center gap-6 md:flex-row md:items-start md:justify-center">
      <ThemeCustomizer mode="inline" />

      <div className="w-full max-w-xs rounded-[22px] border border-border/60 bg-muted/40 p-1.5">
        <div className="flex flex-col gap-4 rounded-[18px] border border-border/70 bg-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">
              Live Preview
            </span>
            <Badge>Active</Badge>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Switch any preset on the left — every Base UI primitive and Dive
            block updates immediately via CSS variables.
          </p>
          <div className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/40 px-3 py-2.5">
            <span className="text-xs font-medium text-foreground">
              Semantic tokens
            </span>
            <Switch checked={enabled} onCheckedChange={setEnabled} />
          </div>
          <div className="flex items-center gap-2">
            <Button className="flex-1">Primary Action</Button>
            <Button variant="outline">Secondary</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
