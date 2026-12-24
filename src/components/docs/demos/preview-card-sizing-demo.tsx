"use client";

import { Button } from "@/registry/default/ui/button";
import {
  PreviewCard,
  PreviewCardPopup,
  PreviewCardTrigger,
} from "@/registry/default/ui/preview-card";

const SIZES = ["sm", "default", "lg"] as const;

export function PreviewCardSizingDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {SIZES.map((size) => (
        <PreviewCard key={size}>
          <PreviewCardTrigger render={<Button size="sm" variant="outline" />}>
            {size}
          </PreviewCardTrigger>
          <PreviewCardPopup showArrow size={size}>
            <div className="space-y-1">
              <p className="font-mono text-xs font-medium text-foreground">
                {`size="${size}"`}
              </p>
              <p className="text-xs text-muted-foreground">
                Adjusts card width and padding while keeping the same Base UI
                scale and opacity transition.
              </p>
            </div>
          </PreviewCardPopup>
        </PreviewCard>
      ))}
    </div>
  );
}

export default PreviewCardSizingDemo;
