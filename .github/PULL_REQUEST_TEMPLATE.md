## Summary

- What changed and why?

## Checklist

- [ ] Built exclusively on `@base-ui/react` (no `@radix-ui/*`, no `asChild`, no `data-[state=*]`)
- [ ] Styled with Tailwind CSS v4 semantic tokens (verified in both light and dark modes)
- [ ] `pnpm registry:build` updated `public/r/*.json` (if registry components changed)
- [ ] `pnpm types:check` and `pnpm build` pass locally
