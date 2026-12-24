<p align="center">
  <a href="https://dive-ui.top/zh">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./public/brand/dive-lockup-filled-dark.png" />
      <source media="(prefers-color-scheme: light)" srcset="./public/brand/dive-lockup-filled-light.png" />
      <img alt="Dive UI" src="./public/brand/dive-lockup-filled-light.png" height="44" />
    </picture>
  </a>
</p>

<p align="center">
  <strong>纯 Base UI 驱动的组件库、双语文档站、MCP 服务与 <code>@dive</code> shadcn Registry。</strong>
</p>

<p align="center">
  <a href="https://dive-ui.top/zh">官网</a> ·
  <a href="https://dive-ui.top/zh/docs">文档</a> ·
  <a href="https://dive-ui.top/zh/docs/components/button">基础组件</a> ·
  <a href="https://dive-ui.top/zh/docs/blocks/data-grid">复合区块</a> ·
  <a href="https://dive-ui.top/zh/docs/ai">AI 组件</a> ·
  <a href="https://dive-ui.top/zh/docs/web3">Web3 组件</a> ·
  <a href="./README.md">English</a>
</p>

<p align="center">
  <a href="https://dive-ui.top/zh"><img src="https://img.shields.io/badge/Website-dive--ui.top-09090b?style=flat-square&logo=vercel&logoColor=white" alt="官网" /></a>
  <a href="https://github.com/DROWNING2003/dive-ui/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/DROWNING2003/dive-ui/ci.yml?branch=main&style=flat-square&label=CI&color=18181b" alt="CI" /></a>
  <a href="https://base-ui.com"><img src="https://img.shields.io/badge/Primitives-Base%20UI%20v1-18181b?style=flat-square" alt="Base UI" /></a>
  <a href="https://tailwindcss.com"><img src="https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-18181b?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" /></a>
  <a href="https://dive-ui.top/zh/docs/mcp"><img src="https://img.shields.io/badge/Agent--Native-MCP%20%2B%20llms.txt-18181b?style=flat-square" alt="MCP Ready" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-18181b?style=flat-square" alt="MIT License" /></a>
</p>

<p align="center">
  <a href="https://dive-ui.top/zh">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./public/brand/dive-hero-still.jpg" />
      <source media="(prefers-color-scheme: light)" srcset="./public/brand/dive-hero-still-light.jpg" />
      <img alt="Dive UI — 35mm 黑白深海极简视觉" src="./public/brand/dive-hero-still.jpg" width="100%" />
    </picture>
  </a>
</p>

---

## 设计风格与工程哲学

Dive UI 围绕 **35mm 单色深海极简美学** 打造——克制、高对比、面向真实生产界面而非花哨演示：

- **克制的单色对比体系**：全部样式基于 Tailwind CSS v4 语义 Token（`bg-background`、`bg-card`、`text-foreground`、`border-border`），摒弃刺眼霓虹与冗余装饰，在亮色与暗黑模式下均保持清晰层级。
- **双层倒角托盘几何**：标志性的外层凹陷托盘（`rounded-[22px]`）与内层卡片（`rounded-[18px]`），搭配胶囊控件、光学对齐与克制的物理动效。
- **100% 纯 Base UI（`@base-ui/react`）**：严格零 `@radix-ui/*` 依赖。所有交互原语均采用 Base UI 原生 `render` 属性组合（无 `asChild`）、显式 `Portal → Positioner → Popup` 分层与 `data-[starting-style]` / `data-[ending-style]` 过渡。
- **桌面紧凑精度 + 触控按需适配**：在侧边抽屉与窄屏 iframe 中保持紧凑桌面尺寸，仅在真实触控设备通过 `pointer-coarse:` 放大点击热区与输入字号。
- **无耦合 AI 界面原语**：提示词输入、代码 Diff 审批、MCP 服务面板与智能体追踪均为纯 Props 驱动组件，不绑定特定后端接口或模型 SDK。

---

## 组件矩阵

| 模块 | 数量 | 核心亮点 | 文档 |
| --- | --- | --- | --- |
| **基础组件** | 87 | 按钮、输入、选择器、弹窗、菜单、导航、数据展示、状态反馈、布局容器 | [查看基础组件](https://dive-ui.top/zh/docs/components/button) |
| **复合区块** | 68 | Data Grid、甘特图、看板、代码沙盒、媒体与上传、Card Stack、Smooth Drawer、Status Island | [查看复合区块](https://dive-ui.top/zh/docs/blocks/data-grid) |
| **AI 组件** | 131 | `AIPrompt`、`McpServerPanel`、`ReviewableDiff`、思考链、工具追踪、多智能体与多模态视图 | [查看 AI 组件](https://dive-ui.top/zh/docs/ai) |
| **Web3 组件** | 15 | 钱包连接、链上身份、代币徽标与堆叠、余额展示、多链代币兑换 | [查看 Web3 组件](https://dive-ui.top/zh/docs/web3) |

---

## 快速开始

### 1. 在 `components.json` 中注册 `@dive` 源

```json
{
  "registries": {
    "@dive": "https://dive-ui.top/r/{name}.json"
  }
}
```

### 2. 在根布局启用 `isolation: isolate`

Base UI 的浮层 Portal 依赖根容器隔离层叠上下文：

```tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh" suppressHydrationWarning>
      <body>
        <div className="isolate flex min-h-screen flex-col">{children}</div>
      </body>
    </html>
  );
}
```

### 3. 安装主题与组件

```bash
npx shadcn@latest add @dive/dive-theme
npx shadcn@latest add @dive/button @dive/ai-prompt @dive/mcp-server-panel
```

---

## Agent-Native：MCP 与 `llms.txt`

Dive UI 原生支持 Cursor、Claude Code、Antigravity 等编程智能体直接读取完整源码、依赖清单与 Base UI 规范：

- **远程 HTTP MCP**：`https://dive-ui.top/api/mcp`
- **本地 Stdio MCP**：`node mcp/index.mjs`
- **原始 `.mdx` 源码接口**：任意文档 URL 后加 `.mdx`（如 `https://dive-ui.top/zh/docs/ai/ai-prompt.mdx`）或携带 `Accept: text/markdown`
- **LLM 索引**：[`https://dive-ui.top/llms.txt`](https://dive-ui.top/llms.txt) · [`https://dive-ui.top/llms-full.txt`](https://dive-ui.top/llms-full.txt)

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

## 本地开发

```bash
pnpm install
pnpm dev              # 启动 Next.js 16 + Turbopack 文档站
pnpm registry:build   # 构建 registry.json -> public/r/*.json
pnpm types:check      # 运行 next typegen + tsc --noEmit
pnpm build            # 生产环境构建
```

贡献规范与架构约束详见 [CONTRIBUTING.md](./CONTRIBUTING.md) 与 [AGENTS.md](./AGENTS.md)。

---

## 开源协议

[MIT](./LICENSE) © 2026 DROWNING
