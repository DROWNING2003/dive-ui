#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const UPSTREAM = path.join(ROOT, ".upstream");
const GEN_DIR = path.join(ROOT, "src/components/docs/demos/generated");
const MANIFEST = JSON.parse(
  fs.readFileSync(path.join(ROOT, "scripts/migration-manifest.json"), "utf-8"),
);

fs.rmSync(GEN_DIR, { recursive: true, force: true });
fs.mkdirSync(GEN_DIR, { recursive: true });

// Handcrafted demos that always take priority
const HANDCRAFTED = {
  button: "./button-demo",
  collapsible: "./collapsible-demo",
  "scroll-area": "./scroll-area-demo",
};

function ensureUseClient(code) {
  if (/^\s*["']use client["']/.test(code)) return code;
  return `"use client";\n\n${code}`;
}

function replaceIconPlaceholders(code) {
  const icons = new Set();
  code = code.replace(/<IconPlaceholder\b([\s\S]*?)\/>/g, (full, attrs) => {
    const lm = attrs.match(/lucide=["']([^"']+)["']/);
    if (!lm) return full;
    icons.add(lm[1]);
    const cleaned = attrs.replace(
      /\s+(?:lucide|tabler|hugeicons|phosphor|remixicon)=["'][^"']*["']/g,
      "",
    );
    return `<${lm[1]}${cleaned}/>`;
  });
  code = code.replace(
    /import\s+\{\s*IconPlaceholder\s*\}\s+from\s+["']@\/app\/\(create\)\/components\/icon-placeholder["'];?\n?/g,
    "",
  );
  if (icons.size > 0) {
    const line = `import { ${[...icons].sort().join(", ")} } from "lucide-react";\n`;
    if (/^\s*["']use client["']/.test(code)) {
      const idx = code.indexOf("\n") + 1;
      code = code.slice(0, idx) + line + code.slice(idx);
    } else {
      code = line + code;
    }
  }
  return code;
}

function ensureDefaultExport(code) {
  if (/export\s+default\b/.test(code)) return code;
  const fnMatch = code.match(/export\s+(?:async\s+)?function\s+([A-Z][A-Za-z0-9_]*)/);
  if (fnMatch) {
    return `${code}\nexport default ${fnMatch[1]};\n`;
  }
  const constMatch = code.match(/export\s+const\s+([A-Z][A-Za-z0-9_]*)\s*=/);
  if (constMatch) {
    return `${code}\nexport default ${constMatch[1]};\n`;
  }
  return code;
}

function rawNameOf(item) {
  if (item.name === "dive-code-viewer") return "code-block";
  for (const prefix of ["dive-", "ai-"]) {
    if (
      item.name.startsWith(prefix) &&
      !(prefix === "ai-" && item.sourceRepo === "kokonutui")
    ) {
      return item.name.slice(prefix.length);
    }
  }
  return item.name;
}

const demoEntries = {}; // name -> importPath

for (const [name, rel] of Object.entries(HANDCRAFTED)) {
  demoEntries[name] = { importPath: rel, named: null };
}

for (const item of MANIFEST) {
  if (item.targetCategory === "hooks" || item.targetCategory === "lib") continue;
  if (demoEntries[item.name]) continue;

  const raw = rawNameOf(item);

  // 1. Kokonut UI: components are standalone default-exported interactive demos
  if (item.sourceRepo === "kokonutui") {
    const blockPath = path.join(ROOT, `registry/default/blocks/${item.name}.tsx`);
    if (fs.existsSync(blockPath)) {
      const code = fs.readFileSync(blockPath, "utf-8");
      if (/export\s+default\b/.test(code)) {
        demoEntries[item.name] = {
          importPath: `@/registry/default/blocks/${item.name}`,
          named: null,
        };
        continue;
      }
    }
  }

  // 2. COSS UI: particles/p-<name>-1.tsx
  if (item.sourceRepo === "coss") {
    const candidates = [
      path.join(UPSTREAM, `coss/apps/ui/registry/default/particles/p-${raw}-1.tsx`),
      path.join(UPSTREAM, `coss/apps/ui/registry/default/particles/p-${raw}-2.tsx`),
    ];
    const found = candidates.find((p) => fs.existsSync(p));
    if (found) {
      let code = fs.readFileSync(found, "utf-8");
      code = code.replaceAll("@/registry/default/lib/utils", "@/lib/utils");
      code = ensureUseClient(ensureDefaultExport(code));
      fs.writeFileSync(path.join(GEN_DIR, `${item.name}.tsx`), code);
      demoEntries[item.name] = {
        importPath: `./generated/${item.name}`,
        named: null,
      };
      continue;
    }
  }

  // 3. prompt-kit: app/docs/<raw>/<raw>-basic.tsx or first tsx
  if (item.sourceRepo === "prompt-kit") {
    const dir = path.join(UPSTREAM, `prompt-kit/app/docs/${raw}`);
    if (fs.existsSync(dir)) {
      const files = fs
        .readdirSync(dir)
        .filter((f) => f.endsWith(".tsx") && !f.includes("page"))
        .sort();
      const chosen =
        files.find((f) => f.includes("basic")) || files[0];
      if (chosen) {
        let code = fs.readFileSync(path.join(dir, chosen), "utf-8");
        code = code
          .replaceAll('from "@/components/ui/hover-card"', 'from "@/registry/default/ui/preview-card"')
          .replaceAll('from "@/components/ui/', 'from "@/registry/default/ui/')
          .replaceAll('from "@/components/prompt-kit/code-block"', 'from "@/registry/default/blocks/ai-code-block"')
          .replaceAll('from "@/components/prompt-kit/', 'from "@/registry/default/blocks/')
          .replaceAll("CollapsibleContent", "CollapsiblePanel")
          .replaceAll("HoverCardTrigger", "PreviewCardTrigger")
          .replaceAll("HoverCardContent", "PreviewCardPopup")
          .replaceAll("HoverCard", "PreviewCard")
          .replaceAll("TooltipContent", "TooltipPopup");
        code = ensureUseClient(ensureDefaultExport(code));
        fs.writeFileSync(path.join(GEN_DIR, `${item.name}.tsx`), code);
        demoEntries[item.name] = {
          importPath: `./generated/${item.name}`,
          named: null,
        };
        continue;
      }
    }
  }

  // 4. ReUI: registry-reui/bases/base/components/<raw>/c-<raw>-1.tsx
  if (item.sourceRepo === "reui") {
    const dir = path.join(
      UPSTREAM,
      `reui/registry-reui/bases/base/components/${raw}`,
    );
    if (fs.existsSync(dir)) {
      const files = fs
        .readdirSync(dir)
        .filter((f) => f.endsWith(".tsx"))
        .sort();
      const chosen =
        files.find((f) => f === `c-${raw}-1.tsx`) || files[0];
      if (chosen) {
        let code = fs.readFileSync(path.join(dir, chosen), "utf-8");
        code = replaceIconPlaceholders(code);
        code = code
          .replaceAll('from "cn"', 'from "@/lib/utils"')
          .replaceAll("@/registry/bases/base/ui/", "@/registry/default/ui/")
          .replaceAll("@/registry/bases/base/hooks/", "@/registry/default/hooks/")
          .replaceAll("@/registry-reui/bases/base/reui/badge", "@/registry/default/ui/badge")
          .replaceAll("@/registry-reui/bases/base/reui/icon-stack", "@/registry/default/ui/icon-stack")
          .replaceAll("@/registry-reui/bases/base/reui/code-block", "@/registry/default/blocks/dive-code-viewer/code-block")
          .replaceAll("@/registry-reui/bases/base/reui/", "@/registry/default/blocks/");
        // Fix single-file reui components placed in ui/
        for (const uiName of [
          "color-picker", "date-selector", "emoji-picker", "file-type",
          "icon-tile", "kanban", "phone-input", "rating", "scrollspy",
          "signature-pad", "sortable", "stepper", "time-picker", "timeline", "tree",
        ]) {
          code = code.replaceAll(
            `@/registry/default/blocks/${uiName}`,
            `@/registry/default/ui/${uiName}`,
          );
        }
        code = ensureUseClient(ensureDefaultExport(code));
        fs.writeFileSync(path.join(GEN_DIR, `${item.name}.tsx`), code);
        demoEntries[item.name] = {
          importPath: `./generated/${item.name}`,
          named: null,
        };
        continue;
      }
    }
  }

  // 5. Kibo UI: apps/docs/examples/<raw>.tsx
  if (item.sourceRepo === "kibo") {
    const file = path.join(UPSTREAM, `kibo/apps/docs/examples/${raw}.tsx`);
    if (fs.existsSync(file)) {
      let code = fs.readFileSync(file, "utf-8");
      code = code
        .replaceAll("@repo/shadcn-ui/lib/utils", "@/lib/utils")
        .replaceAll("@repo/shadcn-ui/components/ui/", "@/registry/default/ui/")
        .replaceAll(`@repo/${raw}/server`, `@/registry/default/blocks/${item.name}/server`)
        .replaceAll(`@repo/${raw}`, `@/registry/default/blocks/${item.name}`);
      // Also rewrite any other @repo/<pkg> references
      for (const other of MANIFEST.filter((m) => m.sourceRepo === "kibo")) {
        const otherRaw = rawNameOf(other);
        code = code.replaceAll(`@repo/${otherRaw}`, `@/registry/default/blocks/${other.name}`);
      }
      code = ensureUseClient(ensureDefaultExport(code));
      fs.writeFileSync(path.join(GEN_DIR, `${item.name}.tsx`), code);
      demoEntries[item.name] = {
        importPath: `./generated/${item.name}`,
        named: null,
      };
      continue;
    }
  }
}

// Write src/components/docs/demos/index.tsx with React.lazy
const lines = [
  `"use client";`,
  ``,
  `import * as React from "react";`,
  `import { ButtonDemo } from "./button-demo";`,
  `import { CollapsibleDemo } from "./collapsible-demo";`,
  `import { ScrollAreaDemo } from "./scroll-area-demo";`,
  ``,
  `export const DEMO_REGISTRY: Record<string, React.ComponentType> = {`,
  `  button: ButtonDemo,`,
  `  collapsible: CollapsibleDemo,`,
  `  "scroll-area": ScrollAreaDemo,`,
];

for (const [name, info] of Object.entries(demoEntries).sort((a, b) =>
  a[0].localeCompare(b[0]),
)) {
  if (HANDCRAFTED[name]) continue;
  lines.push(
    `  ${JSON.stringify(name)}: React.lazy(() => import(${JSON.stringify(info.importPath)}).then((m) => ({ default: m.default as React.ComponentType }))),`,
  );
}
lines.push(`};`, ``);

fs.writeFileSync(
  path.join(ROOT, "src/components/docs/demos/index.tsx"),
  lines.join("\n"),
);

console.log(`Registered ${Object.keys(demoEntries).length} demos in src/components/docs/demos/index.tsx`);
