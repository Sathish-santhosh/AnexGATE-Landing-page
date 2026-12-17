import { PRODUCTS, ProductItem } from './products';
import { WEBSITE_LINKS } from './ecosystem';

export interface ProductFeatureGroup {
  title: string;
  items?: string[];
  subGroups?: { title: string; items: string[] }[];
}

export interface ProductVisualPillar {
  title: string;
  description: string;
  icon?: string;
}

export interface ProductFamilyTier {
  title: string;
  subtitle: string;
  paragraphs: string[];
  image?: string;
  imageAlt?: string;
  datasheetModels?: string[];
}

export interface ProductWorkflowStep {
  step: string;
  title?: string;
  description: string;
  image?: string;
}

export interface ProductInsideContent {
  slug: string;
  breadcrumbLabel: string;
  headline: string;
  coverImage?: string;
  coverAlt?: string;
  introParagraphs: string[];
  callouts?: { badge?: string; title: string; text: string; linkHref?: string; linkLabel?: string }[];
  visualPillarsHeading?: string;
  visualPillars?: ProductVisualPillar[];
  highlightsHeading?: string;
  highlights?: string[];
  workflowHeading?: string;
  workflowSteps?: ProductWorkflowStep[];
  featureAccordionHeading?: string;
  featureAccordionGroups?: ProductFeatureGroup[];
  familyHeading?: string;
  familyTiers?: ProductFamilyTier[];
  applicationsHeading?: string;
  applications?: string[];
  valueAdditionHeading?: string;
  valueAdditions?: { title: string; items: string[] }[];
  screenshots?: { title: string; src: string; caption?: string }[];
  video?: { src: string; caption: string };
  systemRequirements?: { label: string; value: string }[];
  externalLinks?: { label: string; href: string; external?: boolean }[];
}

/** Additional products from Website (anexgate.com) exposed via /products and /products/[slug] without modifying header dropdowns or the 9-card Home section. */
export const ADDITIONAL_PRODUCTS: ProductItem[] = [
  {
    slug: 'anexfuse-controller',
    name: 'AnexFUSE Dual-SIM & Multi-WAN Controller',
    shortName: 'AnexFUSE',
    category: 'Packet-Level Bandwidth Aggregation & Failover',
    family: 'SD-WAN & VPN',
    numberTag: '10 / PACKET AGGREGATION',
    accent: 'blue',
    tagline:
      'Packet-level SD-WAN link bonding combining multi-WAN and dual-SIM throughput with sub-second L2/L3 failover and zero packet loss.',
    description:
      'AnexFUSE goes beyond session-based load balancing by distributing and reassembling traffic at the individual packet level across broadband, MPLS, USB tethering, and cellular SIM uplinks, maximizing even single TCP flow speeds and protecting jitter-sensitive VoIP and live video.',
    models: ['AnexFUSE Controller (Hardware & Cloud Compatible with AnexHub & ACE)'],
    capabilities: [
      'Packet-level Combined Throughput aggregating all online WAN links even for single TCP sessions (FTP, SMB, rsync)',
      'Active/Passive Failover operating at both Layer 2 and Layer 3 with 5x faster cutover than legacy VPNs',
      'Fault Tolerance Zero Packet Loss mode sending duplicate packets with controller-side deduplication for VoIP',
      'Compatible with AnexHub zero-touch management from any centralized location',
    ],
    architectureLayers: [
      'Branch Multi-WAN Edge: Broadband + Dual 4G SIM + USB Uplink distributing encrypted packets across paths',
      'Packet-Level Fabric: Simultaneous multi-path transport with L2/L3 link health monitoring',
      'AnexFUSE Controller: Packet reassembly, deduplication & HQ application handover',
    ],
    useCases: [
      'Flicker-free Voice over IP (VoIP) calls over unstable branch ISP links',
      'High-Definition Video Broadcasting and live streaming from field locations',
      'Remote banking branches, manufacturing plants, hospitals, logistics hubs & surveillance monitoring',
    ],
    relatedSolutions: ['sd-wan', 'multilink-failover', 'mpls-replacement'],
    specsNote:
      'Pairs seamlessly with AnexGATE ACE SD-WAN edge appliances and AnexHub cloud orchestration.',
    image: '/legacy-media/img/fusion/fusion1.png',
  },
  {
    slug: 'anexgate-patrol',
    name: 'AnexGATE Patrol (Endpoint DLP & Insider Threat Defense)',
    shortName: 'AnexGATE Patrol',
    category: 'Internal Threat Management & Endpoint DLP',
    family: 'Firewalls & Gateways',
    numberTag: '11 / ENDPOINT DLP',
    accent: 'red',
    tagline:
      'Prevent unauthorized USB copy, printing, file attachments, uploads, and drag-and-drop exfiltration even on remote WFH endpoints.',
    description:
      'AnexGATE Patrol protects confidential intellectual property across office and work-from-home endpoints. Administrators enforce granular file transfer policies, block unapproved removable media or document printing, log every transfer attempt, and combine endpoint security with encrypted AnexGATE VPN access.',
    models: ['AnexGATE Patrol Agent (Windows 7 / Windows 10 · 4 GB RAM · 35 MB Storage)'],
    capabilities: [
      'Block USB and Removable Storage or track and monitor transfer activity when USB access is selectively permitted',
      'Block Print of confidential intellectual property documents on local printers',
      'Block File Attachments to personal webmail and uploads to third-party transfer apps',
      'Block Drag-and-Drop and cut/copy of protected files across unauthorized applications',
      'Integrated Secure VPN Solution pairing confidential HQ server access over encrypted AnexGATE VPN tunnels',
    ],
    architectureLayers: [
      'Remote / Office Endpoint: Lightweight AnexGATE Patrol policy agent (35 MB footprint)',
      'Policy Enforcement & Audit Engine: Intercepts USB, print spoolers, browser uploads & drag-and-drop events',
      'Encrypted Access Channel: Integrated AnexGATE VPN tunnel protecting HQ intellectual property servers',
    ],
    useCases: [
      'Work-from-home employees accessing proprietary engineering drawings, source code, or financials',
      'Design studios, BFSI operations, and enterprises preventing internal leakage of bills, designs & client lists',
      'Auditing and selectively allowing approved server uploads while blocking removable storage & personal mail',
    ],
    relatedSolutions: ['internal-threat-management', 'data-loss-prevention', 'work-from-home'],
    specsNote:
      'Verified datasheet system requirements: Windows 7 / Windows 10 OS, 4 GB RAM, 35 MB storage used. Download the official PDF datasheet on this page.',
    image: '/legacy-media/icons/Patrol Logo.png',
  },
  {
    slug: 'anexstore',
    name: 'AnexSTORE - NAS (Network Attached Storage)',
    shortName: 'AnexSTORE - NAS',
    category: 'Centralized File Server & Data Security Appliance',
    family: 'Cloud & Access',
    numberTag: '12 / CENTRALIZED NAS',
    accent: 'green',
    tagline:
      'Private on-premise cloud storage and automated dual-vertical backup appliance with granular authorized access control.',
    description:
      'AnexSTORE is a custom-built Network Attached Storage (NAS) appliance acting as your organization’s private cloud storage at Head Office or the Data Centre. Splitting storage into active access and automated versioned backup verticals, it delivers fast, expandable, budget-friendly centralized file governance.',
    models: ['AnexSTORE Custom NAS Appliance (Expandable Multi-Bay Configurations)'],
    capabilities: [
      'Dual-vertical storage architecture separating active file access from versioned data backup',
      'Custom-built hardware and permissions tailored to organizational workflows',
      'Fast, encrypted file access exclusively for authorized network users',
      'Easy storage expansion as data volumes and branch access grow without specialist overhead',
    ],
    architectureLayers: [
      'Authorized Workstations & Branches: Role-authenticated file retrieval over secure LAN / VPN transfers',
      'AnexSTORE Primary Vertical: High-speed shared organizational repository at HQ / Data Centre',
      'AnexSTORE Backup Vertical: Regular versioned snapshots ensuring rapid data recovery',
    ],
    useCases: [
      'Data-driven enterprises consolidating large shared archives in a private on-premise cloud',
      'Distributed branch teams accessing centralized files securely via AnexGATE VPN tunnels',
      'Organizations seeking budget-friendly, non-specialist NAS backup with file version history',
    ],
    relatedSolutions: ['vpn-connectivity', 'integrated-security', 'data-loss-prevention'],
    specsNote:
      'Custom drive bay capacities and RAID / backup schedules configured to organizational sizing requirements.',
    image: '/legacy-media/img/g1358.png',
  },
];

export const ALL_PRODUCTS: ProductItem[] = [...PRODUCTS, ...ADDITIONAL_PRODUCTS];

export function getProductBySlug(slug: string): ProductItem | undefined {
  return ALL_PRODUCTS.find((p) => p.slug === slug);
}

/** Reconciled Website + PDF Datasheet inside data per product slug (deduplicated). */
export const PRODUCT_INSIDE_DATA: Record<string, ProductInsideContent> = {
  usg: {
    slug: 'usg',
    breadcrumbLabel: 'AnexGATE USG',
    headline: 'AnexGATE Unified Security Gateway',
    coverImage: '/legacy-media/img/usg/usg_cover.jpg',
    coverAlt: 'AnexGATE Unified Security Gateway hardware range',
    introParagraphs: [
      'AnexGATE USG is a Comprehensive Threat Management Solution designed to protect your network from external and internal threats as well as act as a Secure Connectivity terminal for all your internal communication. USG is purpose-built with the latest multi-core x86 processor architecture, generous memory, and solid-state (SSD) storage.',
      'Whether protecting a small branch network or a large enterprise data center, the 19-model AG Series (AG25 through AG5000 Plus) plus the wireless-enabled AWP edge edition delivers industry-leading price, flexibility, performance, and user management coupled with full NGFW+UTM protection.',
      'The appliances are built compact, reliable, and energy-efficient (1U/2U rackmount), complete with redundant fans, dual/single power supplies on enterprise models, and integrated logs and graphical reports on every feature so UTM operates proactively rather than as a passive box.',
      'VPN-ready UTM gateways link any number of remote locations securely and provide native multi-OS dial-up VPN access with Two-Factor Authentication for roaming users.',
    ],
    featureAccordionHeading: 'Features (Website & AG Datasheet Unified Matrix)',
    featureAccordionGroups: [
      {
        title: 'NETWORKING',
        items: [
          'Multi-Link Auto Failover with support for 3G/4G USB Dongle and tethering',
          'Weighted Round Robin & Policy-based Load Balancing and Bandwidth Aggregation',
          'SD-WAN Controller dynamically evaluating WAN links via Connectivity Check, Packet Loss, Jitter & Latency rules',
          'Transport Mode, Route Mode, Transparent / L2 & L3 Bridge Mode',
          'All hardware ports configurable as LAN / WAN / DMZ / Management (2 WAN ports by default)',
          'Link Configuration: Static IP address, PPPoE, and DHCP Client',
          'IPv4, IPv6, Dual Stack IPv4+IPv6; IPv6 Ready from Day 1 (RFC8200, RFC4861, RFC4862, RFC8201/1981, RFC4443)',
          'NAT: DNAT, SNAT, 1-to-1 NAT, NetMAP (1-to-1 subnet NAT), NAT64 & Pure IPv6 NAT',
          'VLAN Tagging (802.1q), Split Horizon DNS, LACP 802.3ad Link Aggregation & Jumbo Frame support',
          'TCP Session Adherence for Multi-WAN / SD-WAN continuity',
          'Create objects by MAC / IP / Subnet / User / Group; Virtual Firewall implementation',
          'DHCP v4/v6/Dual Stack Server with Static Leases / MAC Binding, Rapid Commit & RA',
          'DNS Forwarder, Zone-based forwarding for AD/Domains, SNMP v1/v2/v3 & NTP support',
        ],
      },
      {
        title: 'NETWORK SECURITY & DLP',
        items: [
          'Stateful Inspection Firewall with Zone-based Access Control Lists, DMZ & Access Scheduling',
          'Application Visibility & Control (AVC) backed by an hourly-updated 2,000+ Applications & L7 Protocols engine',
          'Intrusion Detection & Prevention System [IPS], Flooding detection & DDoS attack protection',
          'Automatic P2P Detection & Filtering, Dynamic Protocol Detection & Reverse Shell Detection',
          'Strict DHCP Control & Enforcement (prohibits unauthorized static IP usage) and fake service detection on ports',
          'LAN User Isolation (Zero Trust) and Country-based GeoIP, MAC/Device, User, Subnet & Time-based security rules',
          'Zero-Day / Gateway Anti-Virus: stream-based scanning with Dynamic Protocol Analysis, scanning HTTP(S), (S)FTP, (Secure)SMTP, (S)IMAP, POP3, plus Cloud/On-Prem Sandbox & AnexAI Malware Analysis Agent',
          'AI-Assisted Data Leak Prevention (DLP): detects Aadhaar, PAN, Passport, IFSC, US SSN, Credit Cards (with validation), hardcoded IPv4 URLs, custom regex/keywords, OCR scanning & email header/attachment filtering via full TLS 1.3 interception and AnexAI DLP Agent',
        ],
      },
      {
        title: 'WEB SECURITY',
        items: [
          'Explicit, Transparent and SSL/TLS Intercepting Proxy (HTTP, HTTPS, FTP, SFTP, IMAP, POP3, SMTP) with Web Cache',
          'Inbuilt Web Category Database plus custom category upload, trusted URLs/wildcards & domain whitelists',
          'Safe Search Enforcement (Google, YouTube, DuckDuckGo, Yandex, Facebook) & Private Browsing for management teams',
          'Group, User, Time-based & Device-based (MAC/Linux) Web Access Policies with HSTS-aware proxy',
          'Content filtering using Weighted Phrase, Keyword & File-Type inspection plus TLS 1.3 & L3–L7 DPI controls',
          'Real-time Threat Intelligence integration from AnexGate Cloud',
        ],
      },
      {
        title: 'VIRTUAL PRIVATE NETWORKING (VPN)',
        subGroups: [
          {
            title: 'Supported VPN Protocols & Endpoint VPN',
            items: [
              'Supports IPSec, SSL VPN (Site-to-Site & Client-to-Site Endpoint VPN), PPTP, GRE & EoGRE',
              'Multi-layered 2FA Client Auth: Username/Password/Certificate + SMS/Email OTP, TOTP & HOTP with AD integration',
              'Automatic reconnect & failover, public/private key auth, concurrent multi-user sessions & full session logs',
            ],
          },
          {
            title: 'IPSec VPN',
            items: [
              'Encryption: DES, 3DES, AES (128/192/256 CBC, ECB, CTR, CFB, CCM, GCM), ChaCha20-POLY1305, Camellia, CAST, Blowfish, RC2, Serpent, Twofish',
              'Hash Algorithms: MD4, MD5, SHA1, SHA2 (224/256/384/512), SHA3 (224/256/384/512), PRF SHA1/SHA2/XCBC/CMAC',
              'Diffie-Hellman Groups: MODP Groups 1, 2, 5, 14–18, 22–24, 26, 32, 35 (768–8192 bit), ECP 192–521, Curve25519/448, NTRU 112–256',
              'Auth & Resilience: Pre-shared key (PSK), IKEv1/IKEv2, Dead Peer Detection (DPD), Perfect Forward Secrecy (PFS)',
              'L3 Routable VPN interfaces, Full & Split Tunnels, Priority-based Tunnel Failover & automated up/down event actions',
            ],
          },
          {
            title: 'Secure SSL VPN',
            items: [
              'Encryption: AES-128/192/256 (CBC/CFB/GCM/OFB), ARIA, Camellia, ChaCha20-Poly1305, SM4, DES-EDE3, RC2, Blowfish',
              'Message Integrity: MD5, SHA1, SHA2, SHA3, BLAKE2b512/s256, KECCAK-KMAC, RIPEMD160, SHAKE & SM3',
              'TCP & UDP tunneling, Split & Full Tunnel Mode, Granular ACL by MAC, IP & Port',
              'First-party VPN clients for Windows, Linux, macOS, Android & iOS; Site-to-Site & Road-Warrior modes',
              'High Availability cluster support & Virtual VPN Container isolation',
            ],
          },
        ],
      },
      {
        title: 'HIGH AVAILABILITY',
        items: [
          'Active-Active with Clustering & State Synchronization, Active-Active Hot Spare & Active-Passive Cold Spare',
          'Supports up to 32 devices in an HA cluster with VRRP failover & Preempt mode',
          'Heartbeat link failure detection, link & path health checks & Auto-Sync configurations',
          'Virtual MAC, Floating IP or Virtual IP clustering ensuring zero packet loss failover & recovery',
        ],
      },
      {
        title: 'LOGGING / MONITORING',
        items: [
          'Comprehensive local logging and on-appliance graphical reporting',
          'Real-time traffic monitoring via Live Network Meter, real-time port status & top bandwidth-consuming users',
          'Built-in Daily/Weekly/Monthly reports with scheduled automated email alerts to multiple addresses',
          'Graphical Bandwidth Reports (Time, Date, Week, Month) exportable to PDF, Excel & HTML',
          'Built-in diagnostic tools (nmap, ping, traceroute, speedtest), Syslog, SNMP monitoring & audit/activity logs',
        ],
      },
      {
        title: 'HOTSPOT / BYOD',
        items: [
          'AAA Configurable Captive Portal with Custom Walled Garden & multiple auth backends (Local, LDAP, AD, Local+OTP)',
          'Mobile Number + OTP login, Social SSO (Google, Facebook, Apple, Twitter), 2FA & CAPTCHA login validation',
          'Schedule-based committed & burstable bandwidth policies; Access Time / Time Quota / Data Quota FUP controls',
          'Auto MAC binding, Smart Login (remember after 1st auth), Force Password Change, Random MAC & Anti-Tethering detection',
          'User Voucher control, CSV account import/export, MAC/IP/Device Type blacklisting & HTTP SMS API Integration',
        ],
      },
      {
        title: 'ROUTING',
        items: [
          'Static Routing & Floating Routes for dynamic WAN links',
          'Priority-based, Policy-based & Application-aware Routing',
          'Dynamic protocols: RIP v1/v2, OSPF, BGP with Prefix-List & Route-Map support',
        ],
      },
      {
        title: 'IDS / IPS',
        items: [
          'Run in Detection (Alert Only) or Prevention (Blocking) mode; 15,000 – 35,000 NGIPS signatures by model',
          'Automatic Hourly Threat Intelligence & Signature Updates from AnexGate Cloud (2,00,000+ threats/hour)',
          'Custom IoC definitions, IoC database search & attack packet capture (250 MB storage, up to 5 MB PCAP/trigger)',
          'Deep scanning across HTTP, HTTPS, FTP, SFTP, POP3(S), IMAP(S) & SMTP(S) over TLS/SSL',
        ],
      },
      {
        title: 'QoS & BANDWIDTH MANAGEMENT',
        items: [
          'User, Group, Subnet, IP & Priority-based Quality of Service (QoS)',
          'Application-based bandwidth allocation, guarantee reservation & custom application definitions',
          'Dynamic sharing of leftover bandwidth across lower-priority traffic post reservation',
        ],
      },
      {
        title: 'MANAGEMENT / GUI & API',
        items: [
          'Three Admin Privilege Tiers (Admin, Operator/Monitor, Employee) with Web UI (HTTP/HTTPS) & 2FA security',
          'Command Line management via SSH, Telnet & Console; scheduled Configuration Backup, Restore & Rollback',
          'API-based configuration with API Key & Virtual Domains / isolated Virtual Firewalls',
          'Seamless integration with AnexConnect NMS & AnexHub Zero Touch Deployment',
        ],
      },
      {
        title: 'TECHNICAL & COMPLIANCE',
        items: [
          '1U / 2U Rack-Mount x86 Platform with SSD storage (64 GB – 2 TB) and redundant fan',
          'Power: Internal auto-ranging 100–240V AC, 50–60Hz (65W – 900W consumption by model; Dual/Single PSU on AG200+)',
          'Environment: Operating Temp -10°C to 60°C, Relative Humidity 10–75% Non-Condensing',
          'Compliance: TEC (MTCTE-ER) UTM Variant, Common Criteria (In Progress), FCC Class B, CE Emission, UL/cUL, RoHS, Make in India',
        ],
      },
    ],
    familyHeading: 'USG Family',
    familyTiers: [
      {
        title: 'SMALL & REMOTE OFFICE',
        subtitle: 'DEFINING CYBER SECURITY FOR SMALL NETWORKS',
        image: '/legacy-media/img/usg/small.png',
        imageAlt: 'AnexGATE Small & Remote Office USG appliances',
        paragraphs: [
          'Our Small Network appliances (including AWP, AG25, AG25 Plus, AG50 & AG50 Plus) are designed for organizations with distributed branch workforces seeking the same security infrastructure as a large enterprise in a compact form factor at a fraction of the cost.',
          'Equipped with full UTM security alongside AAA / Hotspot functionalities for wired and wireless user governance, they support seamless failover between MPLS and encrypted VPN over broadband/4G LTE without modifying existing LAN architectures.',
        ],
        datasheetModels: ['AWP', 'AG25', 'AG25 Plus', 'AG50', 'AG50 Plus'],
      },
      {
        title: 'MEDIUM SIZED ENTERPRISE',
        subtitle: 'MODERN DAY NEXT GENERATION FIREWALL FOR EVERY OFFICE',
        image: '/legacy-media/img/usg/smn.png',
        imageAlt: 'AnexGATE Medium Sized Enterprise USG appliances',
        paragraphs: [
          'Built for mid-sized and multi-branch organizations (AG100 through AG750 Plus), this tier delivers enterprise-grade inspection throughput, 1GbE + SFP/SFP+ fiber uplinks, and up to 5,000+ IPsec/SSL VPN peers at predictable TCO.',
          'Flexible connectivity and scalability options allow the appliance to adapt as your network expands, backed by exhaustive built-in logs and scheduled PDF/Excel reports.',
        ],
        datasheetModels: ['AG100', 'AG100 Plus', 'AG200', 'AG200 Plus', 'AG500', 'AG750 Plus'],
      },
      {
        title: 'LARGE ENTERPRISE',
        subtitle: 'VIGOROUS ON SECURITY · ASCENDABLE ON USERS',
        image: '/legacy-media/img/usg/ln.png',
        imageAlt: 'AnexGATE Large Enterprise 2U USG appliances',
        paragraphs: [
          'Engineered for core headquarters, campuses, and data centers (AG1000 through AG5000 Plus), delivering up to 170.1 Gbps firewall throughput, 50M concurrent sessions, 10G SFP+ / 40G QSFP+ interfaces, expansion bays, and dual hot-swappable power supplies.',
          'Provides seamless failover between private cloud links and alternative ISPs alongside comprehensive auditability, granular control, and massive SSL/IPsec VPN concentration.',
        ],
        datasheetModels: ['AG1000', 'AG1000 Plus', 'AG2000', 'AG5000', 'AG5000 Plus'],
      },
    ],
    externalLinks: [
      { label: 'AnexGATE Docs Portal', href: WEBSITE_LINKS.portals.docs, external: true },
      { label: 'Windows / Linux / Client Info', href: '/resources' },
      { label: 'AnexGATE VPN Android App', href: WEBSITE_LINKS.apps.vpnAndroid, external: true },
      { label: 'AnexGATE VPN iOS / macOS App', href: WEBSITE_LINKS.apps.vpnIosAndMac, external: true },
    ],
  },

  'ace-sdwan': {
    slug: 'ace-sdwan',
    breadcrumbLabel: 'AnexGATE ACE',
    headline: 'AnexGATE ACE SD-WAN Router',
    coverImage: '/legacy-media/img/Ace/ACE_Cover.png',
    coverAlt: 'AnexGATE ACE SD-WAN Multi-SIM Router',
    introParagraphs: [
      'AnexGATE ACE is a revolutionary cost-effective secure connectivity appliance that allows you to securely interconnect your distributed locations to your head office and/or data centers, giving secure access to application servers using advanced VPN technologies.',
      'One of the main attractions of the ACE is Single, Dual, and Quad 4G LTE SIM connectivity options (alongside wired WANs and USB 3G/4G dongles) that provide resilient connectivity even in remote locations. Added Bandwidth Aggregation and Multi-Link Auto Failover optimize throughput and maintain near-100% uptime.',
      'AnexGATE ACE is the ideal branch edge platform to manage dispersed remote locations—eliminating the expense of deploying heavy per-branch UTMs and recurring per-feature license renewals.',
      'By combining plug-and-play SD-WAN intelligence with Zone-Based Stateful Firewalling, Policy/BGP/ECMP Routing, and encrypted SSL/IPsec/GRE tunnels, ACE keeps every branch online and protected.',
    ],
    visualPillarsHeading: 'Core ACE SD-WAN Architecture Capabilities',
    visualPillars: [
      {
        icon: '/legacy-media/icons/BANDWIDTH.png',
        title: 'Bandwidth Aggregation',
        description:
          'Combine bandwidth from multiple wired WAN connections as well as USB dongles and 4G LTE SIM cards for higher combined output.',
      },
      {
        icon: '/legacy-media/icons/Multi-Link.png',
        title: 'Multi-Link Auto Failover',
        description:
          'Automatically shift to secondary broadband, USB, or 4G SIM uplinks (based on Ping, Signal Strength, Latency & Data Quota) when the primary link fails.',
      },
      {
        icon: '/legacy-media/icons/sd_wan.png',
        title: 'SD-WAN Integration',
        description:
          'WAN+SIM link performance monitoring with performance-based routing priority rules on source/destination IP and Port basis.',
      },
      {
        icon: '/legacy-media/icons/4G.png',
        title: '4G LTE Backhaul',
        description:
          'Dedicated SIM slots (0 to 4 Active SIMs by model) plus USB 3G/4G dongle support for uninterrupted remote connectivity.',
      },
      {
        icon: '/legacy-media/icons/Secure VPN.png',
        title: 'Secure VPN Connectivity',
        description:
          'Hardware-backed SSL VPN, IPsec (AES-128: 46–52 Mbps / AES-256: 40–45 Mbps) & GRE tunnels linking branches to HQ safely.',
      },
      {
        icon: '/legacy-media/icons/Built_IN.png',
        title: 'Built-in Stateful Firewall',
        description:
          'Zone-Based Firewall, ACLs (IP/MAC/Protocol), Time-Based Rules, Domain Filtering, NAT/DNAT/SNAT, DHCP & QoS built in.',
      },
    ],
    highlightsHeading: 'Why ACE?',
    highlights: [
      'Ensure nearly 100% network uptime with Multi-Link Auto Failover across MPLS, broadband, USB & cellular',
      'Higher combined throughput via Bandwidth Aggregation, Load Balancing & ECMP routing',
      'Secure Connectivity with Head Office over SSL VPN, IPSec & GRE tunnels',
      'Controlled Internet Access with QoS (Interface, MAC, IP, TCP/UDP Port & Protocol) & domain filtering',
      'Centralized Monitoring, MIB/SNMP v2/v3, Syslog & SMS commands from trusted mobile numbers alongside GUI and AnexConnect NMS',
      'Single, Dual (Active-Passive / Active-Active) & Quad-SIM (4 SIM All Active) options for challenging branch terrains',
    ],
    familyHeading: 'ACE Family',
    familyTiers: [
      {
        title: 'ACE Classic Series',
        subtitle: 'DEFINING CYBER SECURITY FOR SMALL NETWORKS',
        image: '/legacy-media/img/Ace/classic_ace.png',
        imageAlt: 'AnexGATE ACE Classic Series routers',
        paragraphs: [
          'ACE Classic is a mid-range variant of the ACE family delivering cost-effective branch interconnectivity at budget-friendly economics (including indoor Classic Plus / Classic Pro and weather-resistant outdoor Classic Pro (OD)).',
          'Supports bandwidth aggregation and load balancing bonding up to 3 connections, multi-link auto failover, and encrypted SSL/IPsec/GRE VPN tunnels to headquarters.',
        ],
        datasheetModels: ['ACE Classic Plus', 'ACE Classic Pro', 'ACE Classic Pro (OD)'],
      },
      {
        title: 'ACE Gigabit Series',
        subtitle: 'INTELLIGENT BRANCH NETWORKING SOLUTION AT GIGABIT SPEEDS',
        image: '/legacy-media/img/Ace/giga_bit.png',
        imageAlt: 'AnexGATE ACE Gigabit Series routers',
        paragraphs: [
          'Designed for bandwidth-intensive offices requiring full 10/100/1000 Mbps Ethernet interfaces paired with 802.11 b/g/n/ac Wi-Fi or 4T4R radio performance.',
          'Combines Gigabit wired throughput with up to 5-link failover, 4G SIM backup, and up to 20 SSL / 10 IPsec / 10 GRE VPN tunnels.',
        ],
        datasheetModels: ['ACE Classic Plus Gigabit', 'ACE Classic Pro Gigabit'],
      },
      {
        title: 'ACE Advanced Series & AWP Edge',
        subtitle: 'FLEXIBLE MULTI-SIM CONNECTIVITY & SCALABILITY',
        image: '/legacy-media/img/Ace/advance_ace.png',
        imageAlt: 'AnexGATE ACE Advanced Dual/Quad SIM routers',
        paragraphs: [
          'The flagship ACE tier features Dual-SIM Active-Passive (ACE Advanced), Dual-SIM Active-Active (ACE Advanced Pro & Gigabit), Quad-SIM All Active (ACE Advanced Pro-Q), plus the x86-based AWP 4P supporting 100+ tunnels.',
          'Bonds up to 5 connections across MPLS, broadband, USB dongles, and 4G LTE SIMs while switching seamlessly on ping, signal strength, latency, or data quota thresholds.',
        ],
        datasheetModels: [
          'ACE Advanced',
          'ACE Advanced Pro',
          'ACE Advanced Pro Gigabit',
          'ACE Advanced Pro-Q',
          'AWP',
          'AnexGATE ACE Family Comparison Sheet',
        ],
      },
    ],
    externalLinks: [
      { label: 'AnexConnect Cloud NMS', href: WEBSITE_LINKS.portals.anexConnect, external: true },
      { label: 'Paired NMS Product: AnexConnect', href: '/products/anexconnect' },
      { label: 'Zero-Touch Onboarding: AnexHub', href: '/products/anexhub' },
    ],
  },

  'vpn-concentrators': {
    slug: 'vpn-concentrators',
    breadcrumbLabel: 'AnexGATE VPN Concentrator',
    headline: 'AnexGATE VPN Concentrator',
    coverImage: '/legacy-media/img/vpn/vpn_cover.png',
    coverAlt: 'AnexGATE VPN Concentrator rack appliance',
    introParagraphs: [
      'The Virtual Private Network is modernising how enterprises communicate—replacing rigid, high-cost leased lines with encrypted high-speed tunnels over standard public broadband while cutting capital expenditure.',
      'AnexGATE VPN Concentrators unify PPTP, IPSec, and Secure SSL VPN alongside cross-platform VPN Client connectivity on a single Intel x86 Gigabit platform.',
      'With broad third-party IPSec interoperability plus virtual SSL VPN containers scalable up to 5,000+ concurrent site-to-site and road-warrior clients, the VPN 10 through VPN 500 lineup powers reliable, zero-compromise head-end aggregation.',
    ],
    visualPillarsHeading: '4 Cryptographic Pillars of AnexGATE VPN',
    visualPillars: [
      {
        icon: '/legacy-media/icons/Authentication.png',
        title: 'Authentication',
        description: 'Ensuring every session and peer is verified from a trusted, certificate or credential-validated source.',
      },
      {
        icon: '/legacy-media/icons/Confidentiality.png',
        title: 'Confidentiality',
        description: 'Preventing unauthorized reading or copying of organizational data across public transit networks.',
      },
      {
        icon: '/legacy-media/icons/Access Control.png',
        title: 'Access Control',
        description: 'Enforcing granular user, subnet, MAC, and port ACLs to block unauthorized network entry.',
      },
      {
        icon: '/legacy-media/icons/Data Integrity.png',
        title: 'Data Integrity',
        description: 'Cryptographic message verification (MD5, SHA-1, SHA-2, SHA-512) ensuring zero tampering in flight.',
      },
    ],
    highlightsHeading: 'Key Benefits With AnexGATE VPN Concentrator',
    highlights: [
      'Extend geographic connectivity across branches and home/remote employees worldwide',
      'Manage VPN traffic with granular access rules based on VPN users, network addresses, or locations',
      'Improve workforce productivity with reliable, low-latency encrypted sessions',
      'Integrate seamlessly with existing broadband, fiber, and 4G/LTE WAN links',
      'Greatly reduce operational telecom costs compared to conventional leased lines and MPLS circuits',
      'Real-time monitoring of connected & disconnected VPN clients with Per-Client Bandwidth Allocation',
    ],
    screenshots: [
      {
        title: 'Hub-and-Spoke Deployment Architecture',
        src: '/legacy-media/img/product/dep.png',
        caption: 'Central AnexGATE VPN Concentrator aggregating remote branches, field staff & third-party IPSec peers.',
      },
    ],
    familyHeading: 'VPN Family (Small, Medium & Large Enterprise)',
    familyTiers: [
      {
        title: 'SMALL SIZED ENTERPRISE',
        subtitle: 'VPN 10 & VPN 25 (~15 – ~30 Baseline Clients · 1–20 SSL VPN Servers)',
        image: '/legacy-media/img/vpn/VPN_10.svg.png',
        imageAlt: 'AnexGATE VPN 10 and VPN 25 Concentrator',
        paragraphs: [
          'Compact Intel Gigabit concentrators (VPN 10 with 5 RJ45 / 3* WAN / 1* LAN / 1 USB; VPN 25 with 4 RJ45 / 3* WAN / 1* LAN / 2 USB) built for growing offices launching centralized SSL and IPSec remote access.',
        ],
        datasheetModels: ['VPN 10', 'VPN 25', 'VPN 10 & 25 Family Datasheet'],
      },
      {
        title: 'MEDIUM SIZED ENTERPRISE',
        subtitle: 'VPN 50, VPN 100 & VPN 200 (~50 – ~400 Clients · up to Unlimited SSL Servers)',
        image: '/legacy-media/img/vpn/ln.png',
        imageAlt: 'AnexGATE Medium Enterprise VPN Concentrator',
        paragraphs: [
          '1U rackmount Intel platforms featuring 6 Gigabit RJ45 ports (5* WAN, 1* LAN, 2 USB) and Unlimited SSL VPN server containers on VPN 100 and VPN 200 with multi-ISP load balancing.',
        ],
        datasheetModels: ['VPN 50', 'VPN 100', 'VPN 200'],
      },
      {
        title: 'LARGE SIZED ENTERPRISE',
        subtitle: 'VPN 250, VPN 400 & VPN 500 (~250 – ~500 Baseline Clients · Dual SFP Uplinks · Scalable to 5,000+)',
        image: '/legacy-media/img/vpn/ln.png',
        imageAlt: 'AnexGATE Large Enterprise VPN Concentrator',
        paragraphs: [
          'High-density 1U/Intel concentrators with 6 RJ45 + 2 SFP fiber ports (VPN 400 & VPN 500 offering 7* WAN ports), unlimited virtual SSL VPN servers, HA failover, and scalability up to 5,000+ clients without hardware replacement.',
        ],
        datasheetModels: ['VPN 250', 'VPN 400', 'VPN 500', 'VPN 250 & 400 Family Datasheet'],
      },
    ],
    externalLinks: [
      { label: 'AnexGATE VPN Android App', href: WEBSITE_LINKS.apps.vpnAndroid, external: true },
      { label: 'AnexGATE VPN iOS / macOS App', href: WEBSITE_LINKS.apps.vpnIosAndMac, external: true },
      { label: 'Explore Work From Home Solution', href: '/solutions/work-from-home' },
    ],
  },

  anexconnect: {
    slug: 'anexconnect',
    breadcrumbLabel: 'AnexCONNECT',
    headline: 'AnexCONNECT · Centralized Cloud Router Management',
    coverImage: '/legacy-media/img/text10.png',
    coverAlt: 'AnexConnect fleet management overview',
    introParagraphs: [
      'AnexCONNECT is a value addition to your network, acting as a powerful cloud Network Management Software (NMS) platform that lets you connect and manage your entire fleet of AnexGATE ACE routers on a single screen—from anywhere in the world as if you were sitting right in front of each appliance.',
      'Built for IT Admins, System Managers, and CIOs, AnexCONNECT provides real-time uptime/downtime status for every branch, fires immediate offline alerts, and gives granular remote configuration transparency across geographically distributed deployments.',
    ],
    screenshots: [
      {
        title: 'Single-Pane Cloud Control & Remote Management Console',
        src: '/legacy-media/img/EDM-3.png',
        caption: 'Centralized device inventory, status monitoring & remote GUI access across branch ACE routers.',
      },
    ],
    video: {
      src: '/legacy-media/videos/AnexConnect Introduction.mp4',
      caption: 'AnexCONNECT Platform Walkthrough Video',
    },
    workflowHeading: 'How AnexConnect Works (Official Cloud Guide)',
    workflowSteps: [
      {
        step: 'Step 01 · Sign Up',
        title: 'Create Account on connect.anexgate.com',
        description:
          'Visit https://connect.anexgate.com and register with your Full Name, E-Mail Address, Contact Number, and Organization Name.',
      },
      {
        step: 'Step 02 · Authenticate',
        title: 'Login to Fleet Console',
        description:
          'Sign in to access your personalized Device Summary dashboard showing Serial Numbers, Models, and live online status.',
      },
      {
        step: 'Step 03 · Enter License Keys',
        title: 'Add & Validate Devices',
        description:
          'Open “Add Devices”, paste comma- or newline-separated ACE license keys, and hit Save to automatically verify against AnexGate Cloud.',
      },
      {
        step: 'Step 04 · Connect & Manage',
        title: 'Monitor & Configure Remotely',
        description:
          'View verified devices, Demo/License expiry dates, live uptime/downtime alerts, and open remote management sessions from one screen.',
      },
    ],
    externalLinks: [
      { label: 'Open connect.anexgate.com', href: WEBSITE_LINKS.portals.anexConnect, external: true },
      { label: 'AnexConnect Android App', href: WEBSITE_LINKS.apps.anexConnectAndroid, external: true },
      { label: 'AnexConnect iOS App', href: WEBSITE_LINKS.apps.anexConnectIos, external: true },
    ],
  },

  anexhub: {
    slug: 'anexhub',
    breadcrumbLabel: 'AnexHub',
    headline: 'AnexHub · Zero Touch Deployment Platform',
    coverImage: '/legacy-media/img/hub/AnexHUB Web Cover.png',
    coverAlt: 'AnexHub cloud provisioning platform',
    introParagraphs: [
      'A smart solution for managing your entire network from one location. AnexHub is a value-add orchestration platform enabling Network Admins to deploy multiple appliances, push configurations, and roll out updates across every node at the click of a button.',
      'Appliances can be segregated into logical Zones—allowing administrators to streamline governance across regions and delegate Zone Managers per geography.',
      'AnexHub serves as a consolidated dashboard delivering NMS telemetry, critical configuration state, uptime/downtime tracking, and firmware version visibility across the entire appliance fleet.',
    ],
    callouts: [
      {
        badge: 'Ecosystem Synergy',
        title: 'Compatible with AnexFUSE',
        text: 'AnexHub works natively alongside AnexFUSE packet-level multi-WAN controllers and can be managed securely from any location.',
        linkHref: '/products/anexfuse-controller',
        linkLabel: 'Explore AnexFUSE Controller',
      },
    ],
    workflowHeading: 'How Does AnexHub Work?',
    workflowSteps: [
      {
        step: 'STEP 01',
        description:
          'Your AnexGATE ACE appliance communicates with the AnexHub Cloud automatically upon power-up, setting itself up and synchronizing baseline configurations.',
      },
      {
        step: 'STEP 02',
        description:
          'Configuration changes can be authored centrally in AnexHub Cloud or directly on the local AnexGATE ACE interface.',
      },
      {
        step: 'STEP 03',
        description:
          'Policy updates remain bidirectionally synchronized between the physical edge device and AnexHub Cloud.',
      },
      {
        step: 'STEP 04',
        description:
          'Whichever side holds the latest validated configuration automatically propagates updates to maintain drift-free fleet consistency.',
      },
    ],
    highlightsHeading: 'Key AnexHub Advantages',
    highlights: [
      'Faster Deployment: Zero-touch automation spins up remote gateway hardware without manual on-site setup.',
      'Reduced Errors: Eliminates manual CLI mistakes, delivering consistent, repeatable firewall & VPN configurations.',
      'Scalability: Built to onboard hundreds of locations rapidly (proven across 1,743+ distributed BFSI branches).',
      'Cost-Effective: Eliminates travel and field-staging expenses for distributed branch launches.',
      'Improved Security: Guarantees every edge device boots with hardened organizational security templates.',
      'Increased Productivity: Frees scarce senior network engineers from repetitive branch staging.',
      'Better Control: Zone-based delegation gives IT teams granular visibility and authority per region.',
      'Compliance: Maintains verifiable configuration baselines and audit consistency to reduce regulatory risk.',
    ],
    screenshots: [
      {
        title: 'Dashboard Overview',
        src: '/legacy-media/img/hub/2023-04-12_11-09.png',
        caption: 'Unified AnexHub single-pane fleet health, telemetry, and active device overview.',
      },
      {
        title: 'Device Status & Version Tracking',
        src: '/legacy-media/img/hub/device_dashboard.png',
        caption: 'Per-appliance uptime, WAN links, firmware version & synchronization tracking.',
      },
      {
        title: 'Zone-Based Fleet Segregation',
        src: '/legacy-media/img/hub/Zones1.png',
        caption: 'Logical zone hierarchy enabling delegated regional monitoring and batch policy updates.',
      },
    ],
    externalLinks: [
      { label: 'AnexHub Android App', href: WEBSITE_LINKS.apps.anexHubAndroid, external: true },
      { label: 'AnexHub iOS App', href: WEBSITE_LINKS.apps.anexHubIos, external: true },
      { label: 'AnexHub & AnexShield Solutions Brief (PDF)', href: '#product-resources' },
    ],
  },

  anexshield: {
    slug: 'anexshield',
    breadcrumbLabel: 'AnexShield (AnexDNS)',
    headline: 'Protect Your Network with AnexShield / AnexDNS — Where Security Meets Simplicity',
    coverImage: '/legacy-media/img/dns/g197026.png',
    coverAlt: 'AnexShield and AnexDNS cloud web security workflow',
    introParagraphs: [
      'Protect your business from online threats with AnexShield (AnexDNS)—our cloud-based DNS web filtering solution delivering real-time protection against malware, phishing, command-and-control domains, and risky web categories.',
      'Manage web security policies from anywhere whether users are at headquarters, remote branch offices, or on the move—monitor DNS usage, block unwanted sites, and restrict specific content categories in just a few clicks.',
      'Pair cloud-enforced DNS filtering seamlessly with AnexGATE ACE and USG appliances without deploying extra physical filtering servers.',
    ],
    workflowHeading: 'How Does AnexGATE DNS (AnexShield) Work?',
    workflowSteps: [
      {
        step: 'STEP 01',
        title: 'Request Initiated',
        description: 'User requests access to a website or cloud application through the AnexGATE ACE / edge gateway.',
        image: '/legacy-media/img/dns/d1.png',
      },
      {
        step: 'STEP 02',
        title: 'Cloud DNS Lookup',
        description: 'ACE redirects the DNS resolution query to AnexGATE DNS (AnexShield Cloud) for policy confirmation.',
        image: '/legacy-media/img/dns/d2.png',
      },
      {
        step: 'STEP 03',
        title: 'Real-Time Policy Check',
        description: 'Cloud DNS cross-checks millions of categorized and malicious domains against your active corporate policy.',
        image: '/legacy-media/img/dns/d3.png',
      },
      {
        step: 'STEP 04',
        title: 'Allow or Block Action',
        description: 'Clean traffic proceeds seamlessly while phishing, malware & restricted categories are blocked and logged immediately.',
        image: '/legacy-media/img/dns/d4.png',
      },
    ],
    highlightsHeading: 'Key Features',
    highlights: [
      'Cloud-based DNS web filtering blocking malware, phishing, and command-and-control threats',
      'Real-time threat analysis paired with customizable per-group and per-site filtering policies',
      'Granular access control governing websites, categories, and risky web applications',
      'Centralized cloud policy administration accessible from any location at any time',
      'Zero extra hardware complexity or local appliance sprawl needed at remote sites',
      'Built-in reputation database covering millions of safe and malicious domains',
      'Detailed reporting and historical analytics monitoring organization-wide usage and blocked attempts',
    ],
    externalLinks: [
      { label: 'Explore SASE Solution Architecture', href: '/solutions/sase' },
      { label: 'Contact Security Team', href: '/work-with-us' },
    ],
  },

  anexspot: {
    slug: 'anexspot',
    breadcrumbLabel: 'AnexSPOT',
    headline: 'The Most Innovative & Secure Cloud Wi-Fi Solution',
    coverImage: '/legacy-media/img/anexspot/anexspot.png',
    coverAlt: 'AnexSPOT Cloud Wi-Fi and Captive Portal AAA showcase',
    introParagraphs: [
      'AnexSPOT is a secure, cloud-managed guest Wi-Fi hotspot and Authentication, Authorization & Accounting (AAA) solution engineered for hospitality, healthcare, education, retail, airports, and public spaces offering Wi-Fi as a service.',
      'Completely customizable with branded splash pages and promotional campaigns, AnexSPOT keeps guest traffic strictly isolated while controlling per-user bandwidth, session quotas, and malicious web/proxy misuse via integrated AnexShield malware & anti-virus protection.',
    ],
    screenshots: [
      {
        title: 'AnexSPOT Cloud Management Dashboard',
        src: '/legacy-media/img/anexspot/dashboard1.png',
        caption: 'Centralized session telemetry, OTP logs, user campaigns, and per-location hotspot oversight.',
      },
      {
        title: 'AnexSPOT Multi-Site AAA & AnexShield Network Architecture',
        src: '/legacy-media/img/anexspot/rect2185.png',
        caption: 'Multi-store dual-ISP edge routers authenticating visitors against Anex Cloud (AnexSPOT + AnexShield).',
      },
    ],
    valueAdditionHeading: 'Value Addition Pillars',
    valueAdditions: [
      {
        title: 'ENGAGEMENT',
        items: [
          'Customize branded captive portal landing pages with logos and tailored banners',
          'Deliver targeted video commercials, email/SMS promotions, ads & feedback surveys',
          'Customize accessible content and allocate session durations or data caps',
        ],
      },
      {
        title: 'INTELLIGENCE',
        items: [
          'Flexible login options: Mobile OTP, MAC-based login + optional 2FA, Google SSO & temporary vouchers',
          'Smart device recognition with multi-point seamless roaming across zones/locations',
          'VIP access profiles prioritizing bandwidth for loyalty members and premium guests',
        ],
      },
      {
        title: 'SECURITY',
        items: [
          'Built-in Malware, Anti-Virus, and Malicious Content blocking powered by AnexShield',
          'Blocks unapproved proxy and VPN misuse on guest wireless SSIDs',
          'Complete subnet isolation keeping internal POS, ERP, and medical servers unreachable',
        ],
      },
      {
        title: 'MONITORING',
        items: [
          'Comprehensive real-time dashboard tracking session times, bandwidth & active guest counts',
          'Traffic, bandwidth & session graphs alongside Allowed / Blocked website directories',
          'ERP integration and audit-ready regulatory usage reports',
        ],
      },
    ],
    workflowHeading: 'How AnexSPOT Works (Datasheet Workflow)',
    workflowSteps: [
      {
        step: 'STEP 01 · Guest Login',
        description: 'Customers connect securely using Mobile OTP, Google SSO, MAC+2FA, or time/data vouchers.',
      },
      {
        step: 'STEP 02 · Capture & Brand',
        description: 'Captures verified details (name, email, phone) and displays a branded welcome page with tailored offers.',
      },
      {
        step: 'STEP 03 · Engage & Integrate',
        description: 'Triggers personalized email/SMS campaigns, surveys, or syncs customer records with your ERP platform.',
      },
      {
        step: 'STEP 04 · Safe Browsing',
        description: 'Enforces built-in AnexShield malware blocking, proxy restrictions, and per-user bandwidth caps.',
      },
      {
        step: 'STEP 05 · Real-Time Insights',
        description: 'Provides actionable dashboard analytics on session behavior, traffic patterns & engagement ROI.',
      },
    ],
    visualPillarsHeading: 'Salient Features',
    visualPillars: [
      {
        icon: '/legacy-media/img/anexspot/worldwide.png',
        title: 'INTERNET CONTROL',
        description: 'Controlled access to bandwidth, session time, fair-usage data caps, and custom network policies.',
      },
      {
        icon: '/legacy-media/img/anexspot/hotspot.png',
        title: 'HOTSPOT LOCATIONS',
        description: 'Allocate customized Wi-Fi access points and multi-location AAA policies per branch feasibility.',
      },
      {
        icon: '/legacy-media/img/anexspot/ads.png',
        title: 'MAIL CAMPAIGNS',
        description: 'Trigger intro and promotional campaigns to visitors upon connection with video ads and tracking.',
      },
      {
        icon: '/legacy-media/img/anexspot/settings.png',
        title: 'ERP INTEGRATION',
        description: 'Integrate seamlessly with existing ERP/CRM systems for unified customer data management.',
      },
      {
        icon: '/legacy-media/img/anexspot/Picture1.png',
        title: 'ADS & COMMERCIALS',
        description: 'Deliver targeted commercials and sponsor banners during Wi-Fi login with campaign metrics.',
      },
      {
        icon: '/legacy-media/img/anexspot/Picture2.png',
        title: 'SOCIAL WIFI',
        description: 'Frictionless sign-in across OTP, Google SSO, social profiles, and custom login methods.',
      },
      {
        icon: '/legacy-media/img/anexspot/Picture3.png',
        title: 'SURVEYS',
        description: 'Gather instant visitor feedback, satisfaction scores, and customer experience surveys.',
      },
      {
        icon: '/legacy-media/img/anexspot/Picture4.png',
        title: 'REPORTS & STATS',
        description: 'Generate detailed regulatory logs, browsing summaries, and engagement analytics.',
      },
    ],
    applicationsHeading: 'Industries & Applications',
    applications: [
      'Corporate Offices',
      'Manufacturing',
      'Airports',
      'Cafés & Restaurants',
      'Educational Institutions',
      'Hospitals & Clinics',
      'Railway Stations',
      'Shopping Malls',
      'Hotels & Resorts',
    ],
  },

  'anexfuse-controller': {
    slug: 'anexfuse-controller',
    breadcrumbLabel: 'AnexFUSE',
    headline: 'AnexFUSE · Packet-Level Multi-WAN & Dual-SIM Bonding Controller',
    coverImage: '/legacy-media/img/fusion/fusion1.png',
    coverAlt: 'AnexFUSE packet-level bandwidth bonding architecture',
    introParagraphs: [
      'Bandwidth is critical for modern distributed operations—online collaboration, ERP synchronization, CCTV feeds, and cloud applications require both high capacity and uninterrupted uptime even in remote locations.',
      'Traditional load balancing improves aggregate capacity across users, yet a single TCP session remains capped by one WAN link. AnexFUSE goes beyond connection-level balancing by orchestrating traffic at the individual packet level—bonding multiple broadband, MPLS, USB, and 4G SIM uplinks for single-flow speedup and fault tolerance.',
    ],
    screenshots: [
      {
        title: 'Combined Throughput (Packet-Level Bonding)',
        src: '/legacy-media/img/fusion/Artboard 6.png',
        caption:
          'When multiple WAN links are online, individual packets take parallel paths and reassemble at the AnexFUSE Controller—boosting even single-session FTP, SMB & rsync throughput.',
      },
      {
        title: 'Active / Passive Failover Mode (5X Faster L2 + L3 Cutover)',
        src: '/legacy-media/img/fusion/Artboard 7.png',
        caption:
          'Operating at both Layer 2 and Layer 3, AnexFUSE fails over to SIM2 / secondary WAN automatically when primary WAN drops—up to 5x faster than legacy VPN failover.',
      },
      {
        title: 'Active / Passive Failover Verification Flow',
        src: '/legacy-media/img/fusion/Artboard 8.png',
        caption: 'Automated tunnel recovery maintaining continuous VPN reachability across SIM and wired WAN transitions.',
      },
      {
        title: 'Fault Tolerance — Zero Packet Loss Mode',
        src: '/legacy-media/img/fusion/AnexFUSE_Fault_Tolerance.png',
        caption:
          'Transmits redundant packet copies across parallel uplinks with controller deduplication—eliminating jitter and packet drops for VoIP and real-time feeds.',
      },
    ],
    valueAdditionHeading: 'Highlighted Deployment Verticals',
    valueAdditions: [
      {
        title: 'Voice over IP (VoIP)',
        items: [
          'Zero Packet Loss Fault Tolerance keeps mission-critical voice calls crystal clear even when an underlying ISP drops.',
        ],
      },
      {
        title: 'High-Definition Video Broadcasting',
        items: [
          'Packet bonding combines multiple broadband and LTE links so remote outside broadcast & surveillance streams run at HD resolution.',
        ],
      },
      {
        title: 'Remote Banking & Finance',
        items: [
          'Combines SIM, USB, and broadband circuits with instant failover to keep core banking terminals online in remote branches.',
        ],
      },
    ],
    visualPillarsHeading: 'Additional Industry Applications',
    visualPillars: [
      { icon: '/legacy-media/icons/Manufacturing.png', title: 'Manufacturing', description: 'Always-on multi-WAN factory ERP & floor telemetry.' },
      { icon: '/legacy-media/icons/hospital.png', title: 'Hospitals', description: 'Continuous healthcare imaging & remote diagnostics uptime.' },
      { icon: '/legacy-media/icons/Logistics.png', title: 'Logistics', description: 'Resilient warehouse hubs, barcode scanners & vehicle depots.' },
      { icon: '/legacy-media/icons/surveillance.png', title: 'Surveillance Industry', description: 'Uninterrupted remote CCTV / NVR streaming over bonded links.' },
    ],
    externalLinks: [
      { label: 'Explore AnexHub Compatibility', href: '/products/anexhub' },
      { label: 'Explore Multi-Link Failover Solution', href: '/solutions/multilink-failover' },
    ],
  },

  'anexgate-patrol': {
    slug: 'anexgate-patrol',
    breadcrumbLabel: 'AnexGATE Patrol',
    headline: 'AnexGATE Patrol · Internal Threat Management & Endpoint DLP',
    introParagraphs: [
      'UNMATCHED SOLUTION FOR SECURING CONFIDENTIAL DATA EVEN WHILE WORKING FROM HOME OR WORKING REMOTELY.',
      'As remote and hybrid work expands, intellectual property and confidential client files accessed from public networks face heightening exposure risks—not just externally, but from internal leakage via removable media, printing, personal webmail, or file-transfer portals.',
      'AnexGATE Patrol gives IT administrators granular tracking, blocking, and auditing of every file transfer attempt across employee endpoints, paired seamlessly with encrypted AnexGATE VPN access back to headquarters.',
    ],
    visualPillarsHeading: '4 Endpoint Leak Prevention Controls',
    visualPillars: [
      {
        icon: '/legacy-media/img/threat/1.png',
        title: 'Block USB & Removable Storage',
        description:
          'Stop unauthorized file copying to USB drives completely—or selectively allow USB while logging and monitoring every transferred file.',
      },
      {
        icon: '/legacy-media/img/threat/4.png',
        title: 'Block Print of Documents',
        description:
          'Prevent printing of confidential intellectual property documents onto unauthorized local or home printers.',
      },
      {
        icon: '/legacy-media/img/threat/3.png',
        title: 'Block File Attachments & Uploads',
        description:
          'Prevent employees from attaching confidential documents to personal email accounts or uploading to cloud file-sharing apps.',
      },
      {
        icon: '/legacy-media/img/threat/2.png',
        title: 'Block Drag & Drop / Cut-Copy',
        description:
          'Disable drag-and-drop and clipboard transfer of protected corporate files into unauthorized applications.',
      },
    ],
    valueAdditionHeading: 'Integrated Value Addition',
    valueAdditions: [
      {
        title: 'Integrated Secure VPN Solution',
        items: [
          'Combining AnexGATE Patrol with AnexGATE VPN creates an unprecedented end-to-end architecture for remote access.',
          'Remote employees reach authorized confidential files on head-office servers through encrypted VPN tunnels without being able to exfiltrate or tamper with intellectual property.',
        ],
      },
    ],
    systemRequirements: [
      { label: 'Operating System', value: 'Windows 7 / Windows 10' },
      { label: 'Memory (RAM)', value: '4 GB' },
      { label: 'Storage Footprint', value: '35 MB used' },
      { label: 'VPN Integration', value: 'AnexGATE SSL / IPSec VPN Tunnel' },
    ],
    video: {
      src: '/legacy-media/videos/patrol.mp4',
      caption: 'AnexGATE Patrol Insider Data Protection Overview',
    },
    externalLinks: [
      { label: 'Internal Threat Management Solution', href: '/solutions/internal-threat-management' },
      { label: 'Work From Home Security Solution', href: '/solutions/work-from-home' },
    ],
  },

  anexstore: {
    slug: 'anexstore',
    breadcrumbLabel: 'AnexSTORE - NAS',
    headline: 'AnexSTORE - NAS · Centralized File Server & Data Security Appliance',
    coverImage: '/legacy-media/img/g1358.png',
    coverAlt: 'AnexSTORE Network Attached Storage appliance',
    introParagraphs: [
      'Data is one of the most critical assets for modern organizations. Businesses rely on fast, dependable access to large centralized repositories at Head Office—while ensuring only strictly authorized users gain entry.',
      'What is NAS? Network Attached Storage (NAS) creates a unified high-capacity storage hub at your Head Office or Data Centre for seamless storage, retrieval, and backup—acting like a secure private cloud inside your own perimeter.',
      'AnexSTORE is a custom-engineered NAS appliance featuring flexible dual-vertical architecture (active shared storage + automated versioned backup), scalable expansion, granular access permissions, and predictable total cost.',
    ],
    highlightsHeading: 'Key Features',
    highlights: [
      'Storage split cleanly into two verticals: active high-speed access and dedicated backup storage for all organizational files',
      'Custom-built hardware and volume layout matching your company’s specific operational workflows',
      'Fast, reliable file retrieval over encrypted VPN / LAN transfer channels restricted to authorized users',
      'Granular user permission and access control strengthening data privacy and productivity',
      'Cost-effective private cloud storage for organizations sharing large volumes across branches',
      'Simple plug-and-expand disk scalability as data retention demands increase',
    ],
    valueAdditionHeading: 'Organizational Advantages',
    valueAdditions: [
      {
        title: 'Operational & Economic Benefits',
        items: [
          'Cost-effective solution for large data-heavy organizations eliminating recurring third-party cloud storage markups',
          'Fast and secure LAN / VPN file transfer throughput',
          'Simple operation requiring zero dedicated storage specialists—automated backups maintain version history',
          'Easily expandable disk and capacity architecture',
        ],
      },
    ],
  },
};
