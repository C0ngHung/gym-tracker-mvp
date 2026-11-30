# AGENTS.md

Guidance for AI coding agents (Claude Code, GitHub Copilot, Codex, Cursor, Antigravity, and others) working in this repository.

## What this is

Local-first, mobile-first workout/body-tracking PWA with a **Vietnamese UI**. No backend, no auth: all data lives in the browser's IndexedDB (Dexie), with JSON export/import. Vite SPA (React 19, TypeScript strict, Tailwind v4, React Router, Zod, `vite-plugin-pwa`). `README.md` has the ADR (why Vite not Next.js) and deploy notes; `DESIGN.md` is the single source of truth for design tokens (mirrored in `src/index.css` `@theme`).

## Commands

```
npm run dev              # Vite dev server; /dev/ui shows the primitives preview (dev-only route)
npm run build            # tsc -b && vite build
npm run lint             # oxlint --deny-warnings (warnings fail)
npm run typecheck        # tsc -b
npm test                 # Vitest (jsdom + fake-indexeddb), src/**/*.test.{ts,tsx}
npx vitest run src/domain/progression.test.ts          # single file
npx vitest run -t "name fragment"                       # single test by name
npm run e2e              # Playwright vs. the production build (builds + previews on :4173)
npx playwright test tests/e2e/session-runner.spec.ts --project=mobile-390   # single spec/viewport
npm run verify:videos    # YouTube link verification gate (network)
npm run agents:sync      # regenerate per-tool adapters from .agents/ (see "Agent toolkit")
npm run agents:check     # fail on adapter drift, broken links, or dangling references
npm run agents:test      # Node tests for the hook and the generator
```

First e2e run needs `npx playwright install chromium`. E2E runs at 375/390/430 px mobile viewports, includes axe a11y and offline/service-worker checks; service workers are blocked by default and only the offline spec opts in.

## Architecture

Layering (keep dependencies pointing downward): `routes/` (thin pages) → `features/<area>/` (components + hooks) → `domain/` (pure rules) and `db/` (repositories) → `types/log.schema.ts`. `data/` holds the static program.

- **`src/domain/`** — pure, framework-free business rules (schedule, progression, rest policy/timer, superset, weight trend, check-in, imbalance…), each with a colocated `.test.ts`. Put logic here, not in components.
- **`src/data/`** — the static training program (exercises, 4 session templates `upper-a/lower-a/upper-b/lower-b`, warm-ups, cardio, nutrition). `video-links.json` is generated; see YouTube rule below.
- **`src/types/log.schema.ts`** — Zod schemas are the source of truth for stored shapes (`Settings`, `Session`, `SetLog`, `BodyWeight`, `CheckIn`); TS types derive from them.
- **`src/db/`** — `GymDb` (Dexie) plus per-table repositories. Repos take an injectable `db: GymDb = defaultDb` last argument so tests can pass a fresh in-memory instance. Multi-table writes use Dexie transactions (e.g. `startSession` enforces at most one `in_progress` session).
- **`src/features/`** — UI grouped by area (session, rest-timer, schedule, body, review, backup, pwa, settings, storage). Data hooks use `dexie-react-hooks` live queries. `RestTimerProvider` is mounted at the app root (above the router) so the timer survives navigation.
- **Code splitting** — Today and Session routes are in the main bundle (gym-floor hot path); Body/Review/Settings are `lazy` but precached by the service worker. Vendor chunks are split in `vite.config.ts`.
- Path alias `@/` → `src/`.

## Rules that aren't obvious from the code

- **Dexie schema**: add a new `this.version(n+1)` block in `src/db/db.ts` for structural changes; never edit a shipped version. `declare` table fields (type-only) — real class fields would overwrite Dexie's table getters.
- **Backup file has its own `schemaVersion`**, separate from Dexie's. When stored shapes change, bump `BACKUP_SCHEMA_VERSION` and add a step to `BACKUP_MIGRATIONS` in `src/features/backup/backup.ts`. Import validates (schema, version, cross-record integrity), previews, then replaces data atomically.
- **Warm-ups are never logged** — only working sets go into `setLogs`; warm-ups are a checklist.
- **YouTube links**: never hand-edit URLs into `src/data/video-links.json`. Add a `candidateUrl` to `scripts/video-candidates.json` and run `npm run verify:videos`; unverified movements fall back to explicit `linkType: "search"` links.
- **Service worker updates are `registerType: 'prompt'`** — it must never reload mid-workout; updates apply on user tap (`features/pwa/UpdateBanner`).
- **Dates** are local calendar `YYYY-MM-DD` strings (`src/lib/date.ts`), not UTC.
- E2E tests seed data by writing directly to IndexedDB (`tests/e2e/helpers.ts`, `seed.ts`) and must wait for the app to create/upgrade its own DB first, otherwise the test's connection blocks the app's upgrade.
- TS config is strict with `noUncheckedIndexedAccess`, `erasableSyntaxOnly` (no enums / parameter properties) and `verbatimModuleSyntax` (use `import type`).

## Working conventions

- **UI work**: read `DESIGN.md` before writing or editing UI and build strictly against its tokens. If the visual language changes, update `DESIGN.md` and `src/index.css` `@theme` together.
- **Verify by running it**: lint, typecheck, tests, and build (plus e2e for UI or persistence changes) before calling work done. Report real output. The `verify-changes` skill has the exact commands.
- **Branches**: create a dedicated branch for major changes (`feature/<slug>`, `fix/<slug>`, `chore/<slug>`).
- **Language**: reply in the user's language. Code identifiers and code comments stay in English; user-facing app copy stays Vietnamese.
- **Dependencies**: do not add a UI component library or a new runtime dependency without asking.

## Agent toolkit

Shared AI tooling lives in `.agents/` (single source of truth); `.claude/` and `.github/` hold thin generated adapters. See `.agents/README.md`.

- `.agents/skills/<name>/SKILL.md` — task knowledge (testing, debugging, verification, preview, deploy, design tokens, Tailwind, React performance, ...). Antigravity, Codex, Cursor and Copilot read this folder directly; Claude Code reads generated stubs in `.claude/skills/`.
- `.agents/agents/<name>.md` — specialist roles (frontend, test, debugger, performance).
- `.agents/rules/design-rules.md` — path-scoped rule for UI files.
- `.agents/hooks/guard-command.mjs` — blocks clearly destructive shell commands (deleting a filesystem root, formatting a drive); registered for Claude Code and Copilot CLI in `.claude/settings.json` and for Antigravity in `.agents/hooks.json`.
- **Never edit files marked `GENERATED`** (`.claude/agents|skills|rules`, `.github/agents|instructions`, `.mcp.json`). Edit the source in `.agents/`, then run `npm run agents:sync`. `npm run agents:check` must pass.
