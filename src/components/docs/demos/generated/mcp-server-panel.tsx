"use client";

import { useState } from "react";
import {
  McpServerPanel,
  type McpServer,
  type McpServerDraft,
} from "@/registry/default/blocks/mcp-server-panel";

const INITIAL_SERVERS: readonly McpServer[] = [
  {
    id: "github",
    name: "github-mcp",
    transport: "streamable-http",
    endpoint: "https://api.githubcopilot.com/mcp",
    status: "connected",
    latencyMs: 38,
    tools: ["list_issues", "create_pr", "get_diff"],
  },
  {
    id: "linear",
    name: "linear",
    transport: "sse",
    endpoint: "https://mcp.linear.app/sse",
    status: "needs-auth",
    description: "OAuth session expired. Re-authorize to sync team issues.",
    tools: [],
  },
  {
    id: "postgres",
    name: "postgres-ro",
    transport: "stdio",
    endpoint: "npx -y @modelcontextprotocol/server-postgres",
    status: "failed",
    description: "Connection timed out after 5s.",
    tools: [],
  },
  {
    id: "fs",
    name: "filesystem",
    transport: "stdio",
    status: "connected",
    latencyMs: 6,
    tools: ["read_file", "write_file"],
  },
];

export function McpServerPanelDemo() {
  const [servers, setServers] = useState<readonly McpServer[]>(INITIAL_SERVERS);

  const handleToggleEnabled = (id: string, enabled: boolean) => {
    if (!enabled) {
      setServers((prev) =>
        prev.map((server) =>
          server.id === id
            ? { ...server, enabled: false, status: "disconnected" as const }
            : server,
        ),
      );
      return;
    }

    setServers((prev) =>
      prev.map((server) =>
        server.id === id
          ? { ...server, enabled: true, status: "connecting" as const }
          : server,
      ),
    );
    window.setTimeout(() => {
      setServers((prev) =>
        prev.map((server) =>
          server.id === id
            ? {
                ...server,
                enabled: true,
                status: "connected" as const,
                latencyMs: server.latencyMs ?? 28,
                tools:
                  server.tools.length > 0
                    ? server.tools
                    : ["ping", "list_resources"],
              }
            : server,
        ),
      );
    }, 450);
  };

  const handleAdd = (draft: McpServerDraft) => {
    const id = `${draft.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`;
    setServers((prev) => [
      ...prev,
      {
        id,
        name: draft.name,
        transport: draft.transport,
        endpoint: draft.endpoint,
        status: "connecting",
        enabled: true,
        tools: [],
      },
    ]);
    window.setTimeout(() => {
      setServers((prev) =>
        prev.map((server) =>
          server.id === id
            ? {
                ...server,
                status: "connected" as const,
                latencyMs: 31,
                tools: ["list_tools", "call_tool"],
              }
            : server,
        ),
      );
    }, 500);
  };

  const handleRemove = (id: string) => {
    setServers((prev) => prev.filter((server) => server.id !== id));
  };

  const handleAuthorize = (id: string) => {
    setServers((prev) =>
      prev.map((server) =>
        server.id === id
          ? {
              ...server,
              enabled: true,
              status: "connected" as const,
              latencyMs: 54,
              description: undefined,
              tools: ["list_issues", "save_issue", "search_cycles"],
            }
          : server,
      ),
    );
  };

  const handleReconnect = (id: string) => {
    setServers((prev) =>
      prev.map((server) =>
        server.id === id
          ? { ...server, enabled: true, status: "connecting" as const }
          : server,
      ),
    );
    window.setTimeout(() => {
      setServers((prev) =>
        prev.map((server) =>
          server.id === id
            ? {
                ...server,
                enabled: true,
                status: "connected" as const,
                latencyMs: 24,
                description: undefined,
                tools: ["query_readonly", "list_tables"],
              }
            : server,
        ),
      );
    }, 600);
  };

  return (
    <McpServerPanel
      defaultExpandedId="github"
      onAdd={handleAdd}
      onAuthorize={handleAuthorize}
      onReconnect={handleReconnect}
      onRemove={handleRemove}
      onToggleEnabled={handleToggleEnabled}
      servers={servers}
    />
  );
}

export default McpServerPanelDemo;
