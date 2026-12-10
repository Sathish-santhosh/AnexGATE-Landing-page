# AnexGATE Official Web Platform (`anexgate-website`)

Modern Next.js 13 App Router, TypeScript, Tailwind CSS, Three.js / React Three Fiber, GSAP, and Lenis enterprise platform for **AnexGATE** (Smile Security & Surveillance Pvt. Ltd. — SSSPL).

---

## Key Features Implemented

- **8-Item Enterprise Navigation & Mega-Menus:** `Home`, `Products`, `Solutions`, `Industries`, `Learning Lab`, `Resources`, `About AnexGATE`, `Work With Us`, plus `Talk to Our Experts` CTA and accessible mobile drawer.
- **Interactive 3D Homepage Experience (`src/app/page.tsx` + `src/components/hero/`):**
  - Lazy-loaded Three.js (`@react-three/fiber`) 3D security topology hero with mobile/reduced-motion SVG fallback (`HeroSection.tsx`).
  - Verified SSSPL trust introduction, interactive 6-layer capability switcher, filterable product showcase, dynamic 9-sector industry switcher, 4-scenario Network Intelligence Visualizer, Learning Lab showcase, Why AnexGATE, Group Ecosystem (`SSSPL`, `AnexSECURE`, `AnexTECH`, `AnexVM`), Resources preview, and enterprise Footer.
- **Verified Product, Solution & Industry Catalogs:**
  - **Products (`/products/[slug]`):** Unified Security Gateway (`USG` AG25–AG5000 Plus), ACE SD-WAN Router, VPN Concentrators (`VPN 10–500`), AnexConnect NMS, AnexHub ZTD, AnexShield, AnexSPOT AAA, and OT/SCADA edge defense.
  - **Solutions (`/solutions/[slug]`):** 13 verified solutions covering SD-WAN, UTM, SASE, Zero-Touch Deployment, Remote Access, VPN, Guest Wi-Fi, DLP, Malware Analysis, Monitoring, and OT/SCADA Security.
  - **Industries (`/industries/[slug]`):** All 9 target sectors (`Banking & Finance`, `Education`, `Healthcare`, `Hospitality`, `Retail`, `Manufacturing & OT`, `Government`, `Logistics`, `Enterprise`).
- **Interactive AnexGATE Learning Lab (`/learning-lab`):**
  - **15-Device & Illustrative Educational PCB Explorer** (rotatable/zoomable SVG perspective view with 15 clickable PCB hardware blocks + beginner & technical explanations).
  - **Interactive Browser Network Topology Simulator** (draggable nodes, port link wiring, live IP/subnet/gateway/zone configuration, and BFS/firewall/subnet packet diagnostics).
  - **Practical Subnetting, Switch VLAN & Firewall Rule Workbench** + **12 Curriculum Categories** + **6 Guided Learning Paths** with persistent `localStorage` quiz progress.
  - Direct links to **AnexDRAW Studio (`/draw-map`)** and **Quick Sketch Pad (`/sketch`)**.

---

## Documentation Suite Included

- [`ANEXGATE_BRAND_RESEARCH.md`](./ANEXGATE_BRAND_RESEARCH.md) — Audit of all 5 group domains (`anexgate.com`, `sssl.co.in`, `anexsecure.com`, `anextech.co.in`, `anexvm.co.in`), gap analysis & factuality matrix.
- [`COMPETITOR_ANALYSIS.md`](./COMPETITOR_ANALYSIS.md) — Benchmark comparison across Sophos, Fortinet, Palo Alto Networks, and Cisco.
- [`ANIMATION_AND_UI_LICENSES.md`](./ANIMATION_AND_UI_LICENSES.md) — Commercial & open-source license audit for animation, 3D & UI tooling.
- [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md) — Command-center color tokens, typography scale & motion rules.
- [`WEBSITE_INFORMATION_ARCHITECTURE.md`](./WEBSITE_INFORMATION_ARCHITECTURE.md) — Full route map & 13-section page architecture.
- [`RESPONSIVE_AND_QA_REPORT.md`](./RESPONSIVE_AND_QA_REPORT.md) — 9-viewport browser test report, console check & bundle metrics.

---

## Installation & Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Production Build & Verification

```bash
npx tsc --noEmit
npm run build
npm run start
```
