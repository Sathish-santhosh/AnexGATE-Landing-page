export interface SolutionItem {
  slug: string;
  numberTag: string;
  title: string;
  category: string;
  summary: string;
  challenges: string[];
  approach: string[];
  products: string[];
  blueprintDetails: string[];
}

export const SOLUTIONS: SolutionItem[] = [
  {
    slug: 'secure-branch-connectivity',
    numberTag: '01 / BRANCH NETWORKING',
    title: 'Secure Branch Connectivity',
    category: 'WAN & Perimeter Security',
    summary:
      'Connect distributed regional branches to headquarters and data centers over resilient multi-WAN links backed by integrated firewall enforcement.',
    challenges: [
      'Single-carrier broadband or leased line outages disconnecting remote offices',
      'Unencrypted branch traffic and inconsistent firewall policy hygiene across locations',
      'High administrative overhead sending technicians to configure remote sites',
    ],
    approach: [
      'Combine wired broadband, lease lines, and 4G LTE cellular backup for continuous reachability',
      'Enforce uniform stateful firewall, IDS/IPS, and content filtering at every branch edge',
      'Automate onboarding and IPsec VPN overlay tunnels centrally',
    ],
    products: ['ACE SD-WAN Router', 'Unified Security Gateway (USG)', 'AnexHub'],
    blueprintDetails: [
      'Active/backup multi-WAN uplinks with cellular SIM failover',
      'Encrypted IPsec site-to-site tunnels to HQ concentrators',
      'Role-based local LAN segmentation (Staff LAN vs Guest Wi-Fi)',
    ],
  },
  {
    slug: 'sd-wan',
    numberTag: '02 / INTELLIGENT EDGE',
    title: 'SD-WAN',
    category: 'Software-Defined WAN',
    summary:
      'Bond multiple affordable ISP circuits and LTE links with dynamic path selection, load balancing, and automatic failover across branches.',
    challenges: [
      'Prohibitive costs and long provisioning delays of legacy MPLS circuits',
      'Voice, ERP, and cloud SaaS degradation during ISP brownouts or packet loss',
      'Lack of real-time visibility into per-link performance across branch sites',
    ],
    approach: [
      'Aggregate heterogeneous uplinks (Fiber, Broadband, 4G/5G SIM, MPLS) via ACE SD-WAN routers',
      'Continuously monitor path latency and automatically fail over sub-second on carrier loss',
      'Manage policy rules and firmware uniformly through AnexConnect',
    ],
    products: ['ACE SD-WAN Router', 'AnexConnect', 'AnexHub'],
    blueprintDetails: [
      'Multi-WAN load balancing across active ISP links',
      'Dual-SIM LTE hardware backup protecting point-of-sale and ERP traffic',
      'Centralized link health telemetry across all remote nodes',
    ],
  },
  {
    slug: 'unified-threat-management',
    numberTag: '03 / PERIMETER DEFENSE',
    title: 'Unified Threat Management (UTM)',
    category: 'Network Cybersecurity',
    summary:
      'Consolidate stateful firewalling, IDS/IPS, gateway anti-malware, web filtering, and VPN security into a single indigenous appliance layer.',
    challenges: [
      'Sprawling point security tools creating management blind spots and alert fatigue',
      'Ransomware, malicious downloads, and unauthorized outbound network traffic',
      'Strict domestic sourcing and compliance reporting demands',
    ],
    approach: [
      'Deploy AnexGATE USG / AG Series appliances sized from SMB offices to data centers',
      'Enable multi-engine inspection covering IPS signatures, gateway AV/AS, and web policies',
      'Centralize audit logs for internal security reviews and compliance tracking',
    ],
    products: ['Unified Security Gateway (USG)', 'AnexShield'],
    blueprintDetails: [
      'Zone-based firewall policies separating WAN, DMZ, LAN, and Guest segments',
      'Inline Intrusion Prevention System (IPS) blocking exploit signatures',
      'Application control & proxy web cache acceleration',
    ],
  },
  {
    slug: 'secure-remote-access',
    numberTag: '04 / HYBRID WORKFORCE',
    title: 'Secure Remote Access',
    category: 'Zero-Trust Workforce Connectivity',
    summary:
      'Authenticate remote employees, partners, and field engineers reliably from Windows, macOS, Android, and iOS endpoints without exposing internal servers.',
    challenges: [
      'Remote employees accessing internal ERP, billing, or file shares over untrusted home Wi-Fi',
      'Password-only VPN access vulnerable to credential theft',
      'Platform fragmentation across laptops and mobile devices',
    ],
    approach: [
      'Enforce SSL and IPsec remote access with Multi-Factor Authentication (MFA)',
      'Provide native AnexGATE cross-platform client utilities across desktop and mobile OSes',
      'Restrict each user identity strictly to authorized internal subnets',
    ],
    products: ['VPN Concentrators', 'Unified Security Gateway (USG)'],
    blueprintDetails: [
      'Cross-platform encrypted client access (Windows / macOS / iOS / Android)',
      'MFA verification prior to session tunnel establishment',
      'Least-privilege firewall ACLs per user group',
    ],
  },
  {
    slug: 'vpn-connectivity',
    numberTag: '05 / ENCRYPTED TUNNELS',
    title: 'VPN Connectivity',
    category: 'Site-to-Site & Hub Aggregation',
    summary:
      'Establish resilient, standards-based encrypted IPsec and SSL VPN interconnects between headquarters, branches, and remote sites.',
    challenges: [
      'Branch sites behind dynamic ISP IPs struggling to maintain persistent HQ tunnels',
      'Scaling hundreds of concurrent encrypted remote tunnels reliably',
      'Maintaining failover resilience when primary fiber circuits drop',
    ],
    approach: [
      'Deploy dedicated VPN 10–VPN 500 Concentrators at HQ to terminate branch meshes cleanly',
      'Combine dynamic IP tunnel negotiation with multi-WAN failover on ACE & USG edge devices',
      'Continuously log tunnel uptime and traffic metrics',
    ],
    products: ['VPN Concentrators', 'Unified Security Gateway (USG)', 'ACE SD-WAN Router'],
    blueprintDetails: [
      'Hub-and-spoke IPsec & SSL VPN concentration at corporate data centers',
      'Automatic dead-peer detection (DPD) and secondary WAN tunnel cutover',
      'Isolated branch routing policies',
    ],
  },
  {
    slug: 'sase',
    numberTag: '06 / CONVERGED EDGE',
    title: 'Secure Access Service Edge (SASE)',
    category: 'Converged Networking & Cloud Security',
    summary:
      'Unify software-defined WAN routing at the branch edge with cloud-assisted web security, central policy orchestration, and encrypted user access.',
    challenges: [
      'Backhauling all branch cloud-SaaS traffic through central HQ causing latency spikes',
      'Inconsistent web security policies between headquarters and mobile/branch users',
      'High complexity coordinating disparate routing and cloud filtering vendors',
    ],
    approach: [
      'Pair ACE SD-WAN branch routing with AnexShield cloud web security and USG perimeter defense',
      'Manage fleets uniformly using AnexConnect while securing mobile endpoints via VPN clients',
      'Route direct cloud traffic safely while preserving sensitive internal inspection',
    ],
    products: ['ACE SD-WAN Router', 'AnexShield', 'AnexConnect', 'VPN Concentrators'],
    blueprintDetails: [
      'Converged SD-WAN branch breakout paired with cloud web policy filtering',
      'Unified identity-aware access for hybrid employees',
      'Single-screen central operational telemetry',
    ],
  },
  {
    slug: 'zero-touch-deployment',
    numberTag: '07 / AUTOMATED ROLLOUT',
    title: 'Zero-Touch Deployment',
    category: 'Branch Provisioning Automation',
    summary:
      'Ship pre-linked AnexGATE hardware directly to new branches and automate onboarding without dispatching specialized CLI engineers.',
    challenges: [
      'Delaying store, clinic, or branch launches waiting for scarce IT engineers to travel',
      'Manual human errors in firewall rules or VPN shared keys during manual setup',
      'Difficulty rolling out identical baseline templates across wide geographies',
    ],
    approach: [
      'Stage WAN, firewall, and tunnel templates centrally inside AnexHub prior to shipment',
      'Ship hardware to non-technical site staff—device self-provisions upon broadband power-up',
      'Monitor automated provisioning status cleanly from central IT headquarters',
    ],
    products: ['AnexHub', 'ACE SD-WAN Router', 'AnexConnect'],
    blueprintDetails: [
      'Hardware serial-mapped provisioning profiles',
      'Automated policy pull over initial WAN connection',
      'Post-onboarding telemetry verification in AnexConnect',
    ],
  },
  {
    slug: 'centralised-network-management',
    numberTag: '08 / UNIFIED NMS',
    title: 'Centralised Network Management',
    category: 'Fleet Operations & Control',
    summary:
      'Monitor uplink health, manage branch configurations, and audit fleet activity from one centralized operational console.',
    challenges: [
      'Logging into dozens of standalone branch firewall GUIs individually for policy updates',
      'Slow incident resolution when branch connectivity drops intermittently',
      'Lack of consolidated fleet health visibility for CTOs and MSP teams',
    ],
    approach: [
      'Consolidate branch SD-WAN and gateway oversight through AnexConnect',
      'Standardize policy distribution and health alerting across distributed regions',
      'Leverage diagnostic utilities (such as AnexDebug) to isolate uplink or DNS issues fast',
    ],
    products: ['AnexConnect', 'AnexHub', 'ACE SD-WAN Router'],
    blueprintDetails: [
      'Fleet-wide device reachability and WAN link status dashboard',
      'Centralized configuration push and firmware lifecycle workflows',
      'Unified diagnostic log aggregation',
    ],
  },
  {
    slug: 'iot-ot-scada-security',
    numberTag: '09 / INDUSTRIAL & OT',
    title: 'IoT / OT / SCADA Security',
    category: 'Critical Infrastructure & Factory Defense',
    summary:
      'Isolate sensitive operational technology (OT), SCADA controllers, and connected industrial assets from corporate IT threats and external exposure.',
    challenges: [
      'Legacy PLCs and SCADA servers incapable of running host endpoint security software',
      'Flat IT-to-OT networks permitting ransomware lateral movement onto plant equipment',
      'Insecure vendor remote maintenance links into critical machinery',
    ],
    approach: [
      'Segment industrial zones tightly behind AnexGATE security gateways',
      'Apply unidirectional data-flow isolation concepts where one-way telemetry export is required',
      'Enforce authenticated VPN jump-access for authorized maintenance contractors',
    ],
    products: ['Unified Security Gateway (USG)', 'OT / SCADA Defense', 'VPN Concentrators'],
    blueprintDetails: [
      'Strict DMZ separation between corporate ERP IT and factory floor OT subnets',
      'Hardware-enforced one-way optical transfer concepts for SCADA monitoring isolation',
      'Detailed session logging for vendor maintenance access',
    ],
  },
  {
    slug: 'hospitality-guest-wifi',
    numberTag: '10 / GUEST ACCESS AAA',
    title: 'Hospitality Guest Wi-Fi & Captive Portal',
    category: 'Managed Public Wi-Fi & BYOD',
    summary:
      'Deliver frictionless branded guest Wi-Fi with AAA authentication, bandwidth fairness, and strict isolation from billing and property systems.',
    challenges: [
      'Guest smartphones consuming full property bandwidth or risking lateral access to POS terminals',
      'Meeting regulatory user session authentication and logging mandates',
      'Managing daily vouchers, room logins, or OTP onboarding cleanly',
    ],
    approach: [
      'Activate AnexSPOT captive portal AAA directly within the AnexGATE perimeter',
      'Isolate visitor wireless VLANs rigorously from internal finance and PMS subnets',
      'Enforce fair per-user speed caps, session timeouts, and compliant session accounting logs',
    ],
    products: ['AnexSPOT', 'Unified Security Gateway (USG)'],
    blueprintDetails: [
      'Custom splash portal with OTP, voucher, or credential sign-in',
      'Isolated guest subnet preventing cross-client or internal LAN discovery',
      'Automated AAA usage and session logging',
    ],
  },
  {
    slug: 'network-monitoring',
    numberTag: '11 / OBSERVABILITY & LOGS',
    title: 'Network Monitoring & Reporting',
    category: 'Traffic Visibility & Diagnostics',
    summary:
      'Gain clear visibility into WAN uptime, user bandwidth usage, blocked threats, and historical compliance logs across every gateway.',
    challenges: [
      'Blind spots during sudden internet slowdowns or unexpected WAN consumption',
      'Inability to trace historical user sessions during compliance audits',
      'Time wasted manually correlating disconnected device logs',
    ],
    approach: [
      'Capture granular traffic, threat, and interface telemetry on AnexGATE USG appliances',
      'Track distributed branch WAN state in real time via AnexConnect',
      'Diagnose link anomalies rapidly with integrated troubleshooting logs',
    ],
    products: ['AnexConnect', 'Unified Security Gateway (USG)', 'ACE SD-WAN Router'],
    blueprintDetails: [
      'Live WAN throughput and failover event timelines',
      'Top applications, web destinations, and threat category reports',
      'Audit-ready firewall and session log retention',
    ],
  },
  {
    slug: 'data-loss-prevention',
    numberTag: '12 / DATA PROTECTION',
    title: 'AI-Powered Data Loss Prevention (DLP)',
    category: 'Outbound Data Governance',
    summary:
      'Detect and prevent unauthorized exfiltration of confidential corporate files and sensitive records leaving your perimeter.',
    challenges: [
      'Unintended or malicious leakage of proprietary designs, financial sheets, or customer data',
      'Shadow uploads through unapproved cloud file-sharing portals and webmail',
      'Maintaining visibility across encrypted and application-layer egress channels',
    ],
    approach: [
      'Combine AnexGATE AI-powered DLP workflows with granular application and web filtering',
      'Restrict risky file transfer platforms while auditing outbound corporate payloads',
      'Alert administrators immediately upon anomalous data egress patterns',
    ],
    products: ['Unified Security Gateway (USG)', 'AnexShield'],
    blueprintDetails: [
      'Application-aware policy controls for file uploads and shadow SaaS tools',
      'Behavioral monitoring and policy violation alerts',
      'Audit trail capturing policy enforcement actions',
    ],
  },
  {
    slug: 'malware-analysis',
    numberTag: '13 / THREAT INSPECTION',
    title: 'Malware Analysis & Sandbox Inspection',
    category: 'Advanced Threat Defense',
    summary:
      'Identify evasive payloads and zero-day threats through multi-layered gateway inspection and isolated behavioral malware analysis workflows.',
    challenges: [
      'Evasive malware bypassing basic legacy signature-only antivirus checks',
      'Phishing links and malicious attachments targeting finance and operations staff',
      'Need to inspect suspicious artifacts safely without endangering production endpoints',
    ],
    approach: [
      'Combine gateway antivirus, IPS, and web filtering with isolated malware sandbox workflows',
      'Block malicious command-and-control callbacks at the AnexGATE perimeter',
      'Consolidate threat telemetry to tighten organizational defense policies',
    ],
    products: ['Unified Security Gateway (USG)', 'AnexShield'],
    blueprintDetails: [
      'Multi-engine gateway AV + IPS signature inspection',
      'Isolated sandbox inspection workflow for unknown suspicious payloads',
      'Real-time threat blocking and forensic event alerts',
    ],
  },
];

/** Additional solutions present in Website (anexgate.com) linked from /solutions & /products without altering header dropdowns. */
export const ADDITIONAL_SOLUTIONS: SolutionItem[] = [
  {
    slug: 'integrated-security',
    numberTag: '14 / INTEGRATED SURVEILLANCE',
    title: 'Integrated Security & Surveillance',
    category: 'Security & Surveillance',
    summary:
      'Unify multi-WAN branch connectivity, encrypted SSL VPN tunnels, remote DVR/NVR health checks, and IP surveillance monitoring onto one cost-effective network.',
    challenges: [
      'High capital investment deploying separate network security and surveillance infrastructures across locations',
      'Uncertain broadband connectivity at remote ATM, highway, and warehouse sites breaking live CCTV monitoring',
      'Lack of unified uptime/downtime alerts across cameras, biometric sensors, and branch links',
    ],
    approach: [
      'Route NVR/DVR feeds through AnexGATE ACE Multi-WAN + Dual-SIM routers with near-100% auto failover',
      'Transmit remote video securely over encrypted SSL VPN channels to authorized HQ monitoring desks',
      'Combine AnexGATE perimeter security with AnexSECURE IP cameras, PoE, NVR/DVR & automated health reports',
    ],
    products: ['ACE SD-WAN Router', 'Unified Security Gateway (USG)', 'VPN Concentrators'],
    blueprintDetails: [
      'Multi-WAN + Dual 4G SIM auto-failover keeping remote surveillance continuously reachable',
      'End-to-end encrypted SSL VPN camera monitoring from HQ centers',
      'Integrated online camera/device health check-up and scheduled email reports',
    ],
  },
  {
    slug: 'mpls-replacement',
    numberTag: '15 / WAN TRANSFORMATION',
    title: 'MPLS Replacement',
    category: 'Software-Defined WAN',
    summary:
      'Augment or replace costly, rigid single-carrier MPLS links with resilient broadband, bonded 4G/LTE SIMs, and encrypted SD-WAN overlays via AnexGATE ACE.',
    challenges: [
      'Single-provider MPLS unavailability across all branches forcing reliance on multiple MPLS clouds',
      '10–15% of branch sites lacking MPLS feasibility altogether',
      'High recurring MPLS bandwidth costs, slow coordination across ISPs, and total outages when links fail',
    ],
    approach: [
      'Deploy AnexGATE ACE drop-in appliances alongside existing MPLS without network disruption',
      'Automatically fail over from MPLS to local broadband, USB dongle, or 4G LTE SIMs and fail back upon restoration',
      'Aggregate WAN capacity and prioritize ERP/video applications over encrypted SSL/IPsec VPN tunnels',
    ],
    products: ['ACE SD-WAN Router', 'AnexFUSE', 'AnexConnect'],
    blueprintDetails: [
      'Seamless drop-in integration alongside existing MPLS routers',
      'Sub-second MPLS -> Broadband -> Dual-SIM cellular failover and automatic failback',
      'Fraction of leased-line cost across multi-branch rollouts',
    ],
  },
  {
    slug: 'multilink-failover',
    numberTag: '16 / CONTINUOUS UPTIME',
    title: 'Multi-Link Failover',
    category: 'WAN & Perimeter Security',
    summary:
      'Achieve near-100% internet uptime by automatically failing over and aggregating across MPLS, broadband, USB tethering, and Dual 4G SIM links.',
    challenges: [
      'Every hour of downtime on a single leased line or MPLS link stalling operations and revenue',
      'Rural and semi-urban branch sites experiencing frequent primary broadband disconnections',
      'Manual failover interruptions breaking active VoIP calls and VPN sessions',
    ],
    approach: [
      'Configure primary broadband/MPLS with secondary USB tethering and tertiary 4G SIM failover hierarchies',
      'Aggregate usable bandwidth across SIM and USB links simultaneously for higher sustained output',
      'Automatically restore primary traffic seamlessly once the primary ISP recovers',
    ],
    products: ['ACE SD-WAN Router', 'AnexFUSE', 'Unified Security Gateway (USG)'],
    blueprintDetails: [
      'Multi-tier priority failover (MPLS/Broadband -> USB Tethering -> Dual 4G SIM)',
      'Simultaneous USB + SIM bandwidth aggregation',
      'Automatic primary-link cutback on circuit recovery',
    ],
  },
  {
    slug: 'internal-threat-management',
    numberTag: '17 / INSIDER THREAT',
    title: 'Internal Threat Management',
    category: 'Endpoint & Data Governance',
    summary:
      'Prevent unauthorized copying, printing, uploading, or sharing of intellectual property and confidential corporate files from internal or remote systems.',
    challenges: [
      'Patented designs, bills, mails, and customer records exposed via internal misuse or unmonitored devices',
      'Work-from-home endpoints accessing internal files outside office LAN perimeter controls',
      'Need for flexible policies blocking USBs while selectively allowing permitted workflows',
    ],
    approach: [
      'Deploy AnexGATE Patrol endpoint policies to block USB storage transfers, drag-and-drop/cut-copy, mail uploads & local printing',
      'Customize backend exceptions per role—tracking all allowed USB and file transfer events',
      'Scale economically across any organization size from centralized administration',
    ],
    products: ['AnexGATE Patrol', 'Unified Security Gateway (USG)'],
    blueprintDetails: [
      'USB transfer block & activity audit trail',
      'Drag-and-drop, cut/copy, webmail attachment & local print prevention',
      'Granular backend policy customization per department',
    ],
  },
  {
    slug: 'work-from-home',
    numberTag: '18 / SECURE WFH',
    title: 'Secure Work From Home (WFH)',
    category: 'Zero-Trust Workforce Connectivity',
    summary:
      'Equip remote employees with reliable Multi-WAN/4G-backed ACE SSL VPN connectivity paired with AnexGATE Patrol intellectual-property protection.',
    challenges: [
      'Home broadband instability and outages disrupting video meetings and remote operations',
      'Public home Wi-Fi security exposure when accessing corporate HQ servers and data centers',
      'Risk of remote endpoints leaking confidential corporate files through local USBs, printouts, or personal uploads',
    ],
    approach: [
      'Provide AnexGATE ACE Secure SSL VPN appliances with multi-link failover & bandwidth aggregation for WFH staff',
      'Combine remote tunnel encryption with AnexGATE Patrol DLP controls blocking printing, USB copy & uploads',
      'Maintain continuous, productive collaboration between hometown staff and HQ servers',
    ],
    products: ['ACE SD-WAN Router', 'AnexGATE Patrol', 'VPN Concentrators'],
    blueprintDetails: [
      '4G-backed AnexGATE ACE SSL VPN from remote / hometown offices to HQ servers',
      'AnexGATE Patrol endpoint policies protecting corporate documents on home laptops',
      'Continuous voice & video conference quality via Multi-Link Failover',
    ],
  },
];

export const ALL_SOLUTIONS: SolutionItem[] = [...SOLUTIONS, ...ADDITIONAL_SOLUTIONS];

export function getSolutionBySlug(slug: string): SolutionItem | undefined {
  return ALL_SOLUTIONS.find((s) => s.slug === slug);
}
