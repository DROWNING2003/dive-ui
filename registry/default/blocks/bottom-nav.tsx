"use client";

import { LayoutGroup, MotionConfig, motion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";

export interface BottomNavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
  badge?: string | number | boolean;
  disabled?: boolean;
}

export type BottomNavVariant = "floating" | "docked" | "minimal";
export type BottomNavLabelMode = "always" | "active" | "never";

export interface BottomNavProps {
  items: BottomNavItem[];
  /** Controlled active item id. */
  activeId?: string;
  /** Default active item id when uncontrolled. */
  defaultActiveId?: string;
  /** Called when an item is selected. */
  onSelect?: (item: BottomNavItem) => void;
  /** Visual style of the bottom navigation bar. */
  variant?: BottomNavVariant;
  /** Controls when item labels are displayed. */
  showLabels?: BottomNavLabelMode;
  /** Custom link renderer for framework routers (e.g. Next.js `<Link>`). */
  renderLink?: (
    item: BottomNavItem,
    className: string,
    children: React.ReactNode,
    onSelect: () => void,
  ) => React.ReactNode;
  /** Accessible navigation landmark label. */
  ariaLabel?: string;
  className?: string;
}

const INDICATOR_SPRING = {
  type: "spring",
  bounce: 0.16,
  duration: 0.42,
} as const;

export function BottomNav({
  items,
  activeId,
  defaultActiveId,
  onSelect,
  variant = "floating",
  showLabels = "always",
  renderLink,
  ariaLabel = "Bottom navigation",
  className,
}: BottomNavProps) {
  const groupId = React.useId();
  const [internalActive, setInternalActive] = React.useState(
    defaultActiveId ?? items[0]?.id ?? "",
  );
  const currentId = activeId ?? internalActive;

  const handleSelect = (item: BottomNavItem) => {
    if (item.disabled) return;
    if (activeId === undefined) {
      setInternalActive(item.id);
    }
    onSelect?.(item);
  };

  const renderBadge = (badge: BottomNavItem["badge"], active: boolean) => {
    if (!badge) return null;
    if (badge === true) {
      return (
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-0.5 right-0.5 size-1.5 rounded-full transition-colors duration-200",
            active && variant === "floating"
              ? "bg-background"
              : "bg-foreground",
          )}
        />
      );
    }
    return (
      <span
        className={cn(
          "absolute -top-1 -right-2 inline-flex min-w-4 items-center justify-center rounded-full px-1 font-mono text-[9px] font-medium leading-4 tabular-nums transition-colors duration-200",
          active && variant === "floating"
            ? "bg-background text-foreground"
            : "bg-foreground text-background",
        )}
      >
        {badge}
      </span>
    );
  };

  const renderItem = (item: BottomNavItem) => {
    const active = item.id === currentId;
    const labelVisible =
      showLabels === "always" || (showLabels === "active" && active);

    const itemClassName = cn(
      "group relative inline-flex select-none items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-ring",
      "transition-[color,transform] duration-150 ease-out active:scale-[0.95]",
      item.disabled && "pointer-events-none opacity-40",
      variant === "floating" &&
        cn(
          "h-10 rounded-full px-3.5 text-xs font-medium",
          active
            ? "text-background"
            : "text-muted-foreground hover:text-foreground",
        ),
      variant === "docked" &&
        cn(
          "flex-1 flex-col gap-1 py-2 text-[11px] font-medium",
          active
            ? "text-foreground"
            : "text-muted-foreground hover:text-foreground",
        ),
      variant === "minimal" &&
        cn(
          "h-10 flex-col gap-1 rounded-xl px-3 text-[11px] font-medium",
          active
            ? "text-foreground"
            : "text-muted-foreground hover:text-foreground",
        ),
    );

    const content = (
      <>
        {active && variant === "floating" ? (
          <motion.span
            layoutId={`${groupId}-pill`}
            aria-hidden="true"
            style={{ borderRadius: 9999 }}
            className="pointer-events-none absolute inset-0 bg-foreground"
            transition={INDICATOR_SPRING}
          />
        ) : null}

        {active && variant === "docked" ? (
          <motion.span
            layoutId={`${groupId}-bar`}
            aria-hidden="true"
            style={{ borderRadius: 9999 }}
            className="pointer-events-none absolute top-0 inset-x-5 h-0.5 bg-foreground"
            transition={INDICATOR_SPRING}
          />
        ) : null}

        {active && variant === "minimal" ? (
          <motion.span
            layoutId={`${groupId}-tile`}
            aria-hidden="true"
            style={{ borderRadius: 12 }}
            className="pointer-events-none absolute inset-0 bg-muted"
            transition={INDICATOR_SPRING}
          />
        ) : null}

        <span
          className={cn(
            "relative z-10 inline-flex shrink-0 items-center justify-center transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [&_svg]:size-4",
            !active && "group-hover:scale-110",
          )}
        >
          {item.icon}
          {renderBadge(item.badge, active)}
        </span>

        {variant === "floating" && showLabels === "active" ? (
          <span
            className={cn(
              "relative z-10 grid overflow-hidden transition-[grid-template-columns,opacity,margin] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
              active
                ? "ml-2 grid-cols-[1fr] opacity-100"
                : "ml-0 grid-cols-[0fr] opacity-0",
            )}
          >
            <span className="min-w-0 overflow-hidden whitespace-nowrap leading-none">
              {item.label}
            </span>
          </span>
        ) : labelVisible ? (
          <span
            className={cn(
              "relative z-10 truncate leading-none",
              variant === "floating" && "ml-2",
            )}
          >
            {item.label}
          </span>
        ) : (
          <span className="sr-only">{item.label}</span>
        )}
      </>
    );

    if (renderLink && item.href) {
      return (
        <React.Fragment key={item.id}>
          {renderLink(item, itemClassName, content, () => handleSelect(item))}
        </React.Fragment>
      );
    }

    if (item.href) {
      return (
        <a
          key={item.id}
          href={item.href}
          aria-current={active ? "page" : undefined}
          onClick={(e) => {
            if (item.href?.startsWith("#")) {
              e.preventDefault();
            }
            handleSelect(item);
          }}
          className={itemClassName}
        >
          {content}
        </a>
      );
    }

    return (
      <button
        key={item.id}
        type="button"
        disabled={item.disabled}
        aria-current={active ? "page" : undefined}
        onClick={() => handleSelect(item)}
        className={itemClassName}
      >
        {content}
      </button>
    );
  };

  let body: React.ReactNode;

  if (variant === "floating") {
    body = (
      <nav
        aria-label={ariaLabel}
        data-slot="bottom-nav"
        data-variant="floating"
        className={cn(
          "inline-flex rounded-full border border-border/60 bg-muted/45 p-1 backdrop-blur-md",
          className,
        )}
      >
        <div className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-card/95 p-1 shadow-lg shadow-black/10 dark:shadow-black/40">
          {items.map(renderItem)}
        </div>
      </nav>
    );
  } else if (variant === "docked") {
    body = (
      <nav
        aria-label={ariaLabel}
        data-slot="bottom-nav"
        data-variant="docked"
        className={cn(
          "w-full border-t border-border/70 bg-background/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-md",
          className,
        )}
      >
        <div className="mx-auto flex max-w-lg items-center justify-around px-2">
          {items.map(renderItem)}
        </div>
      </nav>
    );
  } else {
    body = (
      <nav
        aria-label={ariaLabel}
        data-slot="bottom-nav"
        data-variant="minimal"
        className={cn(
          "inline-flex items-center gap-1 rounded-2xl border border-border/70 bg-card p-1.5",
          className,
        )}
      >
        {items.map(renderItem)}
      </nav>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={groupId}>{body}</LayoutGroup>
    </MotionConfig>
  );
}

export default BottomNav;
