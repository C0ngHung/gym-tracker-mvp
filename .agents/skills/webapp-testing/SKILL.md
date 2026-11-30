---
name: webapp-testing
description: End-to-end and browser testing with Playwright for this local-first PWA (mobile viewports, axe accessibility, offline/service worker, IndexedDB seeding). Use when writing or debugging e2e specs or auditing user flows in the browser.
---

# Web App Testing (Playwright)

> E2E tests are expensive. Use them for critical paths; push everything else down to Vitest (`testing-patterns`).

## Running

| Goal | Command |
|---|---|
| Whole suite (builds and previews on :4173 itself) | `npm run e2e` |
| One spec, one viewport | `npx playwright test tests/e2e/session-runner.spec.ts --project=mobile-390` |
| Debug a failure | Open the trace (`trace: 'retain-on-failure'`): `npx playwright show-trace <trace.zip>` |

First run needs `npx playwright install chromium`. The suite runs against the **production build** (`npm run build && npm run preview`), the same artifact Vercel serves, at three mobile viewports: `mobile-375`, `mobile-390`, `mobile-430`.

## Repo conventions

- **Service workers are blocked by default** (`serviceWorkers: 'block'` in `playwright.config.ts`) for determinism. Only the offline spec opts in with `test.use({ serviceWorkers: 'allow' })`.
- **Seed data by writing directly to IndexedDB**, never through the UI: `putRows`, `countRows`, `deleteDatabase` in `tests/e2e/helpers.ts`; `seedDoneSession` and `seedSettings` in `tests/e2e/seed.ts`.
- **Always `await waitForAppDatabase(page)` before seeding.** The app must create or upgrade its own Dexie DB first; otherwise the test's connection blocks the app's upgrade and the page hangs.
- **Layout guards**: `expectNoHorizontalOverflow(page)` and `expectInputsNotClipped(scope)` catch mobile layout regressions.
- **Accessibility**: `@axe-core/playwright` with WCAG tags (`tests/e2e/accessibility.spec.ts`). New screens should be added there.
- The UI is **Vietnamese**; select by role and accessible name, and keep assertions in sync with the real strings.
- Specs are feature-named: `session-runner.spec.ts`, `body-review.spec.ts`, `settings-backup.spec.ts`, `pwa-offline.spec.ts`, `accessibility.spec.ts`.

## What to cover (priority order)

1. The gym-floor hot path: Today, then start a session, log sets, rest timer, finish
2. Persistence: reload, backup export/import, "one `in_progress` session" rule
3. Offline behavior and the service-worker update prompt (never reload mid-workout)
4. Body weight, check-in, review
5. Error and empty states

## Playwright practices

| Practice | Why |
|---|---|
| Role/label locators, `data-testid` only as a fallback | Stable selectors |
| Web-first assertions (`expect(locator)...`), no fixed `waitForTimeout` | Auto-wait, no flakiness |
| Isolated state per test (clean DB) | Independent, parallel-safe tests |
| Test behavior, not implementation details | Survives refactors |

## Anti-patterns

| Do not | Do |
|---|---|
| Hardcode waits | Use auto-waiting assertions |
| Seed through the UI | Write rows to IndexedDB |
| Seed before the app opened its DB | `waitForAppDatabase` first |
| Ignore a flaky test | Find the root cause (shared state, timing) |
| Enable service workers globally | Opt in per spec |
