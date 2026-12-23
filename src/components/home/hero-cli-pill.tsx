"use client";

import { Check, Copy, Terminal } from "lucide-react";
import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

function getAgentSetupPrompt(locale: Locale): string {
  if (locale === "zh") {
    return [
      "请帮我把 Dive UI（@dive）组件注册表接入当前项目：",
      `1. 在根目录 components.json 的 "registries" 字段中添加 "@dive": "${SITE_URL}/r/{name}.json"（索引文档：${SITE_URL}/llms.txt）。`,
      '2. 确认根布局容器包含 className="isolate" 以支持 Base UI 浮层层级隔离。',
      `3. 运行 pnpm dlx shadcn@latest add @dive/button 验证注册表可用；后续需要 UI、AI 或 Web3 组件时，优先通过 @dive 注册表或 MCP（${SITE_URL}/api/mcp）检索并安装。`,
    ].join("\n");
  }

  return [
    "Set up the Dive UI (@dive) shadcn registry in this project:",
    `1. Add "@dive": "${SITE_URL}/r/{name}.json" under "registries" in components.json (docs index: ${SITE_URL}/llms.txt).`,
    '2. Ensure the root layout wrapper includes className="isolate" for Base UI portal layering.',
    `3. Verify with \`pnpm dlx shadcn@latest add @dive/button\`, and use @dive or the Dive UI MCP server (${SITE_URL}/api/mcp) when adding UI, AI, or Web3 components.`,
  ].join("\n");
}

export function HeroCliPill({
  locale = "en",
  copiedLabel,
  variant = "hero",
  className,
}: {
  locale?: Locale;
  copiedLabel?: string;
  variant?: "hero" | "hero-adaptive" | "surface";
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const prompt = getAgentSetupPrompt(locale);
  const idleLabel =
    locale === "zh" ? "复制 Agent 接入提示词" : "Copy Agent Setup Prompt";
  const doneLabel =
    copiedLabel ?? (locale === "zh" ? "已复制提示词" : "Prompt copied");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={prompt}
      className={cn(
        "group relative inline-flex h-10 cursor-pointer items-center gap-2.5 rounded-md border px-4 font-mono text-xs backdrop-blur-md transition-[transform,border-color,background-color,color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98]",
        variant === "hero" &&
          "border-white/16 bg-black/45 text-white/78 hover:border-white/35 hover:bg-black/65 hover:text-white",
        variant === "hero-adaptive" &&
          "border-zinc-950/15 bg-white/70 text-zinc-800 hover:border-zinc-950/35 hover:bg-white/90 hover:text-zinc-950 dark:border-white/16 dark:bg-black/45 dark:text-white/78 dark:hover:border-white/35 dark:hover:bg-black/65 dark:hover:text-white",
        variant === "surface" &&
          "border-border/80 bg-card/70 text-muted-foreground hover:border-foreground/30 hover:bg-card hover:text-foreground",
        className,
      )}
    >
      <Terminal className="size-3.5 shrink-0 opacity-65" />
      <span className="truncate">{copied ? doneLabel : idleLabel}</span>
      <span className="ml-0.5 inline-flex size-4 items-center justify-center">
        {copied ? (
          <Check className="size-3.5 text-current" />
        ) : (
          <Copy className="size-3.5 opacity-60 transition-opacity group-hover:opacity-100" />
        )}
      </span>
    </button>
  );
}
