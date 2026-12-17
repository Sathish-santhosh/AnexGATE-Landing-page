# @anexgate/web

Next.js site of anexgate.com. See the [README](../README.md) for running it and
[docs/AUDIT.md](../docs/AUDIT.md) for what changed from the live site.

| Folder | |
| --- | --- |
| `src/app/` | One folder per URL; `page.tsx` (generated from the live page) and `page.styles.ts` (its own CSS) |
| `src/components/layout/` | Top bar, header and menus, footer, call-back popup, back-to-top, analytics |
| `src/components/home/` | Hero slider and customer logo carousel |
| `src/components/forms/`, `media/` | Forms, datasheet and case-study grids, download popup |
| `src/config/` | Site details (`site.ts`), menus (`navigation.ts`), page titles (`legacy-routes.json`) |
| `src/styles/` | The live site's stylesheets (`legacy/`, `vendor/`, `legacy-inline.css`) and `site.css` |
| `public/` | Images, PDFs, videos and fonts, at the same paths as on the live site |

`/api/*` is forwarded to the NestJS API (`API_URL`).
