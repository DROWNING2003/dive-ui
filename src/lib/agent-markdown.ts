import fs from "node:fs/promises";
import path from "node:path";
import { readRegistryManifest } from "@/lib/registry";
import { SITE_URL } from "@/lib/site";
import { source } from "@/lib/source";

export async function getAgentMarkdownForPage(
  page: ReturnType<typeof source.getPages>[number],
): Promise<string> {
  const processed = await page.data.getText("processed");
  const slugTail = page.slugs[page.slugs.length - 1];
  const isComponentPage =
    page.slugs.length >= 2 &&
    ["components", "ai", "blocks"].includes(page.slugs[0]);

  const sections: string[] = [
    `# ${page.data.title}`,
    "",
    `URL: ${SITE_URL}${page.url}`,
    ...(page.data.description ? ["", `> ${page.data.description}`] : []),
  ];

  if (isComponentPage && slugTail) {
    const manifest = await readRegistryManifest();
    const item = manifest.items.find((entry) => entry.name === slugTail);
    if (item) {
      sections.push(
        "",
        "## Registry Metadata",
        `- Package: \`@dive/${item.name}\` (\`${item.type}\`)`,
        `- Install: \`pnpm dlx shadcn@latest add @dive/${item.name}\``,
        `- Registry JSON: \`${SITE_URL}/r/${item.name}.json\``,
      );
      if (item.dependencies?.length) {
        sections.push(
          `- External Dependencies: ${item.dependencies.map((d) => `\`${d}\``).join(", ")}`,
        );
      }
      if (item.registryDependencies?.length) {
        sections.push(
          `- Registry Dependencies: ${item.registryDependencies.map((d) => `\`${d}\``).join(", ")}`,
        );
      }

      if (item.files?.length) {
        sections.push("", "## Source Code");
        for (const file of item.files) {
          const relPath = file.path.replace(/^registry\//, "");
          const absPath = path.join(process.cwd(), "registry", relPath);
          try {
            const code = await fs.readFile(absPath, "utf-8");
            sections.push(
              "",
              `\`\`\`tsx title="${file.path}"`,
              code.trimEnd(),
              "```",
            );
          } catch {
            // ignore missing optional file
          }
        }
      }
    }
  }

  // Strip raw <ComponentPreview /> / <InstallCommand /> MDX tags from processed prose so agents get clean Markdown
  const cleanProse = processed
    .replace(/<ComponentPreview\s+name=["'][^"']+["']\s*\/>/g, "")
    .replace(/<InstallCommand\s+name=["']([^"']+)["'][^>]*\/>/g, (_, pkg) => {
      const target = pkg.startsWith("@") ? pkg : `@dive/${pkg}`;
      return `\`\`\`bash\npnpm dlx shadcn@latest add ${target}\n\`\`\``;
    })
    .trim();

  if (cleanProse) {
    sections.push("", "## Documentation", "", cleanProse);
  }

  return `${sections.join("\n")}\n`;
}
