"use client";

import type { ComponentProps, ReactNode, RefObject } from "react";
import { useCallback, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export type ScrollspyProps = {
  children: ReactNode;
  targetRef?: RefObject<
    HTMLElement | HTMLDivElement | Document | null | undefined
  >;
  onUpdate?: (id: string) => void;
  offset?: number;
  smooth?: boolean;
  className?: string;
  dataAttribute?: string;
  history?: boolean;
  throttleTime?: number;
};

export interface ScrollspyItemProps extends ComponentProps<"button"> {
  /** Target section element id to observe and scroll to. */
  target: string;
  /** Optional per-item scroll offset override in pixels. */
  offset?: number;
  /** Must match parent Scrollspy `dataAttribute` if customized. */
  dataAttribute?: string;
}

export function ScrollspyItem({
  target,
  offset,
  dataAttribute = "scrollspy",
  className,
  type = "button",
  ...props
}: ScrollspyItemProps) {
  const anchorAttrs = {
    [`data-${dataAttribute}-anchor`]: target,
    ...(offset !== undefined ? { [`data-${dataAttribute}-offset`]: offset } : {}),
  };

  return (
    <button
      className={cn(
        "group relative flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-start text-xs font-medium text-muted-foreground outline-none",
        "transition-[background-color,color] duration-150 hover:bg-foreground/[0.04] hover:text-foreground",
        "focus-visible:ring-2 focus-visible:ring-ring",
        "data-[active=true]:bg-foreground/[0.08] data-[active=true]:text-foreground",
        "before:pointer-events-none before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:rounded-full before:bg-foreground before:opacity-0 before:transition-opacity before:duration-150 data-[active=true]:before:opacity-100",
        className,
      )}
      data-slot="scrollspy-item"
      type={type}
      {...anchorAttrs}
      {...props}
    />
  );
}

export function Scrollspy({
  children,
  targetRef,
  onUpdate,
  className,
  offset = 0,
  smooth = true,
  dataAttribute = "scrollspy",
  history = false,
}: ScrollspyProps) {
  const selfRef = useRef<HTMLDivElement | null>(null);
  const anchorElementsRef = useRef<Element[] | null>(null);
  const prevIdTracker = useRef<string | null>(null);

  const setActiveSection = useCallback(
    (sectionId: string | null, force = false) => {
      if (!sectionId) return;
      anchorElementsRef.current?.forEach((item) => {
        const id = item.getAttribute(`data-${dataAttribute}-anchor`);
        if (id === sectionId) {
          item.setAttribute("data-active", "true");
          item.setAttribute("aria-current", "true");
        } else {
          item.removeAttribute("data-active");
          item.removeAttribute("aria-current");
        }
      });
      if (onUpdate && (force || prevIdTracker.current !== sectionId)) {
        onUpdate(sectionId);
      }
      if (history && (force || prevIdTracker.current !== sectionId)) {
        window.history.replaceState({}, "", `#${sectionId}`);
      }
      prevIdTracker.current = sectionId;
    },
    [dataAttribute, history, onUpdate],
  );

  const handleScroll = useCallback(() => {
    if (!anchorElementsRef.current || anchorElementsRef.current.length === 0)
      return;

    let scrollElement =
      targetRef?.current === document
        ? document.documentElement
        : (targetRef?.current as HTMLElement);

    if (!scrollElement) return;

    const viewport = scrollElement.querySelector(
      '[data-slot="scroll-area-viewport"]',
    );
    if (viewport instanceof HTMLElement) {
      scrollElement = viewport;
    }

    const scrollTop =
      scrollElement === document.documentElement
        ? window.scrollY || document.documentElement.scrollTop
        : scrollElement.scrollTop;

    let activeIdx = 0;
    let minDelta = Number.POSITIVE_INFINITY;

    anchorElementsRef.current.forEach((anchor, idx) => {
      const sectionId = anchor.getAttribute(`data-${dataAttribute}-anchor`);
      if (!sectionId) return;
      const sectionElement = document.getElementById(sectionId);
      if (!sectionElement) return;

      let customOffset = offset;
      const dataOffset = anchor.getAttribute(`data-${dataAttribute}-offset`);
      if (dataOffset) customOffset = Number.parseInt(dataOffset, 10);

      const delta = Math.abs(
        sectionElement.offsetTop - customOffset - scrollTop,
      );

      if (
        sectionElement.offsetTop - customOffset <= scrollTop + 2 &&
        delta < minDelta
      ) {
        minDelta = delta;
        activeIdx = idx;
      }
    });

    const scrollHeight = scrollElement.scrollHeight;
    const clientHeight = scrollElement.clientHeight;

    if (scrollTop + clientHeight >= scrollHeight - 2) {
      activeIdx = anchorElementsRef.current.length - 1;
    }

    const activeAnchor = anchorElementsRef.current[activeIdx];
    const sectionId =
      activeAnchor?.getAttribute(`data-${dataAttribute}-anchor`) || null;

    setActiveSection(sectionId);
  }, [targetRef, dataAttribute, offset, setActiveSection]);

  const scrollTo = useCallback(
    (anchorElement: HTMLElement) => (event?: Event) => {
      if (event) event.preventDefault();
      const sectionId =
        anchorElement
          .getAttribute(`data-${dataAttribute}-anchor`)
          ?.replace("#", "") || null;
      if (!sectionId) return;
      const sectionElement = document.getElementById(sectionId);
      if (!sectionElement) return;

      let scrollToElement: HTMLElement | Window | null =
        targetRef?.current === document
          ? window
          : (targetRef?.current as HTMLElement);

      if (scrollToElement instanceof HTMLElement) {
        const viewport = scrollToElement.querySelector(
          '[data-slot="scroll-area-viewport"]',
        );
        if (viewport instanceof HTMLElement) {
          scrollToElement = viewport;
        }
      }

      let customOffset = offset;
      const dataOffset = anchorElement.getAttribute(
        `data-${dataAttribute}-offset`,
      );
      if (dataOffset) {
        customOffset = Number.parseInt(dataOffset, 10);
      }

      const scrollTop = Math.max(0, sectionElement.offsetTop - customOffset);

      if (scrollToElement && "scrollTo" in scrollToElement) {
        scrollToElement.scrollTo({
          top: scrollTop,
          left: 0,
          behavior: smooth ? "smooth" : "auto",
        });
      }
      setActiveSection(sectionId, true);
    },
    [dataAttribute, offset, smooth, targetRef, setActiveSection],
  );

  const scrollToHashSection = useCallback(() => {
    if (!history) return;
    const hash = CSS.escape(window.location.hash.replace("#", ""));

    if (hash) {
      const targetElement = document.querySelector(
        `[data-${dataAttribute}-anchor="${hash}"]`,
      ) as HTMLElement | null;
      if (targetElement) {
        scrollTo(targetElement)();
      }
    }
  }, [dataAttribute, history, scrollTo]);

  useEffect(() => {
    if (selfRef.current) {
      anchorElementsRef.current = Array.from(
        selfRef.current.querySelectorAll(`[data-${dataAttribute}-anchor]`),
      );
    }

    const currentAnchors = anchorElementsRef.current ?? [];
    const clickHandlers = new Map<Element, (event: Event) => void>();

    for (const item of currentAnchors) {
      const handler = scrollTo(item as HTMLElement);
      clickHandlers.set(item, handler);
      item.addEventListener("click", handler);
    }

    const onScroll = (event: Event) => {
      const scrollElement =
        targetRef?.current === document
          ? window
          : (targetRef?.current as HTMLElement);
      if (!scrollElement) return;

      if (
        scrollElement === window ||
        (scrollElement instanceof HTMLElement &&
          scrollElement.contains(event.target as Node))
      ) {
        handleScroll();
      }
    };

    window.addEventListener("scroll", onScroll, true);

    const initialTimeout = setTimeout(() => {
      scrollToHashSection();
      handleScroll();
    }, 80);

    return () => {
      window.removeEventListener("scroll", onScroll, true);
      for (const [item, handler] of clickHandlers) {
        item.removeEventListener("click", handler);
      }
      clearTimeout(initialTimeout);
    };
  }, [
    targetRef,
    handleScroll,
    dataAttribute,
    scrollTo,
    scrollToHashSection,
  ]);

  return (
    <div className={className} data-slot="scrollspy" ref={selfRef}>
      {children}
    </div>
  );
}
