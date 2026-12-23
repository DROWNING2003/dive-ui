import { DocsLayout } from "fumadocs-ui/layouts/docs";
import type { ReactNode } from "react";
import { normalizeLocale } from "@/lib/i18n";
import { baseOptions } from "@/lib/layout.shared";
import { source } from "@/lib/source";

export default async function Layout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>;
  children: ReactNode;
}) {
  const { lang } = await params;
  const locale = normalizeLocale(lang);

  return (
    <DocsLayout
      tree={source.pageTree[locale]}
      tabMode="top"
      containerProps={{ className: "[--fd-layout-width:100%]" }}
      {...baseOptions(locale)}
    >
      {children}
    </DocsLayout>
  );
}
