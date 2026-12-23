import fs from "node:fs/promises";
import path from "node:path";
import { readRegistryManifest, type RegistryItemEntry } from "@/lib/registry";
import { SITE_URL } from "@/lib/site";

export interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

export interface JsonRpcResponse {
  jsonrpc: "2.0";
  id: string | number | null;
  result?: unknown;
  error?: { code: number; message: string; data?: unknown };
}

const SERVER_INFO = {
  name: "dive-ui-mcp",
  version: "0.1.0",
};

const TOOLS = [
  {
    name: "list_components",
    description:
      "List components in the Dive UI (@dive) shadcn registry, optionally filtered by category (all, ui, ai, web3, blocks, hooks, lib, style).",
    inputSchema: {
      type: "object",
      properties: {
        category: {
          type: "string",
          enum: ["all", "ui", "ai", "web3", "blocks", "hooks", "lib", "style"],
          default: "all",
          description: "Component category to filter by.",
        },
      },
    },
  },
  {
    name: "search_components",
    description:
      "Search Dive UI (@dive) components by keyword across names, titles, descriptions, and npm dependencies.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Search keyword, e.g. 'calendar', 'dialog', 'ai-plan', 'table', 'chat'.",
        },
        limit: {
          type: "number",
          default: 20,
          description: "Maximum number of matches to return.",
        },
      },
      required: ["query"],
    },
  },
  {
    name: "get_component",
    description:
      "Get full TypeScript source code, install command, dependencies, registryDependencies, and usage demo for a Dive UI component.",
    inputSchema: {
      type: "object",
      properties: {
        name: {
          type: "string",
          description: "Component name (with or without '@dive/' prefix), e.g. 'button', 'ai-plan', 'data-grid'.",
        },
      },
      required: ["name"],
    },
  },
  {
    name: "get_project_setup",
    description:
      "Get instructions for configuring the @dive registry in components.json, Tailwind CSS v4 tokens, root isolation: isolate, and Base UI render-prop composition.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
];

const WEB3_COMPONENT_NAMES = new Set([
  "address-display",
  "address-identity",
  "amount-input",
  "asset-input",
  "asset-row",
  "chain-select",
  "connect-wallet",
  "connector-list",
  "network-logo",
  "token-balance",
  "token-logo",
  "token-price",
  "token-stack",
  "token-swap",
  "wallet-button",
]);

const AI_EXTRA_NAMES = new Set([
  "chat-container", "prompt-input", "message", "markdown", "reasoning",
  "chain-of-thought", "tool", "loader", "response-stream", "scroll-button",
  "source", "steps", "system-message", "text-shimmer", "thinking-bar",
  "feedback-bar", "jsx-preview", "prompt-suggestion", "file-upload", "image",
  "code-diff", "message-actions", "error-state", "run-activity", "tool-timeline",
  "web-search", "image-generation", "image-gallery", "subagent-list", "agent-status",
  "task-card", "option-list", "question-flow", "recommendation-card", "artifact-card",
  "thread-list", "conversation-map", "reviewable-diff", "elicitation-form",
  "retrieval-chunks", "trace-waterfall", "canvas-split", "read-aloud",
  "mcp-server-panel", "feedback-dialog", "quote-reply", "edit-message",
  "stopped-run", "message-timing", "connection-state", "agent-card", "web-preview",
  "draft-restore", "diagram", "flow-graph", "tool-group", "reasoning-effort",
  "guardrail-notice", "day-separator", "speaker-identity", "regenerate-menu",
  "confidence-marker", "tool-error", "permission-grant", "computer-use",
  "document-reference", "research-report", "map-answer", "math-block", "spec-sheet",
  "job-progress", "score-breakdown", "cost-meter", "quota-banner",
  "background-inbox", "checkpoint-history", "prompt-library", "shared-conversation",
  "conversation-search", "thread-search", "launcher-bubble", "settings-panel",
  "onboarding",
]);

function classifyItem(item: RegistryItemEntry): string {
  if (item.type === "registry:ui") return "ui";
  if (item.type === "registry:hook") return "hooks";
  if (item.type === "registry:lib") return "lib";
  if (item.type === "registry:style") return "style";
  if (WEB3_COMPONENT_NAMES.has(item.name)) return "web3";
  if (item.name.startsWith("ai-") || AI_EXTRA_NAMES.has(item.name)) {
    return "ai";
  }
  return "blocks";
}

function getSetupText(): string {
  return `# Dive UI (@dive) Project Setup Guide

1. Configure \`@dive\` in \`components.json\`:
\`\`\`json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "base-nova",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/app/globals.css",
    "baseColor": "neutral",
    "cssVariables": true
  },
  "iconLibrary": "lucide",
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "registries": {
    "@dive": "${SITE_URL}/r/{name}.json"
  }
}
\`\`\`

2. Add \`isolation: isolate\` (\`className="isolate"\`) to your root app wrapper in \`layout.tsx\` so Base UI portals layer predictably.

3. Install theme & components via CLI:
\`\`\`bash
pnpm dlx shadcn@latest add @dive/dive-theme
pnpm dlx shadcn@latest add @dive/button
\`\`\`

4. Composition rules:
- Dive UI is built on \`@base-ui/react\`. Compose polymorphic triggers via the \`render\` prop:
  \`<PopoverTrigger render={<Button variant="outline">Open</Button>} />\`
  \`<Button render={<Link href="/docs">Docs</Link>} />\`
- State attributes use \`data-[open]\`, \`data-[closed]\`, \`data-[checked]\`, \`data-[starting-style]\`, \`data-[ending-style]\`.
`;
}

export async function handleMcpRequest(
  req: JsonRpcRequest,
): Promise<JsonRpcResponse | null> {
  const id = req.id ?? null;

  // Notifications have no id and expect no response body
  if (req.id === undefined && req.method.startsWith("notifications/")) {
    return null;
  }

  try {
    switch (req.method) {
      case "initialize": {
        const clientVersion =
          (req.params?.protocolVersion as string | undefined) ?? "2024-11-05";
        return {
          jsonrpc: "2.0",
          id,
          result: {
            protocolVersion: clientVersion,
            capabilities: {
              tools: {},
              resources: {},
            },
            serverInfo: SERVER_INFO,
            instructions:
              "Use list_components or search_components to discover Dive UI (@dive) components, get_component to read full Base UI + Tailwind v4 source code and install commands, and get_project_setup for components.json configuration.",
          },
        };
      }

      case "ping":
        return { jsonrpc: "2.0", id, result: {} };

      case "tools/list":
        return { jsonrpc: "2.0", id, result: { tools: TOOLS } };

      case "resources/list":
        return {
          jsonrpc: "2.0",
          id,
          result: {
            resources: [
              {
                uri: "dive://docs/setup",
                name: "Dive UI Setup & Base UI Composition Guide",
                mimeType: "text/markdown",
              },
              {
                uri: "dive://registry/manifest",
                name: "Dive UI Full Registry Manifest (registry.json)",
                mimeType: "application/json",
              },
            ],
          },
        };

      case "resources/read": {
        const uri = String(req.params?.uri ?? "");
        if (uri === "dive://docs/setup") {
          return {
            jsonrpc: "2.0",
            id,
            result: {
              contents: [
                {
                  uri,
                  mimeType: "text/markdown",
                  text: getSetupText(),
                },
              ],
            },
          };
        }
        if (uri === "dive://registry/manifest") {
          const manifest = await readRegistryManifest();
          return {
            jsonrpc: "2.0",
            id,
            result: {
              contents: [
                {
                  uri,
                  mimeType: "application/json",
                  text: JSON.stringify(manifest, null, 2),
                },
              ],
            },
          };
        }
        return {
          jsonrpc: "2.0",
          id,
          error: { code: -32602, message: `Unknown resource URI: ${uri}` },
        };
      }

      case "tools/call": {
        const toolName = String(req.params?.name ?? "");
        const args = (req.params?.arguments ?? {}) as Record<string, unknown>;
        const manifest = await readRegistryManifest();

        if (toolName === "get_project_setup") {
          return {
            jsonrpc: "2.0",
            id,
            result: {
              content: [{ type: "text", text: getSetupText() }],
            },
          };
        }

        if (toolName === "list_components") {
          const category = String(args.category ?? "all");
          const filtered = manifest.items.filter((item) =>
            category === "all" ? true : classifyItem(item) === category,
          );
          const lines = filtered.map(
            (i) =>
              `- @dive/${i.name} [${classifyItem(i)}]${i.description ? `: ${i.description}` : ""}`,
          );
          return {
            jsonrpc: "2.0",
            id,
            result: {
              content: [
                {
                  type: "text",
                  text: `Found ${filtered.length} Dive UI items (category=${category}):\n\n${lines.join("\n")}`,
                },
              ],
            },
          };
        }

        if (toolName === "search_components") {
          const q = String(args.query ?? "")
            .trim()
            .toLowerCase();
          const limit = Number(args.limit ?? 20);
          const matches = manifest.items
            .filter((i) => {
              const hay = [
                i.name,
                i.title ?? "",
                i.description ?? "",
                ...(i.dependencies ?? []),
              ]
                .join(" ")
                .toLowerCase();
              return hay.includes(q);
            })
            .slice(0, limit);

          const text = matches.length
            ? matches
                .map(
                  (i) =>
                    `- @dive/${i.name} (${i.type})\n  Install: pnpm dlx shadcn@latest add @dive/${i.name}\n  Description: ${i.description ?? ""}`,
                )
                .join("\n\n")
            : `No Dive UI component matched "${q}".`;

          return {
            jsonrpc: "2.0",
            id,
            result: { content: [{ type: "text", text }] },
          };
        }

        if (toolName === "get_component") {
          const rawName = String(args.name ?? "")
            .trim()
            .replace(/^@dive\//, "");
          const item = manifest.items.find((i) => i.name === rawName);
          if (!item) {
            return {
              jsonrpc: "2.0",
              id,
              result: {
                isError: true,
                content: [
                  {
                    type: "text",
                    text: `Component "@dive/${rawName}" not found. Call search_components or list_components to view available names.`,
                  },
                ],
              },
            };
          }

          const blocks: string[] = [
            `# @dive/${item.name}`,
            `Type: ${item.type}`,
            `Description: ${item.description ?? ""}`,
            `Install Command: pnpm dlx shadcn@latest add @dive/${item.name}`,
            `Registry JSON: ${SITE_URL}/r/${item.name}.json`,
            `External Dependencies: ${(item.dependencies ?? []).join(", ") || "none"}`,
            `Registry Dependencies: ${(item.registryDependencies ?? []).join(", ") || "none"}`,
          ];

          for (const f of item.files ?? []) {
            const rel = f.path.replace(/^registry\//, "");
            const abs = path.join(process.cwd(), "registry", rel);
            try {
              const src = await fs.readFile(abs, "utf-8");
              blocks.push(
                "",
                `## Source: ${f.path}`,
                "```tsx",
                src.trimEnd(),
                "```",
              );
            } catch {
              // skip
            }
          }

          // Attach demo usage if present
          const demosRoot = path.join(
            process.cwd(),
            "src/components/docs/demos",
          );
          for (const relDemo of [
            `${item.name}-demo.tsx`,
            `generated/${item.name}.tsx`,
          ]) {
            try {
              const demoSrc = await fs.readFile(
                path.join(demosRoot, relDemo),
                "utf-8",
              );
              blocks.push(
                "",
                "## Usage Demo",
                "```tsx",
                demoSrc.trimEnd(),
                "```",
              );
              break;
            } catch {
              // try next
            }
          }

          return {
            jsonrpc: "2.0",
            id,
            result: {
              content: [{ type: "text", text: blocks.join("\n") }],
            },
          };
        }

        return {
          jsonrpc: "2.0",
          id,
          error: { code: -32601, message: `Unknown tool: ${toolName}` },
        };
      }

      default:
        return {
          jsonrpc: "2.0",
          id,
          error: { code: -32601, message: `Method not found: ${req.method}` },
        };
    }
  } catch (err) {
    return {
      jsonrpc: "2.0",
      id,
      error: {
        code: -32603,
        message: err instanceof Error ? err.message : "Internal MCP error",
      },
    };
  }
}
