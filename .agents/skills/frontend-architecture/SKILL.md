---
name: frontend-architecture
description: How to organize frontend code - separation of concerns (UI / logic / data / types / validation), file responsibility and size, state tiers, data access, schema validation, naming, and props. Use when structuring a feature or reviewing where logic, data access, state, types, and validation should live. Structural rules only, not visual design or performance.
---

# Frontend Architecture

> How to organize frontend code so it scales. Separation of concerns over file-type folders.
> Applies to React (this repo is a Vite SPA). For performance rules see `react-performance`; for tokens and visuals see `design-spec` and `tailwind-patterns`.

---

## 1. Separation of Concerns — the core rule

Split code into four layers by responsibility. A unit of code does ONE of these, not several:

| Layer | Holds | Lives in |
|-------|-------|----------|
| **UI** | Rendering, markup, presentational state | `components/`, `features/<area>/` components |
| **Logic** | State, effects, data transforms, reusable UI logic | `features/<area>/` hooks |
| **Rules** | Pure business rules (schedule, progression, rest, ...) | `src/domain/` (framework-free, colocated `.test.ts`) |
| **Data** | Persistence, queries, transactions | `src/db/` Dexie repositories |
| **Type** | TypeScript types, domain models | derived from Zod schemas in `src/types/log.schema.ts` |
| **Validation** | Stored-shape and form schemas | Zod (`*.schema.ts`) |

> **Directory layout** is defined in `AGENTS.md` (`routes/` -> `features/<area>/` -> `domain/` and `db/` -> `types/`); dependencies point downward. This skill is about *which layer code belongs to*, not where folders sit.

---

## 2. File Responsibility & Size

One clear responsibility per file. Size is a **signal, not a hard limit** — a clear 230-line file beats a 90-line file that fetches, validates, renders, and juggles modals + toasts.

| File type | Comfortable range |
|-----------|-------------------|
| UI component | 80–180 lines |
| Page / screen | 100–220 lines |
| Hook | 40–150 lines |
| Repository | 50–200 lines |
| Type / schema | flexible |

Split a file when it mixes UI + API + business logic + validation + state. Don't split a coherent file just to hit a number.

---

## 3. Components render UI; logic goes elsewhere

Components should primarily render. Push data access, state, and transforms into a hook (or `src/domain/` for pure rules).

```tsx
// ❌ Component owns the data layer
function SessionView({ id }: { id: string }) {
  const [session, setSession] = useState<Session>()
  useEffect(() => { db.sessions.get(id).then(setSession) }, [id])
  return <div>{/* render */}</div>
}

// ✅ Component renders; logic lives in a hook backed by a Dexie live query
function SessionView({ id }: { id: string }) {
  const data = useSessionData(id) // undefined = loading, null = not found
  if (data === undefined) return <Loading />
  return <div>{/* render */}</div>
}
```

- Custom hooks must start with `use`.
- A component touching `db` directly is acceptable only for the smallest one-off cases; go through a repository.

---

## 4. Layering in this repo (Vite SPA)

| Layer | Rule |
|-------|------|
| `routes/` | Thin pages: compose feature components, no business logic |
| `features/<area>/` | Components and data hooks for one area (session, rest-timer, schedule, body, review, backup, pwa, settings, storage) |
| `domain/` | Pure rules, no React, no Dexie; every file has a colocated test |
| `db/` | Repositories. Take an injectable `db: GymDb = defaultDb` as the last argument; multi-table writes use a Dexie transaction |
| `types/` | Zod schemas are the source of truth; TS types derive from them |

- Put logic in `domain/`, not in components.
- `RestTimerProvider` is mounted above the router so the timer survives navigation; do not move it.
- Today and Session routes are in the main bundle (gym-floor hot path); Body, Review, and Settings are `lazy`.
- There is no server: no data fetching layer, no server/client component split.

---

## 5. State — start local, escalate only when needed

| Need | Use |
|------|-----|
| Component-internal state | `useState` |
| Reusable state/logic in one feature | custom hook |
| Shared UI state in a subtree | Context (e.g. `RestTimerProvider`) |
| Persisted data | Dexie live queries via `dexie-react-hooks` (the database is the store) |

Don't add a global state library for a small app. Persisted data belongs in IndexedDB behind a repository, not copied into a store.

---

## 6. Data access in repositories

Never scatter raw `db.table` calls across components.

```ts
// src/db/sessions.repo.ts - db is injectable so tests can pass a fresh GymDb
export async function getSession(id: string, db: GymDb = defaultDb) {
  return db.sessions.get(id)
}

// features/session/useSessionData.ts - a live query re-renders when the data changes
export function useSessionData(sessionId: string) {
  return useLiveQuery(async () => {
    const session = await getSession(sessionId)
    return session ? { session, setLogs: await getSessionSetLogs(sessionId) } : null
  }, [sessionId])
}
```

Always handle loading (`undefined` while the live query resolves), error, and empty states explicitly.

---

## 7. Forms validate against a schema

Don't inline long validation inside a component.

- Zod schemas are the source of truth (`src/types/log.schema.ts`); validate at boundaries (forms, backup import) with `safeParse`.

Keep schemas in `*.schema.ts` next to the form they validate.

---

## 8. Naming

Descriptive, not cryptic. Context from the folder is allowed, but lean explicit.

| Prefer | Avoid |
|--------|-------|
| `UserProfileCard.tsx` | `Card.tsx` |
| `useCreateBooking.ts` | `handle.ts` |
| `booking.api.ts` | `api.ts` (bare) |
| `booking.schema.ts` | `data.ts` |

---

## 9. Props

Type props explicitly. When a component takes many related fields, pass the object, not a scatter of primitives.

```tsx
// ✅
type ProductCardProps = { product: Product; onSelect?: (p: Product) => void }

// ❌ seven loose props
<ProductCard id={id} name={name} price={price} image={image} discount={discount} stock={stock} />
```

---

## 10. Anti "god component"

Split a component when it shows these tells:

- longer than ~200 lines
- more than ~3 `useEffect`/`watch`
- many `useState`/`ref`
- renders UI **and** fetches API
- many `if/else` business branches
- multiple modals/tables/forms in one file

Decompose along the page seams:

```
Page
 ├─ Header
 ├─ Filter
 ├─ Table / List
 ├─ Pagination
 └─ Modal / Form
```

---

## 11. Tailwind class hygiene

- If a `className` runs past ~5–8 logical groups, extract a component.
- Repeated patterns → a reusable component or variant helper.
- No complex conditional logic inline in `className` — use `cn()`.

```tsx
// ✅
const cardClassName = cn(
  'rounded-xl border p-4',
  isActive && 'bg-blue-500 text-white',
  isError && 'border-red-500',
)
```

---

## 12. TypeScript

- Enable `strict: true`.
- Avoid `any`.
- Type props, API responses, and domain models explicitly.
- Prefer union types over enums when a union suffices.
- Validate external data with schemas (zod) — types alone don't guard runtime input.

---

## 13. Minimum testing

Don't test everything up front; do cover:

- utilities → unit tests
- important hooks → unit tests
- main forms → validation tests
- critical flows → e2e

Colocate unit tests (`useBooking.test.ts` next to `useBooking.ts`); e2e specs live in `tests/e2e`.

---

## 14. Accessibility floor

- Use `<button>` for actions, not `<div onClick>`.
- Every input has a label; every image has `alt`.
- Modals support keyboard escape + focus trap.
- Forms surface errors clearly.

---

> **Remember:** one file = one responsibility · UI doesn't own logic · logic → hook or `domain/` · data → repository · validation → Zod schema · types derive from schemas.
