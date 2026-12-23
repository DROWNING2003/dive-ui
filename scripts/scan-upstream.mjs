#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const UPSTREAM = path.join(ROOT, ".upstream");

function walkTsFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkTsFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.startsWith("_")) {
      results.push(full);
    }
  }
  return results.sort();
}

function hasRadixInFiles(files) {
  for (const f of files) {
    const content = fs.readFileSync(f, "utf-8");
    if (
      /@radix-ui\/react-/.test(content) ||
      /from\s+["']radix-ui["']/.test(content) ||
      /\basChild\b/.test(content)
    ) {
      return true;
    }
  }
  return false;
}

function rel(p) {
  return path.relative(ROOT, p);
}

const manifest = [];
const claimedNames = new Map(); // name -> sourceRepo

function addEntry({
  rawName,
  sourceRepo,
  sourceFiles,
  targetCategory,
  prefixOnCollision,
  skipOnCollision = false,
}) {
  if (!sourceFiles.length) return;
  let finalName = rawName;
  if (claimedNames.has(finalName)) {
    if (skipOnCollision) return;
    finalName = `${prefixOnCollision}-${rawName}`;
  }
  if (claimedNames.has(finalName)) return;

  // Check if already present in dive-ui's initial 3 components (button, collapsible, scroll-area)
  const existingPath = path.join(
    ROOT,
    "registry/default",
    targetCategory === "ai" ? "blocks" : targetCategory,
    `${finalName}.tsx`,
  );
  const alreadyInitial =
    sourceRepo === "coss" &&
    ["button", "collapsible", "scroll-area"].includes(finalName) &&
    fs.existsSync(existingPath);

  claimedNames.set(finalName, sourceRepo);
  manifest.push({
    name: finalName,
    sourceRepo,
    sourceFiles: sourceFiles.map(rel),
    targetCategory,
    hasRadixDep: hasRadixInFiles(sourceFiles),
    status: alreadyInitial ? "done" : "pending",
  });
}

// 1. COSS UI (Priority 1 for ui/ & hooks/)
const cossUiDir = path.join(UPSTREAM, "coss/apps/ui/registry/default/ui");
for (const file of walkTsFiles(cossUiDir)) {
  const name = path.basename(file, path.extname(file));
  addEntry({
    rawName: name,
    sourceRepo: "coss",
    sourceFiles: [file],
    targetCategory: "ui",
    skipOnCollision: true,
  });
}

const cossHooksDir = path.join(UPSTREAM, "coss/apps/ui/registry/default/hooks");
for (const file of walkTsFiles(cossHooksDir)) {
  const name = path.basename(file, path.extname(file));
  addEntry({
    rawName: name,
    sourceRepo: "coss",
    sourceFiles: [file],
    targetCategory: "hooks",
    skipOnCollision: true,
  });
}

// 2. ReUI Base UI (Priority 2: supplemental ui/ not in COSS + advanced reui/ controls)
const reuiBaseUiDir = path.join(UPSTREAM, "reui/registry/bases/base/ui");
const REUI_UI_SKIP = new Set([
  "bubble",
  "marker",
  "message",
  "message-scroller",
  "questionnaire",
  "trace",
  "attachment",
]);
for (const file of walkTsFiles(reuiBaseUiDir)) {
  const name = path.basename(file, path.extname(file));
  if (REUI_UI_SKIP.has(name)) continue;
  addEntry({
    rawName: name,
    sourceRepo: "reui",
    sourceFiles: [file],
    targetCategory: "ui",
    skipOnCollision: true,
  });
}

const reuiBaseCustomDir = path.join(
  UPSTREAM,
  "reui/registry-reui/bases/base/reui",
);
if (fs.existsSync(reuiBaseCustomDir)) {
  for (const entry of fs
    .readdirSync(reuiBaseCustomDir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.name.startsWith("_")) continue;
    const full = path.join(reuiBaseCustomDir, entry.name);
    if (entry.isDirectory()) {
      const files = walkTsFiles(full);
      addEntry({
        rawName: entry.name,
        sourceRepo: "reui",
        sourceFiles: files,
        targetCategory: "blocks",
        prefixOnCollision: "reui",
      });
    } else if (/\.tsx?$/.test(entry.name)) {
      const name = path.basename(entry.name, path.extname(entry.name));
      // Skip pure duplicates of COSS base primitives (alert, badge, frame, autocomplete, number-field)
      if (claimedNames.has(name)) continue;
      addEntry({
        rawName: name,
        sourceRepo: "reui",
        sourceFiles: [full],
        targetCategory: "ui",
        prefixOnCollision: "reui",
      });
    }
  }
}

// 3. prompt-kit (All pure AI UI components)
const pkDir = path.join(UPSTREAM, "prompt-kit/components/prompt-kit");
for (const file of walkTsFiles(pkDir)) {
  const name = path.basename(file, path.extname(file));
  addEntry({
    rawName: name,
    sourceRepo: "prompt-kit",
    sourceFiles: [file],
    targetCategory: "ai",
    prefixOnCollision: "ai",
  });
}

// 4. Kokonut UI (All ai-* components + selected high-value interactive blocks)
const kokonutDir = path.join(UPSTREAM, "kokonutui/components/kokonutui");
const KOKONUT_HIGH_VALUE_BLOCKS = new Set([
  "action-search-bar",
  "bento-grid",
  "card-flip",
  "card-stack",
  "currency-transfer",
  "file-upload",
  "hold-button",
  "metric-card",
  "morph-popover",
  "notification-stack",
  "particle-button",
  "profile-dropdown",
  "promise-toast",
  "save-button",
  "seat-map",
  "signature-pad",
  "slide-to-confirm",
  "smooth-drawer",
  "smooth-tab",
  "status-island",
  "type-writer",
  "uptime-card",
]);
for (const file of walkTsFiles(kokonutDir)) {
  const name = path.basename(file, path.extname(file));
  if (name.startsWith("ai-")) {
    addEntry({
      rawName: name,
      sourceRepo: "kokonutui",
      sourceFiles: [file],
      targetCategory: "ai",
      prefixOnCollision: "kokonut",
    });
  } else if (KOKONUT_HIGH_VALUE_BLOCKS.has(name)) {
    addEntry({
      rawName: name,
      sourceRepo: "kokonutui",
      sourceFiles: [file],
      targetCategory: "blocks",
      prefixOnCollision: "kokonut",
    });
  }
}

// 5. Kibo UI (All packages/* except tooling/meta packages)
const kiboPackagesDir = path.join(UPSTREAM, "kibo/packages");
const KIBO_SKIP = new Set([
  "shadcn-ui",
  "typescript-config",
  "patterns",
  "typography",
]);
if (fs.existsSync(kiboPackagesDir)) {
  for (const entry of fs
    .readdirSync(kiboPackagesDir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory() || KIBO_SKIP.has(entry.name)) continue;
    const files = walkTsFiles(path.join(kiboPackagesDir, entry.name)).filter(
      (f) => !f.endsWith(".config.ts") && !f.endsWith(".d.ts"),
    );
    addEntry({
      rawName: entry.name,
      sourceRepo: "kibo",
      sourceFiles: files,
      targetCategory: "blocks",
      prefixOnCollision: "kibo",
    });
  }
}

const outPath = path.join(ROOT, "scripts/migration-manifest.json");
fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2) + "\n");

const byRepo = {};
const byCat = {};
let radixCount = 0;
for (const item of manifest) {
  byRepo[item.sourceRepo] = (byRepo[item.sourceRepo] || 0) + 1;
  byCat[item.targetCategory] = (byCat[item.targetCategory] || 0) + 1;
  if (item.hasRadixDep) radixCount++;
}

console.log(`Generated ${outPath}`);
console.log(`Total items: ${manifest.length} (hasRadixDep: ${radixCount})`);
console.log("By repo:", byRepo);
console.log("By category:", byCat);
