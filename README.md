# Recipes PWA

A Progressive Web App for browsing, searching, and saving recipes from [TheMealDB](https://www.themealdb.com/api.php), built with React + Vite + Tailwind + shadcn/ui on the front end and a small Express proxy on the back end.

## Overview

- **Client**: React 18 + Vite + TypeScript, Tailwind CSS, shadcn/ui-style components, TanStack Query, React Router, IndexedDB (via `idb`) for offline favorites, sonner for toasts.
- **Server**: Express proxy that forwards all TheMealDB calls and keeps `MEALDB_API_KEY` server-side only.
- **PWA**: Hand-written service worker (no Workbox) with precaching + runtime caching strategies, installable manifest, offline fallback page, and offline-capable favorites.

## Features

- Search recipes by name, browse by category, view full recipe details (ingredients, instructions, tags, YouTube link).
- Favorite/unfavorite recipes; favorites are stored in IndexedDB and remain available offline.
- Favorites page with sort (newest/oldest/name) and category filtering, plus a remove confirmation dialog.
- Skeleton loaders for cards and detail view, error boundaries, and empty states.
- Light/dark theme toggle, accessible navigation (skip link, ARIA labels, `aria-pressed`, focus rings).
- Installable PWA with offline fallback page and "you're offline" toast.

## Tech Stack

- React 18, Vite, TypeScript
- Tailwind CSS + shadcn/ui component patterns (Button, Card, Input, Badge, Dialog, Skeleton, Sonner)
- TanStack Query for data fetching/caching
- `idb` for IndexedDB favorites persistence
- Express, Helmet, CORS, compression on the server

## Project Structure

```
/server
  .env.example
  package.json
  src/
    index.ts
    cache.ts
    routes/mealdb.ts

/client
  index.html
  vite.config.ts
  package.json
  postcss.config.cjs
  tailwind.config.cjs
  components.json
  src/
    main.tsx
    App.tsx
    types.ts
    components/
      Header.tsx
      RecipeCard.tsx
      CategoryChips.tsx
      ErrorBoundary.tsx
      OfflineToast.tsx
      theme-toggle.tsx
      ui/ (button, card, input, badge, dialog, skeleton, sonner)
    pages/
      Home.tsx
      Details.tsx
      Favorites.tsx
    features/favorites/
      db.ts
      useFavorites.ts
    lib/
      api.ts
      queryClient.ts
      utils.ts
    styles/globals.css
  public/
    manifest.webmanifest
    offline.html
    sw.js
    icons/
```

## Setup

### 1. Server

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

The server runs on `http://localhost:5174` by default (configurable via `PORT`).

### 2. Client

```bash
cd client
npm install
npm run dev
```

The client runs on `http://localhost:5173` and proxies `/api/*` requests to the server (configured in `vite.config.ts`).

Run both `npm run dev` commands concurrently (in separate terminals).

## Environment Variables

Set in `server/.env` (see `server/.env.example`):

| Variable          | Default                                   | Description                                  |
| ----------------- | ------------------------------------------ | --------------------------------------------- |
| `MEALDB_API_BASE` | `https://www.themealdb.com/api/json/v1`   | TheMealDB base URL                            |
| `MEALDB_API_KEY`  | `1`                                        | TheMealDB API key (`1` = free dev/test key)   |
| `PORT`            | `5174`                                     | Port the Express server listens on            |
| `CLIENT_ORIGIN`   | `http://localhost:5173`                   | Allowed CORS origin for the client            |

The client never reads these directly - it only calls `/api/*` on its own origin (proxied to the server in dev, or same-origin in production behind a reverse proxy).

## API Routes (server)

| Route                | Upstream call                  |
| --------------------- | ------------------------------- |
| `GET /api/search?s=`  | `search.php?s=`                |
| `GET /api/meal/:id`   | `lookup.php?i=`                |
| `GET /api/categories` | `categories.php` (server-cached 1h) |
| `GET /api/filter?c=`  | `filter.php?c=`                |
| `GET /api/random`     | `random.php`                   |

## shadcn/ui Setup Notes

This project includes hand-written shadcn-style primitives in `client/src/components/ui/` (Button, Card, Input, Badge, Dialog, Skeleton, Sonner) plus `components.json` and the CSS variable theme in `src/styles/globals.css`, so it's ready to use the shadcn CLI to add more components.

If you want to (re)generate or add components via the CLI:

```bash
cd client
npx shadcn@latest init      # detects components.json, Tailwind config, and tsconfig paths
npx shadcn@latest add toast tooltip dropdown-menu   # add any additional components as needed
```

The `@/*` path alias is configured in `tsconfig.json` and `vite.config.ts` is plain Vite (no extra alias plugin needed since Vite resolves `tsconfig` paths via `@vitejs/plugin-react` + native ESM resolution — if you add more aliases, also add them to `vite.config.ts`'s `resolve.alias`).

## PWA Details

- **Manifest**: `client/public/manifest.webmanifest` - name/short_name, standalone display, theme color, and SVG icon placeholders (192/512/maskable).
- **Service Worker**: `client/public/sw.js` (registered from `src/main.tsx`). It is plain JS placed in `public/` so Vite serves it unbundled at `/sw.js` without extra plugins.
  - **Precache**: app shell (`/`, `/index.html`, `/offline.html`, `/manifest.webmanifest`, icons) on install.
  - **Images** (meal/category thumbnails): **stale-while-revalidate** - instant from cache, refreshed in background.
  - **`/api/categories`**: **stale-while-revalidate**.
  - **`/api/search`, `/api/meal/:id`, `/api/filter`**: **network-first with cache fallback** - fresh when online, cached when offline.
  - **Navigations**: network-first, falling back to a cached page, then `/offline.html`.
  - **Versioning**: bump `CACHE_VERSION` in `sw.js` to invalidate old caches on the next activate.
- **Offline favorites**: stored in IndexedDB (`recipes-db` / `favorites` store) via `client/src/features/favorites/db.ts`. Fully usable offline (view, add from a cached detail page, remove).

### Testing offline behavior

1. Build and preview the client (service workers are most reliable on a built app):
   ```bash
   cd client
   npm run build
   npm run preview
   ```
2. Open the app, browse a few recipes and categories, and add some favorites (so the SW and IndexedDB are populated).
3. In Chrome DevTools → Application → Service Workers, check "Offline" (or use the Network tab's offline throttling).
4. Reload:
   - Previously visited pages and cached images should still render.
   - `/favorites` should show your saved favorites.
   - Navigating to an uncached route shows `/offline.html`.
   - A toast indicates you're offline.

## Build & Deploy Suggestions

**Server** (Render, Railway, Fly.io, etc.):
```bash
cd server
npm install
npm run build
npm start
```
Set `MEALDB_API_BASE`, `MEALDB_API_KEY`, `PORT`, and `CLIENT_ORIGIN` (your deployed client URL) as environment variables.

**Client** (Netlify, Vercel, Cloudflare Pages):
```bash
cd client
npm install
npm run build
```
Deploy the `client/dist` directory. Configure a redirect/proxy from `/api/*` to your deployed server URL (e.g. Netlify `_redirects` or `vercel.json` rewrites), since the client only ever calls relative `/api/*` paths.

## Post-Generation Checklist

- [ ] `cd server && npm install && cp .env.example .env`
- [ ] `cd client && npm install`
- [ ] Replace placeholder SVG icons in `client/public/icons/` with branded PNG/SVG icons (192x192, 512x512, and a maskable 512x512).
- [ ] Optionally run `npx shadcn@latest init` / `add` in `client/` to pull in additional official shadcn components.
- [ ] Update `CLIENT_ORIGIN` and proxy/rewrite rules for your production domains.
- [ ] Bump `CACHE_VERSION` in `client/public/sw.js` whenever you change precached assets or caching strategy.
- [ ] Run `npm run build` in both `server/` and `client/` to verify production builds.
