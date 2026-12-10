export interface ProductItem {
  slug: string;
  name: string;
  shortName: string;
  category: string;
  family: 'Firewalls & Gateways' | 'SD-WAN & VPN' | 'Cloud & Access' | 'Industrial OT';
  numberTag: string;
  accent: 'blue' | 'purple' | 'red' | 'green';
  tagline: string;
  description: string;
  models: string[];
  capabilities: string[];
  architectureLayers: string[];
  useCases: string[];
  relatedSolutions: string[];
  specsNote: string;
  image?: string;
  gallery?: { src: string; caption: string }[];
}

export const PRODUCTS: ProductItem[] = [
  {
    slug: 'usg',
    name: 'Unified Security Gateway (USG / AG Series)',
    shortName: 'Firewall USG',
    category: 'Next-Gen UTM & Enterprise Firewall',
    family: 'Firewalls & Gateways',
    numberTag: '01 / PERIMETER & UTM',
    accent: 'red',
    tagline: 'All-in-one indigenous next-generation firewall unifying routing, IPS, content filtering, and gateway security.',
    description:
      'Engineered in India, the AnexGATE Unified Security Gateway (USG / AG Series) consolidates stateful firewalling, intrusion detection and prevention (IDS/IPS), gateway antivirus/anti-spam, application control, web filtering, proxy web caching, and hybrid IPsec/SSL VPN into dedicated NGFW+UTM appliances. Per the official datasheets, the 19-model AG range scales from the AG25 (1.8 Gbps firewall, 3M concurrent sessions, 4 × 1GbE) to the 2U AG5000 Plus (170.1 Gbps firewall, 50M concurrent sessions, 12 × 10G SFP+ and 6 × 40G QSFP+), with the AWP edition for compact wireless and SD-WAN edges.',
    models: [
      'AG25 / AG25 Plus',
      'AG50 / AG50 Plus',
      'AG100 / AG100 Plus',
      'AG200 / AG200 Plus / AG200 Plus Pro',
      'AG500 Series',
      'AG750 Series',
      'AG1000 / AG1000 Plus',
      'AG2000',
      'AG5000 / AG5000 Plus',
      'AWP',
    ],
    capabilities: [
      'Stateful packet inspection and deep application control',
      'Intrusion Detection & Prevention (IDS/IPS) with gateway anti-malware and anti-spam',
      'Web content filtering and integrated proxy web caching',
      'Multi-WAN link aggregation, load balancing, and automatic gateway failover',
      'Hybrid site-to-site IPsec and remote-access SSL VPN connectivity',
      'Comprehensive on-appliance traffic logging and regulatory audit reports',
      'High Availability clustering of up to 32 appliances (Active-Active / Active-Passive) with zero packet loss failover',
      'AnexAI Malware Analysis and AnexAI Data Leak Prevention agents, with DLP detection of Aadhaar, PAN, Passport, IFSC and card data (including OCR)',
      '2,00,000+ threat signatures and a 2,000+ application database updated hourly from AnexGate Cloud',
      'TLS 1.3 interception feeding antivirus, web security, DLP and IDS/IPS inspection',
      'SD-WAN controller with packet loss, jitter and latency rules, plus BGP, OSPF and RIP dynamic routing',
      'AAA / Hotspot / BYOD captive portal with OTP, 2FA and SSO login, and first-party VPN clients for Android, iOS, Windows, Linux and macOS',
    ],
    architectureLayers: [
      'Multi-WAN Edge: Fiber, broadband, leased lines & LTE cellular failover',
      'Inspection Plane: Firewall + IDS/IPS + Web & Malware Filtering',
      'Tunnel Fabric: Encrypted IPsec/SSL tunnels to branch sites & remote users',
      'HA Cluster: Up to 32 appliances with state synchronization & zero packet loss failover',
    ],
    useCases: [
      'Enterprise headquarters and campus network perimeters',
      'Distributed bank branches and regulated financial offices',
      'Educational campuses requiring web filtering and bandwidth control',
      'Government & public-sector deployments aligned with Make in India Class-1 sourcing',
    ],
    relatedSolutions: ['unified-threat-management', 'secure-branch-connectivity', 'data-loss-prevention'],
    specsNote:
      'The Model Spec Matrix above is transcribed from the official AG-series and AWP datasheets (v1.0_12-2025): 1.8 – 170.1 Gbps firewall throughput, 1.5M – 50M concurrent sessions, up to 20,000 IPsec site-to-site peers, and 1U / 2U form factors. Throughput figures are measured under controlled lab test conditions, so confirm final sizing against the PDF datasheet (click any model under Verified Models & Editions). Hardware compliance: FCC Class B, CE Emission, UL/cUL and RoHS. Product compliance: TEC (MTCTE-ER) UTM variant, with Common Criteria in progress.',
    image: '/products/usg-series-stack.jpg',
    gallery: [
      {
        src: '/products/usg-series-stack.jpg',
        caption: 'AnexGATE USG Hardware Family — Compact branch desktop units to modular 1U SFP & multi-bay rackmount firewalls.',
      },
      {
        src: '/products/make-in-india-gears.jpg',
        caption: 'Engineered in India under Class-1 Make in India OEM & GeM public-sector procurement standards.',
      },
    ],
  },
  {
    slug: 'ace-sdwan',
    name: 'ACE SD-WAN Router Series',
    shortName: 'ACE SD-WAN',
    category: 'Multi-WAN Edge & Branch Connectivity',
    family: 'SD-WAN & VPN',
    numberTag: '02 / SD-WAN EDGE',
    accent: 'blue',
    tagline: 'Intelligent multi-WAN routing with cellular failover and dynamic path selection for uninterrupted branch operations.',
    description:
      'The AnexGATE ACE SD-WAN Router family (including Classic, Pro, Advanced, and AWP wireless router variants) ensures continuous uptime across dispersed branches by bonding broadband, leased lines, USB tethering, and single/dual 4G LTE SIM connections under centralized fleet visibility.',
    models: [
      'ACE Classic Plus',
      'ACE Classic Plus Gigabit',
      'ACE Classic Pro',
      'ACE Classic Pro Gigabit',
      'ACE Classic Pro (OD)',
      'ACE Advanced',
      'ACE Advanced Pro',
      'ACE Advanced Pro Gigabit',
      'ACE Advanced Pro-Q',
      'AWP Series Variants',
    ],
    capabilities: [
      'Multi-WAN bandwidth aggregation across fiber, broadband, MPLS, and cellular',
      'Automated ISP link failover including dual/multi 4G LTE SIM backup & USB tethering',
      'Dynamic application-aware path selection and traffic prioritization',
      'Encrypted IPsec and SSL VPN overlay routing across branch sites',
      'Remote cloud-assisted monitoring and configuration when paired with AnexConnect & AnexHub',
    ],
    architectureLayers: [
      'WAN Underlay: Dual/multi broadband + MPLS + 4G/5G SIM failover',
      'SD-WAN Control: Link health monitoring & automatic traffic rerouting',
      'Management Overlay: Zero-Touch Deployment via AnexHub + telemetry in AnexConnect',
    ],
    useCases: [
      'Multi-branch banking ATMs, clinics, and retail storefronts',
      'Replacing or augmenting costly single-carrier leased circuits',
      'Distributed infrastructure and highway/regional monitoring sites',
    ],
    relatedSolutions: ['sd-wan', 'secure-branch-connectivity', 'zero-touch-deployment'],
    specsNote:
      'Official PDF datasheets are available above and in the Model Spec Matrix for all 9 ACE router models (Classic Plus, Classic Plus Gigabit, Classic Pro, Classic Pro Gigabit, Classic Pro (OD), Advanced, Advanced Pro, Advanced Pro Gigabit, Advanced Pro-Q) as well as the AWP edition (v1.0_12-2025: 1.8 Gbps firewall, 1.5M concurrent sessions, 4 × 1GbE). Specifications cover WAN/LAN port speed (10/100 vs. Gigabit), 0–4 SIM slots (Active/Passive, Active/Active, and Quad-SIM All Active), Wi-Fi radio arrays, and SSL/IPsec/GRE tunnel limits.',
    image: '/products/ace-sdwan-6ant.jpg',
    gallery: [
      {
        src: '/products/ace-sdwan-6ant.jpg',
        caption: 'AnexGATE ACE 6-Antenna Dual-SIM Industrial SD-WAN Router (WAN1/WAN2, LAN1–LAN3, Dual 4G LTE + Wi-Fi).',
      },
      {
        src: '/products/ace-sdwan-4ant.jpg',
        caption: 'AnexGATE ACE Desktop Edition with SD slot, USB 3.0 tethering, dual WAN & 4 high-gain antennas.',
      },
      {
        src: '/products/ace-sdwan-compact.jpg',
        caption: 'Compact AnexGATE ACE Dual-Antenna Branch Router for ATM, kiosk & clinic failover.',
      },
      {
        src: '/products/ace-sdwan-ports.jpg',
        caption: 'Interface layout: WAN1/WAN2, LAN1–LAN3, Dual SIM1/SIM2 slots, USB & labeled 4G/Wi-Fi antennas.',
      },
    ],
  },
  {
    slug: 'vpn-concentrators',
    image: '/products/vpn-concentrator.svg',
    name: 'AnexGATE VPN Concentrators',
    shortName: 'VPN Concentrators',
    category: 'Scalable Hub-and-Spoke Encryption',
    family: 'SD-WAN & VPN',
    numberTag: '03 / REMOTE & VPN HUB',
    accent: 'purple',
    tagline: 'Dedicated hardware and software concentration for encrypted site-to-site meshes and remote workforce access.',
    description:
      'Designed as central cryptographic hubs for multi-branch enterprises and remote teams, AnexGATE VPN Concentrators terminate high volumes of simultaneous IPsec, SSL VPN, and PPTP tunnels with multi-factor authentication and centralized policy control.',
    models: ['VPN 10', 'VPN 25', 'VPN 50', 'VPN 100', 'VPN 200', 'VPN 400', 'VPN 500'],
    capabilities: [
      'High-density site-to-site IPsec and client-to-site SSL VPN termination',
      'Native cross-platform VPN client support across Windows, macOS, Android, and iOS',
      'Multi-Factor Authentication (MFA) and directory integration',
      'Granular split-tunneling, full-tunneling, and role-based subnet access',
      'Seamless interoperability with headquarters USG appliances and remote ACE branch routers',
    ],
    architectureLayers: [
      'Remote Endpoints: Laptops & mobile clients running native AnexGATE VPN utilities',
      'Encrypted Tunnel: IPSec / SSL TLS encrypted transport over public broadband',
      'Head-End Concentrator: Policy enforcement & isolated ERP/CRM resource routing',
    ],
    useCases: [
      'Hub-and-spoke branch aggregation into central headquarters data centers',
      'Secure remote work connectivity for distributed employees and field engineers',
      'Controlled third-party contractor and vendor remote maintenance sessions',
    ],
    relatedSolutions: ['vpn-connectivity', 'secure-remote-access', 'sase'],
    specsNote:
      'Capacity scales across models from VPN 10 through VPN 500. Tunnel concurrency limits and hardware sizing should be confirmed against current official datasheets.',
  },
  {
    slug: 'anexconnect',
    image: '/products/anexconnect-cloud.svg',
    name: 'AnexConnect NMS',
    shortName: 'AnexConnect',
    category: 'Cloud-Based Network Management System',
    family: 'Cloud & Access',
    numberTag: '04 / CLOUD NMS',
    accent: 'blue',
    tagline: 'Centralised single-screen visibility, monitoring, and fleet configuration for distributed ACE routers and gateways.',
    description:
      'AnexConnect empowers network administrators, MSPs, and CTOs to observe fleet-wide WAN link status, manage firmware and policies, and monitor distributed AnexGATE appliances from a single centralized interface.',
    models: ['Cloud Management Platform', 'Multi-Site Fleet Controller (Requires deployment sizing)'],
    capabilities: [
      'Single-screen operational status across geographically distributed branch sites',
      'Centralized configuration management and policy synchronization for ACE routers',
      'Real-time WAN interface status, uplink health, and failover event visibility',
      'Diagnostic utility integration alongside downloadable diagnostic tools such as AnexDebug',
    ],
    architectureLayers: [
      'Fleet Edge: Distributed ACE routers and branch USG gateways',
      'Telemetry Stream: Encrypted link-state and diagnostic synchronization',
      'Operations Console: Central IT / MSP view for multi-location administration',
    ],
    useCases: [
      'Distributed retail, clinic, and branch enterprises without local IT staff',
      'Managed Service Providers (MSPs) administering multi-customer deployments',
      'Rapid troubleshooting of remote branch ISP brownouts or routing anomalies',
    ],
    relatedSolutions: ['centralised-network-management', 'network-monitoring', 'sd-wan'],
    specsNote:
      'Supports centralized management of deployed ACE SD-WAN fleets; exact tenancy tiers and hosting options [Requires Company Confirmation].',
  },
  {
    slug: 'anexhub',
    image: '/products/anexhub-ztp.svg',
    name: 'AnexHub (Zero-Touch Deployment)',
    shortName: 'AnexHub',
    category: 'Automated Provisioning & Orchestration',
    family: 'Cloud & Access',
    numberTag: '05 / ZERO-TOUCH ZTD',
    accent: 'green',
    tagline: 'Automated plug-and-play provisioning for rapid, error-free branch network rollouts.',
    description:
      'AnexHub eliminates costly on-site staging visits by automating device onboarding. Newly shipped branch appliances fetch validated configuration templates and security policies automatically once powered and connected.',
    models: ['AnexHub ZTD Provisioning Engine'],
    capabilities: [
      'Automated Zero-Touch Deployment (ZTD) for remote branch hardware',
      'Pre-staged template assignment ensuring uniform firewall and VPN baseline policies',
      'Reduced branch deployment lead times across multi-city or rural rollouts',
      'Minimized configuration drift caused by manual command-line setups',
    ],
    architectureLayers: [
      'Staging Portal: Pre-defined WAN, VLAN, and VPN profile assignment',
      'Branch Unbox: Technician connects power and ISP uplink on-site',
      'Auto-Onboarding: Device authenticates to AnexHub and applies policies automatically',
    ],
    useCases: [
      'Large-scale multi-branch banking, retail, and logistics expansions',
      'Standardizing baseline cybersecurity configurations across hundreds of edge sites',
    ],
    relatedSolutions: ['zero-touch-deployment', 'centralised-network-management', 'sd-wan'],
    specsNote:
      'Supported firmware versions and compatible USG / ACE hardware revisions are documented on docs.anexgate.com.',
  },
  {
    slug: 'anexshield',
    image: '/products/anexshield-cloud.svg',
    name: 'AnexShield',
    shortName: 'AnexShield',
    category: 'Cloud Web Filtering & Security Module',
    family: 'Cloud & Access',
    numberTag: '06 / WEB SECURITY',
    accent: 'purple',
    tagline: 'Integrated cloud-assisted web filtering and threat protection across organizational endpoints and networks.',
    description:
      'AnexShield adds cloud-backed web security enforcement across AnexGATE environments, blocking malicious destinations, enforcing acceptable-use policies, and complementing on-appliance inspection for distributed offices.',
    models: ['AnexShield Cloud Filtering Module'],
    capabilities: [
      'Cloud-based domain and web category filtering across distributed sites',
      'Protection against phishing domains, malicious URLs, and risky web categories',
      'Consistent web policy enforcement seamlessly paired with USG & ACE gateways',
    ],
    architectureLayers: [
      'Traffic Layer: User & branch HTTP/DNS web requests',
      'Cloud Policy Intelligence: Threat classification & category matching',
      'Enforcement: Policy allow, warning, or block actions with audit logs',
    ],
    useCases: [
      'Schools, colleges, and student campuses requiring safe browsing governance',
      'Distributed corporate branches enforcing uniform web acceptable-use controls',
    ],
    relatedSolutions: ['sase', 'unified-threat-management', 'data-loss-prevention'],
    specsNote:
      'Licensing bundles and standalone endpoint compatibility options [Requires Company Confirmation].',
  },
  {
    slug: 'anexspot',
    image: '/products/anexspot-hotspot.svg',
    name: 'AnexSPOT (Hotspot & Captive Portal AAA)',
    shortName: 'AnexSPOT',
    category: 'Guest Wi-Fi Management & Captive Portal',
    family: 'Cloud & Access',
    numberTag: '07 / GUEST WI-FI AAA',
    accent: 'green',
    tagline: 'Built-in hotspot management and Captive Portal AAA for isolated, compliant guest and BYOD wireless access.',
    description:
      'AnexSPOT delivers turnkey hotspot onboarding with Authentication, Authorization, and Accounting (AAA). It isolates visitor Wi-Fi traffic cleanly from sensitive internal networks while giving IT administrators granular bandwidth quotas and regulatory session logs.',
    models: ['Integrated Captive Portal & Hotspot AAA Controller'],
    capabilities: [
      'Full Authentication, Authorization, and Accounting (AAA) session governance',
      'Branded customizable captive portals with voucher, OTP, or portal login flows',
      'Strict VLAN/subnet isolation keeping guest devices separate from POS and ERP servers',
      'Per-user bandwidth throttling, session duration limits, and Captive Portal Detection utility support',
    ],
    architectureLayers: [
      'Guest Zone: Visitors & BYOD devices connecting to public SSID',
      'Captive Portal Gate: AAA authentication & acceptable-use acceptance',
      'Core Isolation: Separate routing keeping financial, PMS, and medical LANs unreachable',
    ],
    useCases: [
      'Hotels, resorts, cafes, and conference centers',
      'Hospitals and clinics offering visitor waiting-area connectivity',
      'Universities and public municipal Wi-Fi zones',
    ],
    relatedSolutions: ['hospitality-guest-wifi', 'unified-threat-management', 'network-monitoring'],
    specsNote:
      'Available integrated within AnexGATE gateway architectures; concurrent guest voucher scaling details [Requires Company Confirmation].',
  },
  {
    slug: 'nexus',
    name: 'AnexGATE Nexus (SIEM & Security Analytics)',
    shortName: 'AnexGATE Nexus',
    category: 'Centralised SIEM, Log Correlation & Threat Response',
    family: 'Cloud & Access',
    numberTag: '09 / NEXUS SIEM · DETECT & RESPOND',
    accent: 'blue',
    tagline: 'One view of every site: collect, correlate, and respond to security events from AnexGATE firewalls, SD-WAN routers, and OT SHIELD appliances.',
    description:
      'AnexGATE Nexus brings the logs and alerts from distributed AnexGATE USG firewalls, ACE SD-WAN branch routers, VPN concentrators, and OT SHIELD deployments into one security analytics console—helping IT and SOC teams detect threats faster, investigate incidents across sites, and keep audit-ready records.',
    models: ['AnexGATE Nexus Platform (deployment options [Requires Company Confirmation])'],
    capabilities: [
      'Centralised log collection from AnexGATE USG, ACE SD-WAN, VPN and OT SHIELD appliances',
      'Event correlation and alerting across head office, branch, and OT sites',
      'Single dashboard for firewall, IPS, VPN tunnel, and access events',
      'Incident investigation timelines and searchable historical logs',
      'Audit and compliance reporting for regulated and public-sector environments',
    ],
    architectureLayers: [
      'Sources: HO USG firewalls, branch ACE SD-WAN routers, VPN hubs & OT SHIELD sensors',
      'Nexus Analytics: Log normalisation, correlation rules & real-time alerting',
      'SOC Console: Dashboards, investigations, reports & response workflows',
    ],
    useCases: [
      'Enterprises with many branches needing one security view across all sites',
      'Banks, hospitals and government offices with audit and log-retention requirements',
      'MSPs and SOC teams monitoring multiple AnexGATE customer networks',
    ],
    relatedSolutions: ['network-monitoring', 'centralised-network-management', 'malware-analysis'],
    specsNote:
      'Supported log sources, retention periods, events-per-second capacity, and on-premise vs. cloud hosting options [Requires Company Confirmation].',
    image: '/products/nexus-siem.svg',
  },
  {
    slug: 'ot-security',
    name: 'AnexGATE OT SHIELD & Unidirectional Data Diode',
    shortName: 'OT SHIELD Diode',
    category: 'Healthcare OT, Industrial SCADA & One-Way Defense',
    family: 'Industrial OT',
    numberTag: '08 / OT SHIELD & CRITICAL INFRA',
    accent: 'red',
    tagline: 'True one-way OT → IT data diode security protecting hospital ICU/MRI networks, industrial SCADA, and critical infrastructure.',
    description:
      'Built for Healthcare OT (ICU, CT Scan, MRI, X-Ray, Lab, General Ward), manufacturing floors, utilities, and government facilities, AnexGATE OT SHIELD enforces hardware one-way OT → IT telemetry transmission with zero reverse return path—pairing strict OT/IT isolation with perimeter firewall protection and CCTV visibility.',
    models: [
      'AnexGATE OT SHIELD (Healthcare & Enterprise Data Diode)',
      'Industrial OT Perimeter Gateways (OT → IT Unidirectional)',
      'GeM & Make in India Class-1 OT Appliances',
    ],
    capabilities: [
      'True One-Way Security (OT → IT) via Data Diode with physically zero reverse attack path',
      'Collects telemetry from ICU, MRI, CT Scan, X-Ray & PLC/SCADA devices safely into IT analytics',
      'Complete OT & IT network isolation paired with AnexGATE Firewall blocking external Internet threats',
      'Real-time monitoring, unauthorized access blocking, and CCTV integration for full site visibility',
    ],
    architectureLayers: [
      'OT Process / Hospital Zone: ICU, MRI, CT Scan, X-Ray, Lab & PLC/SCADA instrumentation → Switch',
      'AnexGATE OT SHIELD: Hardware-enforced One-Way Secure Flow (OT → IT) Data Diode appliance',
      'IT Network & Perimeter: Admin/Reports & Patient Analytics → AnexGATE Firewall blocking Internet hackers',
    ],
    useCases: [
      'Hospitals & healthcare facilities protecting connected ICU, MRI, CT Scan & diagnostic networks',
      'Critical infrastructure operators, power utilities & government/public sector institutions (GeM)',
      'Industrial & manufacturing plants needing one-way ERP telemetry without inbound OT exposure',
    ],
    relatedSolutions: ['iot-ot-scada-security', 'unified-threat-management', 'network-monitoring'],
    specsNote:
      'Backed by 20+ years of AnexGATE network security engineering and Make in India / GeM readiness. Confirm exact OT SHIELD rack throughput and optical fiber interfaces via AnexGATE Engineering.',
    image: '/products/ot-shield-appliance.jpg',
    gallery: [
      {
        src: '/products/ot-shield-appliance.jpg',
        caption: 'AnexGATE OT-SHIELD Hardware Appliance — Hardware-enforced One-Way Secure Flow (OT → IT) Data Diode isolating Hospital OT / SCADA from IT & Internet threats.',
      },
      {
        src: '/products/usg-series-stack.jpg',
        caption: 'Paired perimeter AnexGATE Firewall appliances stopping unauthorized external Internet access.',
      },
    ],
  },
];
