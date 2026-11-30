---
name: react-performance
description: React performance rules (from Vercel Engineering) applied to this Vite + React 19 SPA - eliminating async waterfalls, bundle size, re-renders, rendering, and JS hot paths. Use when building or reviewing React components for speed, fixing UI lag, or reducing bundle size.
---

# React Performance

> Rules from Vercel Engineering, trimmed to what applies to a client-only Vite SPA.
> Philosophy: eliminate waterfalls first, optimize the bundle second, then micro-optimize. Measure before optimizing.

The server-rendering, SWR, and Next.js Cache Components sections of the original were removed: this app has no server, no SSR, and no Next.js. Where a rule mentions `next/*` APIs, use the Vite equivalent (`React.lazy` + `Suspense` instead of `next/dynamic`, plain `<img loading="lazy">` instead of `next/image`).

## Selective reading

Read only the section that matches the symptom.

| File | Impact | Read when |
|---|---|---|
| `1-async-eliminating-waterfalls.md` | Critical | Slow loads, sequential awaits (including sequential Dexie reads), request waterfalls |
| `2-bundle-bundle-size-optimization.md` | Critical | Large bundle, slow first load, barrel imports, code splitting |
| `5-rerender-re-render-optimization.md` | Medium | Excess re-renders, lag while typing or logging sets, memoization |
| `6-rendering-rendering-performance.md` | Medium | Long lists, layout thrash, content-visibility |
| `7-js-javascript-performance.md` | Low-medium | Hot-path loops, caching, RegExp hoisting |
| `8-advanced-advanced-patterns.md` | Variable | `useLatest`, init-once, event-handler refs |

## Quick decision tree

```
Slow first load / long time to interactive -> sections 1, 2
Bundle too large                           -> section 2 (React.lazy, no barrel imports, vendor chunks)
UI lags / too many re-renders              -> section 5 (memo, derived state, stable callbacks)
Long list or layout jank                   -> section 6
Hot loop is slow                           -> section 7
```

## This repo's context

- **Gym-floor hot path** (Today and Session routes) is in the main bundle on purpose; Body, Review, and Settings are `lazy` but precached by the service worker. Do not lazy-load the hot path, and keep new heavy features off it.
- **Vendor chunks** are split in `vite.config.ts` (`react-vendor`, `data-vendor`). Check there before adding a large dependency.
- **Data** comes from Dexie live queries (`dexie-react-hooks`). A "waterfall" here is sequential awaited reads inside a repository or effect; use `Promise.all` or one transaction.
- **Rest timer** state lives in `RestTimerProvider` above the router: a tick must not re-render the whole tree. Subscribe narrowly and memoize consumers.
- Mobile-first on mid-range phones: prefer less JS over clever caching.
- Measure with the React DevTools Profiler and Chrome DevTools; `npm run build` prints chunk sizes.

## Review checklist

**Critical**
- [ ] No sequential awaits for independent work
- [ ] No barrel (`index.ts`) imports in app code that defeat tree-shaking
- [ ] Heavy, rarely used screens are `React.lazy` split

**Medium**
- [ ] Expensive derivations memoized or computed outside render
- [ ] Lists over ~100 items virtualized or `content-visibility`
- [ ] No unnecessary re-renders from unstable props or context value churn

**Polish**
- [ ] Hot-path loops and RegExps hoisted
- [ ] Property lookups cached in loops

## Anti-patterns

| Do not | Do |
|---|---|
| Sequential `await` for independent operations | `Promise.all()` |
| Import a whole library for one function | Import the specific module |
| Fetch in `useEffect` without cleanup or dedup | Live query or a shared hook |
| Memoize everything | Memoize what the profiler shows is expensive |
| Guess | Measure first |

Source: Vercel Engineering react-best-practices (React 19 era).
