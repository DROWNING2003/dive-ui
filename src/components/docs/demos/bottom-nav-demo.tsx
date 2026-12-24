"use client";

import { Compass, FolderKanban, Home, Inbox, User } from "lucide-react";
import * as React from "react";
import {
  BottomNav,
  type BottomNavItem,
  type BottomNavLabelMode,
  type BottomNavVariant,
} from "@/registry/default/blocks/bottom-nav";
import { cn } from "@/lib/utils";

const VARIANTS: { id: BottomNavVariant; label: string }[] = [
  { id: "floating", label: "Floating" },
  { id: "docked", label: "Docked" },
  { id: "minimal", label: "Minimal" },
];

const LABEL_MODES: { id: BottomNavLabelMode; label: string }[] = [
  { id: "always", label: "Always" },
  { id: "active", label: "Active only" },
  { id: "never", label: "Icons only" },
];

const DEMO_ITEMS: BottomNavItem[] = [
  { id: "home", label: "Home", icon: <Home /> },
  { id: "explore", label: "Explore", icon: <Compass /> },
  { id: "projects", label: "Projects", icon: <FolderKanban /> },
  { id: "inbox", label: "Inbox", icon: <Inbox />, badge: 3 },
  { id: "profile", label: "Profile", icon: <User /> },
];

export default function BottomNavDemo() {
  const [variant, setVariant] = React.useState<BottomNavVariant>("floating");
  const [showLabels, setShowLabels] =
    React.useState<BottomNavLabelMode>("always");
  const [activeId, setActiveId] = React.useState("home");

  const activeItem = DEMO_ITEMS.find((item) => item.id === activeId);

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-full border border-border/70 bg-muted/60 p-0.5">
          {VARIANTS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setVariant(item.id)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                variant === item.id
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="inline-flex rounded-full border border-border/70 bg-muted/60 p-0.5">
          {LABEL_MODES.map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setShowLabels(mode.id)}
              className={cn(
                "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                showLabels === mode.id
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-[22px] border border-border/60 bg-muted/35 p-1.5">
        <div className="flex min-h-[210px] flex-col justify-between overflow-hidden rounded-[18px] border border-border/70 bg-background">
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-8 text-center">
            <span className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
              Active Route
            </span>
            <p className="mt-1.5 text-lg font-medium tracking-tight text-foreground">
              {activeItem?.label}
            </p>
          </div>

          <div
            className={cn(
              "flex justify-center",
              variant !== "docked" && "px-4 pb-4",
            )}
          >
            <BottomNav
              items={DEMO_ITEMS}
              activeId={activeId}
              onSelect={(item) => setActiveId(item.id)}
              variant={variant}
              showLabels={showLabels}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
