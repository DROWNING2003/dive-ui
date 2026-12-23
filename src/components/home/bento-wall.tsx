"use client";

import { ArrowUpRight, Check, Copy, Search } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import type { Locale } from "@/lib/i18n";
import AIChat, { type ChatMessage } from "@/registry/default/blocks/ai-chat";
import MetricCard from "@/registry/default/blocks/metric-card";
import { OptionList } from "@/registry/default/blocks/option-list";
import {
  type GrantScope,
  PermissionGrant,
} from "@/registry/default/blocks/permission-grant";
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
  { name: "option-list", cat: "ai", group: "A2UI" },
  { name: "permission-grant", cat: "ai", group: "A2UI" },
  { name: "subagent-list", cat: "ai", group: "AI" },
  { name: "mcp-server-panel", cat: "ai", group: "AI" },
  { name: "computer-use", cat: "ai", group: "AI" },
  { name: "reviewable-diff", cat: "ai", group: "A2UI" },
  { name: "metric-card", cat: "blocks", group: "Block" },
  { name: "token-swap", cat: "web3", group: "Web3" },
  { name: "connect-wallet", cat: "web3", group: "Web3" },
  { name: "chain-select", cat: "web3", group: "Web3" },
  { name: "data-grid", cat: "blocks", group: "Block" },
  { name: "gantt", cat: "blocks", group: "Block" },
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
  const [grantScope, setGrantScope] = React.useState<GrantScope | "pending">(
    "pending",
  );
  const [selectedKit, setSelectedKit] = React.useState<string[] | undefined>(
    undefined,
  );

  const initialMessages = React.useMemo<ChatMessage[]>(() => {
    if (isZh) {
      return [
        {
          id: "u1",
          role: "user",
          text: "帮我把 @dive 注册表写入 components.json 并拉取基础组件。",
        },
        {
          id: "a1",
          role: "assistant",
          text: "写入配置文件前需要你的授权，确认后我将通过 @dive/mcp 注册命名空间。",
          ui: (
            <PermissionGrant
              capability="写入 components.json"
              requester="@dive/mcp"
              reach={[
                "注册 @dive → https://dive-ui.top/r/{name}.json",
                "仅修改当前仓库配置，不上传代码",
              ]}
              scope={grantScope}
              onGrant={setGrantScope}
              className="max-w-md"
            />
          ),
        },
        {
          id: "u2",
          role: "user",
          text: "先给我选一组最常用的组件套件。",
        },
        {
          id: "a2",
          role: "assistant",
          text: "可以直接勾选你需要的模块，确认后会生成对应的安装命令：",
          ui: (
            <OptionList
              selectionMode="multiple"
              defaultValue={["ai-kit"]}
              choice={selectedKit}
              confirmLabel="确认安装"
              onConfirm={(ids) => setSelectedKit(ids)}
              options={[
                {
                  id: "primitives",
                  label: "Base UI 基础原语",
                  description: "button · dialog · select · scroll-area",
                },
                {
                  id: "ai-kit",
                  label: "AI & A2UI 交互套件",
                  description: "ai-chat · option-list · permission-grant",
                },
                {
                  id: "web3-kit",
                  label: "Web3 钱包与兑换",
                  description: "connect-wallet · token-swap · chain-select",
                },
              ]}
              className="max-w-md"
            />
          ),
        },
      ];
    }

    return [
      {
        id: "u1",
        role: "user",
        text: "Register the @dive namespace in components.json and scaffold starter primitives.",
      },
      {
        id: "a1",
        role: "assistant",
        text: "Approve config write access so @dive/mcp can register the namespace in your project:",
        ui: (
          <PermissionGrant
            capability="Write components.json"
            requester="@dive/mcp"
            reach={[
              "Add @dive → https://dive-ui.top/r/{name}.json",
              "Local workspace only, no external telemetry",
            ]}
            scope={grantScope}
            onGrant={setGrantScope}
            className="max-w-md"
          />
        ),
      },
      {
        id: "u2",
        role: "user",
        text: "Which component bundle should we install first?",
      },
      {
        id: "a2",
        role: "assistant",
        text: "Select the bundles you want to pull into your repository:",
        ui: (
          <OptionList
            selectionMode="multiple"
            defaultValue={["ai-kit"]}
            choice={selectedKit}
            confirmLabel="Confirm bundle"
            onConfirm={(ids) => setSelectedKit(ids)}
            options={[
              {
                id: "primitives",
                label: "Base UI Primitives",
                description: "button · dialog · select · scroll-area",
              },
              {
                id: "ai-kit",
                label: "AI & A2UI Kit",
                description: "ai-chat · option-list · permission-grant",
              },
              {
                id: "web3-kit",
                label: "Web3 Wallet & Swap",
                description: "connect-wallet · token-swap · chain-select",
              },
            ]}
            className="max-w-md"
          />
        ),
      },
    ];
  }, [isZh, grantScope, selectedKit]);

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
      {/* Row 1 Left: Unified AI Chat + Model Composer + A2UI Block */}
      <CardFrame className="flex w-full flex-col after:pointer-events-none after:absolute after:-inset-[5px] after:-z-1 after:rounded-[calc(var(--radius-2xl)+4px)] after:border after:border-border/55 lg:col-span-7">
        <CardFrameHeader>
          <CardFrameTitle>
            {isZh ? "AI 对话与 A2UI 工作区" : "AI Chat & A2UI Workspace"}
          </CardFrameTitle>
          <CardFrameDescription className="font-mono text-xs">
            @dive/ai-chat · @dive/permission-grant · @dive/option-list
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
        <Card className="flex-1 overflow-hidden">
          <CardPanel className="p-3 sm:p-4">
            <AIChat
              className="h-[560px] max-w-none lg:h-[640px]"
              initialMessages={initialMessages}
              initialDraft={isZh ? "怎么把 @dive 注册表接到项目里？" : undefined}
              demoReplies={isZh ? ZH_CHAT_REPLIES : undefined}
              placeholder={
                isZh ? "输入问题，切换模型或按 Enter 发送..." : "Ask anything..."
              }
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

      {/* Row 2 Left: Monochrome Interactive Metric Card */}
      <CardFrame className="w-full after:pointer-events-none after:absolute after:-inset-[5px] after:-z-1 after:rounded-[calc(var(--radius-2xl)+4px)] after:border after:border-border/55 lg:col-span-7">
        <CardFrameHeader>
          <CardFrameTitle>
            {isZh ? "交互式指标趋势卡" : "Interactive Metric Card"}
          </CardFrameTitle>
          <CardFrameDescription className="font-mono text-xs">
            @dive/metric-card
          </CardFrameDescription>
          <CardFrameAction>
            <Link
              href={`/${lang}/docs/blocks/metric-card`}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              {isZh ? "查看源码" : "View code"}
              <ArrowUpRight className="size-3.5" />
            </Link>
          </CardFrameAction>
        </CardFrameHeader>
        <Card className="flex-1">
          <CardPanel className="flex h-full items-center justify-center p-4 sm:p-6">
            <MetricCard
              label={isZh ? "Registry 调用量" : "Registry Requests"}
              format="number"
              segments={
                isZh
                  ? ["CLI 拉取", "MCP 检索", "Docs 预览"]
                  : ["CLI Pulls", "MCP Queries", "Docs"]
              }
              className="w-full max-w-none border-0 bg-transparent p-0 shadow-none"
            />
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
