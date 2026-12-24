"use client";

import { DatabaseIcon, FolderIcon, PlusIcon, TerminalIcon } from "lucide-react";
import { useState } from "react";
import {
  McpServerAction,
  McpServerPanel,
  type McpServer,
} from "@/registry/default/blocks/mcp-server-panel";

const SERVERS: readonly McpServer[] = [
  {
    id: "postgres",
    name: "postgres-prod",
    transport: "stdio",
    status: "connected",
    latencyMs: 18,
    icon: <DatabaseIcon />,
    description: "Read-only replica for analytics and schema inspection.",
    tools: ["query_readonly", "describe_table"],
  },
  {
    id: "workspace",
    name: "workspace-fs",
    transport: "stdio",
    status: "connected",
    latencyMs: 4,
    icon: <FolderIcon />,
    tools: ["read_file", "search_glob", "list_dir"],
  },
];

export function McpServerPanelSlotsDemo() {
  const [lastPinged, setLastPinged] = useState<string | null>(null);

  return (
    <McpServerPanel
      defaultExpandedId="postgres"
      footer={
        <div className="flex items-center justify-between font-mono text-[11px]">
          <span>Protocol · MCP 2025-03</span>
          <span>{lastPinged ? `Pinged ${lastPinged}` : "Idle"}</span>
        </div>
      }
      headerAction={
        <McpServerAction
          onClick={() => setLastPinged("new server")}
          tone="primary"
        >
          <PlusIcon className="size-3" />
          Add
        </McpServerAction>
      }
      renderServerActions={(server) => (
        <McpServerAction onClick={() => setLastPinged(server.name)}>
          <TerminalIcon className="size-3" />
          Logs
        </McpServerAction>
      )}
      servers={SERVERS}
      title="Connected MCP"
    />
  );
}

export default McpServerPanelSlotsDemo;
