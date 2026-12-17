# AnexGATE Platform Monorepo

Unified repository containing the **AnexGATE** corporate cybersecurity & networking web platform alongside **AnexDRAW**, a standalone enterprise network diagramming and learning studio.

> Engineered for **AnexGATE** ([anexgate.com](https://anexgate.com/)) under **Smile Security & Surveillance Pvt. Ltd. (SSSPL)**.

---

## Applications Overview

| Application | Directory | Tech Stack | Default Port | Purpose |
|---|---|---|---|---|
| **AnexGATE Web Platform** | [`Landing page/`](./Landing%20page/) | Next.js 13 (App Router), React 18, TypeScript (Strict), Tailwind CSS, Three.js / React Three Fiber, GSAP, Lenis, Lucide React | `3000` | Official enterprise corporate site, verified product/solution/industry catalog, SSSPL ecosystem hub & interactive **Learning Lab** |
| **AnexDRAW Studio** | [`AnexDraw/`](./AnexDraw/) | NestJS 10, TypeScript 5, Express, Swagger OpenAPI, Vanilla JS Canvas Studio, Vitest | `4000` | Dark-first network & architecture diagramming platform with 197 templates, animated packet flow, walkthrough/quiz modes, CIDR/topology tools, diagram storage API & print spooling |
| **AnexGATE.com Website** | [`Website/`](./Website/) | npm workspaces: Next.js 16 (`web/`), NestJS 12 form API (`api/`, SQLite via `node:sqlite`), shared Zod contracts (`packages/contracts/`); Node 22 | `3007` (API `4010`, internal) | Rebuild of anexgate.com: 42 statically generated pages, product flow diagrams, captcha-protected enquiry/support/partner/download forms |

---

## Core Features

### 1. AnexGATE Enterprise Website & Learning Lab (`Landing page/`)
- **Enterprise Navigation & Architecture:** `Home`, `Platform`, `Solutions`, `Industries`, `Briefs & Docs`, `Who We Are`, direct `Learning Lab` link (launching standalone **AnexDRAW** on port `4000`), plus `Collaborate With Us` CTA, keyboard `Escape`/ARIA support, global **Lenis** smooth scrolling, and **ScrollToTop** progress trigger.
- **Interactive Cybersecurity Homepage Experience:**
  - Animated HTML5 network constellation backdrop (`HeroCanvasBg`) paired with an interactive hardware/flow appliance card (`HeroRightVisual`), GSAP ScrollTrigger transitions, and 3D flip cards.
  - Interactive **Core Capabilities** pipeline switcher, filterable **Product Portfolio**, **9-Industry** live sector selector, 4-state **Network Intelligence Visualizer**, **SSSPL Group Ecosystem** (`SSSPL`, `AnexSECURE`, `AnexTECH`, `AnexVM` presented cleanly internally without external redirects), and connected optical **SectionBridge** dividers.
- **Verified Product Portfolio (`/products/[slug]`):**
  - **Unified Security Gateway (USG / AG Series):** `AG25` through `AG5000 Plus`
  - **ACE SD-WAN Router Series:** `ACE Classic`, `Pro`, `Advanced`, `Pro Gigabit`, LTE SIM & `AWP` variants
  - **VPN Concentrators:** `VPN 10` through `VPN 500`
  - **Cloud & Access Modules:** `AnexConnect` NMS, `AnexHub` (Zero-Touch Deployment), `AnexShield` (Web Security), `AnexSPOT` (Captive Portal AAA), plus Industrial OT/SCADA Defense.
- **13 Verified Solutions (`/solutions/[slug]`) & 9 Industry Verticals (`/industries/[slug]`):**
  - Secure Branch Connectivity, SD-WAN, UTM, Secure Remote Access, VPN Connectivity, SASE, Zero-Touch Deployment, Centralised Network Management, IoT/OT/SCADA Security, Hospitality Guest Wi-Fi, Network Monitoring, AI-Powered DLP, Malware Analysis.
  - Banking & Finance, Education, Healthcare, Hospitality, Retail, Manufacturing & OT, Government, Logistics & Warehousing, Enterprise & Corporate.
- **Interactive AnexGATE Learning Lab (`/learning-lab`):**
  - **Device & Educational PCB Explorer:** 15 core networking devices paired with an illustrative rotatable/zoomable 15-component PCB schematic (CPU, RAM, Flash, Switch ASIC, Ethernet PHY, Magnetics, RJ45, SFP, PMIC, Inductors, Capacitors, Resistors, RF/SMA, Heat Sink, UART/Debug).
  - **Browser Network Topology Simulator:** Drag-and-drop nodes, wire port links, edit IPs/CIDR/gateways/zones, load troubleshooting challenges, and run live BFS/subnet/firewall packet trace diagnostics.
  - **Practical Labs & Learning Paths:** Live IPv4 subnetting calculator, Switch VLAN isolation workbench, Firewall rule-precedence validator, 12 curriculum categories, and 6 structured paths with `localStorage` quiz tracking.
- **SEO & Governance:** Dynamic `sitemap.xml`, `robots.txt`, JSON-LD `Organization` schema, Privacy Policy, Terms & Conditions, and Error Boundaries.

### 2. AnexDRAW Studio (`AnexDraw/`)
- **Liquid Glass Cyber Dark Theme & Flow Studio:**
  - Edge flow speed (`Slow`, `Normal`, `Fast`), animation styles (`Dash`, `Dot`, `Ring`), and clean line-label cutouts without white box artifacts.
  - **Dark Style Toggle:** Converts selected/light shapes to Cyber Dark and flips dynamically to **`↩ Restore Original`** to revert cells back to their exact prior style.
  - **Student & Engineering Utilities (`AnexStudio`):** Step-by-Step Packet Walkthrough, Quiz Mode (`? [n]` click-to-reveal + score tracker), IPv4 CIDR/Ports calculator, Quick Text-to-Topology generator, collapsible `mxOutline` Minimap, `localStorage` autosave/recovery, and Dark PNG/SVG export.
- **197 Categorized Templates (`#anexdraw-practice-menu`):**
  - 7 smart builders (`Blank`, `Draw From Text`, `Mermaid`, `PlantUML`, `CSV`, `SQL`, `Auto Topology`), 12 cross-domain department workflows (AI/ML, Cyber SOC, IoT/MQTT, VLSI RTL-to-GDSII, ROS2, Web3, EV BMS, Healthcare FHIR, LMS/Exam, FinTech UPI, WMS, HR ATS), 23 networking `.anexdraw` topologies, and 155 built-in templates—complete with a floating hover preview card.
- **Print & Server Persistence APIs:**
  - `GET/POST/DELETE /api/diagrams` for persisting & sharing diagrams (`/?diagram=<id>`) into `DIAGRAMS_DATA_DIR`.
  - `GET /api/printers` & `POST /api/printers/print` for Windows printer discovery/direct spooling alongside cross-platform Browser/PDF print preview.
  - Interactive Swagger / OpenAPI docs available at `/docs` and `/docs-json`.

### 3. AnexGATE.com Website (`Website/`)
- **`web/`:** Next.js site on port `3007`; `/api/*` is rewritten to the NestJS API, so browsers only talk to the site.
- **`api/`:** NestJS form API on port `4010`: captcha, contact / support / partner / download forms, SQLite storage in `api/var/`, mail notifications, admin CSV export.
- **`packages/contracts/`:** Zod schemas shared by the browser and the API.
- Details, production settings and checks: [`Website/README.md`](./Website/README.md).

---

## Repository Structure

```text
AnexGATE/
├── Landing page/                         # Next.js 13 Platform & Learning Lab (port 3000)
│   ├── src/
│   │   ├── app/                          # App Router pages, sitemap, error boundaries, policies
│   │   ├── components/                   # Navigation, Hero 3D, Learning Lab, Studio UI
│   │   └── data/                         # Verified products, solutions, industries, ecosystem & lab datasets
│   ├── public/                           # Logos, robots.txt & static embeddable assets
│   ├── ANEXGATE_BRAND_RESEARCH.md        # Fact-checked brand & group ecosystem audit
│   ├── COMPETITOR_ANALYSIS.md            # Enterprise UX benchmark vs global vendors
│   ├── ANIMATION_AND_UI_LICENSES.md      # OSS & commercial license audit
│   ├── DESIGN_SYSTEM.md                  # Color tokens, typography & motion rules
│   ├── WEBSITE_INFORMATION_ARCHITECTURE.md
│   ├── RESPONSIVE_AND_QA_REPORT.md       # 9-viewport Chromium CDP verification report
│   ├── Dockerfile
│   ├── .dockerignore
│   └── .env.example
├── AnexDraw/                             # Standalone NestJS + Webapp Studio (port 4000)
│   ├── src/                              # NestJS controllers, services, auth & print/diagram APIs
│   ├── webapp/                           # Frontend editor, samples (.anexdraw), templates & custom JS modules
│   ├── tests/                            # Vitest + Supertest suite (16 passing tests)
│   ├── docs/                             # API & architecture documentation
│   ├── Dockerfile
│   ├── .dockerignore
│   └── .env.example
├── Website/                              # anexgate.com: Next.js web (port 3007) + NestJS form API (4010)
│   ├── web/  api/  packages/contracts/
│   ├── Dockerfile                        # Targets: api, web
│   └── .dockerignore
├── .github/workflows/deploy.yml          # CI checks + self-hosted deploy on push to test
├── docker-compose.yml                    # Production multi-container setup
├── .env.example                          # Compose host port configuration
├── .gitignore                            # Excludes node_modules, .next, dist, .env, runtime data/
└── README.md
```

---

## Branching & Deployment Strategy

This repository uses a strict 3-branch deployment flow:

| Branch | Role | Deployment Target |
|---|---|---|
| **`dev`** | Feature Development | Active development branches & new UI/API features |
| **`test`** | Local & Staging Verification | Local Docker testing & QA verification prior to release |
| **`main`** | Production Release | Production builds & live deployments |

### CI/CD (`.github/workflows/deploy.yml`)

Every push to `test` runs three check jobs in parallel on GitHub-hosted runners:

| Job | Directory | Node | Steps |
|---|---|---|---|
| `landing-page-checks` | `Landing-page/` | 20 | `npm ci`, `tsc --noEmit`, `npm run lint`, `npm run build` |
| `anexdraw-checks` | `AnexDraw/` | 20 | `npm ci`, `npm run build`, `npm test` |
| `website-checks` | `Website/` | 22 | `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` |

When all three pass, `deploy` runs on the self-hosted runner: it resets `~/landing-page` to `origin/test` and runs `docker compose up -d --build`, which (re)starts `landing-page` (3005), `anexdraw` (3006), `website` (3007) and `website-api` (internal 4010).

### Promoting Changes Across Branches

```bash
# 1. Start feature work on dev
git checkout dev
git pull origin dev
# ... commit changes on dev ...
git push origin dev

# 2. Merge dev -> test for local Docker / QA verification
git checkout test
git merge dev
git push origin test

# 3. Promote verified test -> main for production deployment
git checkout main
git merge test
git push origin main
```

---

## Quick Start With Docker Compose

Run both applications cleanly in production containers:

```bash
cp .env.example .env
docker compose up --build -d
```

- **AnexGATE Website & Learning Lab:** `http://localhost:3000`
- **AnexDRAW Studio:** `http://localhost:4000`
- **AnexDRAW Swagger API Docs:** `http://localhost:4000/docs`
- **AnexGATE.com Website:** `http://localhost:3007` (form API `website-api:4010` is reachable only inside the compose network)

Stop containers:

```bash
docker compose down
```

> **Platform Note on Printing:** Direct Windows printer discovery & spooling (`GET /api/printers`, `POST /api/printers/print`) uses Windows `.NET PrintDocument` when running natively on Windows. Inside Linux Docker containers, `AnexDRAW` safely returns an empty system printer list and uses Browser / PDF Print preview.

---

## Local Development (Without Docker)

### Prerequisites
- **Node.js** `20+`
- **npm** `10+`
- **Git**

### 1. Run `Landing page/` (`http://localhost:3000`)

```bash
cd "Landing page"
npm install
npm run dev
```

Verify TypeScript & production build:

```bash
npx tsc --noEmit
npm run build
npm run start
```

### 2. Run `AnexDraw/` (`http://localhost:4000`)

```bash
cd AnexDraw
cp .env.example .env
npm install
npm run build
npm start
```

Run automated Vitest suite (`tests/netlab.test.ts` & `tests/server.test.ts`):

```bash
npm test
```

### 3. Run `Website/` (`http://localhost:3007`)

Needs Node.js 22.13 or newer.

```bash
cd Website
npm install
npm run dev        # contracts (watch), API on 4010, web on 3007
```

Checks (same as the `website-checks` CI job):

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

---

## Key Environment Variables

- **Root (`docker-compose.yml`):** `LANDING_PORT` (`3000`), `ANEXDRAW_PORT` (`4000`), `WEBSITE_PORT` (`3007`), `WEBSITE_SITE_URL` (`http://localhost:3007`; an `https://` URL also turns on HSTS and upgrade-insecure-requests), `WEBSITE_MAIL_TRANSPORT` (`file`), `WEBSITE_SMTP_URL`, `WEBSITE_MAIL_TO`, `WEBSITE_ADMIN_API_KEY`
- **`Website/api/.env`, `Website/web/.env.local`:** see `Website/api/.env.example` and `Website/web/.env.example`
- **`AnexDraw/.env`:** `PORT` (`4000`), `WEBAPP_DIR` (`./webapp`), `DIAGRAMS_DATA_DIR` (defaults to `./data/diagrams`), `ENABLE_DRAWIO_PROXY` (`1`)
- **`Landing page/.env.local`:** `PORT` (`3000`), `NEXT_PUBLIC_ANEXDRAW_URL` (`http://localhost:4000`)

Never commit `.env`, runtime `AnexDraw/data/` or `Website/api/var/`, or build outputs (`node_modules/`, `.next/`, `dist/`)—all are excluded via [`.gitignore`](./.gitignore).

---

## Contact & Corporate Ecosystem

- **AnexGATE Headquarters:** Fourth Floor, AK Arcade, Katha No. 347, Old Madras Road, Bhattarahalli, K.R. Puram, Bengaluru – 560049, India
- **Delhi Branch:** B-7/A, Guru Ram Das Nagar, Laxmi Nagar, Delhi – 110092, India
- **Sales:** `+91 90667 64493` (`sales@anexgate.com`) | **Support:** `+91 99864 64197` (`info@anexgate.com`)
- **Group Brands:** [AnexGATE](https://anexgate.com/) · [SSSPL](https://sssl.co.in/) · [AnexSECURE](https://anexsecure.com/) · [AnexTECH](https://anextech.co.in/) · [AnexVM](https://anexvm.co.in/)
