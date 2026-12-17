# anexgate.com: Next.js + NestJS

The public anexgate.com site, rebuilt from a full dump of the live site (December 2026):

| Part | What | Port |
| --- | --- | --- |
| `web/` | Next.js 16 (App Router, TypeScript): the 42 pages, statically generated | 3007 |
| `api/` | NestJS 12: captcha, the four forms, mail notifications, SQLite storage, admin export | 4010 |
| `packages/contracts/` | Shared TypeScript: form schemas (Zod), datasheet and case-study catalog, API types | – |
| `tools/legacy-import/` | Scripts that turned the dump into `web/` (pages, CSS, assets) | – |

The pages keep the live site's markup, class names, CSS, images, texts and behaviour (sticky
header, mega menu, mobile menu, hero and logo carousels, scroll animations, call-back popup, back
to top). jQuery and the unused plugins are gone: the behaviour is in React components. What
changed and why is in [docs/AUDIT.md](docs/AUDIT.md).

## Requirements

- Node.js 22.13 or later (the API uses the built-in `node:sqlite`)
- npm 10+

## Run it

```sh
npm install
cp api/.env.example api/.env          # then edit: MAIL_TO, ADMIN_API_KEY, ...
cp web/.env.example web/.env.local    # optional: analytics IDs, site URL

npm run dev        # contracts (watch) + API (watch) + Next.js dev server
```

Open http://localhost:3007. The browser only talks to Next.js; `/api/*` is forwarded to the API
(`API_URL`, default `http://127.0.0.1:4010`). Swagger UI: http://localhost:4010/api/docs.

In development every notification mail is written to `api/var/mail/*.eml` instead of being sent.

### Production

```sh
npm run build      # contracts, API (dist/), web (.next/)
npm start          # node api/dist/main.js + next start
```

Set in `api/.env`: `NODE_ENV=production`, `MAIL_TRANSPORT=smtp` with `SMTP_URL` (or `resend`),
`MAIL_TO`, `ADMIN_API_KEY`, and `TRUST_PROXY` to match your reverse proxy. Set
`NEXT_PUBLIC_SITE_URL` (and the analytics IDs, if wanted) before `npm run build`, because they
are built into the pages.

### Docker and CI/CD

`Dockerfile` builds two images: `--target api` (port 4010) and `--target web` (port 3000).
The root `docker-compose.yml` runs them as `website-api` (internal only, SQLite and mail in the
`website_api_data` volume) and `website` (published on `WEBSITE_PORT`, default 3007). The
`website-checks` job in `.github/workflows/deploy.yml` runs `npm ci`, `typecheck`, `lint`, `test`
and `build` on every push to `test`; the deploy job waits for it.

`NEXT_PUBLIC_SITE_URL` (compose: `WEBSITE_SITE_URL`) also decides the HTTPS headers: with an
`https://` URL the site sends HSTS and `upgrade-insecure-requests`; with `http://` it does not,
so a plain-HTTP server still loads its CSS and images.

Put a reverse proxy (nginx, Caddy, a load balancer) in front of port 3007 for TLS. The API only
needs to be reachable from the Next.js server. Keep `api/var/` (the SQLite database) on a
persistent disk and back it up.

## Checks

```sh
npm run typecheck
npm run lint
npm test           # contracts unit tests, API unit tests, API end-to-end tests
```

On Windows, run the tests from a path with an upper-case drive letter (`C:\...`, not `c:\...`):
Vitest loads some modules twice with a lower-case drive letter and fails with
"Cannot read properties of undefined (reading 'config')".

## Forms and data

| Page | Form | API | Captcha |
| --- | --- | --- | --- |
| /support/contact/ | Enquiry | `POST /api/contact` | yes |
| /support/anexCare/, /support/renewal-request/ | AnexCare / renewal | `POST /api/support-requests` | no (as live) |
| /information/become-partner/ | Partner application | `POST /api/partner-applications` | no (as live) |
| /media/datasheets/…, /media/case-study/ | Download popup | `POST /api/downloads` | yes |

Each submission is validated with the same Zod schema in the browser and in the API, stored in
SQLite (`submissions` table) and mailed to `MAIL_TO` (or `MAIL_TO_SUPPORT`, `MAIL_TO_PARTNERS`,
`MAIL_TO_DOWNLOADS`). The forms are rate limited per IP.

Export what was submitted:

```sh
curl -H "x-api-key: $ADMIN_API_KEY" "http://localhost:4010/api/admin/submissions?type=contact&limit=50"
curl -H "x-api-key: $ADMIN_API_KEY" -o submissions.csv "http://localhost:4010/api/admin/submissions/export.csv"
```

`type` is one of `contact`, `support`, `partner`, `download`.

## Editing content

- A page's content is in `web/src/app/<route>/page.tsx`, its page-specific CSS in
  `page.styles.ts` next to it. The header, footer, top bar and popups are in
  `web/src/components/layout/`; menus in `web/src/config/navigation.ts`; phone numbers, emails,
  address and social links in `web/src/config/site.ts`.
- Datasheets and case studies: `packages/contracts/src/catalog.data.ts` (the PDFs and images live
  in `web/public/uploaded/`). The API only allows downloads of files listed there.
- The stylesheets copied from the live site are in `web/src/styles/` (`legacy/style.css`,
  `legacy-inline.css`, `vendor/`). Additions for the rebuild are in `site.css`.

`npm run import:legacy` regenerates the pages, styles, assets and catalog from the dump in
`../../site-dump/anexgate.com`. It **overwrites** `web/src/app/**/page.tsx`, so only run it to
start over, not after editing pages by hand.

## Telemetry (optional)

The API includes the NestJS Observe module, inactive until connected. To connect it, run
`npx @nestjs/observe link` in `api/`, which writes the keys into `api/.env`.
