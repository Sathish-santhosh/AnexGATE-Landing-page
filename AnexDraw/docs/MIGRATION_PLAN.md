# Migration Plan

## Phase 1: Complete Project Analysis (Done)
- Analyzed all 24 Java files, `web.xml`, `appengine-web.xml`, and `WEB-INF/lib`.
- Produced `PROJECT_ANALYSIS.md`, `FEATURE_INVENTORY.md`, `ARCHITECTURE.md`, `DATABASE_ANALYSIS.md`, `API_DOCUMENTATION.md`, and `MIGRATION_PLAN.md`.

## Phase 2 & 3: Feature Mapping & Technology Selection
- **Target directory**: `c:\Workspace\AnexGATE\drawio-js` (leaving `c:\Workspace\AnexGATE\drawio-dev` completely untouched).
- **Stack**: Node.js + TypeScript + Express.js + Vitest + Supertest.
- **Static Frontend**: Serve `../drawio-dev/src/main/webapp` (or configurable `WEBAPP_DIR`) directly via `express.static`, preserving 100% of the existing JS/HTML/CSS frontend.

## Phase 4: Implementation Order
1. Project scaffolding (`package.json`, `tsconfig.json`, `vitest.config.ts`, `.env.example`).
2. Core utilities: `constants.ts`, `cache.ts` (`CacheFacade`), `secrets.ts` (`SecretFacade`), `utils.ts` (SSRF validation, pinned HTTP requests, timeouts/deadlines, `encodeURIComponent`, `checkStreamContent`, `inflate`/`deflate`).
3. Simple servlets: `log.ts` (`/log`), `imgurRedirect.ts` (`/i/*`), `wellKnown.ts` (`/.well-known/microsoft-identity-association.json`).
4. Proxy servlets: `proxy.ts` (`/proxy`), `exportProxy.ts` (`/export`, `/service/*`).
5. Embed servlet: `embed2.ts` (`/embed2.js`).
6. OAuth2 framework & providers: `absAuth.ts`, `googleAuth.ts`, `msgraphAuth.ts`, `dropboxAuth.ts`, `githubAuth.ts`, `gitlabAuth.ts`.
7. Express app wiring (`app.ts`, `server.ts`).

## Phase 5 & 6: Testing & Validation
- Write automated Vitest + Supertest tests for every endpoint, SSRF rule, OAuth state/exchange/refresh/logout flow, path traversal check, and log filtering.
- Maintain `MIGRATION_PROGRESS.md` with statuses (`NOT STARTED` -> `IN PROGRESS` -> `IMPLEMENTED` -> `TESTING` -> `VERIFIED`).
