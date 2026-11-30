---
name: testing-patterns
description: Unit and integration testing patterns for this Vitest + Testing Library + fake-indexeddb codebase, including generating tests for a file or feature and running the suite. Use when writing, fixing, or running tests, or choosing what to mock.
---

# Testing Patterns

> Principles for reliable test suites, applied to this repo's Vitest setup. For browser flows see `webapp-testing`.

## Running tests

| Goal | Command |
|---|---|
| All unit/integration tests | `npm test` (Vitest, jsdom, `fake-indexeddb/auto` via `src/test-setup.ts`) |
| One file | `npx vitest run src/domain/progression.test.ts` |
| One test by name | `npx vitest run -t "name fragment"` |
| Watch mode | `npm run test:watch` |

Tests live next to the code as `src/**/*.test.{ts,tsx}`; pure rules in `src/domain/` each have a colocated test.

## Generating tests for a file or feature

1. **Analyze**: list the exported functions, their inputs, edge cases, and the dependencies to fake.
2. **Plan cases**: happy path, error/invalid input, edge cases (empty, boundary, midnight/date rollover), integration if several modules cooperate.
3. **Write** with the existing patterns of neighboring tests; do not introduce a new style.
4. **Run** the new file, then `npm test`. Show real output.

## Testing pyramid

```
        /\          E2E (few)          Playwright, critical flows
       /  \
      /----\        Integration (some) repositories + Dexie, hooks, components
     /      \
    /--------\      Unit (many)        src/domain pure rules
```

## Repo conventions

- **Dexie repositories** take an injectable `db: GymDb = defaultDb` as the last argument. Tests create a fresh instance per test: `new GymDb(\`<area>-test-${++counter}\`)`, as in `src/db/sessions.repo.test.ts`.
- **Domain code is pure**: no mocks needed, pass plain data.
- **Zod schemas** in `src/types/log.schema.ts` are the source of truth for stored shapes; test parsing of valid and invalid records.
- **Components**: Testing Library queries by role/label (the UI is Vietnamese, so assert on the actual Vietnamese strings or on roles, not English).
- **Backup**: changes to stored shapes need a `BACKUP_MIGRATIONS` step and a test (`src/features/backup/backup.test.ts`).
- Warm-ups are never logged; only working sets go into `setLogs`.

## AAA pattern

| Step | Purpose |
|---|---|
| Arrange | Set up data (fresh `GymDb`, fixtures) |
| Act | Execute the code under test |
| Assert | Verify the outcome |

## What to mock

| Mock | Do not mock |
|---|---|
| Time and randomness (`vi.useFakeTimers`, fixed dates) | The code under test |
| Network (`fetch`) | Pure functions |
| Browser APIs missing in jsdom | IndexedDB (use `fake-indexeddb`, which is real enough) |

Test types: stub (fixed value), spy (track calls), fake (simplified working implementation). Prefer fakes over mocks with expectations.

## Best practices

- Test behavior, not implementation.
- Independent tests: no order dependency, reset state per test.
- One reason to fail per test; descriptive names ("should reject a set with negative reps").
- Realistic, minimal data; share fixtures via factories.
- Never ignore a flaky test; find the root cause (usually time, async, or shared DB state).

## Anti-patterns

| Do not | Do |
|---|---|
| Assert on internals | Assert on observable behavior |
| Copy-paste setup | Use factories |
| Share a DB between tests | One fresh `GymDb` each |
| Skip or delete a failing test | Fix the cause |

> Tests are documentation. If someone cannot tell what the code does from its tests, rewrite them.
