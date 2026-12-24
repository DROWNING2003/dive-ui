"use client";

import {
  BoldIcon,
  Code2Icon,
  ItalicIcon,
  Link2Icon,
  Undo2Icon,
} from "lucide-react";
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
} from "@/registry/default/ui/toolbar";

const VARIANTS = ["surface", "floating", "tray"] as const;

export function ToolbarVariantsDemo() {
  return (
    <div className="flex flex-col items-center gap-5">
      {VARIANTS.map((variant) => (
        <div className="flex flex-col items-center gap-1.5" key={variant}>
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            {variant}
          </p>
          <Toolbar variant={variant}>
            <ToolbarGroup>
              <ToolbarButton aria-label="Bold" className="px-2">
                <BoldIcon />
              </ToolbarButton>
              <ToolbarButton aria-label="Italic" className="px-2">
                <ItalicIcon />
              </ToolbarButton>
              <ToolbarButton aria-label="Code" className="px-2">
                <Code2Icon />
              </ToolbarButton>
            </ToolbarGroup>
            <ToolbarSeparator />
            <ToolbarGroup>
              <ToolbarButton aria-label="Link" className="px-2">
                <Link2Icon />
              </ToolbarButton>
              <ToolbarButton aria-label="Undo" className="px-2">
                <Undo2Icon />
              </ToolbarButton>
            </ToolbarGroup>
          </Toolbar>
        </div>
      ))}
    </div>
  );
}

export default ToolbarVariantsDemo;
