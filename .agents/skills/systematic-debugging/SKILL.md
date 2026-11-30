---
name: systematic-debugging
description: Four-phase root-cause debugging (reproduce, isolate, understand, fix and verify). Use for bugs, errors, crashes, "not working" reports, flaky tests, or unexpected behavior, before changing any code.
---

# Systematic Debugging

> Adapted from obra/superpowers. Understand the problem before solving it; never fix by guessing.

The scope is the symptom the user described. Ask for the exact error, reproduction steps, and expected vs actual behavior if they are missing.

## Phase 1: Reproduce

Reliably reproduce the issue before touching code.

```markdown
## Reproduction steps
1. <exact step>
2. <next step>
3. Expected: <...>  Actual: <...>

## Reproduction rate
Always / often / sometimes / rare
```

Prefer a failing automated test as the reproduction (`npx vitest run <file>`; for UI, a Playwright spec).

## Phase 2: Isolate

- When did it start, and what changed (`git log --oneline -20`, `git diff`)?
- Does it fail in every viewport, browser, or data state?
- What is the smallest input or change that triggers it?

## Phase 3: Understand

Find the root cause, not the symptom. Form 2-3 hypotheses ordered by likelihood, test each with evidence, eliminate. Use the 5 Whys until the answer is something you can change.

## Phase 4: Fix and verify

- [ ] The bug no longer reproduces (re-run the Phase 1 reproduction)
- [ ] A regression test now covers it
- [ ] Related behavior still works (`npm run lint`, `npm run typecheck`, `npm test`; e2e for UI or persistence)
- [ ] Similar code paths were checked

Follow the `verify-changes` skill for the exact commands.

## Local-first PWA hot spots in this repo

| Symptom | Look at first |
|---|---|
| Data missing or stale after reload | Dexie live queries (`dexie-react-hooks`), the transaction in the repository (`src/db/`), `startSession` allowing only one `in_progress` session |
| Works in dev, fails in the production build | Service worker caching (`vite-plugin-pwa`), chunk splitting in `vite.config.ts`; reproduce with `npm run build && npm run preview` |
| Wrong date or "yesterday" bugs | Dates are local `YYYY-MM-DD` strings (`src/lib/date.ts`), never UTC |
| Import/restore rejected | `BACKUP_SCHEMA_VERSION` and `BACKUP_MIGRATIONS` in `src/features/backup/backup.ts` |
| Rest timer resets on navigation | `RestTimerProvider` must stay mounted above the router |
| E2E hangs or "blocked" on IndexedDB | The test must wait for the app to create/upgrade its own DB before seeding (`tests/e2e/helpers.ts`) |

## Report format

```markdown
## Debug: <issue>

### Symptom
### Evidence gathered   (error, file, line, what was ruled out)
### Root cause          (why it happened)
### Fix                 (what changed)
### Prevention          (test or validation added)
```

## Anti-patterns

| Anti-pattern | Instead |
|---|---|
| Random changes ("maybe if I change this...") | Form and test a hypothesis |
| Ignoring evidence ("that can't be the cause") | Follow the evidence |
| Fixing without reproducing | Reproduce first |
| Stopping at the symptom | Keep asking why until the cause is actionable |
