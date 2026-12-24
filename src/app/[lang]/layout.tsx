import { RootProvider } from "fumadocs-ui/provider/next";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { LocaleSync } from "@/components/locale-sync";
import { i18n, i18nUI, normalizeLocale } from "@/lib/i18n";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { Toaster } from "@/registry/default/ui/sonner";
import {
  AnchoredToastProvider,
  ToastProvider,
} from "@/registry/default/ui/toast";

export function generateStaticParams() {
  return i18n.languages.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale = normalizeLocale(lang);
  const titleDefault =
    locale === "zh"
      ? "现代 React 组件库 – Dive UI"
      : "A modern React UI component library – Dive UI";
  const description =
    locale === "zh"
      ? "基于 Base UI 与 Tailwind CSS 构建的可访问 React 组件库，面向开发者与 AI 设计，源码完全归你掌控。"
      : "Accessible React components powered by Base UI and styled with Tailwind CSS. Designed for developers and AI, with source code you can make your own.";

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: titleDefault,
      template: `%s | ${SITE_NAME}`,
    },
    description,
    keywords: [
      "React",
      "Base UI",
      "Tailwind CSS v4",
      "shadcn registry",
      "UI components",
      "AI UI components",
      "MCP",
      "Dive UI",
    ],
    alternates: {
      canonical: `/${locale}`,
      languages: {
        en: "/en",
        zh: "/zh",
      },
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: locale === "zh" ? "zh_CN" : "en_US",
      url: `${SITE_URL}/${locale}`,
      title: titleDefault,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: titleDefault,
      description,
    },
  };
}

export default async function LangLayout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>;
  children: ReactNode;
}) {
  const { lang } = await params;
  const locale = normalizeLocale(lang);

  return (
    <RootProvider
      i18n={i18nUI.provider(locale)}
      theme={{
        enabled: false,
      }}
    >
      <ToastProvider>
        <AnchoredToastProvider>
          <LocaleSync lang={locale} />
          {children}
          <Toaster />
        </AnchoredToastProvider>
      </ToastProvider>
    </RootProvider>
  );
}
