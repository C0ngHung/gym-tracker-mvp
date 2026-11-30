# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Local-first, mobile-first workout/body-tracking PWA with a **Vietnamese UI**. Vite + React 19 + TypeScript + Tailwind v4 + Dexie (IndexedDB) + Zod + React Router. No backend, no auth — all data lives in the browser. README.md has the stack rationale (ADR) and deploy notes; DESIGN.md is the design-token source of truth (mirrored in the `@theme` block of `src/index.css`).

## Commands

```
npm run dev              # Vite dev server (/dev/ui = UI primitives preview, dev-only route)
npm run build            # tsc -b && vite build
npm run lint             # oxlint --deny-warnings (warnings fail)
npm run typecheck        # tsc -b
npm test                 # Vitest (jsdom + fake-indexeddb), src/**/*.test.{ts,tsx}
npx vitest run src/domain/progression.test.ts     # single test file
npx vitest run -t "test name"                     # single test by name
npm run e2e              # Playwright against the *production build* (builds + previews on :4173)
npx playwright test tests/e2e/session-runner.spec.ts --project=mobile-390   # single e2e spec/viewport
npm run verify:videos    # YouTube link verification gate (network)
```

First e2e run needs `npx playwright install chromium`. E2E runs at 375/390/430 px mobile viewports with service workers blocked by default (the offline spec opts back in) and includes axe accessibility checks. `@/` aliases `src/`.

## Architecture

Layering, from the inside out — keep the dependency direction:

- **`src/domain/`** — pure business rules (schedule, progression, rest policy/timer, superset, weight trend, imbalance, check-in…). No React, no Dexie; each has a colocated `.test.ts`. Put new rules here, not in components.
- **`src/data/`** — the static training program (exercises, session templates as `PrescriptionSlot`s, warm-ups, cardio, nutrition) plus `video-links.json`. Types in `src/types/exercise.types.ts`.
- **`src/types/log.schema.ts`** — Zod schemas that define the _stored_ shapes (`Session`, `SetLog`, `BodyWeight`, `CheckIn`, `Settings`); TS types are inferred from them.
- **`src/db/`** — Dexie schema (`db.ts`) and one repository per table. Repos take an optional `db: GymDb = defaultDb` parameter so tests can inject a fresh in-memory database; multi-step writes use `db.transaction`.
- **`src/features/*`** — UI + hooks per area (session, rest-timer, schedule, body, review, backup, pwa, settings, storage). Data is read with `dexie-react-hooks` live queries via `use*Data` hooks.
- **`src/routes/`** — thin pages composing features; **`src/components/ui/`** — primitives built on DESIGN.md tokens.

`App.tsx`: Today and Session routes stay in the main bundle (gym-floor hot path); Body/Review/Settings are `lazy` but still precached by the service worker for offline use. `RestTimerProvider` wraps the router so the rest timer survives navigation.

### Things that need multiple files to understand

- **Two schema versions.** Dexie `version(n)` governs the IndexedDB structure — add a new `this.version(n+1)` block, never edit a shipped one. The backup file has its own `schemaVersion`; add a step to `BACKUP_MIGRATIONS` in `src/features/backup/backup.ts` whenever stored shapes change. Import validates (schema, version, integrity), previews, then replaces data atomically.
- **Only working sets are logged.** Warm-ups are a checklist and never written to `setLogs`. At most one session may be `in_progress` (enforced in `startSession`).
- **YouTube links are generated, not hand-written.** Never paste a URL into `src/data/video-links.json`; add a `candidateUrl` in `scripts/video-candidates.json` and run `npm run verify:videos`, which verifies via oEmbed and falls back to `linkType: "search"`.
- **PWA update policy.** `vite-plugin-pwa` uses `registerType: 'prompt'` — the service worker must never reload the app mid-workout; updates apply on user tap (`features/pwa/UpdateBanner`).
- **Deploy** is Vercel; `vercel.json` rewrites everything to `index.html` for deep links like `/session/:id`.

## Conventions

- All user-facing copy is Vietnamese; keep new strings consistent with existing ones.
- Lint config enables `react/rules-of-hooks` as an error and `only-export-components` as a warning (which fails the build under `--deny-warnings`) — keep non-component exports out of component files (see `restTimerContext.ts`, `buttonStyles.ts`).
- In Dexie table classes use `declare` fields (a real class field would shadow Dexie's table getters).
- E2E helpers (`tests/e2e/helpers.ts`) seed IndexedDB through a second connection and must wait for the app to create its own DB first (`waitForAppDatabase`); opening it earlier blocks the app's upgrade.

## Note on `.agents/`

`.agents/` is an AG Kit toolkit for Gemini CLI / Antigravity (rules, skills, hooks), not part of the app and not Claude Code configuration. Ignore it unless asked to work on it.
