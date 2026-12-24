"use client";

import { Button } from "@/registry/default/ui/button";
import {
  PreviewCard,
  PreviewCardPopup,
  PreviewCardTrigger,
} from "@/registry/default/ui/preview-card";

const SIDES = ["top", "right", "bottom", "left"] as const;

export function PreviewCardSidesDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {SIDES.map((side) => (
        <PreviewCard key={side}>
          <PreviewCardTrigger
            render={<Button className="capitalize" size="sm" variant="outline" />}
          >
            {side}
          </PreviewCardTrigger>
          <PreviewCardPopup side={side}>
            <div className="space-y-1">
              <p className="font-mono text-xs font-medium text-foreground">
                {`side="${side}"`}
              </p>
              <p className="text-xs text-muted-foreground">
                Positioned automatically relative to the trigger with Base UI
                collision detection.
              </p>
            </div>
          </PreviewCardPopup>
        </PreviewCard>
      ))}
    </div>
  );
}

export default PreviewCardSidesDemo;
