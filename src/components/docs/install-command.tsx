"use client";

import { useI18n } from "fumadocs-ui/contexts/i18n";
import { Check, Copy, Terminal } from "lucide-react";
import { useState } from "react";
import { getMessages } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/default/ui/button";

type PackageManager = "pnpm" | "npm" | "yarn" | "bun";

const PACKAGE_MANAGERS: PackageManager[] = ["pnpm", "npm", "yarn", "bun"];

function buildCommand(pm: PackageManager, target: string): string {
  switch (pm) {
    case "pnpm":
      return `pnpm dlx shadcn@latest add ${target}`;
    case "npm":
      return `npx shadcn@latest add ${target}`;
    case "yarn":
      return `yarn dlx shadcn@latest add ${target}`;
    case "bun":
      return `bunx --bun shadcn@latest add ${target}`;
  }
}

export function InstallCommand({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const { locale } = useI18n();
  const t = getMessages(locale).preview;
  const [pm, setPm] = useState<PackageManager>("pnpm");
  const [copied, setCopied] = useState(false);

  const normalizedName = name.startsWith("@") ? name : `@dive/${name}`;
  const command = buildCommand(pm, normalizedName);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className={cn(
        "not-prose my-4 overflow-hidden rounded-xl border border-border bg-card shadow-xs",
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-border bg-muted/40 px-3 py-2">
        <div className="flex items-center gap-1">
          <Terminal className="mr-1 size-3.5 text-muted-foreground" />
          {PACKAGE_MANAGERS.map((item) => (
            <Button
              key={item}
              variant={pm === item ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setPm(item)}
              className="h-6 px-2 font-mono text-xs"
            >
              {item}
            </Button>
          ))}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          aria-label="Copy install command"
          className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-emerald-500" />
              <span>{t.copied}</span>
            </>
          ) : (
            <>
              <Copy className="size-3.5" />
              <span>{t.copy}</span>
            </>
          )}
        </Button>
      </div>
      <div className="overflow-x-auto px-4 py-3 font-mono text-xs text-foreground sm:text-sm">
        <code>{command}</code>
      </div>
    </div>
  );
}
