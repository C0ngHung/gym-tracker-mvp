---
applyTo: "src/**/*.tsx,src/**/*.css"
description: "Read DESIGN.md before writing or editing UI, and build strictly against its tokens."
---

<!-- GENERATED from .agents/rules/design-rules.md by .agents/scripts/sync-adapters.mjs - edit the source, then run `npm run agents:sync`. -->

# Design Rules

> Applies when touching UI files (components, screens, styles).

## Gate: read DESIGN.md before any UI change

`DESIGN.md` at the repo root is the single source of truth for design tokens and rules. It is mirrored in `src/index.css` `@theme`.

1. **Read `DESIGN.md`** before writing or editing UI. Build strictly against its tokens; descriptive names in its prose map to token names.
2. **Keep it in sync.** If the visual language changes, update `DESIGN.md` and `src/index.css` `@theme` together.
3. A genuinely trivial tweak (one spacing nudge) may proceed, but must still use existing tokens, not new hard-coded values.

## Where the details are

| Need | Read |
|---|---|
| Tokens, layout, components, do's and don'ts | `DESIGN.md` |
| DESIGN.md token format | `.agents/skills/design-spec/SKILL.md` |
| UI implementation conventions | `.agents/agents/frontend-specialist.md` |
| Tailwind v4 conventions | `.agents/skills/tailwind-patterns/SKILL.md` |
