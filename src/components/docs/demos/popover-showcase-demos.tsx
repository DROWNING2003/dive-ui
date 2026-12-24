"use client";

import { Button } from "@/registry/default/ui/button";
import {
  Popover,
  PopoverDescription,
  PopoverPopup,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/default/ui/popover";

const SIDES = ["top", "right", "bottom", "left"] as const;

export function PopoverSidesDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {SIDES.map((side) => (
        <Popover key={side}>
          <PopoverTrigger
            render={<Button className="capitalize" size="sm" variant="outline" />}
          >
            {side}
          </PopoverTrigger>
          <PopoverPopup className="w-56" side={side}>
            <PopoverTitle className="text-sm">{`Side · ${side}`}</PopoverTitle>
            <PopoverDescription className="mt-1 text-xs">
              Positioned with Base UI Popover.Positioner and smooth exit
              transitions.
            </PopoverDescription>
          </PopoverPopup>
        </Popover>
      ))}
    </div>
  );
}

export default PopoverSidesDemo;
