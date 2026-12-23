import { getAgentMarkdownForPage } from "@/lib/agent-markdown";
import { normalizeLocale } from "@/lib/i18n";
import { source } from "@/lib/source";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug?: string[] }> },
) {
  const { slug = [] } = await context.params;

  let locale = "en";
  let docSlug = slug;

  if (slug[0] === "en" || slug[0] === "zh") {
    locale = normalizeLocale(slug[0]);
    docSlug = slug.slice(1);
  }

  if (docSlug[0] === "docs") {
    docSlug = docSlug.slice(1);
  }

  // Strip optional trailing .mdx / .md extension on the last segment
  if (docSlug.length > 0) {
    const last = docSlug[docSlug.length - 1].replace(/\.(mdx|md)$/i, "");
    docSlug = [...docSlug.slice(0, -1), last];
    if (docSlug.length === 1 && docSlug[0] === "index") {
      docSlug = [];
    }
  }

  const page =
    source.getPage(docSlug, locale) ?? source.getPage(docSlug, "en");

  if (!page) {
    return new Response("Not Found\n", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const markdown = await getAgentMarkdownForPage(page);
  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
      "X-Robots-Tag": "noindex",
    },
  });
}
