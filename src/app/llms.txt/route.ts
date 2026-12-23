import { readRegistryManifest } from "@/lib/registry";
import { SITE_URL } from "@/lib/site";
import { source } from "@/lib/source";

export const revalidate = false;

export async function GET() {
  const pages = source.getPages("en");
  const manifest = await readRegistryManifest();

  const lines = [
    "# Dive UI",
    "",
    "> Modern React UI component library powered by @base-ui/react and Tailwind CSS v4. Distributed as a standard shadcn Registry (@dive) with an integrated MCP server.",
    "",
    "## Agent & MCP Integration",
    `- Remote MCP Server (Streamable HTTP JSON-RPC 2.0): ${SITE_URL}/api/mcp`,
    `- Full Documentation Corpus: ${SITE_URL}/llms-full.txt`,
    `- Registry Index JSON: ${SITE_URL}/r/registry.json`,
    `- Raw Markdown Convention: Append \`.mdx\` to any documentation URL (e.g. \`${SITE_URL}/en/docs/components/button.mdx\`) or send \`Accept: text/markdown\` to retrieve clean Markdown with full TypeScript source code.`,
    "",
    "## Project Setup",
    "- Headless primitives: `@base-ui/react` (`render` prop composition, `isolation: isolate` on root container).",
    "- Styling: Tailwind CSS v4 + OKLCH semantic CSS variables.",
    "- Icons: `lucide-react`.",
    "- CLI Install: `pnpm dlx shadcn@latest add @dive/<name>`.",
    "",
    "## Documentation Pages",
    ...pages.map(
      (page) =>
        `- [${page.data.title}](${SITE_URL}${page.url}.mdx)${page.data.description ? `: ${page.data.description}` : ""}`,
    ),
    "",
    `## Registry Catalog (${manifest.items.length} items)`,
    ...manifest.items.map(
      (item) =>
        `- \`@dive/${item.name}\` (${item.type}) — [JSON](${SITE_URL}/r/${item.name}.json): ${item.description ?? ""}`,
    ),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
