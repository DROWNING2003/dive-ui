"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  DockProvider,
  type DockClientTool,
  type DockMcpServerConfig,
} from "@drowning2003/dock-react";

const DOCK_APP_ID =
  process.env.NEXT_PUBLIC_DOCK_APP_ID || "app_dive_ui_copilot";

export function DockAssistant() {
  const router = useRouter();
  const { setTheme } = useTheme();

  const mcpServers = useMemo<DockMcpServerConfig[]>(() => {
    const mcpUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/api/mcp`
        : "https://dive-ui.top/api/mcp";
    return [{ name: "dive-ui-mcp", url: mcpUrl }];
  }, []);

  const tools = useMemo<DockClientTool[]>(
    () => [
      {
        name: "dive_switch_theme",
        description: "切换 Dive UI 官网的明暗主题（light / dark / system）",
        parameters: {
          type: "object",
          properties: {
            theme: {
              type: "string",
              enum: ["light", "dark", "system"],
              description: "目标主题模式",
            },
          },
          required: ["theme"],
        },
        execute: ({ theme }) => {
          const next = String(theme || "dark");
          setTheme(next);
          return { ok: true, theme: next };
        },
      },
      {
        name: "dive_open_doc",
        description: "在当前 Dive UI 官网跳转到指定组件文档页（例如 /zh/docs/ai/ai-chat 或 /docs/components/button）",
        parameters: {
          type: "object",
          properties: {
            path: {
              type: "string",
              description: "站内路径，以 / 开头",
            },
          },
          required: ["path"],
        },
        execute: ({ path }) => {
          const target = String(path || "/docs");
          if (target.startsWith("/")) {
            router.push(target);
            return { ok: true, navigatedTo: target };
          }
          return { ok: false, error: "path must start with /" };
        },
      },
    ],
    [router, setTheme]
  );

  return (
    <DockProvider
      appId={DOCK_APP_ID}
      defaultMode="drawer"
      mcpServers={mcpServers}
      tools={tools}
    />
  );
}
