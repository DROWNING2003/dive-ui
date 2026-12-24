"use client";

import { Check, Copy, Palette, RotateCcw } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/default/ui/button";
import {
  Popover,
  PopoverPopup,
  PopoverTrigger,
} from "@/registry/default/ui/popover";

export type DiveThemeId =
  | "dive"
  | "mono"
  | "abyss"
  | "kelp"
  | "amber"
  | "coral";

export interface DiveThemePreset {
  id: DiveThemeId;
  label: string;
  description: string;
  swatchLight: string;
  swatchDark: string;
  lightVars: Record<string, string>;
  darkVars: Record<string, string>;
}

export const DIVE_THEME_PRESETS: DiveThemePreset[] = [
  {
    id: "dive",
    label: "Dive",
    description: "35mm underwater silver-stone & warm charcoal",
    swatchLight: "oklch(0.24 0.006 95)",
    swatchDark: "oklch(0.88 0.007 90)",
    lightVars: {
      "--background": "oklch(0.972 0.005 90)",
      "--foreground": "oklch(0.165 0.006 95)",
      "--card": "oklch(0.992 0.003 90)",
      "--primary": "oklch(0.21 0.006 95)",
      "--primary-foreground": "oklch(0.968 0.005 90)",
      "--ring": "oklch(0.52 0.009 92)",
    },
    darkVars: {
      "--background": "oklch(0.145 0.004 95)",
      "--foreground": "oklch(0.932 0.006 90)",
      "--card": "oklch(0.178 0.005 95)",
      "--primary": "oklch(0.915 0.007 90)",
      "--primary-foreground": "oklch(0.155 0.004 95)",
      "--ring": "oklch(0.58 0.009 92)",
    },
  },
  {
    id: "mono",
    label: "Mono",
    description: "Pure neutral high-contrast ink",
    swatchLight: "oklch(0.16 0 0)",
    swatchDark: "oklch(0.97 0 0)",
    lightVars: {
      "--background": "oklch(0.99 0 0)",
      "--foreground": "oklch(0.14 0 0)",
      "--card": "oklch(1 0 0)",
      "--primary": "oklch(0.16 0 0)",
      "--primary-foreground": "oklch(0.99 0 0)",
      "--ring": "oklch(0.55 0 0)",
    },
    darkVars: {
      "--background": "oklch(0.12 0 0)",
      "--foreground": "oklch(0.97 0 0)",
      "--card": "oklch(0.15 0 0)",
      "--primary": "oklch(0.97 0 0)",
      "--primary-foreground": "oklch(0.13 0 0)",
      "--ring": "oklch(0.55 0 0)",
    },
  },
  {
    id: "abyss",
    label: "Abyss",
    description: "Pelagic deep-water cobalt blue",
    swatchLight: "oklch(0.5 0.16 252)",
    swatchDark: "oklch(0.68 0.15 248)",
    lightVars: {
      "--primary": "oklch(0.5 0.16 252)",
      "--primary-foreground": "oklch(0.985 0.004 252)",
      "--ring": "oklch(0.56 0.15 252)",
    },
    darkVars: {
      "--primary": "oklch(0.68 0.15 248)",
      "--primary-foreground": "oklch(0.14 0.02 252)",
      "--ring": "oklch(0.62 0.14 248)",
    },
  },
  {
    id: "kelp",
    label: "Kelp",
    description: "Deep-water pine & emerald",
    swatchLight: "oklch(0.47 0.12 162)",
    swatchDark: "oklch(0.7 0.13 162)",
    lightVars: {
      "--primary": "oklch(0.47 0.12 162)",
      "--primary-foreground": "oklch(0.985 0.004 162)",
      "--ring": "oklch(0.54 0.12 162)",
    },
    darkVars: {
      "--primary": "oklch(0.7 0.13 162)",
      "--primary-foreground": "oklch(0.15 0.02 162)",
      "--ring": "oklch(0.62 0.12 162)",
    },
  },
  {
    id: "amber",
    label: "Amber",
    description: "Warm diving-helmet brass",
    swatchLight: "oklch(0.56 0.15 62)",
    swatchDark: "oklch(0.76 0.14 70)",
    lightVars: {
      "--primary": "oklch(0.56 0.15 62)",
      "--primary-foreground": "oklch(0.985 0.005 70)",
      "--ring": "oklch(0.62 0.14 64)",
    },
    darkVars: {
      "--primary": "oklch(0.76 0.14 70)",
      "--primary-foreground": "oklch(0.16 0.02 65)",
      "--ring": "oklch(0.68 0.13 70)",
    },
  },
  {
    id: "coral",
    label: "Coral",
    description: "Restrained deep-water crimson",
    swatchLight: "oklch(0.53 0.18 18)",
    swatchDark: "oklch(0.69 0.16 18)",
    lightVars: {
      "--primary": "oklch(0.53 0.18 18)",
      "--primary-foreground": "oklch(0.985 0.005 18)",
      "--ring": "oklch(0.58 0.16 18)",
    },
    darkVars: {
      "--primary": "oklch(0.69 0.16 18)",
      "--primary-foreground": "oklch(0.15 0.02 18)",
      "--ring": "oklch(0.64 0.15 18)",
    },
  },
];

export const DIVE_RADIUS_OPTIONS = [
  { label: "0", value: "0rem" },
  { label: "0.375", value: "0.375rem" },
  { label: "0.625", value: "0.625rem" },
  { label: "0.875", value: "0.875rem" },
  { label: "1.0", value: "1rem" },
] as const;

const THEME_STORAGE_KEY = "dive-ui-theme";
const RADIUS_STORAGE_KEY = "dive-ui-radius";

export function applyDiveTheme(themeId: DiveThemeId, radius: string) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.theme = themeId;
  root.style.setProperty("--radius", radius);
}

function buildCssSnippet(preset: DiveThemePreset, radius: string): string {
  const lightLines = Object.entries(preset.lightVars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join("\n");
  const darkLines = Object.entries(preset.darkVars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join("\n");
  return `:root {\n${lightLines}\n  --radius: ${radius};\n}\n\n.dark {\n${darkLines}\n}`;
}

export interface ThemeCustomizerProps {
  /** Render inside a floating popover (default) or as an inline card panel. */
  mode?: "popover" | "inline";
  /** Trigger button label in popover mode. */
  triggerLabel?: string;
  /** Default theme id when nothing is stored. */
  defaultTheme?: DiveThemeId;
  /** Default radius token when nothing is stored. */
  defaultRadius?: string;
  /** Persist selection to localStorage and apply to `document.documentElement`. */
  persist?: boolean;
  /** Called whenever theme or radius changes. */
  onChange?: (state: { theme: DiveThemeId; radius: string }) => void;
  className?: string;
}

export function ThemeCustomizer({
  mode = "popover",
  triggerLabel = "Theme",
  defaultTheme = "dive",
  defaultRadius = "0.625rem",
  persist = true,
  onChange,
  className,
}: ThemeCustomizerProps) {
  const [theme, setTheme] = React.useState<DiveThemeId>(defaultTheme);
  const [radius, setRadius] = React.useState<string>(defaultRadius);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!persist || typeof window === "undefined") return;
    const savedTheme = window.localStorage.getItem(
      THEME_STORAGE_KEY,
    ) as DiveThemeId | null;
    const savedRadius = window.localStorage.getItem(RADIUS_STORAGE_KEY);
    const nextTheme =
      savedTheme && DIVE_THEME_PRESETS.some((p) => p.id === savedTheme)
        ? savedTheme
        : defaultTheme;
    const nextRadius = savedRadius ?? defaultRadius;
    setTheme(nextTheme);
    setRadius(nextRadius);
    applyDiveTheme(nextTheme, nextRadius);
  }, [defaultRadius, defaultTheme, persist]);

  const updateTheme = (nextTheme: DiveThemeId, nextRadius = radius) => {
    setTheme(nextTheme);
    setRadius(nextRadius);
    applyDiveTheme(nextTheme, nextRadius);
    if (persist && typeof window !== "undefined") {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      window.localStorage.setItem(RADIUS_STORAGE_KEY, nextRadius);
    }
    onChange?.({ theme: nextTheme, radius: nextRadius });
  };

  const handleReset = () => {
    updateTheme("dive", "0.625rem");
  };

  const activePreset =
    DIVE_THEME_PRESETS.find((p) => p.id === theme) ?? DIVE_THEME_PRESETS[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildCssSnippet(activePreset, radius));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  };

  const panelContent = (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-foreground">Theme</p>
          <p className="text-xs text-muted-foreground">
            {activePreset.description}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="Reset theme"
          onClick={handleReset}
        >
          <RotateCcw className="size-3.5" />
        </Button>
      </div>

      {/* Color Presets */}
      <div className="space-y-2">
        <p className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
          Color
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          {DIVE_THEME_PRESETS.map((preset) => {
            const active = preset.id === theme;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => updateTheme(preset.id)}
                className={cn(
                  "flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border-primary bg-muted/70 text-foreground"
                    : "border-border/70 bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground",
                )}
              >
                <span
                  aria-hidden="true"
                  className="flex size-4 shrink-0 items-center justify-center rounded-full ring-1 ring-black/15 dark:ring-white/20"
                  style={{ backgroundColor: preset.swatchLight }}
                >
                  {active ? (
                    <Check className="size-2.5 text-white" strokeWidth={3} />
                  ) : null}
                </span>
                <span className="truncate">{preset.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Radius */}
      <div className="space-y-2">
        <p className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
          Radius
        </p>
        <div className="grid grid-cols-5 gap-1.5">
          {DIVE_RADIUS_OPTIONS.map((opt) => {
            const active = radius === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => updateTheme(theme, opt.value)}
                className={cn(
                  "rounded-lg border py-1.5 font-mono text-[11px] tabular-nums outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border/70 bg-background text-muted-foreground hover:text-foreground",
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Copy CSS */}
      <Button
        variant="outline"
        size="sm"
        onClick={handleCopy}
        className="w-full rounded-full"
      >
        {copied ? (
          <>
            <Check className="size-3.5" />
            Copied CSS tokens
          </>
        ) : (
          <>
            <Copy className="size-3.5" />
            Copy CSS tokens
          </>
        )}
      </Button>
    </div>
  );

  if (mode === "inline") {
    return (
      <div
        data-slot="theme-customizer"
        className={cn(
          "w-full max-w-sm rounded-[22px] border border-border/60 bg-muted/40 p-1.5",
          className,
        )}
      >
        <div className="rounded-[18px] border border-border/70 bg-card p-4">
          {panelContent}
        </div>
      </div>
    );
  }

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            aria-label="Customize theme color"
            className={cn("gap-2 rounded-full px-3", className)}
          />
        }
      >
        <span
          aria-hidden="true"
          className="size-3 rounded-full ring-1 ring-black/15 dark:ring-white/25"
          style={{ backgroundColor: activePreset.swatchLight }}
        />
        <Palette className="size-3.5 text-muted-foreground" />
        <span className="hidden sm:inline">{triggerLabel}</span>
      </PopoverTrigger>
      <PopoverPopup align="end" sideOffset={8} className="w-72 p-4">
        {panelContent}
      </PopoverPopup>
    </Popover>
  );
}

export default ThemeCustomizer;
