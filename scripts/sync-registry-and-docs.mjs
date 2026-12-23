#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const REGISTRY_DIR = path.join(ROOT, "registry/default");
const DOCS_DIR = path.join(ROOT, "content/docs");
const MANIFEST_PATH = path.join(ROOT, "scripts/migration-manifest.json");

const manifest = fs.existsSync(MANIFEST_PATH)
  ? JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf-8"))
  : [];
const manifestByName = new Map(manifest.map((m) => [m.name, m]));

function titleCase(slug) {
  return slug
    .split("-")
    .map((w) => (w === "ai" ? "AI" : w === "ui" ? "UI" : w === "otp" ? "OTP" : w === "kbd" ? "Kbd" : w === "qr" ? "QR" : w === "jsx" ? "JSX" : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

function extractDeps(files) {
  const extDeps = new Set();
  const regDeps = new Set();
  for (const relPath of files) {
    const content = fs.readFileSync(path.join(ROOT, relPath), "utf-8");
    const matches = content.matchAll(/(?:from|import)\s+["']([^"']+)["']/g);
    for (const m of matches) {
      const spec = m[1];
      if (spec.startsWith("react") || spec.startsWith("next/") || spec === "next" || spec.startsWith("node:")) {
        continue;
      }
      if (spec === "@/lib/utils") {
        regDeps.add("@dive/utils");
        continue;
      }
      if (spec.startsWith("@/registry/default/")) {
        const parts = spec.replace("@/registry/default/", "").split("/");
        const targetFile = parts[1]?.replace(/\.(ts|tsx)$/, "");
        if (targetFile) regDeps.add(`@dive/${targetFile}`);
        continue;
      }
      if (spec.startsWith("@/components/ui/")) {
        const targetFile = spec.replace("@/components/ui/", "").split("/")[0].replace(/\.(ts|tsx)$/, "");
        if (targetFile) regDeps.add(`@dive/${targetFile}`);
        continue;
      }
      if (spec.startsWith(".") || spec.startsWith("@/")) {
        continue;
      }
      const pkg = spec.startsWith("@")
        ? spec.split("/").slice(0, 2).join("/")
        : spec.split("/")[0];
      extDeps.add(pkg);
    }
  }
  return {
    dependencies: [...extDeps].sort(),
    registryDependencies: [...regDeps].sort(),
  };
}

// Preserve theme entry from existing registry.json
const currentReg = JSON.parse(
  fs.readFileSync(path.join(ROOT, "registry.json"), "utf-8"),
);
const themeItem = currentReg.items.find((i) => i.name === "dive-theme");

const items = [];
const allItemNames = new Set();

// 1. Libs
const libDir = path.join(REGISTRY_DIR, "lib");
for (const entry of fs.readdirSync(libDir).sort()) {
  if (!/\.tsx?$/.test(entry)) continue;
  const name = entry.replace(/\.tsx?$/, "");
  const relPath = `registry/default/lib/${entry}`;
  const { dependencies, registryDependencies } = extractDeps([relPath]);
  const item = {
    name,
    type: "registry:lib",
    title: titleCase(name),
    description:
      name === "utils"
        ? "Tailwind class name merge utility (cn) powered by clsx and tailwind-merge."
        : `Dive UI utility module: ${titleCase(name)}.`,
    ...(dependencies.length ? { dependencies } : {}),
    ...(registryDependencies.length
      ? { registryDependencies: registryDependencies.filter((d) => d !== `@dive/${name}`) }
      : {}),
    files: [
      {
        path: relPath,
        type: "registry:lib",
        ...(name === "utils" ? { target: "src/lib/utils.ts" } : {}),
      },
    ],
  };
  items.push(item);
  allItemNames.add(name);
}

// 2. Theme
if (themeItem) {
  items.push(themeItem);
  allItemNames.add(themeItem.name);
}

// 3. Hooks
const hooksDir = path.join(REGISTRY_DIR, "hooks");
for (const entry of fs.readdirSync(hooksDir).sort()) {
  if (!/\.tsx?$/.test(entry)) continue;
  const name = entry.replace(/\.tsx?$/, "");
  const relPath = `registry/default/hooks/${entry}`;
  const { dependencies, registryDependencies } = extractDeps([relPath]);
  items.push({
    name,
    type: "registry:hook",
    title: titleCase(name),
    description: `React hook: ${name}.`,
    ...(dependencies.length ? { dependencies } : {}),
    ...(registryDependencies.length
      ? { registryDependencies: registryDependencies.filter((d) => d !== `@dive/${name}`) }
      : {}),
    files: [{ path: relPath, type: "registry:hook" }],
  });
  allItemNames.add(name);
}

// 4. UI primitives
const uiDir = path.join(REGISTRY_DIR, "ui");
const uiNames = [];
for (const entry of fs.readdirSync(uiDir).sort()) {
  if (!/\.tsx?$/.test(entry)) continue;
  const name = entry.replace(/\.tsx?$/, "");
  const relPath = `registry/default/ui/${entry}`;
  const { dependencies, registryDependencies } = extractDeps([relPath]);
  const meta = manifestByName.get(name);
  items.push({
    name,
    type: "registry:ui",
    title: titleCase(name),
    description: `${titleCase(name)} component built on @base-ui/react and Tailwind CSS v4.`,
    ...(dependencies.length ? { dependencies } : {}),
    ...(registryDependencies.length
      ? { registryDependencies: registryDependencies.filter((d) => d !== `@dive/${name}`) }
      : {}),
    files: [{ path: relPath, type: "registry:ui" }],
  });
  allItemNames.add(name);
  uiNames.push(name);
}

// 5. Blocks, AI & Web3 components
const blocksDir = path.join(REGISTRY_DIR, "blocks");
const aiNames = [];
const web3Names = [];
const blockNames = [];
const WEB3_SET = new Set([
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
for (const entry of fs.readdirSync(blocksDir).sort()) {
  if (entry.startsWith(".")) continue;
  const full = path.join(blocksDir, entry);
  let name = entry;
  let files = [];
  if (fs.statSync(full).isDirectory()) {
    for (const sub of fs.readdirSync(full).sort()) {
      if (/\.tsx?$/.test(sub)) files.push(`registry/default/blocks/${entry}/${sub}`);
    }
  } else if (/\.tsx?$/.test(entry)) {
    name = entry.replace(/\.tsx?$/, "");
    files = [`registry/default/blocks/${entry}`];
  }
  if (!files.length) continue;
  const { dependencies, registryDependencies } = extractDeps(files);
  const meta = manifestByName.get(name);
  const isWeb3 = meta?.targetCategory === "web3" || WEB3_SET.has(name);
  const isAi = !isWeb3 && (meta?.targetCategory === "ai" || name.startsWith("ai-"));
  items.push({
    name,
    type: "registry:component",
    title: titleCase(name),
    description: `${titleCase(name)} component built on Dive UI primitives.`,
    ...(dependencies.length ? { dependencies } : {}),
    ...(registryDependencies.length
      ? { registryDependencies: registryDependencies.filter((d) => d !== `@dive/${name}`) }
      : {}),
    files: files.map((p) => ({ path: p, type: "registry:component" })),
  });
  allItemNames.add(name);
  if (isWeb3) web3Names.push(name);
  else if (isAi) aiNames.push(name);
  else blockNames.push(name);
}

// Filter out any unresolved @dive/* registryDependencies
for (const item of items) {
  if (item.registryDependencies) {
    item.registryDependencies = item.registryDependencies.filter((d) => {
      if (!d.startsWith("@dive/")) return true;
      return allItemNames.has(d.slice("@dive/".length));
    });
    if (!item.registryDependencies.length) delete item.registryDependencies;
  }
}

const nextRegistry = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "dive-ui",
  homepage: currentReg.homepage || "https://dive-ui.top",
  items,
};
fs.writeFileSync(
  path.join(ROOT, "registry.json"),
  JSON.stringify(nextRegistry, null, 2) + "\n",
);

// Generate MDX docs if not already custom-authored
const PRESERVE_MDX = new Set(["button", "collapsible", "scroll-area"]);

function ensureDoc(dir, name, title, description) {
  fs.mkdirSync(dir, { recursive: true });
  const mdxPath = path.join(dir, `${name}.mdx`);
  if (PRESERVE_MDX.has(name) && fs.existsSync(mdxPath)) return;
  const content = `---
title: ${title}
description: ${description}
---

<ComponentPreview name="${name}" />

## Installation

<InstallCommand name="@dive/${name}" />
`;
  fs.writeFileSync(mdxPath, content);
}

function buildGroupedPages(allNames, groups, lang, leading = []) {
  const nameSet = new Set(allNames);
  const used = new Set(leading);
  const out = [...leading.filter((n) => nameSet.has(n) || n === "index")];

  for (const g of groups) {
    const present = g.items.filter((n) => nameSet.has(n) && !used.has(n));
    if (present.length === 0) continue;
    out.push(`---${lang === "zh" ? g.zh : g.en}---`, ...present);
    for (const n of present) used.add(n);
  }

  const remaining = allNames.filter((n) => !used.has(n));
  if (remaining.length > 0) {
    out.push(`---${lang === "zh" ? "更多组件" : "More"}---`, ...remaining);
  }
  return out;
}

const COMPONENT_GROUPS = [
  {
    en: "Forms & Inputs",
    zh: "表单与输入",
    items: [
      "button", "button-group", "toggle", "toggle-group", "segmented-control",
      "input", "input-group", "textarea", "composer", "number-field",
      "phone-input", "input-otp", "otp-field", "checkbox", "checkbox-group",
      "radio-group", "switch", "slider", "select", "native-select",
      "combobox", "autocomplete", "color-picker", "emoji-picker", "calendar",
      "date-selector", "time-picker", "rating", "signature-pad",
      "field", "fieldset", "form", "label",
    ],
  },
  {
    en: "Overlays & Popups",
    zh: "浮层与弹窗",
    items: [
      "dialog", "alert-dialog", "sheet", "drawer", "popover", "tooltip",
      "hover-card", "preview-card", "menu", "dropdown-menu", "context-menu",
      "command",
    ],
  },
  {
    en: "Navigation",
    zh: "导航与菜单",
    items: [
      "tabs", "breadcrumb", "menubar", "navigation-menu", "pagination",
      "sidebar", "stepper", "toolbar", "scrollspy",
    ],
  },
  {
    en: "Data Display",
    zh: "数据展示",
    items: [
      "table", "tree", "kanban", "sortable", "timeline", "chart",
      "code-block", "avatar", "badge", "card", "item", "kbd",
      "file-type", "icon-tile", "icon-stack", "carousel",
    ],
  },
  {
    en: "Feedback & Status",
    zh: "反馈与状态",
    items: [
      "alert", "toast", "sonner", "progress", "meter", "spinner",
      "skeleton", "empty",
    ],
  },
  {
    en: "Layout & Containers",
    zh: "布局与容器",
    items: [
      "accordion", "collapsible", "scroll-area", "resizable", "separator",
      "aspect-ratio", "frame", "group", "direction",
    ],
  },
];

const BLOCK_GROUPS = [
  {
    en: "Tables, Trees & Filters",
    zh: "数据表格与筛选",
    items: [
      "data-grid", "dive-table", "filters", "cascader", "dive-tree",
      "list", "choicebox", "tags", "dive-combobox", "action-search-bar",
    ],
  },
  {
    en: "Calendars & Workflows",
    zh: "日历与项目管理",
    items: [
      "event-calendar", "dive-calendar", "mini-calendar", "gantt",
      "dive-gantt", "dive-kanban", "relative-time",
    ],
  },
  {
    en: "Code & Rich Content",
    zh: "代码与富文本",
    items: [
      "editor", "dive-code-viewer", "dive-code-block", "snippet",
      "sandbox", "comparison", "qr-code", "dive-color-picker",
    ],
  },
  {
    en: "Media & Upload",
    zh: "媒体、画布与上传",
    items: [
      "dropzone", "dive-file-upload", "image-crop", "image-zoom",
      "video-player", "stories", "reel", "deck", "marquee",
      "dive-signature-pad",
    ],
  },
  {
    en: "Cards, Actions & Feedback",
    zh: "交互卡片与动效反馈",
    items: [
      "bento-grid", "metric-card", "uptime-card", "contribution-graph",
      "credit-card", "currency-transfer", "seat-map", "card-flip",
      "card-stack", "glimpse", "morph-popover", "dialog-stack",
      "smooth-drawer", "smooth-tab", "notification-stack", "promise-toast",
      "status-island", "status", "announcement", "banner", "pill",
      "avatar-stack", "profile-dropdown", "theme-switcher", "hold-button",
      "particle-button", "save-button", "slide-to-confirm", "dive-rating",
      "dive-spinner", "cursor", "ticker", "type-writer",
    ],
  },
];

const AI_GROUPS = [
  {
    en: "Chat, Thread & Inputs",
    zh: "对话、会话与输入",
    items: [
      "ai-chat", "chat-container", "thread-list", "thread-search",
      "conversation-map", "conversation-search", "shared-conversation",
      "launcher-bubble", "onboarding", "day-separator", "speaker-identity",
      "message", "system-message", "message-actions", "edit-message",
      "quote-reply", "regenerate-menu", "draft-restore", "markdown",
      "response-stream", "scroll-button", "ai-prompt", "ai-composer",
      "prompt-input", "prompt-library", "prompt-suggestion", "ai-suggestions",
      "ai-autocomplete", "ai-input-search", "ai-inline-edit", "ai-send",
      "ai-attachment", "ai-upload", "file-upload", "ai-model-selector",
      "settings-panel", "ai-branches", "ai-token-alternatives",
      "ai-message-queue",
    ],
  },
  {
    en: "Reasoning, Tools & Traces",
    zh: "思考链、工具与追踪",
    items: [
      "ai-plan", "ai-todo", "steps", "ai-reasoning", "reasoning",
      "reasoning-effort", "chain-of-thought", "thinking-bar", "run-activity",
      "tool-timeline", "tool-group", "ai-tool-calls", "tool", "tool-error",
      "trace-waterfall", "message-timing", "web-search", "retrieval-chunks",
      "ai-citations", "ai-sources", "source", "document-reference",
      "confidence-marker", "ai-loading", "ai-text-loading", "loader",
      "text-shimmer",
    ],
  },
  {
    en: "Human-in-the-Loop & Governance",
    zh: "人机协同、权限与反馈",
    items: [
      "ai-tool-approval", "permission-grant", "elicitation-form",
      "question-flow", "option-list", "recommendation-card",
      "guardrail-notice", "error-state", "stopped-run", "connection-state",
      "feedback-bar", "feedback-dialog", "mcp-server-panel",
      "cost-meter", "quota-banner", "ai-context-meter",
    ],
  },
  {
    en: "Multi-Agent & Code Canvas",
    zh: "多智能体、代码与画布",
    items: [
      "ai-agent-lanes", "subagent-list", "agent-card", "agent-status",
      "task-card", "job-progress", "background-inbox", "ai-handoff",
      "ai-checkpoint", "checkpoint-history", "ai-memory", "ai-connect",
      "computer-use", "artifact-card", "canvas-split", "web-preview",
      "code-diff", "reviewable-diff", "ai-diff-review", "ai-code-block",
      "ai-code-run", "ai-terminal", "ai-file-tree", "ai-stack-trace",
      "ai-test-results", "jsx-preview",
    ],
  },
  {
    en: "Multimodal, Reports & Structured Views",
    zh: "多模态、报告与结构化卡片",
    items: [
      "ai-voice", "read-aloud", "ai-vision", "image", "image-generation",
      "image-gallery", "ai-sketch", "ai-music", "ai-3d-model",
      "research-report", "spec-sheet", "score-breakdown", "math-block",
      "diagram", "flow-graph", "map-answer", "ai-translate", "ai-redact",
      "ai-post", "ai-schedule", "ai-checkout", "ai-order-status",
    ],
  },
];

// Ensure (guides) route-group folder holds Getting Started pages cleanly
const guidesDir = path.join(DOCS_DIR, "(guides)");
fs.mkdirSync(guidesDir, { recursive: true });
for (const gf of [
  "index.mdx",
  "index.zh.mdx",
  "installation.mdx",
  "installation.zh.mdx",
  "mcp.mdx",
  "mcp.zh.mdx",
]) {
  const legacyPath = path.join(DOCS_DIR, gf);
  const targetPath = path.join(guidesDir, gf);
  if (fs.existsSync(legacyPath)) {
    fs.renameSync(legacyPath, targetPath);
  }
}
fs.writeFileSync(
  path.join(guidesDir, "meta.json"),
  JSON.stringify(
    {
      title: "Guides",
      description: "Setup, CLI registry, and MCP",
      root: true,
      pages: ["---Getting Started---", "index", "installation", "mcp"],
    },
    null,
    2,
  ) + "\n",
);
fs.writeFileSync(
  path.join(guidesDir, "meta.zh.json"),
  JSON.stringify(
    {
      title: "快速开始",
      description: "简介、安装接入与 MCP",
      root: true,
      pages: ["---快速开始---", "index", "installation", "mcp"],
    },
    null,
    2,
  ) + "\n",
);

const compDocsDir = path.join(DOCS_DIR, "components");
for (const name of uiNames) {
  const item = items.find((i) => i.name === name);
  ensureDoc(compDocsDir, name, item.title, item.description);
}
fs.writeFileSync(
  path.join(compDocsDir, "meta.json"),
  JSON.stringify(
    {
      title: "Components",
      description: "Accessible UI components",
      root: true,
      pages: buildGroupedPages(uiNames, COMPONENT_GROUPS, "en"),
    },
    null,
    2,
  ) + "\n",
);
fs.writeFileSync(
  path.join(compDocsDir, "meta.zh.json"),
  JSON.stringify(
    {
      title: "组件",
      description: "通用基础 UI 组件",
      root: true,
      pages: buildGroupedPages(uiNames, COMPONENT_GROUPS, "zh"),
    },
    null,
    2,
  ) + "\n",
);

const blocksDocsDir = path.join(DOCS_DIR, "blocks");
fs.mkdirSync(blocksDocsDir, { recursive: true });
for (const name of blockNames) {
  const item = items.find((i) => i.name === name);
  ensureDoc(blocksDocsDir, name, item.title, item.description);
}
fs.writeFileSync(
  path.join(blocksDocsDir, "meta.json"),
  JSON.stringify(
    {
      title: "Blocks",
      description: "Composite product blocks",
      root: true,
      pages: buildGroupedPages(blockNames, BLOCK_GROUPS, "en"),
    },
    null,
    2,
  ) + "\n",
);
fs.writeFileSync(
  path.join(blocksDocsDir, "meta.zh.json"),
  JSON.stringify(
    {
      title: "区块",
      description: "高阶复合业务区块",
      root: true,
      pages: buildGroupedPages(blockNames, BLOCK_GROUPS, "zh"),
    },
    null,
    2,
  ) + "\n",
);

const aiDocsDir = path.join(DOCS_DIR, "ai");
for (const name of aiNames) {
  const item = items.find((i) => i.name === name);
  ensureDoc(aiDocsDir, name, item.title, item.description);
}
fs.writeFileSync(
  path.join(aiDocsDir, "meta.json"),
  JSON.stringify(
    {
      title: "AI",
      description: "Chat, reasoning, and agent UI",
      root: true,
      pages: buildGroupedPages(aiNames, AI_GROUPS, "en", ["index"]),
    },
    null,
    2,
  ) + "\n",
);
fs.writeFileSync(
  path.join(aiDocsDir, "meta.zh.json"),
  JSON.stringify(
    {
      title: "AI 组件",
      description: "对话、思考链与智能体界面",
      root: true,
      pages: buildGroupedPages(aiNames, AI_GROUPS, "zh", ["index"]),
    },
    null,
    2,
  ) + "\n",
);

const WEB3_GROUPS = [
  {
    en: "Wallet & Identity",
    zh: "钱包与链上身份",
    items: [
      "connect-wallet",
      "wallet-button",
      "connector-list",
      "address-identity",
      "address-display",
      "chain-select",
    ],
  },
  {
    en: "Tokens & Market",
    zh: "代币与行情展示",
    items: [
      "token-logo",
      "network-logo",
      "token-stack",
      "token-price",
      "token-balance",
      "asset-row",
    ],
  },
  {
    en: "Inputs & Swap",
    zh: "交易与金额输入",
    items: ["amount-input", "asset-input", "token-swap"],
  },
];

const web3DocsDir = path.join(DOCS_DIR, "web3");
fs.mkdirSync(web3DocsDir, { recursive: true });
for (const name of web3Names) {
  const item = items.find((i) => i.name === name);
  ensureDoc(web3DocsDir, name, item.title, item.description);
}
fs.writeFileSync(
  path.join(web3DocsDir, "meta.json"),
  JSON.stringify(
    {
      title: "Web3",
      description: "Wallet, identity, tokens, and swap UI",
      root: true,
      pages: buildGroupedPages(web3Names, WEB3_GROUPS, "en", ["index"]),
    },
    null,
    2,
  ) + "\n",
);
fs.writeFileSync(
  path.join(web3DocsDir, "meta.zh.json"),
  JSON.stringify(
    {
      title: "Web3 组件",
      description: "钱包连接、链上身份、代币行情与多链兑换",
      root: true,
      pages: buildGroupedPages(web3Names, WEB3_GROUPS, "zh", ["index"]),
    },
    null,
    2,
  ) + "\n",
);

const rootPages = ["(guides)", "components", "blocks", "ai", "web3"];
fs.writeFileSync(
  path.join(DOCS_DIR, "meta.json"),
  JSON.stringify({ title: "Dive UI", pages: rootPages }, null, 2) + "\n",
);
fs.writeFileSync(
  path.join(DOCS_DIR, "meta.zh.json"),
  JSON.stringify({ title: "Dive UI", pages: rootPages }, null, 2) + "\n",
);

console.log(
  `Synced registry.json (${items.length} items: ${uiNames.length} ui, ${aiNames.length} ai, ${web3Names.length} web3, ${blockNames.length} blocks) and generated MDX docs.`,
);
