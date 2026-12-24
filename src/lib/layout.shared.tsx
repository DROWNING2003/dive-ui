import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { FileText } from "lucide-react";
import { getMessages, normalizeLocale } from "@/lib/i18n";
import { ThemeCustomizer } from "@/registry/default/blocks/theme-customizer";

export function baseOptions(lang?: string): BaseLayoutProps {
  const locale = normalizeLocale(lang);
  const t = getMessages(locale);

  return {
    githubUrl: "https://github.com/DROWNING2003/dive-ui",
    nav: {
      title: (
        <span className="inline-flex items-center gap-2 font-semibold tracking-tight">
          <img
            src="/brand/dive-ip-filled-light.png"
            alt="Dive UI"
            width={24}
            height={24}
            className="size-6 dark:hidden"
          />
          <img
            src="/brand/dive-ip-filled-dark.png"
            alt="Dive UI"
            width={24}
            height={24}
            className="hidden size-6 dark:block"
          />
          <span>Dive UI</span>
        </span>
      ),
      url: `/${locale}`,
      transparentMode: "top",
    },
    links: [
      {
        text: t.nav.docs,
        url: `/${locale}/docs`,
        active: "url",
        on: "nav",
      },
      {
        text: t.nav.components,
        url: `/${locale}/docs/components/button`,
        active: "nested-url",
        on: "nav",
      },
      {
        text: t.nav.blocks,
        url: `/${locale}/docs/blocks/bento-grid`,
        active: "nested-url",
        on: "nav",
      },
      {
        text: t.nav.ai,
        url: `/${locale}/docs/ai`,
        active: "nested-url",
        on: "nav",
      },
      {
        text: t.nav.web3,
        url: `/${locale}/docs/web3`,
        active: "nested-url",
        on: "nav",
      },
      {
        text: "MCP",
        url: `/${locale}/docs/mcp`,
        active: "url",
        on: "nav",
      },
      {
        type: "icon",
        text: t.nav.llms,
        label: "llms.txt",
        icon: <FileText />,
        url: "/llms.txt",
      },
      {
        type: "custom",
        children: (
          <ThemeCustomizer
            triggerLabel={locale === "zh" ? "主题色" : "Theme"}
          />
        ),
        secondary: true,
      },
    ],
  };
}
