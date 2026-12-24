"use client";

import {
  McpServerPanel,
  type McpServer,
} from "@/registry/default/blocks/mcp-server-panel";

const SERVERS: readonly McpServer[] = [
  {
    id: "github",
    name: "github-mcp",
    transport: "streamable-http",
    status: "connected",
    latencyMs: 41,
    tools: ["list_issues", "create_pr"],
  },
  {
    id: "fs",
    name: "filesystem",
    transport: "stdio",
    status: "connected",
    latencyMs: 5,
    tools: ["read_file", "write_file"],
  },
];

export function McpServerPanelSizingDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          sm
        </p>
        <McpServerPanel servers={SERVERS} size="sm" />
      </div>

      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          default
        </p>
        <McpServerPanel servers={SERVERS} size="default" />
      </div>

      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          lg
        </p>
        <McpServerPanel servers={SERVERS} size="lg" />
      </div>
    </div>
  );
}

export default McpServerPanelSizingDemo;
