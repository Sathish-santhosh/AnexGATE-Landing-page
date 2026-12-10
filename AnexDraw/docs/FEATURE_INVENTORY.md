# Feature Inventory

| # | Feature | Original Java Location | Description |
|---|---|---|---|
| 1 | Static Webapp Serving | `web.xml` (`welcome-file-list`, `mime-mapping`) | Serves `src/main/webapp/` static files (`index.html`, `.css`, `.mjs`, `.manifest`, etc.). |
| 2 | OAuth2 State & CSRF Protection | `AbsAuth.java` (`getState=1`, `isCachedState`) | Generates 256-bit base32 state tokens cached for 600s + `auth-state` HttpOnly cookie. |
| 3 | OAuth2 Code Exchange & Refresh | `AbsAuth.java` (`contactOAuthServer`, `doLogout=1`) | Exchanges `code` or `refresh_token` with OAuth provider, sets `auth-token<clientId>` HttpOnly cookie, supports `codeRelay` and `X-Auth-Code-Exchange`. |
| 4 | Google Drive OAuth2 | `GoogleAuth.java`, `GoogleAuthServlet.java` | `/google` endpoint with multi-account `userId:token` cookie storage and `driveLoader.js` / `onGoogleDriveCallback`. |
| 5 | Microsoft OneDrive OAuth2 | `MSGraphAuth.java`, `MSGraphAuthServlet.java` | `/microsoft` endpoint with optional tenant ID, `onOneDriveCallback`, and `office.js` fallback. |
| 6 | Dropbox OAuth2 | `DropboxAuth.java`, `DropboxAuthServlet.java` | `/dropbox` endpoint with `onDropboxCallback`. |
| 7 | GitHub OAuth2 | `GitHubAuth.java`, `GitHubAuthServlet.java` | `/github2` endpoint with `onGitHubCallback` and custom `github_auth_url` support. |
| 8 | GitLab OAuth2 | `GitlabAuth.java`, `GitlabAuthServlet.java` | `/gitlab` endpoint with `onGitLabCallback` and custom `gitlab_auth_url` support. |
| 9 | SSRF-Safe URL Proxy | `ProxyServlet.java`, `Utils.java` | `/proxy?url=...&base64=1` gated by `ENABLE_DRAWIO_PROXY=1`, IP/DNS pinning, max 6 redirects, 20 MB limit, CORS headers. |
| 10 | Export Reverse Proxy | `ExportProxyServlet.java` | `/export` and `/service/*` forwarding GET/POST to `EXPORT_URL` with path-traversal protection, 120s deadline, 100 MB limit. |
| 11 | Embed JS & Stencil Loader | `EmbedServlet2.java` | `/embed2.js?s=...&fetch=...&dev=1&stats` dynamic script generation, stencil caching, SSRF-safe URL pre-fetch, `304 Not Modified`. |
| 12 | Client Error Logging | `LogServlet.java` | `/log` GET/POST logging with `ignoreFilters` / `warningFilters` and 1x1 GIF response. |
| 13 | Imgur Redirect | `ImgurRedirectServlet.java` | `/i/*` 307 redirect to `app.diagrams.net` with Imgur PNG URL. |
| 14 | Well-Known Endpoint | `WellKnownServlet.java` | `/.well-known/microsoft-identity-association.json` static JSON serving. |
