---
name: preview
description: Start, stop, and check the local Vite dev server or the production preview of this app. Use when the user asks to run, preview, or look at the app locally, or to check whether the server is up.
---

# Preview

Manage the local server for this Vite PWA. Interpret the user's request as one of: status (default), start, stop, restart, or health check.

## Servers

| Mode | Command | URL | Use for |
|---|---|---|---|
| Dev (HMR) | `npm run dev` | http://localhost:5173 | Day-to-day UI work. `/dev/ui` shows the primitives preview (dev-only route). |
| Production preview | `npm run build && npm run preview` | http://localhost:4173 | Anything touching the service worker, PWA install, offline, or chunking. This is what Playwright runs against. |

Vite uses 5173 by default and **does not read `PORT`**. To change it: `npm run dev -- --port 5180`, or `npm run preview -- --port 4180 --strictPort`.

## Procedure

1. **Status / health**: request the URL (`curl -sI http://localhost:5173`), or check what owns the port (Windows: `netstat -ano | findstr :5173`). Report URL and HTTP status.
2. **Start**: run `npm run dev` as a **background** process and wait for the "Local: http://localhost:5173/" line before reporting ready. Do not run it in the foreground, it never exits.
3. **Port in use**: do not kill an unknown process. Offer: use the next port, stop the owner after confirming it is ours, or pick a port.
4. **Stop**: stop only the background process you started.
5. **Restart**: stop, then start.

## Notes

- Service workers are registered in the production preview only; in dev they are not what users get. Verify offline/update behavior on :4173.
- The service worker uses `registerType: 'prompt'`; it must never reload mid-workout, so updates apply on user tap (`features/pwa/UpdateBanner`).
- Playwright manages its own server on :4173 (`reuseExistingServer: true`); a preview you left running is reused, so rebuild before relying on it.
