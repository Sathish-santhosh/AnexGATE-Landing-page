export interface IndustryItem {
  slug: string;
  name: string;
  kicker: string;
  summary: string;
  challenges: string[];
  solutions: string[];
  products: string[];
}

export const INDUSTRIES: IndustryItem[] = [
  {
    slug: 'banking-finance',
    name: 'Banking & Finance',
    kicker: 'BFSI & Cooperative Banking',
    summary:
      'Resilient multi-WAN branch connectivity, encrypted IPsec/SSL tunnels, and strict perimeter compliance for financial institutions and regional banks.',
    challenges: [
      'Frequent telecom outages disrupting core banking and ATM connectivity at rural and semi-urban branches',
      'Strict regulatory oversight requiring encrypted transport, user accountability, and perimeter DLP',
      'Securing hundreds of distributed branch networks without dedicated IT personnel on-site',
    ],
    solutions: ['Secure Branch Connectivity', 'SD-WAN', 'VPN Connectivity', 'Unified Threat Management (UTM)'],
    products: ['ACE SD-WAN Router', 'Unified Security Gateway (USG)', 'VPN Concentrators', 'AnexHub'],
  },
  {
    slug: 'education',
    name: 'Education',
    kicker: 'Schools, Colleges & Campuses',
    summary:
      'Safe, web-filtered internet delivery and manageable high-concurrency Wi-Fi onboarding for campuses, labs, and digital libraries.',
    challenges: [
      'Enforcing safe browsing policies and blocking inappropriate web content across student labs',
      'Fair bandwidth allocation across hundreds of concurrent student devices during online exams',
      'Separating administrative finance/ERP servers cleanly from student BYOD networks',
    ],
    solutions: ['Unified Threat Management (UTM)', 'Hospitality Guest Wi-Fi', 'Network Monitoring'],
    products: ['Unified Security Gateway (USG)', 'AnexShield', 'AnexSPOT'],
  },
  {
    slug: 'healthcare',
    name: 'Healthcare',
    kicker: 'Hospitals, Clinics & Diagnostic Centers',
    summary:
      'Continuous clinic connectivity, isolated visitor Wi-Fi, and multi-layered perimeter security protecting sensitive patient records and connected clinical systems.',
    challenges: [
      'Preventing ransomware or infected patient-area devices from reaching Electronic Health Record (EHR) servers',
      'Maintaining non-stop multi-clinic lab reporting across multi-ISP and LTE cellular backups',
      'Complying with strict confidentiality expectations around patient data transfers',
    ],
    solutions: ['Unified Threat Management (UTM)', 'SD-WAN', 'Hospitality Guest Wi-Fi', 'IoT / OT / SCADA Security'],
    products: ['Unified Security Gateway (USG)', 'ACE SD-WAN Router', 'AnexSPOT', 'AnexConnect'],
  },
  {
    slug: 'hospitality',
    name: 'Hospitality',
    kicker: 'Hotels, Resorts & Public Venues',
    summary:
      'Seamless branded guest Wi-Fi with AAA authentication paired with isolated back-office, POS, and Property Management System (PMS) defense.',
    challenges: [
      'Delivering hassle-free guest onboarding with regulatory session logging and fair speed limits',
      'Ensuring total isolation between public guest Wi-Fi VLANs and hotel payment/POS systems',
      'Keeping reservation and payment links online despite single-ISP outages',
    ],
    solutions: ['Hospitality Guest Wi-Fi', 'Unified Threat Management (UTM)', 'SD-WAN'],
    products: ['AnexSPOT', 'Unified Security Gateway (USG)', 'ACE SD-WAN Router'],
  },
  {
    slug: 'retail',
    name: 'Retail',
    kicker: 'Multi-Store & POS Networks',
    summary:
      'Plug-and-play zero-touch branch onboarding and LTE-backed billing continuity across retail stores, showrooms, and franchises.',
    challenges: [
      'ISP drops halting card payments and cloud POS billing during peak retail hours',
      'Launching dozens of new retail outlets rapidly without dispatching field CLI engineers',
      'Keeping store POS networks strictly isolated from in-store customer Wi-Fi',
    ],
    solutions: ['Zero-Touch Deployment', 'SD-WAN', 'Secure Branch Connectivity'],
    products: ['ACE SD-WAN Router', 'AnexHub', 'AnexConnect'],
  },
  {
    slug: 'manufacturing',
    name: 'Manufacturing & OT',
    kicker: 'Plants, Shop Floors & SCADA',
    summary:
      'Segregated perimeter protection and unidirectional isolation architectures connecting factory operations securely with corporate ERP.',
    challenges: [
      'Flat IT-to-OT networks risking lateral spread of malware onto legacy PLCs and assembly controllers',
      'Controlled vendor remote support access without exposing production assets to open internet scans',
      'Reliable site-to-ERP links from industrial estates with patchy single-carrier broadband',
    ],
    solutions: ['IoT / OT / SCADA Security', 'Secure Branch Connectivity', 'VPN Connectivity'],
    products: ['Unified Security Gateway (USG)', 'OT / SCADA Defense', 'ACE SD-WAN Router'],
  },
  {
    slug: 'government',
    name: 'Government',
    kicker: 'Public Sector, RTOs & Smart Infrastructure',
    summary:
      'Make in India Class-1 OEM networking and security appliances engineered for domestic reliability across municipal, transport, and public-sector networks.',
    challenges: [
      'Meeting domestic procurement and indigenous hardware sourcing mandates (GeM / Make in India)',
      'Connecting dispersed regional directorates, highways, and inspection offices reliably',
      'Maintaining comprehensive audit logging and strict data sovereignty',
    ],
    solutions: ['Unified Threat Management (UTM)', 'Secure Branch Connectivity', 'VPN Connectivity'],
    products: ['Unified Security Gateway (USG)', 'VPN Concentrators', 'ACE SD-WAN Router'],
  },
  {
    slug: 'logistics',
    name: 'Logistics & Warehousing',
    kicker: 'Distribution Hubs, Fleet Depots & Hubs',
    summary:
      'Always-on cellular-backed SD-WAN and zero-touch branch deployment for automated warehouses, weighbridge depots, and parcel hubs.',
    challenges: [
      'Peripheral warehouse locations dependent on reliable multi-SIM LTE failover alongside local broadband',
      'Zero local IT support across regional sorting centers and transit checkpoints',
      'Real-time synchronization of parcel scanning and volumetric telemetry back to central servers',
    ],
    solutions: ['SD-WAN', 'Zero-Touch Deployment', 'Centralised Network Management'],
    products: ['ACE SD-WAN Router', 'AnexHub', 'AnexConnect'],
  },
  {
    slug: 'enterprise',
    name: 'Enterprise & Corporate',
    kicker: 'Multi-Site Headquarters & Hybrid Teams',
    summary:
      'Unified multi-branch firewalling, scalable hub VPN concentration, cloud web security, and centralized fleet visibility for growing enterprises.',
    challenges: [
      'Consolidating security across headquarters, branch offices, and remote hybrid staff',
      'Eliminating fragmented single-point network devices with high licensing overheads',
      'Enforcing consistent web security, DLP, and threat monitoring across dispersed teams',
    ],
    solutions: ['SD-WAN', 'Secure Remote Access', 'SASE', 'Centralised Network Management', 'Data Loss Prevention'],
    products: ['Unified Security Gateway (USG)', 'ACE SD-WAN Router', 'VPN Concentrators', 'AnexConnect', 'AnexShield'],
  },
];
