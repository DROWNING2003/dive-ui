"use client";

import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  Code2Icon,
  ItalicIcon,
  Link2Icon,
} from "lucide-react";
import { Button } from "@/registry/default/ui/button";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/registry/default/ui/select";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/default/ui/toggle-group";
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
} from "@/registry/default/ui/toolbar";
import {
  Tooltip,
  TooltipPopup,
  TooltipProvider,
  TooltipTrigger,
} from "@/registry/default/ui/tooltip";

const FONTS = [
  { label: "Inter", value: "inter" },
  { label: "JetBrains Mono", value: "mono" },
  { label: "Cormorant", value: "serif" },
];

export default function ToolbarDemo() {
  return (
    <TooltipProvider>
      <Toolbar variant="floating">
        <ToggleGroup
          className="border-none bg-transparent p-0"
          defaultValue={["bold"]}
          multiple
        >
          <Tooltip>
            <TooltipTrigger
              render={
                <ToolbarButton
                  aria-label="Bold"
                  render={
                    <ToggleGroupItem
                      className="rounded-full"
                      size="sm"
                      value="bold"
                    />
                  }
                >
                  <BoldIcon />
                </ToolbarButton>
              }
            />
            <TooltipPopup sideOffset={8}>Bold · ⌘B</TooltipPopup>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <ToolbarButton
                  aria-label="Italic"
                  render={
                    <ToggleGroupItem
                      className="rounded-full"
                      size="sm"
                      value="italic"
                    />
                  }
                >
                  <ItalicIcon />
                </ToolbarButton>
              }
            />
            <TooltipPopup sideOffset={8}>Italic · ⌘I</TooltipPopup>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <ToolbarButton
                  aria-label="Inline code"
                  render={
                    <ToggleGroupItem
                      className="rounded-full"
                      size="sm"
                      value="code"
                    />
                  }
                >
                  <Code2Icon />
                </ToolbarButton>
              }
            />
            <TooltipPopup sideOffset={8}>Code · ⌘E</TooltipPopup>
          </Tooltip>
        </ToggleGroup>

        <ToolbarSeparator />

        <ToggleGroup
          className="border-none bg-transparent p-0"
          defaultValue={["left"]}
        >
          <Tooltip>
            <TooltipTrigger
              render={
                <ToolbarButton
                  aria-label="Align left"
                  render={
                    <ToggleGroupItem
                      className="rounded-full"
                      size="sm"
                      value="left"
                    />
                  }
                >
                  <AlignLeftIcon />
                </ToolbarButton>
              }
            />
            <TooltipPopup sideOffset={8}>Align left</TooltipPopup>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <ToolbarButton
                  aria-label="Align center"
                  render={
                    <ToggleGroupItem
                      className="rounded-full"
                      size="sm"
                      value="center"
                    />
                  }
                >
                  <AlignCenterIcon />
                </ToolbarButton>
              }
            />
            <TooltipPopup sideOffset={8}>Align center</TooltipPopup>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <ToolbarButton
                  aria-label="Align right"
                  render={
                    <ToggleGroupItem
                      className="rounded-full"
                      size="sm"
                      value="right"
                    />
                  }
                >
                  <AlignRightIcon />
                </ToolbarButton>
              }
            />
            <TooltipPopup sideOffset={8}>Align right</TooltipPopup>
          </Tooltip>
        </ToggleGroup>

        <ToolbarSeparator />

        <ToolbarGroup>
          <Select defaultValue="inter" items={FONTS}>
            <Tooltip>
              <TooltipTrigger
                render={
                  <ToolbarButton
                    render={
                      <SelectTrigger
                        aria-label="Font family"
                        className="min-w-28 rounded-full border-transparent bg-transparent shadow-none before:hidden hover:bg-foreground/[0.06]"
                        size="sm"
                      >
                        <SelectValue />
                      </SelectTrigger>
                    }
                  />
                }
              />
              <TooltipPopup sideOffset={8}>Font family</TooltipPopup>
            </Tooltip>
            <SelectPopup>
              {FONTS.map(({ label, value }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectPopup>
          </Select>

          <Tooltip>
            <TooltipTrigger
              render={
                <ToolbarButton
                  aria-label="Insert link"
                  render={
                    <Button
                      className="rounded-full before:rounded-full"
                      size="icon-sm"
                      variant="ghost"
                    />
                  }
                >
                  <Link2Icon />
                </ToolbarButton>
              }
            />
            <TooltipPopup sideOffset={8}>Insert link · ⌘K</TooltipPopup>
          </Tooltip>
        </ToolbarGroup>

        <ToolbarSeparator />

        <ToolbarGroup>
          <ToolbarButton
            render={
              <Button
                className="rounded-full before:rounded-full px-3"
                size="sm"
              />
            }
          >
            Publish
          </ToolbarButton>
        </ToolbarGroup>
      </Toolbar>
    </TooltipProvider>
  );
}
