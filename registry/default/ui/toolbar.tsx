"use client";

import { Toolbar as ToolbarPrimitive } from "@base-ui/react/toolbar";
import { cva, type VariantProps } from "class-variance-authority";
import type React from "react";
import { cn } from "@/lib/utils";

export const toolbarVariants = cva(
  "relative inline-flex max-w-full flex-wrap items-center text-card-foreground outline-none data-[orientation=vertical]:flex-col",
  {
    defaultVariants: {
      size: "default",
      variant: "surface",
    },
    variants: {
      size: {
        sm: "gap-1 p-1",
        default: "gap-1.5 p-1.5",
        lg: "gap-2 p-2",
      },
      variant: {
        surface:
          "rounded-xl border border-border/85 bg-card not-dark:bg-clip-padding shadow-xs/5",
        floating:
          "rounded-full border border-border/80 bg-card/95 backdrop-blur-md shadow-[0_2px_8px_-2px_rgb(0_0_0/0.08),0_12px_28px_-12px_rgb(0_0_0/0.18)]",
        tray:
          "rounded-2xl bg-black/[0.04] p-1 ring-1 ring-border/75 dark:bg-white/[0.04]",
      },
    },
  },
);

export type ToolbarVariant = VariantProps<typeof toolbarVariants>["variant"];
export type ToolbarSize = VariantProps<typeof toolbarVariants>["size"];

export function Toolbar({
  className,
  variant = "surface",
  size = "default",
  ...props
}: ToolbarPrimitive.Root.Props &
  VariantProps<typeof toolbarVariants>): React.ReactElement {
  return (
    <ToolbarPrimitive.Root
      className={cn(toolbarVariants({ size, variant }), className)}
      data-size={size}
      data-slot="toolbar"
      data-variant={variant}
      {...props}
    />
  );
}

export function ToolbarButton({
  className,
  render,
  ...props
}: ToolbarPrimitive.Button.Props): React.ReactElement {
  return (
    <ToolbarPrimitive.Button
      className={cn(
        !render &&
          "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 hover:bg-foreground/[0.06] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0",
        className,
      )}
      data-slot="toolbar-button"
      render={render}
      {...props}
    />
  );
}

export function ToolbarLink({
  className,
  render,
  ...props
}: ToolbarPrimitive.Link.Props): React.ReactElement {
  return (
    <ToolbarPrimitive.Link
      className={cn(
        !render &&
          "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground outline-none transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
      data-slot="toolbar-link"
      render={render}
      {...props}
    />
  );
}

export function ToolbarInput({
  className,
  ...props
}: ToolbarPrimitive.Input.Props): React.ReactElement {
  return (
    <ToolbarPrimitive.Input
      className={cn(className)}
      data-slot="toolbar-input"
      {...props}
    />
  );
}

export function ToolbarGroup({
  className,
  ...props
}: ToolbarPrimitive.Group.Props): React.ReactElement {
  return (
    <ToolbarPrimitive.Group
      className={cn("flex items-center gap-1", className)}
      data-slot="toolbar-group"
      {...props}
    />
  );
}

export function ToolbarSeparator({
  className,
  ...props
}: ToolbarPrimitive.Separator.Props): React.ReactElement {
  return (
    <ToolbarPrimitive.Separator
      className={cn(
        "shrink-0 bg-border/75 data-[orientation=horizontal]:my-0.5 data-[orientation=vertical]:my-1.5 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:not-[[class^='h-']]:not-[[class*='_h-']]:self-stretch",
        className,
      )}
      data-slot="toolbar-separator"
      {...props}
    />
  );
}

export { ToolbarPrimitive };
