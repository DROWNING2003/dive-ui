"use client";

import { ArrowUpRight, Check, Copy, Search } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import type { Locale } from "@/lib/i18n";
import AIPlan from "@/registry/default/blocks/ai-plan";
import AI_Prompt from "@/registry/default/blocks/ai-prompt";
import { TokenSwap } from "@/registry/default/blocks/token-swap";
import { Calendar } from "@/registry/default/ui/calendar";
import {
  Card,
  CardFrame,
  CardFrameAction,
  CardFrameDescription,
  CardFrameHeader,
  CardFrameTitle,
  CardPanel,
} from "@/registry/default/ui/card";
import { Input } from "@/registry/default/ui/input";
import { ScrollArea } from "@/registry/default/ui/scroll-area";

const FEATURED_ITEMS = [
  { name: "button", cat: "components", group: "UI" },
  { name: "dialog", cat: "components", group: "UI" },
  { name: "select", cat: "components", group: "UI" },
  { name: "combobox", cat: "components", group: "UI" },
  { name: "time-picker", cat: "components", group: "UI" },
  { name: "color-picker", cat: "components", group: "UI" },
  { name: "calendar", cat: "components", group: "UI" },
  { name: "ai-plan", cat: "ai", group: "AI" },
  { name: "ai-prompt", cat: "ai", group: "AI" },
  { name: "subagent-list", cat: "ai", group: "AI" },
  { name: "mcp-server-panel", cat: "ai", group: "AI" },
  { name: "computer-use", cat: "ai", group: "AI" },
  { name: "conversation-map", cat: "ai", group: "AI" },
  { name: "reviewable-diff", cat: "ai", group: "AI" },
  { name: "token-swap", cat: "web3", group: "Web3" },
  { name: "connect-wallet", cat: "web3", group: "Web3" },
  { name: "chain-select", cat: "web3", group: "Web3" },
  { name: "data-grid", cat: "blocks", group: "Block" },
  { name: "event-calendar", cat: "blocks", group: "Block" },
  { name: "gantt", cat: "blocks", group: "Block" },
  { name: "editor", cat: "blocks", group: "Block" },
];

export function BentoWall({ lang = "en" }: { lang?: Locale }) {
  const isZh = lang === "zh";
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const [query, setQuery] = React.useState("");
  const [copiedPkg, setCopiedPkg] = React.useState<string | null>(null);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FEATURED_ITEMS;
    return FEATURED_ITEMS.filter(
      (i) => i.name.includes(q) || i.group.toLowerCase().includes(q),
    );
  }, [query]);

  const copyCmd = async (e: React.MouseEvent, pkg: string) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(
        `pnpm dlx shadcn@latest add @dive/${pkg}`,
      );
      setCopiedPkg(pkg);
      setTimeout(() => setCopiedPkg(null), 1500);
    } catch {
      setCopiedPkg(null);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
      {/* Row 1 Left: Real Interactive AI Execution Plan */}
      <CardFrame className="w-full after:pointer-events-none after:absolute after:-inset-[5px] after:-z-1 after:rounded-[calc(var(--radius-2xl)+4px)] after:border after:border-border/55 lg:col-span-7">
        <CardFrameHeader>
          <CardFrameTitle>
            {isZh ? "AI 任务执行计划" : "AI Execution Plan"}
          </CardFrameTitle>
          <CardFrameDescription className="font-mono text-xs">
            @dive/ai-plan
          </CardFrameDescription>
          <CardFrameAction>
            <Link
              href={`/${lang}/docs/ai/ai-plan`}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              {isZh ? "查看源码" : "View code"}
              <ArrowUpRight className="size-3.5" />
            </Link>
          </CardFrameAction>
        </CardFrameHeader>
        <Card>
          <CardPanel className="flex items-center justify-center p-3 sm:p-5">
            <div className="w-full">
              <AIPlan />
            </div>
          </CardPanel>
        </Card>
      </CardFrame>

      {/* Row 1 Right: Real Interactive Calendar + Registry Search */}
      <div className="flex flex-col gap-6 lg:col-span-5 lg:gap-8">
        <CardFrame className="w-full after:pointer-events-none after:absolute after:-inset-[5px] after:-z-1 after:rounded-[calc(var(--radius-2xl)+4px)] after:border after:border-border/55">
          <CardFrameHeader>
            <CardFrameTitle>
              {isZh ? "日历选择器" : "Calendar"}
            </CardFrameTitle>
            <CardFrameDescription className="font-mono text-xs">
              @dive/calendar
            </CardFrameDescription>
            <CardFrameAction>
              <Link
                href={`/${lang}/docs/components/calendar`}
                className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                {isZh ? "查看源码" : "View code"}
                <ArrowUpRight className="size-3.5" />
              </Link>
            </CardFrameAction>
          </CardFrameHeader>
          <Card>
            <CardPanel className="flex items-center justify-center py-4">
              <Calendar mode="single" selected={date} onSelect={setDate} />
            </CardPanel>
          </Card>
        </CardFrame>

        <CardFrame className="w-full flex-1 after:pointer-events-none after:absolute after:-inset-[5px] after:-z-1 after:rounded-[calc(var(--radius-2xl)+4px)] after:border after:border-border/55">
          <CardFrameHeader>
            <CardFrameTitle>
              {isZh ? "快速检索组件" : "Quick Registry Lookup"}
            </CardFrameTitle>
            <CardFrameDescription className="font-mono text-xs">
              325 items · @dive/*
            </CardFrameDescription>
          </CardFrameHeader>
          <Card className="flex-1">
            <CardPanel className="flex flex-col gap-3 p-4">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 z-10 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setQuery(e.target.value)
                  }
                  placeholder={
                    isZh ? "过滤组件名称..." : "Filter components..."
                  }
                  className="pl-8 font-mono text-xs"
                />
              </div>

              <ScrollArea scrollFade scrollbarGutter className="h-44">
                <div className="divide-y divide-border/40 pr-1">
                  {filtered.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between rounded-lg px-2 py-1.5 text-xs transition-colors hover:bg-accent/60"
                    >
                      <Link
                        href={`/${lang}/docs/${item.cat}/${item.name}`}
                        className="flex min-w-0 flex-1 items-center gap-2 font-mono text-foreground"
                      >
                        <span className="truncate">@dive/{item.name}</span>
                        <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground">
                          {item.group}
                        </span>
                      </Link>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => copyCmd(e, item.name)}
                          aria-label={`Copy @dive/${item.name}`}
                          className="inline-flex size-6 cursor-pointer items-center justify-center rounded text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
                        >
                          {copiedPkg === item.name ? (
                            <Check className="size-3 text-foreground" />
                          ) : (
                            <Copy className="size-3" />
                          )}
                        </button>
                        <Link
                          href={`/${lang}/docs/${item.cat}/${item.name}`}
                          className="inline-flex size-6 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
                        >
                          <ArrowUpRight className="size-3.5" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardPanel>
          </Card>
        </CardFrame>
      </div>

      {/* Row 2 Left: AI Composer */}
      <CardFrame className="w-full after:pointer-events-none after:absolute after:-inset-[5px] after:-z-1 after:rounded-[calc(var(--radius-2xl)+4px)] after:border after:border-border/55 lg:col-span-7">
        <CardFrameHeader>
          <CardFrameTitle>
            {isZh ? "多模型 AI 输入框" : "AI Model Composer"}
          </CardFrameTitle>
          <CardFrameDescription className="font-mono text-xs">
            @dive/ai-prompt
          </CardFrameDescription>
          <CardFrameAction>
            <Link
              href={`/${lang}/docs/ai/ai-prompt`}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              {isZh ? "查看源码" : "View code"}
              <ArrowUpRight className="size-3.5" />
            </Link>
          </CardFrameAction>
        </CardFrameHeader>
        <Card className="flex-1">
          <CardPanel className="flex h-full items-center justify-center p-4 sm:p-6">
            <div className="w-full">
              <AI_Prompt />
            </div>
          </CardPanel>
        </Card>
      </CardFrame>

      {/* Row 2 Right: Web3 Multichain Token Swap */}
      <CardFrame className="w-full after:pointer-events-none after:absolute after:-inset-[5px] after:-z-1 after:rounded-[calc(var(--radius-2xl)+4px)] after:border after:border-border/55 lg:col-span-5">
        <CardFrameHeader>
          <CardFrameTitle>
            {isZh ? "多链代币兑换" : "Multichain Token Swap"}
          </CardFrameTitle>
          <CardFrameDescription className="font-mono text-xs">
            @dive/token-swap
          </CardFrameDescription>
          <CardFrameAction>
            <Link
              href={`/${lang}/docs/web3/token-swap`}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              {isZh ? "查看源码" : "View code"}
              <ArrowUpRight className="size-3.5" />
            </Link>
          </CardFrameAction>
        </CardFrameHeader>
        <Card className="flex-1">
          <CardPanel className="flex h-full items-center justify-center p-3 sm:p-4">
            <TokenSwap className="border-0 bg-transparent p-1 shadow-none" />
          </CardPanel>
        </Card>
      </CardFrame>
    </div>
  );
}
