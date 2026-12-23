import { getAgentMarkdownForPage } from "@/lib/agent-markdown";
import { source } from "@/lib/source";

export const revalidate = false;

export async function GET() {
  const pages = source.getPages("en");
  const sections = await Promise.all(pages.map(getAgentMarkdownForPage));

  return new Response(sections.join("\n---\n\n"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
}
