import { cva, type VariantProps } from "class-variance-authority";
import type React from "react";
import { cn } from "@/lib/utils";

export const emptyVariants = cva(
  "flex w-full min-w-0 flex-1 flex-col items-center justify-center text-balance text-center",
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        sm: "gap-4 px-4 py-8",
        default: "gap-5 px-6 py-12",
        lg: "gap-6 px-8 py-16",
      },
      variant: {
        default: "",
        surface:
          "rounded-[18px] bg-card ring-1 ring-border/80 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_6px_20px_-10px_rgb(0_0_0/0.12)]",
        dashed:
          "rounded-[18px] border border-dashed border-border/80 bg-foreground/[0.015]",
        tray:
          "rounded-[22px] bg-black/[0.04] p-1 dark:bg-white/[0.04]",
      },
    },
  },
);

const emptyMediaVariants = cva(
  "flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    defaultVariants: {
      variant: "default",
    },
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "flex size-10 items-center justify-center rounded-xl bg-card text-foreground ring-1 ring-border/80 shadow-[0_1px_2px_rgb(0_0_0/0.05),0_6px_16px_-8px_rgb(0_0_0/0.16)] [&_svg:not([class*='size-'])]:size-4.5",
        stack:
          "relative flex size-9 items-center justify-center rounded-lg border bg-card not-dark:bg-clip-padding text-foreground shadow-sm/5 [&_svg:not([class*='size-'])]:size-4.5",
      },
    },
  },
);

export type EmptyVariant = VariantProps<typeof emptyVariants>["variant"];
export type EmptySize = VariantProps<typeof emptyVariants>["size"];

export function Empty({
  className,
  variant = "default",
  size = "default",
  children,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof emptyVariants>): React.ReactElement {
  if (variant === "tray") {
    return (
      <div
        className={cn(emptyVariants({ size: undefined, variant: "tray" }), className)}
        data-size={size}
        data-slot="empty"
        data-variant="tray"
        {...props}
      >
        <div
          className={cn(
            emptyVariants({ size, variant: "surface" }),
            "w-full",
          )}
        >
          {children}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(emptyVariants({ size, variant }), className)}
      data-size={size}
      data-slot="empty"
      data-variant={variant}
      {...props}
    >
      {children}
    </div>
  );
}

export function EmptyHeader({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn(
        "flex max-w-sm flex-col items-center text-center",
        className,
      )}
      data-slot="empty-header"
      {...props}
    />
  );
}

export function EmptyMedia({
  className,
  variant = "default",
  children,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof emptyMediaVariants>): React.ReactElement {
  return (
    <div
      className={cn("relative mb-4", className)}
      data-slot="empty-media"
      data-variant={variant}
      {...props}
    >
      {variant === "icon" ? (
        <div className="rounded-[15px] bg-foreground/[0.04] p-1 ring-1 ring-border/50">
          <div className={emptyMediaVariants({ variant })}>{children}</div>
        </div>
      ) : variant === "stack" ? (
        <>
          <div
            aria-hidden="true"
            className={cn(
              emptyMediaVariants({ variant }),
              "pointer-events-none absolute bottom-px origin-bottom-left -translate-x-0.5 -rotate-10 scale-84 opacity-60 shadow-none",
            )}
          />
          <div
            aria-hidden="true"
            className={cn(
              emptyMediaVariants({ variant }),
              "pointer-events-none absolute bottom-px origin-bottom-right translate-x-0.5 rotate-10 scale-84 opacity-60 shadow-none",
            )}
          />
          <div className={emptyMediaVariants({ variant })}>{children}</div>
        </>
      ) : (
        <div className={emptyMediaVariants({ variant })}>{children}</div>
      )}
    </div>
  );
}

export function EmptyTitle({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn(
        "text-base font-medium tracking-[-0.015em] text-foreground",
        className,
      )}
      data-slot="empty-title"
      {...props}
    />
  );
}

export function EmptyDescription({
  className,
  ...props
}: React.ComponentProps<"p">): React.ReactElement {
  return (
    <p
      className={cn(
        "text-xs leading-relaxed text-muted-foreground [&>a:hover]:text-foreground [&>a]:underline [&>a]:underline-offset-4 [[data-slot=empty-title]+&]:mt-1.5",
        className,
      )}
      data-slot="empty-description"
      {...props}
    />
  );
}

export function EmptyContent({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn(
        "flex w-full min-w-0 max-w-sm flex-col items-center gap-3 text-balance text-xs",
        className,
      )}
      data-slot="empty-content"
      {...props}
    />
  );
}
