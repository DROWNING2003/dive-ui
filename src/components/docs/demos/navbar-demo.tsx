"use client";

import { Github, Search } from "lucide-react";
import * as React from "react";
import {
  Navbar,
  type NavbarItem,
  type NavbarVariant,
} from "@/registry/default/blocks/navbar";
import { Button } from "@/registry/default/ui/button";
import { cn } from "@/lib/utils";

const VARIANTS: { id: NavbarVariant; label: string }[] = [
  { id: "sticky", label: "Sticky" },
  { id: "floating", label: "Floating" },
  { id: "bordered", label: "Bordered" },
];

const DEMO_LINKS: Omit<NavbarItem, "active">[] = [
  { label: "Blog", href: "#blog" },
  { label: "Components", href: "#components", badge: "87" },
  { label: "Blocks", href: "#blocks" },
  { label: "GitHub", href: "https://github.com/DROWNING2003/dive-ui", external: true },
];

export default function NavbarDemo() {
  const [variant, setVariant] = React.useState<NavbarVariant>("floating");
  const [activeHref, setActiveHref] = React.useState("#components");

  const items: NavbarItem[] = DEMO_LINKS.map((link) => ({
    ...link,
    active: link.href === activeHref,
  }));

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
        <span className="font-mono text-[11px] text-muted-foreground">
          Click menu icon to preview mobile Sheet
        </span>
      </div>

      <div className="overflow-hidden rounded-[22px] border border-border/60 bg-muted/35 p-1.5">
        <div className="min-h-[180px] overflow-hidden rounded-[18px] border border-border/70 bg-background">
          <Navbar
            variant={variant}
            maxWidth="full"
            alwaysShowMobileTrigger
            className={variant === "floating" ? "relative top-0 py-3" : "relative"}
            brand={
              <span className="font-mono text-xs font-medium tracking-[0.24em] text-foreground uppercase">
                DIVE UI
              </span>
            }
            items={items}
            renderLink={(item, className, onSelect) => (
              <a
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                onClick={(e) => {
                  if (!item.external) {
                    e.preventDefault();
                    setActiveHref(item.href);
                  }
                  onSelect?.();
                }}
                className={className}
              >
                <span>{item.label}</span>
                {item.badge ? (
                  <span className="rounded-full bg-muted px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted-foreground">
                    {item.badge}
                  </span>
                ) : null}
              </a>
            )}
            actions={
              <>
                <Button variant="ghost" size="icon-sm" aria-label="Search">
                  <Search className="size-4" />
                </Button>
                <Button
                  size="sm"
                  className="hidden rounded-full sm:inline-flex"
                >
                  Get Started
                </Button>
              </>
            }
            mobileFooter={
              <a
                href="https://github.com/DROWNING2003/dive-ui"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
              >
                <Github className="size-4" />
                <span>GitHub Repository</span>
              </a>
            }
          />
          <div className="px-6 py-8 text-center text-xs text-muted-foreground">
            Responsive site header built on <code className="font-mono">@dive/sheet</code> &amp;{" "}
            <code className="font-mono">@dive/button</code>.
          </div>
        </div>
      </div>
    </div>
  );
}
