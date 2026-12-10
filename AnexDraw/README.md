# drawio-js (NestJS + TypeScript)

Complete, standalone NestJS + TypeScript migration of the `drawio-dev` Java Servlet backend, serving the full draw.io web application (`./webapp/`).

## Quick Start

```powershell
npm install
copy .env.example .env
npm run dev
```

Open `http://localhost:8080` in your browser.

## Scripts

- `npm run dev` — Start NestJS server in watch mode (`src/main.ts`)
- `npm run build` — Compile TypeScript (`dist/`)
- `npm start` — Run compiled production server (`node dist/main.js`)
- `npm test` — Run Vitest + Supertest suite

## Architecture & Request Flow

1. **Static UI (`./webapp/`)**: Served directly by NestJS/Express (`src/main.ts`) at `/` (`index.html`, JS, CSS, stencils, shapes).
2. **OAuth2 (`src/controllers/auth.controller.ts` -> `src/auth/*`)**: Handles `/google`, `/microsoft`, `/dropbox`, `/github2`, `/gitlab` (CSRF state caching via `TtlCache`, `HttpOnly` refresh token cookies, `codeRelay` / `codeExchange`).
3. **Proxies (`src/controllers/proxy.controller.ts` -> `src/routes/*`)**:
   - `/proxy`: SSRF-protected URL proxy (`ENABLE_DRAWIO_PROXY=1`).
   - `/export`, `/service/*`: Reverse proxy to `EXPORT_URL` with path-traversal protection.
4. **Utilities (`src/controllers/utility.controller.ts` -> `src/routes/*`)**:
   - `/embed2.js`: Dynamic stencil/shape loader & URL pre-fetcher.
   - `/log`: Client-side error logger returning a 1x1 GIF.
   - `/i/*`: Imgur redirect.
   - `/.well-known/*`: Microsoft identity association JSON.

## Optional Next.js Integration

If you ever want to embed this inside a Next.js app (like `Landing page`), point an `<iframe>` to `http://localhost:8080/index.html` and add `rewrites()` in `next.config.ts` forwarding `/google`, `/microsoft`, `/dropbox`, `/github2`, `/gitlab`, `/proxy`, `/export`, `/service/:path*`, `/embed2.js`, `/log`, `/i/:path*`, and `/.well-known/:path*` to `http://localhost:8080`.
