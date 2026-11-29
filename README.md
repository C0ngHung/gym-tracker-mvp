# Gym Tracker

Personal, local-first, mobile-first workout and body-tracking PWA (Vietnamese UI). Runs the 4-session
Upper/Lower program on the gym floor — set logger, rest timer, supersets, double-progression hints —
plus morning weigh-ins, nutrition targets and a 2–4 week review. **No backend, no database, no login:**
everything lives in the browser's IndexedDB, with JSON export/import so history is never trapped.

## Stack and why (ADR)

Vite + React 19 + TypeScript (strict) + Tailwind CSS v4 + `vite-plugin-pwa` + Dexie (IndexedDB) + Zod +
React Router. Tests: Vitest, Testing Library, Playwright, axe-core.

**Decision: a Vite SPA, not Next.js.** The app has no server work — no API, auth or database — and
IndexedDB is browser-only, so every Next.js screen would be `"use client"` and the App Router's
server features would go unused. A Vite SPA is smaller, precaches fully with Workbox in a few lines
(offline at the gym matters), and deploys to Vercel with zero config plus one SPA rewrite
(`vercel.json`). Revisit if a server is ever needed.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Dev server (`/dev/ui` shows a primitives preview) |
| `npm run build` / `npm run preview` | Type-check + production build / serve it |
| `npm run lint` · `npm run typecheck` | oxlint (warnings are errors) · `tsc -b` |
| `npm test` | Unit/component tests (Vitest, fake-indexeddb) |
| `npm run e2e` | Playwright against the **production build** at 375/390/430 px, incl. axe a11y and offline checks |
| `npm run verify:videos` | YouTube link verification gate (see below) |

First e2e run needs `npx playwright install chromium`.

## Where things live

```
DESIGN.md          design tokens + rationale (single source of truth; mirrored in src/index.css @theme)
src/domain/        pure business rules: schedule, progression, rest policy/timer, superset, weight trend…
src/data/          the program (exercises, session templates, warm-ups, cardio, nutrition) + video links
src/db/            Dexie schema + repositories     src/types/log.schema.ts  Zod schemas = stored shapes
src/features/      session, rest-timer, schedule, body, review, backup, pwa
src/routes/        thin pages                      src/components/ui/  primitives built on DESIGN.md tokens
scripts/           verify-youtube.ts + video-candidates.json
tests/e2e/         Playwright specs
```

## Data and backup

Tables: `settings`, `sessions`, `setLogs` (working sets only; warm-ups are a checklist and are never
logged), `bodyWeights` (one per day), `checkIns`. **Settings → Xuất dữ liệu** downloads
`gym-backup-YYYY-MM-DD.json`; **Nhập** validates it (schema, version, integrity), shows a preview and
only replaces data after confirmation, atomically. The file has its own `schemaVersion`; add a step to
`BACKUP_MIGRATIONS` in `src/features/backup/backup.ts` whenever the shape changes. The app asks for
persistent storage and reminds you to back up after 7 days — browsers can evict site data.

## YouTube links

Direct links are only ever written by `npm run verify:videos`: for every candidate in
`scripts/video-candidates.json` it calls YouTube oEmbed (HTTP 200, title must contain the movement's
keywords) and stores title/author. Anything unverified becomes an explicit
`linkType: "search"` link. Never paste a URL into `src/data/video-links.json` by hand — add a
`candidateUrl` and run the script. Links open in a new tab; no embeds.

## Deploy (Vercel)

Import the repo; the Vite preset is detected (build `npm run build`, output `dist`). `vercel.json`
rewrites all paths to `index.html` so deep links such as `/session/:id` work. The service worker
updates on user tap only (never mid-workout).
