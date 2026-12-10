# Migration Progress

| Feature | Original Java Location | New JS/TS Location | Impl Status | Test Status | Remaining Issues |
|---|---|---|---|---|---|
| Static Webapp Serving | `WEB-INF/web.xml` | `src/app.ts` | NOT STARTED | NOT STARTED | None |
| Core Utils & SSRF Protection | `Utils.java`, `Constants.java`, `mxBase64.java` | `src/utils.ts`, `src/constants.ts` | NOT STARTED | NOT STARTED | None |
| Cache & Secrets | `CacheFacade.java`, `SecretFacade.java` | `src/cache.ts`, `src/secrets.ts` | NOT STARTED | NOT STARTED | None |
| OAuth2 Base (`AbsAuth`) | `AbsAuth.java`, `AbsComm.java`, `ServletComm.java` | `src/auth/absAuth.ts` | NOT STARTED | NOT STARTED | None |
| Google OAuth2 (`/google`) | `GoogleAuth.java`, `GoogleAuthServlet.java` | `src/auth/googleAuth.ts` | NOT STARTED | NOT STARTED | None |
| MS Graph OAuth2 (`/microsoft`) | `MSGraphAuth.java`, `MSGraphAuthServlet.java` | `src/auth/msgraphAuth.ts` | NOT STARTED | NOT STARTED | None |
| Dropbox OAuth2 (`/dropbox`) | `DropboxAuth.java`, `DropboxAuthServlet.java` | `src/auth/dropboxAuth.ts` | NOT STARTED | NOT STARTED | None |
| GitHub OAuth2 (`/github2`) | `GitHubAuth.java`, `GitHubAuthServlet.java` | `src/auth/githubAuth.ts` | NOT STARTED | NOT STARTED | None |
| GitLab OAuth2 (`/gitlab`) | `GitlabAuth.java`, `GitlabAuthServlet.java` | `src/auth/gitlabAuth.ts` | NOT STARTED | NOT STARTED | None |
| URL Proxy (`/proxy`) | `ProxyServlet.java` | `src/routes/proxy.ts` | NOT STARTED | NOT STARTED | None |
| Export Proxy (`/export`, `/service/*`) | `ExportProxyServlet.java` | `src/routes/exportProxy.ts` | NOT STARTED | NOT STARTED | None |
| Embed JS (`/embed2.js`) | `EmbedServlet2.java` | `src/routes/embed2.ts` | NOT STARTED | NOT STARTED | None |
| Client Logging (`/log`) | `LogServlet.java` | `src/routes/log.ts` | NOT STARTED | NOT STARTED | None |
| Imgur Redirect (`/i/*`) | `ImgurRedirectServlet.java` | `src/routes/imgurRedirect.ts` | NOT STARTED | NOT STARTED | None |
| Well-Known (`/.well-known/...`) | `WellKnownServlet.java` | `src/routes/wellKnown.ts` | NOT STARTED | NOT STARTED | None |
