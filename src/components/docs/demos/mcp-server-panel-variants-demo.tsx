"use client";

import {
  McpServerPanel,
  type McpServer,
} from "@/registry/default/blocks/mcp-server-panel";

const SERVERS: readonly McpServer[] = [
  {
    id: "dive",
    name: "dive-ui",
    transport: "streamable-http",
    status: "connected",
    latencyMs: 32,
    tools: ["search_components", "get_source"],
  },
  {
    id: "linear",
    name: "linear",
    transport: "sse",
    status: "needs-auth",
    tools: [],
  },
];

export function McpServerPanelVariantsDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          tray · default
        </p>
        <McpServerPanel
          defaultExpandedId="dive"
          servers={SERVERS}
          variant="tray"
        />
      </div>

      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          surface
        </p>
        <McpServerPanel
          defaultExpandedId="dive"
          servers={SERVERS}
          variant="surface"
        />
      </div>

      <div className="space-y-1.5">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          minimal
        </p>
        <McpServerPanel
          defaultExpandedId="dive"
          servers={SERVERS}
          variant="minimal"
        />
      </div>
    </div>
  );
}

export default McpServerPanelVariantsDemo;
