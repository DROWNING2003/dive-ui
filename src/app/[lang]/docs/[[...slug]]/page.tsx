import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from "fumadocs-ui/layouts/docs/page";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageActions } from "@/components/docs/page-actions";
import { getLocalizedDocDescription } from "@/lib/component-descriptions";
import { normalizeLocale } from "@/lib/i18n";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { source } from "@/lib/source";
import { getMDXComponents } from "@/mdx-components";

export default async function Page(props: {
  params: Promise<{ lang: string; slug?: string[] }>;
}) {
  const params = await props.params;
  const locale = normalizeLocale(params.lang);
  const page = source.getPage(params.slug, locale);
  if (!page) notFound();

  const MDX = page.data.body;
  const description = getLocalizedDocDescription(
    params.slug,
    locale,
    page.data.description,
  );
  const slugTail = params.slug?.length ? `/${params.slug.join("/")}` : "/index";
  const markdownUrl = `/${locale}/docs${slugTail}.mdx`;

  return (
    <DocsPage toc={page.data.toc} full={page.data.full}>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-3">{description}</DocsDescription>
      <PageActions markdownUrl={markdownUrl} />
      <DocsBody>
        <MDX components={getMDXComponents()} />
      </DocsBody>
    </DocsPage>
  );
}

export function generateStaticParams() {
  return source.generateParams("slug", "lang");
}

export async function generateMetadata(props: {
  params: Promise<{ lang: string; slug?: string[] }>;
}): Promise<Metadata> {
  const params = await props.params;
  const locale = normalizeLocale(params.lang);
  const page = source.getPage(params.slug, locale);
  if (!page) notFound();

  const slugPath = params.slug?.length ? `/${params.slug.join("/")}` : "";
  const canonicalPath = `/${locale}/docs${slugPath}`;
  const description = getLocalizedDocDescription(
    params.slug,
    locale,
    page.data.description,
  );

  return {
    title: page.data.title,
    description,
    alternates: {
      canonical: canonicalPath,
      languages: {
        en: `/en/docs${slugPath}`,
        zh: `/zh/docs${slugPath}`,
      },
      types: {
        "text/markdown": `${canonicalPath}.mdx`,
      },
    },
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      url: `${SITE_URL}${canonicalPath}`,
      title: `${page.data.title} | ${SITE_NAME}`,
      description,
    },
  };
}
