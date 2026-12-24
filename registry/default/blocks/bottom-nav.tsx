"use client";

import {
  animate,
  MotionConfig,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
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

/** Critically damped spring (Apple WWDC Fluid Interfaces default: damping 1.0, bounce 0). */
const SETTLE_SPRING = {
  type: "spring",
  bounce: 0,
  duration: 0.34,
} as const;

const DRAG_THRESHOLD = 6;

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
  const reduceMotion = useReducedMotion();
  const [internalActive, setInternalActive] = React.useState(
    defaultActiveId ?? items[0]?.id ?? "",
  );
  const [isScrubbing, setIsScrubbing] = React.useState(false);
  const currentId = activeId ?? internalActive;

  const trackRef = React.useRef<HTMLDivElement>(null);
  const itemRefs = React.useRef<Map<string, HTMLElement>>(new Map());
  const mountedRef = React.useRef(false);
  const scrubRef = React.useRef<{
    pointerId: number;
    startX: number;
    active: boolean;
    lastId: string;
  } | null>(null);
  const suppressClickRef = React.useRef(false);

  const indicatorX = useMotionValue(0);
  const indicatorWidth = useMotionValue(0);
  const indicatorOpacity = useMotionValue(0);

  const selectItem = React.useCallback(
    (item: BottomNavItem) => {
      if (item.disabled) return;
      if (activeId === undefined) {
        setInternalActive(item.id);
      }
      onSelect?.(item);
    },
    [activeId, onSelect],
  );

  const measureActive = React.useCallback(
    (immediate = false) => {
      const el = itemRefs.current.get(currentId);
      const track = trackRef.current;
      if (!el || !track) return;

      const trackRect = track.getBoundingClientRect();
      const itemRect = el.getBoundingClientRect();
      const targetX = itemRect.left - trackRect.left;
      const targetW = itemRect.width;

      if (immediate || reduceMotion || !mountedRef.current) {
        indicatorX.jump(targetX);
        indicatorWidth.jump(targetW);
        indicatorOpacity.jump(1);
        mountedRef.current = true;
        return;
      }

      animate(indicatorX, targetX, SETTLE_SPRING);
      animate(indicatorWidth, targetW, SETTLE_SPRING);
      indicatorOpacity.set(1);
    },
    [currentId, indicatorOpacity, indicatorWidth, indicatorX, reduceMotion],
  );

  const measureActiveRef = React.useRef(measureActive);
  measureActiveRef.current = measureActive;

  // Sync indicator on selection, variant, or label mode changes.
  React.useLayoutEffect(() => {
    measureActive(false);
  }, [measureActive, variant, showLabels, items.length]);

  // Keep indicator locked on viewport resize without interrupting tab-switch springs.
  React.useEffect(() => {
    const onResize = () => {
      if (!scrubRef.current?.active) {
        measureActiveRef.current(true);
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // 1:1 horizontal pointer scrubbing across the bar (iOS Tab Bar feel).
  const itemAtClientX = (clientX: number): BottomNavItem | null => {
    for (const item of items) {
      if (item.disabled) continue;
      const el = itemRefs.current.get(item.id);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right) {
        return item;
      }
    }
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    scrubRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      active: false,
      lastId: currentId,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const scrub = scrubRef.current;
    const track = trackRef.current;
    if (!scrub || scrub.pointerId !== e.pointerId || !track) return;

    if (!scrub.active) {
      if (Math.abs(e.clientX - scrub.startX) < DRAG_THRESHOLD) return;
      scrub.active = true;
      setIsScrubbing(true);
      try {
        track.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture errors on synthetic events.
      }
    }

    const trackRect = track.getBoundingClientRect();
    const w = indicatorWidth.get();
    const minX = variant === "docked" ? 0 : 4;
    const maxX = Math.max(minX, trackRect.width - w - minX);
    const rawX = e.clientX - trackRect.left - w / 2;
    const clampedX = Math.min(maxX, Math.max(minX, rawX));
    indicatorX.set(clampedX);

    const hit = itemAtClientX(e.clientX);
    if (hit && hit.id !== scrub.lastId) {
      scrub.lastId = hit.id;
      selectItem(hit);
    }
  };

  const endScrub = (e: React.PointerEvent<HTMLDivElement>) => {
    const scrub = scrubRef.current;
    if (!scrub || scrub.pointerId !== e.pointerId) return;
    const wasScrubbing = scrub.active;
    scrubRef.current = null;
    if (wasScrubbing) {
      setIsScrubbing(false);
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
      measureActive(false);
    }
  };

  const renderBadge = (badge: BottomNavItem["badge"], active: boolean) => {
    if (!badge) return null;
    if (badge === true) {
      return (
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-0.5 right-0.5 size-1.5 rounded-full transition-colors duration-150",
            active && variant === "floating"
              ? "bg-primary-foreground"
              : "bg-primary",
          )}
        />
      );
    }
    return (
      <span
        className={cn(
          "absolute -top-1 -right-2 inline-flex min-w-4 items-center justify-center rounded-full px-1 font-mono text-[9px] font-medium leading-4 tabular-nums transition-colors duration-150",
          active && variant === "floating"
            ? "bg-primary-foreground text-primary"
            : "bg-primary text-primary-foreground",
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
      "group relative z-10 inline-flex select-none items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-ring",
      "transition-[color,transform] duration-100 ease-out active:scale-[0.96]",
      item.disabled && "pointer-events-none opacity-40",
      variant === "floating" &&
        cn(
          "h-10 gap-2 rounded-full px-3.5 text-xs font-medium",
          active
            ? "text-primary-foreground"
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

    const setRef = (node: HTMLElement | null) => {
      if (node) {
        itemRefs.current.set(item.id, node);
      } else {
        itemRefs.current.delete(item.id);
      }
    };

    const content = (
      <>
        <span className="relative inline-flex shrink-0 items-center justify-center [&_svg]:size-4">
          {item.icon}
          {renderBadge(item.badge, active)}
        </span>
        {labelVisible ? (
          showLabels === "active" ? (
            <motion.span
              key={`${item.id}-active-label`}
              initial={{ opacity: 0, filter: "blur(2px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              transition={{ duration: 0.18, delay: 0.06, ease: [0.23, 1, 0.32, 1] }}
              className="truncate leading-none"
            >
              {item.label}
            </motion.span>
          ) : (
            <span className="truncate leading-none">{item.label}</span>
          )
        ) : (
          <span className="sr-only">{item.label}</span>
        )}
      </>
    );

    if (renderLink && item.href) {
      return (
        <span
          key={item.id}
          ref={setRef}
          className={cn("inline-flex", variant === "docked" && "flex-1")}
        >
          {renderLink(
            item,
            cn(itemClassName, variant === "docked" && "w-full"),
            content,
            () => {
              if (!suppressClickRef.current) selectItem(item);
            },
          )}
        </span>
      );
    }

    if (item.href) {
      return (
        <a
          key={item.id}
          ref={setRef}
          href={item.href}
          aria-current={active ? "page" : undefined}
          draggable={false}
          onClick={(e) => {
            if (suppressClickRef.current || item.href?.startsWith("#")) {
              e.preventDefault();
            }
            if (!suppressClickRef.current) {
              selectItem(item);
            }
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
        ref={setRef}
        type="button"
        disabled={item.disabled}
        aria-current={active ? "page" : undefined}
        onClick={() => {
          if (!suppressClickRef.current) {
            selectItem(item);
          }
        }}
        className={itemClassName}
      >
        {content}
      </button>
    );
  };

  const indicator = (
    <motion.span
      aria-hidden="true"
      style={{
        x: indicatorX,
        width: indicatorWidth,
        opacity: indicatorOpacity,
      }}
      animate={{ scale: isScrubbing ? 1.03 : 1 }}
      transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
      className={cn(
        "pointer-events-none absolute left-0 will-change-transform",
        variant === "floating" && "inset-y-1 rounded-full bg-primary",
        variant === "docked" && "top-0 h-0.5 rounded-full bg-primary",
        variant === "minimal" && "inset-y-1.5 rounded-xl bg-muted",
      )}
    />
  );

  const trackProps = {
    ref: trackRef,
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onPointerUp: endScrub,
    onPointerCancel: endScrub,
    onLostPointerCapture: endScrub,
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
        <div
          {...trackProps}
          className="relative inline-flex touch-pan-y items-center gap-1 rounded-full border border-border/70 bg-card/95 p-1 shadow-lg shadow-black/10 dark:shadow-black/40"
        >
          {indicator}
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
        <div
          {...trackProps}
          className="relative mx-auto flex max-w-lg touch-pan-y items-center justify-around px-2"
        >
          {indicator}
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
          "inline-flex rounded-2xl border border-border/70 bg-card",
          className,
        )}
      >
        <div
          {...trackProps}
          className="relative inline-flex touch-pan-y items-center gap-1 p-1.5"
        >
          {indicator}
          {items.map(renderItem)}
        </div>
      </nav>
    );
  }

  return <MotionConfig reducedMotion="user">{body}</MotionConfig>;
}

export default BottomNav;
