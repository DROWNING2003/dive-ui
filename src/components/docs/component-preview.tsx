import { getRegistryComponentSource } from "@/lib/registry";
import { ComponentPreviewClient } from "./component-preview-client";

export async function ComponentPreview({ name }: { name: string }) {
  const source = await getRegistryComponentSource(name);

  if (!source) {
    return (
      <div className="not-prose my-6 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
        Registry item <code>{name}</code> was not found in{" "}
        <code>registry.json</code>.
      </div>
    );
  }

  return (
    <ComponentPreviewClient
      name={name}
      filePath={source.filePath}
      code={source.code}
      highlightedHtml={source.highlightedHtml}
    />
  );
}
