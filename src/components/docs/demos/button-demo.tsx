"use client";

import { ArrowUpRight, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/registry/default/ui/button";

export function ButtonDemo() {
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
        <Button variant="link">Link</Button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Button size="sm">
          <Sparkles className="size-3.5" />
          Small
        </Button>
        <Button size="lg">Large Action</Button>
        <Button disabled>
          <Loader2 className="size-4 animate-spin" />
          Pending
        </Button>
        <Button
          variant="outline"
          render={
            <a href="/docs/components/collapsible">
              Compose via render prop
              <ArrowUpRight className="size-3.5" />
            </a>
          }
        />
      </div>
    </div>
  );
}
