# Contributing to Dive UI

Thank you for contributing to **Dive UI**! Every component in this repository follows a strict **Base UI-only** architecture and a cohesive monochrome design system.

## Core Rules

1. **Base UI Only (`@base-ui/react`)**: Never install or import `@radix-ui/*` or `radix-ui`. Use Base UI's `render` prop instead of `asChild`, and Base UI boolean `data-*` attributes instead of `data-[state=*]`.
2. **Semantic Icons**: Use `lucide-react` exclusively and choose specific semantic icons matching the action (never generic `Sparkles`).
3. **Tailwind CSS v4 Tokens**: Use semantic tokens (`bg-background`, `bg-card`, `text-foreground`, `border-border`, `ring-ring`) so light and dark modes stay crisp and monochrome.
4. **Single Source of Truth**: Place components in `registry/default/{ui,blocks,hooks,lib}/`, register them in `registry.json`, add a demo in `src/components/docs/demos/`, and document them in `content/docs/`.

## Local Verification

Before opening a pull request, run:

```bash
pnpm registry:build
pnpm types:check
pnpm build
```

For full migration and engineering conventions, see [AGENTS.md](./AGENTS.md).
