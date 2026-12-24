# Dive UI Agent Engineering Guide (`AGENTS.md`)

This repository (`dive-ui`, CLI namespace `@dive`) is a **Base UI-only** component library, Fumadocs documentation site, and shadcn Registry. Every agent or contributor adding or migrating components from external open-source registries (e.g., ReUI, COSS, Kibo UI, Kokonut UI, prompt-kit, shadcn/ui) **must strictly follow** the rules below.

---

## 1. Non-Negotiable Architecture Rules

1. **Headless Primitive Monopoly (`@base-ui/react` ONLY)**
   - **Never** install or import any `@radix-ui/react-*` package or the unified `radix-ui` package.
   - All headless primitives must come from `@base-ui/react/<component>` (e.g., `@base-ui/react/collapsible`, `@base-ui/react/scroll-area`, `@base-ui/react/dialog`, `@base-ui/react/popover`).
   - Composite components (`registry/default/blocks/*` or higher-level UI) must reuse existing `@dive/*` primitives (`@/registry/default/ui/*`) instead of re-implementing raw primitives.
2. **Icons**: Use `lucide-react` exclusively. **Never** use generic `Sparkles` / `SparklesIcon` — always pick a specific semantic icon matching the actual action (e.g., `AlignLeft` for Summarize, `PenLine` for Rewrite, `Wrench` for Fix, `Brain` for Thinking).
3. **Styling**: Use Tailwind CSS v4 semantic tokens (`bg-background`, `text-foreground`, `border-border`, `ring-ring`, etc.) defined in `src/app/globals.css`. Keep Dark Mode restrained, high-contrast, and clean.
4. **Root Stacking Context**: Never remove `isolate` (`isolation: isolate`) from the root layout container in `src/app/layout.tsx` — Base UI portals rely on it for predictable layering.
5. **Single Source of Truth**: Registry components live in `registry/default/{ui,blocks,hooks,lib}/`. Docs must render source code via `<ComponentPreview name="..." />`, which reads directly from `registry/default/` — **never duplicate component source code inside `.mdx` files**.

---

## 2. Radix UI -> Base UI Automatic Migration SOP

When porting a component from a Radix-based source (ReUI Radix variants, Kibo UI, Kokonut UI, prompt-kit, shadcn/ui), apply all four transformations systematically:

### 2.1 Dependency & Import Cleanup
| Radix UI (Forbidden) | Base UI (Required) |
| --- | --- |
| `@radix-ui/react-slot` / `Slot` | `@base-ui/react/use-render` + `@base-ui/react/merge-props` |
| `@radix-ui/react-collapsible` | `@base-ui/react/collapsible` |
| `@radix-ui/react-scroll-area` | `@base-ui/react/scroll-area` |
| `@radix-ui/react-dialog` | `@base-ui/react/dialog` |
| `@radix-ui/react-popover` | `@base-ui/react/popover` |
| `@radix-ui/react-tooltip` | `@base-ui/react/tooltip` |
| `@radix-ui/react-tabs` | `@base-ui/react/tabs` |
| `@radix-ui/react-select` | `@base-ui/react/select` |
| `@radix-ui/react-menu` / `dropdown-menu` | `@base-ui/react/menu` |
| `@radix-ui/react-checkbox` / `switch` | `@base-ui/react/checkbox` / `@base-ui/react/switch` |

### 2.2 API & Composition Conversion
- **Remove `asChild` completely**: Replace all `asChild` usages and Radix `Slot` wrappers with Base UI's `render` prop:
  - Custom polymorphic primitives (like `Button`) use `useRender({ defaultTagName, render, props: mergeProps(...) })`.
  - Base UI triggers compose via `render`: `<CollapsibleTrigger render={<Button variant="outline" />}>Toggle</CollapsibleTrigger>`.
- **Popup / Floating Layer Structure**: Convert Radix `Portal -> Content` into Base UI's explicit 3-part hierarchy:
  ```tsx
  <Primitive.Portal>
    <Primitive.Positioner sideOffset={8}>
      <Primitive.Popup>...</Primitive.Popup>
    </Primitive.Positioner>
  </Primitive.Portal>
  ```
- **Collapsible Naming**: Replace Radix `Collapsible.Content` with Base UI `Collapsible.Panel` (exported as `CollapsiblePanel`), and animate height using `h-[var(--collapsible-panel-height)]` with `data-[starting-style]:h-0` and `data-[ending-style]:h-0`.

### 2.3 State Selector Conversion
Replace all Radix `data-[state=*]` selectors with Base UI's boolean data attributes:

| Radix Selector (Forbidden) | Base UI Selector (Required) |
| --- | --- |
| `data-[state=open]:*` | `data-[open]:*` |
| `data-[state=closed]:*` | `data-[closed]:*` |
| `data-[state=checked]:*` | `data-[checked]:*` |
| `data-[state=unchecked]:*` | `data-[unchecked]:*` |
| `data-[state=active]:*` / `data-[state=selected]:*` | `data-[selected]:*` / `data-[highlighted]:*` |
| `data-[disabled]:*` | `data-[disabled]:*` |
| Enter/exit keyframes (`animate-in` / `animate-out`) | `transition-*` + `data-[starting-style]:*` + `data-[ending-style]:*` |

### 2.4 Business Logic & AI SDK Decoupling
- Components migrated from AI libraries (e.g. `prompt-kit`, `kokonutui`) **must be pure Props-driven UI components** in `registry/default/ui/` or `registry/default/blocks/`.
- **Never** commit hardcoded API endpoints (e.g. `/api/chat`), Next.js route handlers, global auth hooks, or provider SDKs (`@ai-sdk/openai`) inside a UI primitive.
- If providing a Vercel AI SDK (`useChat`) example, keep it strictly in a separate adapter example or demo file, leaving the registry component 100% transport-agnostic.

---

## 3. Mandatory Verification Loop (Definition of Done)

Every time you add or migrate a component, complete all 5 steps before finishing:

1. **Source**: Place cleaned component code in `registry/default/{ui,blocks,hooks,lib}/<name>.tsx` using `@/lib/utils` for `cn`.
2. **Registry Manifest**: Register the item in root `registry.json` with accurate `dependencies` and `@dive/*` `registryDependencies`.
3. **Interactive Demo + Docs**:
   - Add a demo in `src/components/docs/demos/<name>-demo.tsx` and register it in `src/components/docs/demos/index.tsx`.
   - Create `content/docs/components/<name>.mdx` (or `content/docs/ai/<name>.mdx`) using `<InstallCommand name="@dive/<name>" />` and `<ComponentPreview name="<name>" />`.
4. **Build & Typecheck**:
   ```bash
   pnpm registry:build
   pnpm types:check
   pnpm build
   ```
5. **Audit**: Confirm `package.json` contains zero `@radix-ui` / `radix-ui` packages, `public/r/<name>.json` is generated, and zero `asChild` or `data-[state=` patterns remain.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
