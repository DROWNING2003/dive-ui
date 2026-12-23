"use client";

import { LayersIcon } from "lucide-react";
import { IconStack } from "@/registry/default/ui/icon-stack"


export default function Pattern() {
  return (
    <div className="flex items-center justify-center">
      <IconStack aria-hidden="true">
        <LayersIcon
          className="size-4"
        />
      </IconStack>
    </div>
  )
}
