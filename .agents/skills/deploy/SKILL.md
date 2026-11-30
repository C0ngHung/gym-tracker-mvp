---
name: deploy
description: Pre-flight checks and deployment of this app to Vercel, plus rollback. Use only when the user explicitly asks to deploy, release, ship, or roll back.
disable-model-invocation: true
---

# Deploy (Vercel, static SPA)

The app has **no backend and no server env vars**: it is a Vite build (`npm run build`, output `dist`) served by Vercel with one SPA rewrite (`vercel.json` sends every path to `/index.html` so deep links like `/session/:id` work). Interpret the user's request as one of: check only, preview deploy, production deploy, or rollback.

**Never deploy, promote, or roll back without an explicit go-ahead from the user for that action.** Production is outward-facing.

## Pre-flight checklist (run all, show real output)

Follow the `verify-changes` skill for the commands:

1. `npm run lint` (warnings fail)
2. `npm run typecheck`
3. `npm test`
4. `npm run build`
5. `npm run e2e` (production build, 3 mobile viewports, axe, offline)
6. `git status` clean and on the intended branch; no secrets in the diff
7. If `scripts/video-candidates.json` changed: `npm run verify:videos` (network)

If anything fails, stop and fix first; do not deploy a red build.

## Service worker and data safety

- Updates are `registerType: 'prompt'`: the new version is applied only when the user taps the update banner, so a deploy never reloads a workout in progress.
- All user data lives in the browser's IndexedDB. If the deploy changes stored shapes, confirm a new `this.version(n+1)` block in `src/db/db.ts` and a `BACKUP_MIGRATIONS` step exist, because there is no server-side data to migrate or restore.

## Flow

1. Pre-flight passes
2. Preview deploy (`vercel`) and smoke-check the URL on a phone-sized viewport, including install and offline
3. After the user approves: production deploy (`vercel --prod`), or push to the branch the Vercel project tracks
4. Health check: the URL returns 200, a deep link (`/session/...`) loads, the service worker registers

## Rollback

Vercel keeps previous deployments: promote the previous production deployment in the dashboard or with `vercel rollback`. Because service workers cache assets, users get the rolled-back version on their next update tap.

## Report format

```markdown
## Deployment: <preview | production>
- Commit / branch:
- Pre-flight: lint / typecheck / test / build / e2e results
- URL:
- Health check:
- Rollback target: <previous deployment>
```
