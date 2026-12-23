import { loader } from "fumadocs-core/source";
import { defineDocs } from "fumadocs-mdx/macro";
import { i18n } from "@/lib/i18n";

const docs = defineDocs({
  dir: "content/docs",
  docs: {
    async: false,
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
});

export const source = loader({
  baseUrl: "/docs",
  i18n,
  source: docs.toFumadocsSource(),
});

export async function getLLMText(
  page: ReturnType<typeof source.getPages>[number],
): Promise<string> {
  const processed = await page.data.getText("processed");

  return `# ${page.data.title} (${page.url})

${page.data.description ?? ""}

${processed}`;
}
