#!/usr/bin/env node
/**
 * Dive UI Local Stdio MCP Server (zero external runtime dependencies).
 * Supports both newline-delimited JSON-RPC 2.0 (MCP 2024-11-05+) and Content-Length framing.
 *
 * Usage in Cursor / Claude Code / Antigravity mcp_config.json:
 * {
 *   "mcpServers": {
 *     "dive-ui": {
 *       "command": "node",
 *       "args": ["/absolute/path/to/dive/mcp/index.mjs"]
 *     }
 *   }
 * }
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://dive-ui.top").replace(/\/$/, "");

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
        query: { type: "string" },
        limit: { type: "number", default: 20 },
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
        name: { type: "string" },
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

function readManifest() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, "registry.json"), "utf-8"));
}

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

function classifyItem(item) {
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

function getSetupText() {
  return `# Dive UI (@dive) Setup\n\nAdd \`"@dive": "${SITE_URL}/r/{name}.json"\` under \`"registries"\` in \`components.json\`, add \`className="isolate"\` to your root layout wrapper, and install components with \`pnpm dlx shadcn@latest add @dive/<name>\`. Compose triggers using Base UI's \`render\` prop (e.g. \`<PopoverTrigger render={<Button />} />\`).`;
}

function handleMessage(req) {
  const id = req.id ?? null;
  if (req.id === undefined && String(req.method || "").startsWith("notifications/")) {
    return null;
  }

  switch (req.method) {
    case "initialize":
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: req.params?.protocolVersion ?? "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: { name: "dive-ui-mcp", version: "0.1.0" },
        },
      };
    case "ping":
      return { jsonrpc: "2.0", id, result: {} };
    case "tools/list":
      return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
    case "tools/call": {
      const toolName = String(req.params?.name ?? "");
      const args = req.params?.arguments ?? {};
      const manifest = readManifest();

      if (toolName === "get_project_setup") {
        return {
          jsonrpc: "2.0",
          id,
          result: { content: [{ type: "text", text: getSetupText() }] },
        };
      }
      if (toolName === "list_components") {
        const category = String(args.category ?? "all");
        const items = manifest.items.filter((i) =>
          category === "all" ? true : classifyItem(i) === category,
        );
        return {
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              {
                type: "text",
                text: items
                  .map((i) => `- @dive/${i.name} [${classifyItem(i)}]: ${i.description ?? ""}`)
                  .join("\n"),
              },
            ],
          },
        };
      }
      if (toolName === "search_components") {
        const q = String(args.query ?? "").toLowerCase();
        const limit = Number(args.limit ?? 20);
        const matches = manifest.items
          .filter((i) =>
            [i.name, i.title ?? "", i.description ?? "", ...(i.dependencies ?? [])]
              .join(" ")
              .toLowerCase()
              .includes(q),
          )
          .slice(0, limit);
        return {
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              {
                type: "text",
                text: matches.length
                  ? matches
                      .map((i) => `- @dive/${i.name}: pnpm dlx shadcn@latest add @dive/${i.name}`)
                      .join("\n")
                  : `No matches for "${q}".`,
              },
            ],
          },
        };
      }
      if (toolName === "get_component") {
        const raw = String(args.name ?? "").replace(/^@dive\//, "");
        const item = manifest.items.find((i) => i.name === raw);
        if (!item) {
          return {
            jsonrpc: "2.0",
            id,
            result: {
              isError: true,
              content: [{ type: "text", text: `Component @dive/${raw} not found.` }],
            },
          };
        }
        const out = [
          `# @dive/${item.name}`,
          `Install: pnpm dlx shadcn@latest add @dive/${item.name}`,
          `Dependencies: ${(item.dependencies ?? []).join(", ") || "none"}`,
          `Registry Dependencies: ${(item.registryDependencies ?? []).join(", ") || "none"}`,
        ];
        for (const f of item.files ?? []) {
          const p = path.join(ROOT, f.path);
          if (fs.existsSync(p)) {
            out.push("", `## ${f.path}`, "```tsx", fs.readFileSync(p, "utf-8").trimEnd(), "```");
          }
        }
        return {
          jsonrpc: "2.0",
          id,
          result: { content: [{ type: "text", text: out.join("\n") }] },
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
}

let useContentLength = false;
let buffer = Buffer.alloc(0);

function sendResponse(res) {
  if (!res) return;
  const json = JSON.stringify(res);
  if (useContentLength) {
    const byteLen = Buffer.byteLength(json, "utf-8");
    process.stdout.write(`Content-Length: ${byteLen}\r\n\r\n${json}`);
  } else {
    process.stdout.write(`${json}\n`);
  }
}

process.stdin.on("data", (chunk) => {
  buffer = Buffer.concat([buffer, chunk]);

  while (buffer.length > 0) {
    const headerMatch = buffer
      .toString("utf-8", 0, Math.min(buffer.length, 128))
      .match(/^Content-Length:\s*(\d+)\r?\n\r?\n/i);

    if (headerMatch) {
      useContentLength = true;
      const headerLen = Buffer.byteLength(headerMatch[0], "utf-8");
      const bodyLen = Number(headerMatch[1]);
      if (buffer.length < headerLen + bodyLen) break;
      const body = buffer.subarray(headerLen, headerLen + bodyLen).toString("utf-8");
      buffer = buffer.subarray(headerLen + bodyLen);
      try {
        sendResponse(handleMessage(JSON.parse(body)));
      } catch {
        // ignore malformed packet
      }
      continue;
    }

    const nlIdx = buffer.indexOf(0x0a);
    if (nlIdx === -1) break;
    const line = buffer.subarray(0, nlIdx).toString("utf-8").trim();
    buffer = buffer.subarray(nlIdx + 1);
    if (!line) continue;
    try {
      sendResponse(handleMessage(JSON.parse(line)));
    } catch {
      // ignore malformed line
    }
  }
});
