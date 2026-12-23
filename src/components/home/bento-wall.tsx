"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { useStoryPhases } from "@/components/docs/demos/_use-demo";
import type { Locale } from "@/lib/i18n";
import AIChat, { type ChatMessage } from "@/registry/default/blocks/ai-chat";
import {
  type McpServer,
  McpServerPanel,
} from "@/registry/default/blocks/mcp-server-panel";
import MetricCard from "@/registry/default/blocks/metric-card";
import { OptionList } from "@/registry/default/blocks/option-list";
import {
  type GrantScope,
  PermissionGrant,
} from "@/registry/default/blocks/permission-grant";
import {
  type DiffHunk,
  type HunkDecision,
  ReviewableDiff,
} from "@/registry/default/blocks/reviewable-diff";
import {
  type TraceSpan,
  TraceWaterfall,
} from "@/registry/default/blocks/trace-waterfall";
import {
  Card,
  CardFrame,
  CardFrameAction,
  CardFrameDescription,
  CardFrameHeader,
  CardFrameTitle,
  CardPanel,
} from "@/registry/default/ui/card";

const ZH_CHAT_REPLIES = [
  "在项目根目录 components.json 的 registries 中配置 \"@dive\": \"https://dive-ui.top/r/{name}.json\"，然后运行 pnpm dlx shadcn@latest add @dive/ai-chat，组件源码会直接落盘到你的仓库，零 Radix 依赖。",
  "也可以直接把 https://dive-ui.top/api/mcp 接入你的编辑器或 Agent，按需检索全部 325 个组件并拉取源码。",
];

const MCP_SERVERS: readonly McpServer[] = [
  {
    id: "dive-ui",
    name: "dive-ui",
    transport: "streamable-http",
    status: "connected",
    tools: [
      "list_components",
      "search_components",
      "get_component",
      "get_project_setup",
    ],
  },
  {
    id: "github",
    name: "github-mcp",
    transport: "streamable-http",
    status: "connected",
    tools: ["list_issues", "create_pr", "get_diff"],
  },
  {
    id: "linear",
    name: "linear",
    transport: "sse",
    status: "needs-auth",
    tools: [],
  },
];

const TRACE_SPANS: readonly TraceSpan[] = [
  {
    id: "run",
    name: "agent.run",
    depth: 0,
    startMs: 0,
    durationMs: 1620,
    status: "completed",
  },
  {
    id: "plan",
    name: "claude.messages",
    depth: 1,
    startMs: 40,
    durationMs: 580,
    status: "completed",
  },
  {
    id: "mcp",
    name: "mcp.get_component",
    depth: 1,
    startMs: 650,
    durationMs: 420,
    status: "completed",
  },
  {
    id: "write",
    name: "fs.write_file",
    depth: 2,
    startMs: 720,
    durationMs: 280,
    status: "completed",
  },
  {
    id: "final",
    name: "claude.messages",
    depth: 1,
    startMs: 1100,
    durationMs: 520,
    status: "running",
  },
];

const TRACE_PHASES = [650, 650, 650, 650, 0] as const;

const DIFF_HUNKS: readonly DiffHunk[] = [
  {
    id: "h1",
    range: "@@ -14,5 +14,6",
    decision: "pending",
    lines: [
      { kind: "context", text: "  <DialogTrigger" },
      { kind: "removed", text: "    asChild" },
      { kind: "added", text: '    render={<Button variant="outline" />}' },
      { kind: "context", text: "  >" },
    ],
  },
  {
    id: "h2",
    range: "@@ -32,4 +33,5",
    decision: "pending",
    lines: [
      { kind: "context", text: "  <CollapsiblePanel" },
      { kind: "removed", text: '    className="data-[state=open]:h-auto"' },
      { kind: "added", text: '    className="data-[starting-style]:h-0"' },
      { kind: "context", text: "  />" },
    ],
  },
];

export function BentoWall({ lang = "en" }: { lang?: Locale }) {
  const isZh = lang === "zh";
  const [grantScope, setGrantScope] = React.useState<GrantScope | "pending">(
    "pending",
  );
  const [selectedKit, setSelectedKit] = React.useState<string[] | undefined>(
    undefined,
  );
  const [expandedMcp, setExpandedMcp] = React.useState("dive-ui");
  const [linearAuthed, setLinearAuthed] = React.useState(false);
  const { phase: tracePhase } = useStoryPhases(TRACE_PHASES);
  const [diffDecisions, setDiffDecisions] = React.useState<
    Record<string, HunkDecision>
  >({});

  const decideHunk = (id: string, decision: HunkDecision) =>
    setDiffDecisions((current) => ({ ...current, [id]: decision }));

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
                  label: "基础组件",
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
        text: "Register the @dive namespace in components.json and scaffold starter components.",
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
                label: "Core Components",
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

  return (
    <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12 lg:gap-8">
      {/* Row 1 Left: Unified AI Chat + Model Composer + A2UI Block */}
      <CardFrame className="flex w-full min-w-0 flex-col after:pointer-events-none after:absolute after:-inset-[4px] after:-z-1 after:rounded-[calc(var(--radius-2xl)+4px)] after:border after:border-border/55 lg:col-span-7">
        <CardFrameHeader className="px-4 py-3.5 sm:px-6 sm:py-4">
          <CardFrameTitle className="min-w-0 truncate">
            {isZh ? "AI 对话与 A2UI 工作区" : "AI Chat & A2UI Workspace"}
          </CardFrameTitle>
          <CardFrameDescription className="min-w-0 truncate font-mono text-xs">
            @dive/ai-chat · @dive/ai-prompt · A2UI
          </CardFrameDescription>
          <CardFrameAction>
            <Link
              href={`/${lang}/docs/ai/ai-chat`}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              {isZh ? "查看源码" : "View code"}
              <ArrowUpRight className="size-3.5" />
            </Link>
          </CardFrameAction>
        </CardFrameHeader>
        <Card className="min-w-0 flex-1 overflow-hidden">
          <CardPanel className="min-w-0 p-2.5 sm:p-4">
            <AIChat
              className="h-[480px] max-w-none sm:h-[560px] lg:h-[640px]"
              interactiveScroll="on-focus"
              initialMessages={initialMessages}
              initialDraft={isZh ? "怎么把 @dive 注册表接到项目里？" : undefined}
              demoReplies={isZh ? ZH_CHAT_REPLIES : undefined}
              placeholder={
                isZh
                  ? "输入问题、按 / 呼出命令或切换模型..."
                  : "Ask anything. Type / for commands"
              }
            />
          </CardPanel>
        </Card>
      </CardFrame>

      {/* Row 1 Right: MCP Server Panel + Agent Trace Waterfall */}
      <div className="flex min-w-0 flex-col gap-5 sm:gap-6 lg:col-span-5 lg:gap-8">
        <CardFrame className="w-full min-w-0 after:pointer-events-none after:absolute after:-inset-[4px] after:-z-1 after:rounded-[calc(var(--radius-2xl)+4px)] after:border after:border-border/55">
          <CardFrameHeader className="px-4 py-3.5 sm:px-6 sm:py-4">
            <CardFrameTitle className="min-w-0 truncate">
              {isZh ? "MCP 服务连接面板" : "MCP Server Panel"}
            </CardFrameTitle>
            <CardFrameDescription className="min-w-0 truncate font-mono text-xs">
              @dive/mcp-server-panel
            </CardFrameDescription>
            <CardFrameAction>
              <Link
                href={`/${lang}/docs/ai/mcp-server-panel`}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                {isZh ? "查看源码" : "View code"}
                <ArrowUpRight className="size-3.5" />
              </Link>
            </CardFrameAction>
          </CardFrameHeader>
          <Card className="min-w-0 overflow-hidden">
            <CardPanel className="min-w-0 p-3 sm:p-4">
              <McpServerPanel
                className="max-w-none border-0 bg-transparent p-0 shadow-none ring-0"
                servers={MCP_SERVERS.map((server) =>
                  linearAuthed && server.id === "linear"
                    ? {
                        ...server,
                        status: "connected" as const,
                        tools: ["list_issues", "save_issue"],
                      }
                    : server,
                )}
                expandedId={expandedMcp}
                onToggle={(id) =>
                  setExpandedMcp((current) => (current === id ? "" : id))
                }
                onAuthorize={() => setLinearAuthed(true)}
              />
            </CardPanel>
          </Card>
        </CardFrame>

        <CardFrame className="w-full min-w-0 flex-1 after:pointer-events-none after:absolute after:-inset-[4px] after:-z-1 after:rounded-[calc(var(--radius-2xl)+4px)] after:border after:border-border/55">
          <CardFrameHeader className="px-4 py-3.5 sm:px-6 sm:py-4">
            <CardFrameTitle className="min-w-0 truncate">
              {isZh ? "执行链路耗时瀑布" : "Trace Waterfall"}
            </CardFrameTitle>
            <CardFrameDescription className="min-w-0 truncate font-mono text-xs">
              @dive/trace-waterfall
            </CardFrameDescription>
            <CardFrameAction>
              <Link
                href={`/${lang}/docs/ai/trace-waterfall`}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                {isZh ? "查看源码" : "View code"}
                <ArrowUpRight className="size-3.5" />
              </Link>
            </CardFrameAction>
          </CardFrameHeader>
          <Card className="min-w-0 flex-1 overflow-hidden">
            <CardPanel className="flex h-full min-w-0 items-start p-3 sm:p-4">
              <TraceWaterfall
                className="w-full max-w-none border-0 bg-transparent p-0 shadow-none ring-0"
                spans={TRACE_SPANS}
                totalMs={1620}
                visibleCount={Math.min(tracePhase + 1, TRACE_SPANS.length)}
              />
            </CardPanel>
          </Card>
        </CardFrame>
      </div>

      {/* Row 2 Left: Monochrome Interactive Metric Card */}
      <CardFrame className="w-full min-w-0 after:pointer-events-none after:absolute after:-inset-[4px] after:-z-1 after:rounded-[calc(var(--radius-2xl)+4px)] after:border after:border-border/55 lg:col-span-7">
        <CardFrameHeader className="px-4 py-3.5 sm:px-6 sm:py-4">
          <CardFrameTitle className="min-w-0 truncate">
            {isZh ? "交互式指标趋势卡" : "Interactive Metric Card"}
          </CardFrameTitle>
          <CardFrameDescription className="min-w-0 truncate font-mono text-xs">
            @dive/metric-card
          </CardFrameDescription>
          <CardFrameAction>
            <Link
              href={`/${lang}/docs/blocks/metric-card`}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              {isZh ? "查看源码" : "View code"}
              <ArrowUpRight className="size-3.5" />
            </Link>
          </CardFrameAction>
        </CardFrameHeader>
        <Card className="min-w-0 flex-1 overflow-hidden">
          <CardPanel className="flex h-full min-w-0 items-center justify-center overflow-hidden p-3 sm:p-6">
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

      {/* Row 2 Right: Reviewable Code Diff */}
      <CardFrame className="w-full min-w-0 after:pointer-events-none after:absolute after:-inset-[4px] after:-z-1 after:rounded-[calc(var(--radius-2xl)+4px)] after:border after:border-border/55 lg:col-span-5">
        <CardFrameHeader className="px-4 py-3.5 sm:px-6 sm:py-4">
          <CardFrameTitle className="min-w-0 truncate">
            {isZh ? "可审批代码变更" : "Reviewable Code Diff"}
          </CardFrameTitle>
          <CardFrameDescription className="min-w-0 truncate font-mono text-xs">
            @dive/reviewable-diff
          </CardFrameDescription>
          <CardFrameAction>
            <Link
              href={`/${lang}/docs/ai/reviewable-diff`}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              {isZh ? "查看源码" : "View code"}
              <ArrowUpRight className="size-3.5" />
            </Link>
          </CardFrameAction>
        </CardFrameHeader>
        <Card className="min-w-0 flex-1 overflow-hidden">
          <CardPanel className="flex h-full min-w-0 items-center p-3 sm:p-4">
            <ReviewableDiff
              className="w-full max-w-none border-0 bg-transparent p-0 shadow-none ring-0"
              filename="dialog-trigger.tsx"
              hunks={DIFF_HUNKS.map((hunk) => ({
                ...hunk,
                decision: diffDecisions[hunk.id] ?? "pending",
              }))}
              onKeep={(id) => decideHunk(id, "kept")}
              onDiscard={(id) => decideHunk(id, "discarded")}
              onApply={() => setDiffDecisions({})}
            />
          </CardPanel>
        </Card>
      </CardFrame>
    </div>
  );
}
