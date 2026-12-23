import { defineI18n } from "fumadocs-core/i18n";
import { defineI18nUI } from "fumadocs-ui/i18n";

export const i18n = defineI18n({
  defaultLanguage: "en",
  languages: ["en", "zh"],
  fallbackLanguage: "en",
  hideLocale: "never",
});

export type Locale = (typeof i18n.languages)[number];

export function normalizeLocale(lang?: string): Locale {
  return lang === "zh" ? "zh" : "en";
}

export const i18nUI = defineI18nUI(i18n, {
  en: {
    displayName: "English",
  },
  zh: {
    displayName: "简体中文",
    "Search(search dialog)": "搜索文档与组件...",
    "Search(search trigger)": "搜索",
    "No results found(search dialog)": "未找到相关结果",
    "On this page(table of contents)": "本页目录",
    "No Headings(table of contents)": "暂无目录",
    "Next Page(pagination)": "下一页",
    "Previous Page(pagination)": "上一页",
    "Choose a language(language switcher)": "选择语言",
    "Language(language switcher)": "语言",
    "Theme(site menu)": "主题",
    "Last updated on(page footer)": "最后更新于",
    "Edit on GitHub(edit page)": "在 GitHub 上编辑",
    "Table of Contents(inline table of contents)": "目录",
    "Back to Home(404 not found page)": "返回首页",
    "Page Not Found(404 not found page)": "页面未找到",
    "Show Sidebar(sidebar)": "展开侧栏",
    "Hide Sidebar(sidebar)": "收起侧栏",
  },
});

export const messages = {
  en: {
    nav: {
      docs: "Docs",
      components: "Components",
      ai: "AI",
      web3: "Web3",
      blocks: "Blocks",
      llms: "llms.txt",
    },
    home: {
      title: "DIVE",
      subtitle:
        "Quiet, tactile interface components shaped by underwater light, film grain, and weightless motion.",
      ctaPrimary: "Explore Components",
      ctaSecondary: "Browse 300+ components",
      categories: [
        {
          title: "UI Components",
          count: "87 components",
          items: "Dialog · Select · Combobox · Time Picker · Color Picker · Calendar",
          href: "/en/docs/components/button",
        },
        {
          title: "AI & Agent Interfaces",
          count: "130 components",
          items: "AI Plan · Subagent List · MCP Panel · Computer Use · Reviewable Diff",
          href: "/en/docs/ai",
        },
        {
          title: "Web3 & Onchain",
          count: "15 components",
          items: "Connect Wallet · Chain Select · Token Swap · Asset Input · Address Identity",
          href: "/en/docs/web3",
        },
        {
          title: "Data & Tables",
          count: "14 blocks",
          items: "Data Grid · Table · Filters · Tree · Cascader · Pagination",
          href: "/en/docs/blocks/data-grid",
        },
        {
          title: "Calendars & Workflows",
          count: "18 blocks",
          items: "Event Calendar · Gantt · Kanban · Timeline · Stepper",
          href: "/en/docs/blocks/event-calendar",
        },
        {
          title: "Media & Rich Content",
          count: "24 blocks",
          items: "Rich Editor · Code Viewer · Sandbox · Dropzone · Image Crop",
          href: "/en/docs/blocks/editor",
        },
      ],
      footerBrand: "Dive UI",
      footerAuthor: "Built by @drowning",
    },
    preview: {
      preview: "Preview",
      code: "Code",
      copy: "Copy",
      copied: "Copied",
      loading: "Loading preview...",
    },
  },
  zh: {
    nav: {
      docs: "文档",
      components: "组件",
      ai: "AI 组件",
      web3: "Web3",
      blocks: "区块",
      llms: "llms.txt",
    },
    home: {
      title: "DIVE",
      subtitle:
        "克制、细腻的 React 组件体系，融合水下光影、胶片质感与轻盈动效。300+ 基础、AI 与 Web3 源码组件归你掌控。",
      ctaPrimary: "浏览组件",
      ctaSecondary: "查看文档",
      categories: [
        {
          title: "通用基础组件",
          count: "87 个组件",
          items: "Dialog · Select · Combobox · Time Picker · Color Picker · Calendar",
          href: "/zh/docs/components/button",
        },
        {
          title: "AI 与智能体界面",
          count: "130 个组件",
          items: "AI Plan · Subagent List · MCP Panel · Computer Use · Reviewable Diff",
          href: "/zh/docs/ai",
        },
        {
          title: "Web3 链上组件",
          count: "15 个组件",
          items: "Connect Wallet · Chain Select · Token Swap · Asset Input · Address Identity",
          href: "/zh/docs/web3",
        },
        {
          title: "数据表格与树形",
          count: "14 个区块",
          items: "Data Grid · Table · Filters · Tree · Cascader · Pagination",
          href: "/zh/docs/blocks/data-grid",
        },
        {
          title: "日历与日程编排",
          count: "18 个区块",
          items: "Event Calendar · Gantt · Kanban · Timeline · Stepper",
          href: "/zh/docs/blocks/event-calendar",
        },
        {
          title: "富文本与媒体交互",
          count: "24 个区块",
          items: "Rich Editor · Code Viewer · Sandbox · Dropzone · Image Crop",
          href: "/zh/docs/blocks/editor",
        },
      ],
      footerBrand: "Dive UI",
      footerAuthor: "Built by @drowning",
    },
    preview: {
      preview: "预览",
      code: "源码",
      copy: "复制",
      copied: "已复制",
      loading: "正在加载预览...",
    },
  },
} as const;

export function getMessages(lang?: string) {
  return messages[normalizeLocale(lang)];
}
