"use client";

import { FolderIcon } from "lucide-react";
import { IconTile } from "@/registry/default/ui/icon-tile"


export default function Pattern() {
  return (
    <div className="flex items-center justify-center">
      <IconTile aria-hidden="true">
        <FolderIcon
        />
      </IconTile>
    </div>
  )
}
