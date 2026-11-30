---
name: verify-changes
description: Prove code works by running it, not by reading it. Use after writing or modifying code, when finishing a feature or bug fix, or when the user asks "does this work?", "verify", or "check this". Not for writing new code.
---

# Verify Changes - Prove Code Works

> "Code that exists" is not "code that works". Verify through execution and report the evidence.

The scope is whatever the user named; if they named nothing, verify the changes made in this session.

## Core principle

```
Inspection:  "I can see the function exists, it should work"      -> not verification
Assumption:  "The types check out, so it's correct"               -> not verification
Execution:   "I ran it, here is the output, it works because ..." -> verification
```

## Protocol

1. **Identify what changed**: which files, what behavior should now differ, what the original bug or requirement was.
2. **Pick the cheapest check that can fail for the right reason** (table below).
3. **Run it** and read the real output.
4. **Test error paths**, not only the happy path.
5. **Report evidence**, and list anything that could not be verified automatically.

## This repo's commands

| Check | Command | Use when |
|---|---|---|
| Lint (warnings fail) | `npm run lint` | Any code change |
| Types | `npm run typecheck` (`tsc -b`) | Any TS change. Do **not** use `tsc --noEmit`: the root `tsconfig.json` is a solution file with `files: []`, so it checks nothing and passes falsely. |
| Unit / integration | `npm test` (all) or `npx vitest run <file>` / `npx vitest run -t "<name>"` | Logic, repositories, hooks, components |
| Production build | `npm run build` | Config, imports, bundling, PWA changes |
| E2E (mobile 375/390/430, axe, offline) | `npm run e2e`, or `npx playwright test tests/e2e/<spec> --project=mobile-390` | UI flows, accessibility, service worker. Builds and previews on :4173 itself. |
| Dev server | `npm run dev` (http://localhost:5173) | Manual look at a screen |
| Video links | `npm run verify:videos` (network) | Only after editing `scripts/video-candidates.json` |

Run order for a full pass: lint, typecheck, test, build, then e2e if UI or persistence changed.

## Choosing the check

| Change type | Verification |
|---|---|
| Bug fix | Reproduce the original scenario first (ideally as a failing test), then confirm it no longer fails |
| Domain rule (`src/domain/`) | Colocated `.test.ts`: add or extend a case, run that file |
| Repository / Dexie change (`src/db/`) | Vitest with `fake-indexeddb` and an injected fresh `GymDb` |
| Stored-shape change | Zod schema test, Dexie version block, and `BACKUP_SCHEMA_VERSION` migration test |
| UI change | Component test, then Playwright at the three mobile viewports |
| Refactor | Existing tests unchanged and green |
| Config / build | `npm run build` and, for PWA, the offline e2e spec |

## Report format

```markdown
## Verification Report

### Changes verified
- <file or behavior>: pass / fail

### Evidence
- Lint: <result>
- Types: <result>
- Tests: <N>/<N> passing (<command>)
- Build / E2E: <result>

### Not verified
- <anything that needs a human or a device>
```

## Anti-patterns

| Anti-pattern | Fix |
|---|---|
| "It should work" | Run it and show the output |
| Checking only the happy path | Add an error or empty-state case |
| Treating a clean compile as correct | Exercise the runtime behavior |
| Skipping "trivial" changes | Trivial changes cause real regressions; run at least lint, typecheck and the affected test |

## Related skills

| After using | Verify with |
|---|---|
| `testing-patterns` (new tests) | Run the suite and read the failures |
| `webapp-testing` (new e2e) | Run the spec on all three projects |
| `design-spec` / `tailwind-patterns` (UI) | Render it and check against `DESIGN.md` |
