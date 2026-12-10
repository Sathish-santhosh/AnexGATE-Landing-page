# Project Analysis: `drawio-dev` (Java to JavaScript/TypeScript Migration)

## 1. Overview
`drawio-dev` is the web application repository for **draw.io (diagrams.net)**.
- **Frontend (`src/main/webapp/`)**: Already implemented in JavaScript, HTML, and CSS (mxGraph / draw.io client, stencils, shapes, static assets).
- **Backend (`src/main/server/java/com/mxgraph/online/`)**: A lightweight Java Servlet 3.1 backend (24 `.java` files, ~4,700 lines) originally targeting Google App Engine (GAE) / standard Servlet containers (Tomcat/Jetty) via `WEB-INF/web.xml` and Ant (`etc/build/build.xml`).

## 2. Java Source Files & Responsibilities

| File | Lines | Responsibility |
|---|---|---|
| `AbsComm.java` | 43 | Abstract HTTP request/response interface (cookies, params, headers, status, redirect, body). |
| `ServletComm.java` | 114 | `HttpServletRequest` / `HttpServletResponse` default implementation of `AbsComm`. |
| `AbsAuth.java` | 679 | Base OAuth2 servlet: `getState=1` CSRF state generation, `code` exchange, `codeRelay` / `codeExchange` for cross-site iframes, `refresh_token` cookie management, `doLogout=1`, and OAuth server communication. |
| `GoogleAuth.java` / `GoogleAuthServlet.java` | 211 / 22 | Google Drive OAuth2 (`/google`), multi-user refresh token cookie (`userId:token` separated by `/:::/`), `userinfo` lookup, `driveLoader.js` / `onGoogleDriveCallback`. |
| `MSGraphAuth.java` / `MSGraphAuthServlet.java` | 84 / 23 | Microsoft OneDrive / MS Graph OAuth2 (`/microsoft`), optional `msgraph_tenant_id`, `onOneDriveCallback` + `office.js` fallback. |
| `DropboxAuth.java` / `DropboxAuthServlet.java` | 65 / 23 | Dropbox OAuth2 (`/dropbox`), `withRedirectUrlInRefresh = false`, `onDropboxCallback`. |
| `GitHubAuth.java` / `GitHubAuthServlet.java` | 76 / 23 | GitHub OAuth2 (`/github2`), `withRedirectUrl = false`, `Accept: application/json`, `onGitHubCallback`. |
| `GitlabAuth.java` / `GitlabAuthServlet.java` | 74 / 23 | GitLab OAuth2 (`/gitlab`), `onGitLabCallback`. |
| `ProxyServlet.java` | 323 | SSRF-protected CORS proxy (`/proxy`) gated by `ENABLE_DRAWIO_PROXY=1`, redirect following (max 6), `base64=1` encoding, content-type/size checks. |
| `ExportProxyServlet.java` | 278 | Reverse proxy (`/export`, `/service/*`) to `EXPORT_URL` with path-traversal protection, 120s total deadline, and 100 MB response limit. |
| `EmbedServlet2.java` | 542 | Dynamic JS generator (`/embed2.js`) for embedded diagrams: `?s=` stencil/shape loader, `?fetch=` SSRF-safe URL pre-fetcher, `?dev=1`, `?stats`, `304 Not Modified`. |
| `LogServlet.java` | 159 | Client-side error/event logger (`/log`) returning a 1x1 GIF, with known-error filtering (`ignoreFilters`, `warningFilters`, MSIE 8.0). |
| `ImgurRedirectServlet.java` | 53 | Legacy redirect (`/i/*`) to `https://app.diagrams.net/?...&url=http://i.imgur.com/<id>.png`. |
| `WellKnownServlet.java` | 78 | Serves `/well-known/microsoft-identity-association.json` as `application/json`. |
| `CacheFacade.java` | 82 | JCache wrapper using Ehcache 3.8.1 (default) or Memcached (`DRAWIO_MEMCACHED_ENDPOINT`), 300s TTL. |
| `SecretFacade.java` | 31 | Reads OAuth client IDs/secrets from `WEB-INF/<key>`. |
| `Utils.java` | 1089 | SSRF IP/DNS validation, pinned connections, HTTP timeouts/deadlines, stream copy with 20 MB limit, `checkStreamContent`, `inflate`/`deflate`, `encodeURIComponent`, `generateToken`. |
| `mxBase64.java` | 616 | Base64 encoding/decoding utility. |
| `Constants.java` | 26 | `MAX_REQUEST_SIZE` (50 MB), `MAX_AREA` (10000x10000), `IMAGE_DOMAIN`. |

## 3. Dependencies (`WEB-INF/lib`)
- `servlet-api.jar` (Servlet 3.1)
- `gson-2.8.9.jar` (JSON serialization/parsing)
- `ehcache-3.8.1.jar` & `cache-api-1.1.1.jar` (JCache in-memory TTL cache)
- `httpclient-4.5.13.jar` & `httpcore-4.4.13.jar`
- `commons-codec-1.15.jar`, `commons-lang3-3.20.0.jar`, `commons-text-1.10.0.jar`, `commons-logging-1.2.jar`, `slf4j-api-1.7.25.jar`

## 4. Configuration & Environment Variables
- `ENABLE_DRAWIO_PROXY`: `"1"` enables `/proxy`.
- `EXPORT_URL`: Target URL for `/export` and `/service/*`.
- `DRAWIO_USE_HTTP`: `"1"` allows `http://` redirect URIs and non-Secure cookies.
- `DRAWIO_MEMCACHED_ENDPOINT`: Optional Memcached endpoint for `CacheFacade`.
- `WEB-INF/*_client_id`, `WEB-INF/*_client_secret`, `WEB-INF/msgraph_tenant_id`, `WEB-INF/github_auth_url`, `WEB-INF/gitlab_auth_url`.
