<p align="center">
  <a href="https://dive-ui.top">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./public/brand/dive-lockup-filled-dark.png" />
      <source media="(prefers-color-scheme: light)" srcset="./public/brand/dive-lockup-filled-light.png" />
      <img alt="Dive UI" src="./public/brand/dive-lockup-filled-light.png" height="44" />
    </picture>
  </a>
</p>

<p align="center">
  <strong>Base UI-only component library, bilingual docs, MCP server, and <code>@dive</code> shadcn Registry.</strong>
</p>

<p align="center">
  <a href="https://dive-ui.top">Website</a> ·
  <a href="https://dive-ui.top/en/docs">Documentation</a> ·
  <a href="https://dive-ui.top/en/docs/components/button">Components</a> ·
  <a href="https://dive-ui.top/en/docs/blocks/data-grid">Blocks</a> ·
  <a href="https://dive-ui.top/en/docs/ai">AI</a> ·
  <a href="https://dive-ui.top/en/docs/web3">Web3</a> ·
  <a href="./README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <a href="https://dive-ui.top"><img src="https://img.shields.io/badge/Website-dive--ui.top-09090b?style=flat-square&logo=vercel&logoColor=white" alt="Website" /></a>
  <a href="https://github.com/DROWNING2003/dive-ui/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/DROWNING2003/dive-ui/ci.yml?branch=main&style=flat-square&label=CI&color=18181b" alt="CI" /></a>
  <a href="https://base-ui.com"><img src="https://img.shields.io/badge/Primitives-Base%20UI%20v1-18181b?style=flat-square" alt="Base UI" /></a>
  <a href="https://tailwindcss.com"><img src="https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-18181b?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" /></a>
  <a href="https://dive-ui.top/en/docs/mcp"><img src="https://img.shields.io/badge/Agent--Native-MCP%20%2B%20llms.txt-18181b?style=flat-square" alt="MCP Ready" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-18181b?style=flat-square" alt="MIT License" /></a>
</p>

<p align="center">
  <a href="https://dive-ui.top">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./public/brand/dive-hero-still.jpg" />
      <source media="(prefers-color-scheme: light)" srcset="./public/brand/dive-hero-still-light.jpg" />
      <img alt="Dive UI — Monochrome 35mm underwater aesthetic" src="./public/brand/dive-hero-still.jpg" width="100%" />
    </picture>
  </a>
</p>

---

## Design Language & Aesthetic

Dive UI is shaped around a **monochrome 35mm deep-sea minimalism** — calm, editorial, and built for real interfaces rather than decorative demos:

- **Restrained Monochrome Contrast** — High-contrast neutral surfaces powered by Tailwind CSS v4 semantic tokens (`bg-background`, `bg-card`, `text-foreground`, `border-border`). Zero neon gradients, zero visual noise, crisp readability in both light and dark modes.
- **Double-Bezel Tray Geometry** — Signature recessed outer trays (`rounded-[22px]`) framing elevated inner cards (`rounded-[18px]`), paired with pill controls, optical alignment, and calibrated physical motion.
- **100% Base UI (`@base-ui/react`)** — Strictly zero `@radix-ui/*` dependencies. Every interactive primitive uses Base UI's native `render` prop composition (no `asChild`), explicit `Portal → Positioner → Popup` layering, and `data-[starting-style]` / `data-[ending-style]` transitions.
- **Desktop Precision + Touch Adaptation** — Controls stay compact and sharp inside side drawers and narrow panels, adapting hit targets and input font sizes via `pointer-coarse:` only on real touch devices.
- **Transport-Agnostic AI UI** — AI prompts, diff reviewers, MCP panels, and agent traces are pure props-driven components with zero hardcoded backend routes or provider lock-in.

---

## Component Catalog

| Suite | Count | Highlights | Docs |
| --- | --- | --- | --- |
| **Components** | 87 | Buttons, Inputs, Pickers, Dialogs, Menus, Navigation, Data Display, Feedback, Layout | [Browse Components](https://dive-ui.top/en/docs/components/button) |
| **Blocks** | 68 | Data Grid, Gantt, Kanban, Code Sandbox, Media & Upload, Card Stack, Smooth Drawer, Status Island | [Browse Blocks](https://dive-ui.top/en/docs/blocks/data-grid) |
| **AI** | 131 | `AIPrompt`, `McpServerPanel`, `ReviewableDiff`, Reasoning, Tool Traces, Multi-Agent Lanes, Multimodal | [Browse AI](https://dive-ui.top/en/docs/ai) |
| **Web3** | 15 | Connect Wallet, Address Identity, Token Logo & Stack, Balance, Multi-Chain Token Swap | [Browse Web3](https://dive-ui.top/en/docs/web3) |

---

## Quick Start

### 1. Register `@dive` in `components.json`

```json
{
  "registries": {
    "@dive": "https://dive-ui.top/r/{name}.json"
  }
}
```

### 2. Isolate the Root Stacking Context

Base UI portals rely on `isolation: isolate` at the application root:

```tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <div className="isolate flex min-h-screen flex-col">{children}</div>
      </body>
    </html>
  );
}
```

### 3. Install Theme & Components

```bash
npx shadcn@latest add @dive/dive-theme
npx shadcn@latest add @dive/button @dive/ai-prompt @dive/mcp-server-panel
```

---

## Agent-Native MCP & `llms.txt`

Dive UI gives coding agents (Cursor, Claude Code, Antigravity, Codex) direct, zero-hallucination access to every component's TypeScript source code, dependencies, and Base UI conventions:

- **Remote Streamable HTTP MCP**: `https://dive-ui.top/api/mcp`
- **Local Stdio MCP**: `node mcp/index.mjs`
- **Raw `.mdx` Source Endpoints**: Append `.mdx` to any doc URL (e.g. `https://dive-ui.top/en/docs/ai/ai-prompt.mdx`) or send `Accept: text/markdown`
- **LLMs Index**: [`https://dive-ui.top/llms.txt`](https://dive-ui.top/llms.txt) · [`https://dive-ui.top/llms-full.txt`](https://dive-ui.top/llms-full.txt)

```json
{
  "mcpServers": {
    "dive-ui": {
      "url": "https://dive-ui.top/api/mcp"
    }
  }
}
```

---

## Local Development

```bash
pnpm install
pnpm dev              # Start Next.js 16 + Turbopack docs site
pnpm registry:build   # Compile registry.json -> public/r/*.json
pnpm types:check      # Run next typegen + tsc --noEmit
pnpm build            # Production build
```

See [CONTRIBUTING.md](./CONTRIBUTING.md) and [AGENTS.md](./AGENTS.md) for architecture rules and migration guidelines.

---

## License

[MIT](./LICENSE) © 2026 DROWNING
