# 2. Bundle Size Optimization

> **Impact:** CRITICAL
> **Focus:** Reducing initial bundle size improves Time to Interactive and Largest Contentful Paint.

---

## Overview

This section contains **5 rules** focused on bundle size optimization.

---

## Rule 2.1: Avoid Barrel File Imports

**Impact:** CRITICAL  
**Tags:** bundle, imports, tree-shaking, barrel-files, performance  

## Avoid Barrel File Imports

Import directly from source files instead of barrel files to avoid loading thousands of unused modules. **Barrel files** are entry points that re-export multiple modules (e.g., `index.js` that does `export * from './module'`).

Popular icon and component libraries can have **up to 10,000 re-exports** in their entry file. For many React packages, **it takes 200-800ms just to import them**, affecting both development speed and production cold starts.

**Why tree-shaking doesn't help:** When a library is marked as external (not bundled), the bundler can't optimize it. If you bundle it to enable tree-shaking, builds become substantially slower analyzing the entire module graph.

**Incorrect (imports entire library):**

```tsx
import { Check, X, Menu } from 'lucide-react'
// Loads 1,583 modules, takes ~2.8s extra in dev
// Runtime cost: 200-800ms on every cold start

import { Button, TextField } from '@mui/material'
// Loads 2,225 modules, takes ~4.2s extra in dev
```

**Correct (imports only what you need):**

```tsx
import Check from 'lucide-react/dist/esm/icons/check'
import X from 'lucide-react/dist/esm/icons/x'
import Menu from 'lucide-react/dist/esm/icons/menu'
// Loads only 3 modules (~2KB vs ~1MB)

import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
// Loads only what you use
```

Direct imports cut cold-start and build times measurably. In Vite, also prefer packages that ship ESM with `sideEffects: false`, so Rollup can tree-shake named imports.

Libraries commonly affected: `lucide-react`, `@mui/material`, `@mui/icons-material`, `@tabler/icons-react`, `react-icons`, `@headlessui/react`, `@radix-ui/react-*`, `lodash`, `ramda`, `date-fns`, `rxjs`, `react-use`.


---

## Rule 2.2: Conditional Module Loading

**Impact:** HIGH  
**Tags:** bundle, conditional-loading, lazy-loading  

## Conditional Module Loading

Load large data or modules only when a feature is activated.

**Example (lazy-load animation frames):**

```tsx
function AnimationPlayer({ enabled, setEnabled }: { enabled: boolean; setEnabled: React.Dispatch<React.SetStateAction<boolean>> }) {
  const [frames, setFrames] = useState<Frame[] | null>(null)

  useEffect(() => {
    if (enabled && !frames) {
      import('./animation-frames.js')
        .then(mod => setFrames(mod.frames))
        .catch(() => setEnabled(false))
    }
  }, [enabled, frames, setEnabled])

  if (!frames) return <Skeleton />
  return <Canvas frames={frames} />
}
```

The dynamic `import()` makes Vite emit the frames as a separate chunk that loads only when the feature is enabled.

---

## Rule 2.3: Defer Non-Critical Third-Party Libraries

**Impact:** MEDIUM  
**Tags:** bundle, third-party, analytics, defer  

## Defer Non-Critical Third-Party Libraries

Analytics, logging, and error tracking don't block user interaction. Load them after the first render.

**Incorrect (blocks initial bundle):**

```tsx
import { initAnalytics } from './analytics'

initAnalytics() // runs before the first render and ships in the main chunk
```

**Correct (loads after the first render):**

```tsx
useEffect(() => {
  void import('./analytics').then(m => m.initAnalytics())
}, [])
```

---

## Rule 2.4: Dynamic Imports for Heavy Components

**Impact:** CRITICAL  
**Tags:** bundle, dynamic-import, code-splitting, react-lazy  

## Dynamic Imports for Heavy Components

Use `React.lazy` with `Suspense` to code-split large components not needed on initial render.

**Incorrect (Monaco bundles with main chunk ~300KB):**

```tsx
import { MonacoEditor } from './monaco-editor'

function CodePanel({ code }: { code: string }) {
  return <MonacoEditor value={code} />
}
```

**Correct (Monaco loads on demand):**

```tsx
import { lazy, Suspense } from 'react'

const MonacoEditor = lazy(() =>
  import('./monaco-editor').then(m => ({ default: m.MonacoEditor }))
)

function CodePanel({ code }: { code: string }) {
  return (
    <Suspense fallback={<Skeleton />}>
      <MonacoEditor value={code} />
    </Suspense>
  )
}
```

---

## Rule 2.5: Preload Based on User Intent

**Impact:** MEDIUM  
**Tags:** bundle, preload, user-intent, hover  

## Preload Based on User Intent

Preload heavy bundles before they're needed to reduce perceived latency.

**Example (preload on hover/focus):**

```tsx
function EditorButton({ onClick }: { onClick: () => void }) {
  const preload = () => {
    void import('./monaco-editor')
  }

  return (
    <button
      onMouseEnter={preload}
      onFocus={preload}
      onClick={onClick}
    >
      Open Editor
    </button>
  )
}
```

**Example (preload when feature flag is enabled):**

```tsx
function FlagsProvider({ children, flags }: Props) {
  useEffect(() => {
    if (flags.editorEnabled) {
      void import('./monaco-editor').then(mod => mod.init())
    }
  }, [flags.editorEnabled])

  return <FlagsContext.Provider value={flags}>
    {children}
  </FlagsContext.Provider>
}
```

A repeated `import()` of the same module is cached by the browser, so preloading and later rendering the lazy component share one network request.

