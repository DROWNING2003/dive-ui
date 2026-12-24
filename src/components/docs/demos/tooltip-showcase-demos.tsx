"use client";

import { Button } from "@/registry/default/ui/button";
import {
  Tooltip,
  TooltipPopup,
  TooltipProvider,
  TooltipTrigger,
} from "@/registry/default/ui/tooltip";

const SIDES = ["top", "right", "bottom", "left"] as const;

export function TooltipSidesDemo() {
  return (
    <TooltipProvider>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {SIDES.map((side) => (
          <Tooltip key={side}>
            <TooltipTrigger
              render={<Button className="capitalize" size="sm" variant="outline" />}
            >
              {side}
            </TooltipTrigger>
            <TooltipPopup side={side}>{`Tooltip on ${side}`}</TooltipPopup>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}

export default TooltipSidesDemo;
