# API Documentation

All endpoints are mapped from `src/main/webapp/WEB-INF/web.xml`:

| Method | Path | Servlet | Query / Body / Headers | Response |
|---|---|---|---|---|
| `GET` | `/google` | `GoogleAuthServlet` | `getState=1`, `code`, `error`, `state`, `refresh_token`, `userId`, `doLogout=1`, `X-Auth-Code-Exchange: 1` | `text/plain` (state), `text/html` (callback script), `application/json` (token), or `302` redirect |
| `GET` | `/microsoft` | `MSGraphAuthServlet` | Same as above (except `userId`) | Same as above |
| `GET` | `/dropbox` | `DropboxAuthServlet` | Same as above | Same as above |
| `GET` | `/github2` | `GitHubAuthServlet` | Same as above | Same as above |
| `GET` | `/gitlab` | `GitlabAuthServlet` | Same as above | Same as above |
| `GET` | `/proxy` | `ProxyServlet` | `url=<target>`, `base64=1`, `Referer`, `User-Agent`, `Authorization` | `200` `application/octet-stream` (or base64), `400`, `404` |
| `GET`, `POST` | `/export`, `/service/*` | `ExportProxyServlet` | Any path/query/headers/body | Proxied response from `EXPORT_URL` (max 100 MB), `413`, `500` |
| `GET` | `/embed2.js` | `EmbedServlet2` | `s=<stencils>`, `fetch=<url>` (repeatable), `dev=1`, `stats`, `If-Modified-Since` | `200` `application/javascript`, `304`, `200` HTML (`?stats`), `400`, `413` |
| `GET`, `POST` | `/log` | `LogServlet` | `msg`, `severity`, `v`, `stack`, `User-Agent` | `200` `image/gif` (1x1 transparent GIF) |
| `GET` | `/i/*` | `ImgurRedirectServlet` | Path `/i/<id>` | `307` `Location: https://app.diagrams.net/?...`, or `400` |
| `GET` | `/.well-known/microsoft-identity-association.json` | `WellKnownServlet` | None | `200` `application/json` or `404` |
