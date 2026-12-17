# @anexgate/api

NestJS API of anexgate.com: captcha, the site's forms, mail notifications, SQLite storage and an
admin export. See the [README](../README.md) for running it and [docs/AUDIT.md](../docs/AUDIT.md)
for what changed from the live site.

| Folder | |
| --- | --- |
| `src/config/` | Environment variables, validated at startup (`.env.example` lists them) |
| `src/captcha/` | `GET /api/captcha`: SVG captcha, single use, in memory |
| `src/forms/` | `POST /api/contact`, `/support-requests`, `/partner-applications`, `/downloads` |
| `src/database/` | `submissions` table in SQLite (`node:sqlite`) |
| `src/notifications/` | Mails to the team (`@nestjs/mail`: files in development, SMTP/Resend in production) |
| `src/admin/` | `GET /api/admin/submissions` and `/export.csv`, protected by `x-api-key` |
| `src/health/` | `GET /api/health` |

The form schemas come from `@anexgate/contracts`, shared with the web app. The captcha store is
in memory: run a single API instance, or move it to a shared store before scaling out.

```sh
npm run start:dev     # watch mode, port 4010
npm test              # unit tests
npm run test:e2e      # end-to-end tests (in-memory SQLite and mailbox)
```
