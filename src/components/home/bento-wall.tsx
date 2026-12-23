"use client";

import { ArrowUpRight, Check, Copy, Search } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import type { Locale } from "@/lib/i18n";
import AIChat, { type ChatMessage } from "@/registry/default/blocks/ai-chat";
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
  { name: "ai-chat", cat: "ai", group: "AI" },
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

const ZH_CHAT_HISTORY: ChatMessage[] = [
  {
    id: "u1",
    role: "user",
    text: "在 Dive UI 里怎么把 DialogTrigger 和 Button 组合，不用 asChild？",
  },
  {
    id: "a1",
    role: "assistant",
    text: "直接通过 Base UI 的 render prop 显式组合：<DialogTrigger render={<Button variant=\"outline\" />}>打开</DialogTrigger>。事件、ref 与 ARIA 属性会自动合并，不需要额外的 Slot 包装。",
  },
  {
    id: "u2",
    role: "user",
    text: "浮层的进出场动效怎么写？",
  },
  {
    id: "a2",
    role: "assistant",
    text: "配合 Tailwind transition 和 Base UI 原生的 data-[starting-style] / data-[ending-style] 属性即可，在卸载前也能自然完成缩放与淡出过渡。",
  },
];

const ZH_CHAT_REPLIES = [
  "在项目根目录 components.json 的 registries 中配置 \"@dive\": \"https://dive-ui.top/r/{name}.json\"，然后运行 pnpm dlx shadcn@latest add @dive/ai-chat，组件源码会直接落盘到你的仓库，零 Radix 依赖。",
  "也可以直接把 https://dive-ui.top/api/mcp 接入你的编辑器或 Agent，按需检索全部 325 个组件并拉取源码。",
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
      {/* Row 1 Left: Dive UI Monochrome Streaming AI Chat */}
      <CardFrame className="flex w-full flex-col after:pointer-events-none after:absolute after:-inset-[5px] after:-z-1 after:rounded-[calc(var(--radius-2xl)+4px)] after:border after:border-border/55 lg:col-span-7">
        <CardFrameHeader>
          <CardFrameTitle>
            {isZh ? "AI 流式对话" : "AI Streaming Chat"}
          </CardFrameTitle>
          <CardFrameDescription className="font-mono text-xs">
            @dive/ai-chat
          </CardFrameDescription>
          <CardFrameAction>
            <Link
              href={`/${lang}/docs/ai/ai-chat`}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              {isZh ? "查看源码" : "View code"}
              <ArrowUpRight className="size-3.5" />
            </Link>
          </CardFrameAction>
        </CardFrameHeader>
        <Card className="flex-1">
          <CardPanel className="flex h-full items-stretch p-3 sm:p-4">
            <AIChat
              className="h-[540px] max-w-none lg:h-full lg:min-h-[540px]"
              model={isZh ? "DIVE · AGENT" : "DIVE · AGENT"}
              initialMessages={isZh ? ZH_CHAT_HISTORY : undefined}
              initialDraft={isZh ? "怎么把 @dive 注册表接到项目里？" : undefined}
              demoReplies={isZh ? ZH_CHAT_REPLIES : undefined}
              placeholder={isZh ? "输入问题，按 Enter 发送..." : "Ask anything..."}
            />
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
