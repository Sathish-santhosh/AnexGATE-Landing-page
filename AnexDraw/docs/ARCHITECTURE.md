# Architecture

## 1. Original Java Architecture
- **Pattern**: Thin Servlet 3.1 HTTP layer (`HttpServlet`) over a static frontend (`src/main/webapp/`).
- **State**: Stateless except for an in-memory TTL cache (`CacheFacade` -> Ehcache 300s) for OAuth2 CSRF state tokens, and an in-memory `HashMap` in `EmbedServlet2` for cached stencil XML/JS strings.
- **Security**:
  - HttpOnly, SameSite=None, Secure cookies for OAuth state and refresh tokens.
  - SSRF protection in `Utils.validatedAddress()` + `Utils.openPinnedConnection()` (blocks private, loopback, link-local, CGNAT, ULA IPv6, and IPv6 transition addresses; pins resolved IP to prevent DNS-rebinding TOCTOU).
  - Path-traversal protection in `ExportProxyServlet.containsTraversal()` and `EmbedServlet2`.

## 2. Target Node.js / TypeScript Architecture
- **Runtime**: Node.js (v18+ / v20+) with TypeScript.
- **Framework**: **Express.js** (lightweight, direct 1:1 mapping to Servlet routes and middleware).
- **Static Assets**: `express.static` serving `src/main/webapp/` (or configured `WEBAPP_DIR`).
- **Caching**: In-memory TTL cache (`Map` with expiration timestamps, matching Ehcache 300s TTL) + optional Redis/Memcached if `DRAWIO_MEMCACHED_ENDPOINT` is set.
- **HTTP Client**: Native `fetch` / `http` / `https` / `undici` with custom DNS lookup pinning for SSRF protection.
- **Testing**: **Vitest** + **Supertest** for unit and integration testing of every endpoint.
