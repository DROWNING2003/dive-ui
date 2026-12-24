"use client";

import { ArrowUpRight, Menu } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/default/ui/button";
import {
  Sheet,
  SheetHeader,
  SheetPanel,
  SheetPopup,
  SheetTitle,
  SheetTrigger,
} from "@/registry/default/ui/sheet";

export interface NavbarItem {
  label: string;
  href: string;
  active?: boolean;
  external?: boolean;
  badge?: string;
}

export type NavbarVariant = "sticky" | "floating" | "bordered";
export type NavbarMaxWidth = "5xl" | "6xl" | "7xl" | "full";

export interface NavbarProps {
  /** Brand element rendered on the left (logo, wordmark, or link). */
  brand?: React.ReactNode;
  /** Navigation links shown inline on desktop and inside the mobile Sheet. */
  items?: NavbarItem[];
  /** Right-side action controls (search trigger, theme toggle, CTA buttons). */
  actions?: React.ReactNode;
  /** Optional footer section inside the mobile Sheet drawer. */
  mobileFooter?: React.ReactNode;
  /** Visual surface style. */
  variant?: NavbarVariant;
  /** Inner container width constraint. */
  maxWidth?: NavbarMaxWidth;
  /** Custom link renderer for framework routers (e.g. Next.js `<Link>`). */
  renderLink?: (
    item: NavbarItem,
    className: string,
    onSelect?: () => void,
  ) => React.ReactNode;
  /** Accessible label for the mobile drawer trigger button. */
  mobileMenuLabel?: string;
  /** Heading shown inside the mobile Sheet header. Defaults to `brand`. */
  mobileTitle?: React.ReactNode;
  /** Controlled mobile drawer open state. */
  mobileOpen?: boolean;
  /** Callback when the mobile drawer open state changes. */
  onMobileOpenChange?: (open: boolean) => void;
  /** Keep the mobile trigger visible at all viewports (useful for previews). */
  alwaysShowMobileTrigger?: boolean;
  className?: string;
}

const MAX_WIDTH_CLASS: Record<NavbarMaxWidth, string> = {
  "5xl": "max-w-5xl",
  "6xl": "max-w-6xl",
  "7xl": "max-w-7xl",
  full: "max-w-none",
};

const DEFAULT_ITEMS: NavbarItem[] = [
  { label: "Components", href: "#components", active: true },
  { label: "Blocks", href: "#blocks" },
  { label: "AI", href: "#ai", badge: "131" },
  { label: "Docs", href: "#docs" },
];

export function Navbar({
  brand = (
    <span className="font-mono text-xs font-medium tracking-[0.24em] text-foreground uppercase">
      DIVE UI
    </span>
  ),
  items = DEFAULT_ITEMS,
  actions,
  mobileFooter,
  variant = "sticky",
  maxWidth = "5xl",
  renderLink,
  mobileMenuLabel = "Open navigation menu",
  mobileTitle,
  mobileOpen,
  onMobileOpenChange,
  alwaysShowMobileTrigger = false,
  className,
}: NavbarProps) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isControlled = mobileOpen !== undefined;
  const open = isControlled ? mobileOpen : internalOpen;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setInternalOpen(next);
      }
      onMobileOpenChange?.(next);
    },
    [isControlled, onMobileOpenChange],
  );

  const renderNavLink = (
    item: NavbarItem,
    linkClassName: string,
    onSelect?: () => void,
  ) => {
    if (renderLink) {
      return renderLink(item, linkClassName, onSelect);
    }
    return (
      <a
        href={item.href}
        onClick={onSelect}
        target={item.external ? "_blank" : undefined}
        rel={item.external ? "noopener noreferrer" : undefined}
        className={linkClassName}
      >
        <span>{item.label}</span>
        {item.badge ? (
          <span className="rounded-full bg-muted px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted-foreground tabular-nums">
            {item.badge}
          </span>
        ) : null}
        {item.external ? (
          <ArrowUpRight className="size-3 text-muted-foreground" />
        ) : null}
      </a>
    );
  };

  const innerContent = (
    <div
      className={cn(
        "mx-auto flex w-full items-center justify-between gap-4",
        variant === "floating"
          ? "h-12 px-4 sm:px-5"
          : cn("h-14 px-5 sm:px-8", MAX_WIDTH_CLASS[maxWidth]),
      )}
    >
      <div className="flex min-w-0 items-center gap-6">
        <div className="shrink-0">{brand}</div>

        {items.length > 0 ? (
          <nav
            className="hidden items-center gap-1 md:flex"
            aria-label="Main navigation"
          >
            {items.map((item) => (
              <React.Fragment key={`${item.href}-${item.label}`}>
                {renderNavLink(
                  item,
                  cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-colors",
                    item.active
                      ? "bg-muted font-medium text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  ),
                )}
              </React.Fragment>
            ))}
          </nav>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {actions}

        {items.length > 0 ? (
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={mobileMenuLabel}
                  className={cn(!alwaysShowMobileTrigger && "md:hidden")}
                />
              }
            >
              <Menu className="size-4" />
            </SheetTrigger>
            <SheetPopup side="right" className="max-w-xs">
              <SheetHeader>
                <SheetTitle className="flex items-center">
                  {mobileTitle ?? brand}
                </SheetTitle>
              </SheetHeader>
              <SheetPanel>
                <nav
                  className="flex flex-col gap-1"
                  aria-label="Mobile navigation"
                >
                  {items.map((item) => (
                    <React.Fragment key={`mobile-${item.href}-${item.label}`}>
                      {renderNavLink(
                        item,
                        cn(
                          "flex items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors",
                          item.active
                            ? "bg-muted font-medium text-foreground"
                            : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                        ),
                        () => setOpen(false),
                      )}
                    </React.Fragment>
                  ))}
                </nav>
                {mobileFooter ? (
                  <div className="mt-6 border-t border-border/70 pt-4">
                    {mobileFooter}
                  </div>
                ) : null}
              </SheetPanel>
            </SheetPopup>
          </Sheet>
        ) : null}
      </div>
    </div>
  );

  if (variant === "floating") {
    return (
      <header
        data-slot="navbar"
        data-variant="floating"
        className={cn("sticky top-3 z-40 px-4 sm:px-6", className)}
      >
        <div
          className={cn(
            "mx-auto w-full rounded-full border border-border/60 bg-muted/45 p-1 backdrop-blur-md",
            MAX_WIDTH_CLASS[maxWidth],
          )}
        >
          <div className="rounded-full border border-border/70 bg-card/90 shadow-xs">
            {innerContent}
          </div>
        </div>
      </header>
    );
  }

  return (
    <header
      data-slot="navbar"
      data-variant={variant}
      className={cn(
        "z-40 w-full border-b border-border/60",
        variant === "sticky"
          ? "sticky top-0 bg-background/80 backdrop-blur-md"
          : "bg-card",
        className,
      )}
    >
      {innerContent}
    </header>
  );
}

export default Navbar;
