import fs from "node:fs/promises";
import path from "node:path";
import { codeToHtml } from "shiki";

export interface RegistryFileEntry {
  path: string;
  type: string;
  target?: string;
}

export interface RegistryItemEntry {
  name: string;
  type: string;
  title?: string;
  description?: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files?: RegistryFileEntry[];
}

interface RegistryManifest {
  name: string;
  homepage?: string;
  items: RegistryItemEntry[];
}

export interface LoadedRegistrySource {
  name: string;
  filePath: string;
  code: string;
  highlightedHtml: string;
}

export async function readRegistryManifest(): Promise<RegistryManifest> {
  const manifestPath = path.join(process.cwd(), "registry.json");
  const raw = await fs.readFile(manifestPath, "utf-8");
  return JSON.parse(raw) as RegistryManifest;
}

export async function getRegistryComponentSource(
  name: string,
): Promise<LoadedRegistrySource | null> {
  const manifest = await readRegistryManifest();
  const item = manifest.items.find((entry) => entry.name === name);
  const firstFile = item?.files?.[0];
  if (!firstFile) {
    return null;
  }

  const relativeRegistryPath = firstFile.path.replace(/^registry\//, "");
  const absolutePath = path.join(
    process.cwd(),
    "registry",
    relativeRegistryPath,
  );
  const code = await fs.readFile(absolutePath, "utf-8");
  const highlightedHtml = await codeToHtml(code.trimEnd(), {
    lang: "tsx",
    themes: {
      light: "github-light",
      dark: "github-dark-default",
    },
    defaultColor: false,
  });

  return {
    name,
    filePath: firstFile.path,
    code: code.trimEnd(),
    highlightedHtml,
  };
}

export async function getDemoFileSource(
  name: string,
  relativeFilePath: string,
): Promise<LoadedRegistrySource | null> {
  const normalized = relativeFilePath
    .replace(/^\/+/, "")
    .replace(/^src\/components\/docs\/demos\//, "");
  if (normalized.includes("..")) {
    return null;
  }
  const absolutePath = path.join(
    process.cwd(),
    "src/components/docs/demos",
    normalized,
  );
  try {
    const code = await fs.readFile(absolutePath, "utf-8");
    const highlightedHtml = await codeToHtml(code.trimEnd(), {
      lang: "tsx",
      themes: {
        light: "github-light",
        dark: "github-dark-default",
      },
      defaultColor: false,
    });
    return {
      name,
      filePath: `src/components/docs/demos/${normalized}`,
      code: code.trimEnd(),
      highlightedHtml,
    };
  } catch {
    return null;
  }
}
