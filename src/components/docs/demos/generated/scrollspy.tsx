"use client";

import { useRef, useState } from "react";
import { ScrollArea } from "@/registry/default/ui/scroll-area";
import { Scrollspy, ScrollspyItem } from "@/registry/default/ui/scrollspy";

const SECTIONS = [
  {
    id: "scrollspy-overview",
    index: "01",
    title: "Overview",
    tag: "Tracking",
    body: "Scrollspy observes the scroll position of a container or viewport and highlights the corresponding navigation anchor in real time.",
    detail: "Automatically detects Base UI ScrollArea viewports without manual wiring.",
  },
  {
    id: "scrollspy-composition",
    index: "02",
    title: "Composition",
    tag: "Base UI",
    body: "Use ScrollspyItem for out-of-the-box high-contrast monochrome states in both light and dark themes, or attach data-scrollspy-anchor to any custom trigger.",
    detail: "Sets both data-active=\"true\" and aria-current=\"true\" on the active item.",
  },
  {
    id: "scrollspy-offsets",
    index: "03",
    title: "Scroll Offsets",
    tag: "Precision",
    body: "Configure a shared offset prop on Scrollspy or pass a per-item offset on ScrollspyItem to account for sticky headers and floating toolbars.",
    detail: "Supports smooth scrolling and automatic last-section activation at bottom.",
  },
  {
    id: "scrollspy-callbacks",
    index: "04",
    title: "Callbacks & Hash",
    tag: "State Sync",
    body: "Listen to section transitions via onUpdate(id) to sync breadcrumbs, progress indicators, or analytics. Opt into URL hash sync with history={true}.",
    detail: "Cleans up all click and scroll listeners cleanly on unmount.",
  },
];

export default function ScrollspyDemo() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeId, setActiveId] = useState(SECTIONS[0].id);
  const activeSection =
    SECTIONS.find((section) => section.id === activeId) ?? SECTIONS[0];

  return (
    <div className="w-full max-w-2xl rounded-[22px] bg-black/[0.04] p-1 dark:bg-white/[0.04]">
      <div className="overflow-hidden rounded-[18px] bg-card ring-1 ring-border/80 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_6px_20px_-10px_rgb(0_0_0/0.12)]">
        <div className="flex items-center justify-between border-b border-border/50 px-4 py-2.5">
          <span className="text-xs font-medium text-foreground">
            On this page
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-muted-foreground">
            <span className="size-1.5 rounded-full bg-foreground/70" />
            {`${activeSection.index} · ${activeSection.title}`}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[180px_minmax(0,1fr)]">
          <div className="border-b border-border/50 p-3 sm:border-r sm:border-b-0">
            <Scrollspy
              className="flex flex-row gap-1 overflow-x-auto sm:flex-col"
              offset={16}
              onUpdate={setActiveId}
              targetRef={containerRef}
            >
              {SECTIONS.map((section) => (
                <ScrollspyItem
                  className="shrink-0 sm:w-full"
                  key={section.id}
                  target={section.id}
                >
                  <span className="font-mono text-[10px] tabular-nums opacity-55">
                    {section.index}
                  </span>
                  <span className="truncate">{section.title}</span>
                </ScrollspyItem>
              ))}
            </Scrollspy>
          </div>

          <div className="min-w-0" ref={containerRef}>
            <ScrollArea className="h-[300px]" scrollFade>
              <div className="space-y-4 p-4">
                {SECTIONS.map((section) => (
                  <section
                    className="rounded-xl bg-foreground/[0.025] p-4 ring-1 ring-border/55"
                    id={section.id}
                    key={section.id}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                          {section.index}
                        </span>
                        <h3 className="text-sm font-medium text-foreground">
                          {section.title}
                        </h3>
                      </div>
                      <span className="rounded-full bg-foreground/[0.05] px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                        {section.tag}
                      </span>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
                      {section.body}
                    </p>
                    <p className="mt-3 border-t border-border/45 pt-2.5 font-mono text-[11px] text-foreground/75">
                      {section.detail}
                    </p>
                  </section>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>
      </div>
    </div>
  );
}
