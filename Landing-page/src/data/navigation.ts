import { ANEXDRAW_URL } from './ecosystem';

export interface NavLinkItem {
  label: string;
  href: string;
  description?: string;
}

export interface NavMenuGroup {
  label: string;
  href: string;
  external?: boolean;
  items?: NavLinkItem[];
}

export const MAIN_NAVIGATION: NavMenuGroup[] = [
  { label: 'Home', href: '/' },
  {
    label: 'Platform',
    href: '/products',
    items: [
      {
        label: 'Unified Security Gateway (USG)',
        href: '/products/usg',
        description: 'AG25–AG5000+ NGFW+UTM, 1.8–170 Gbps firewall with IDS/IPS, web filter & VPN.',
      },
      {
        label: 'ACE SD-WAN Router',
        href: '/products/ace-sdwan',
        description: 'Multi-WAN bonding, LTE SIM failover & intelligent branch routing.',
      },
      {
        label: 'VPN Concentrators',
        href: '/products/vpn-concentrators',
        description: 'VPN 10–VPN 500 scalable IPsec & SSL hubs for branches and teams.',
      },
      {
        label: 'AnexConnect NMS',
        href: '/products/anexconnect',
        description: 'Single-screen cloud fleet monitoring for distributed ACE routers.',
      },
      {
        label: 'AnexHub (Zero-Touch)',
        href: '/products/anexhub',
        description: 'Automated Zero-Touch onboarding for rapid branch rollouts.',
      },
      {
        label: 'AnexShield & AnexSPOT',
        href: '/products/anexshield',
        description: 'Cloud web filtering (AnexShield) and captive portal AAA (AnexSPOT).',
      },
      {
        label: 'AnexGATE Nexus (SIEM)',
        href: '/products/nexus',
        description: 'Centralised log correlation, alerting & threat response across all sites.',
      },
      {
        label: 'AnexGATE OT-Shield',
        href: '/products/ot-security',
        description: 'One-way OT → IT data diode protecting hospital, SCADA & critical networks.',
      },
      {
        label: 'Command Console Architecture',
        href: '/products/command-console',
        description: 'Interactive dual-pane console for perimeter screening, failover & cloud control.',
      },
      {
        label: 'Enterprise Appliances & Cloud Modules',
        href: '/products/appliances',
        description: 'Interactive 3D overview of USG, ACE SD-WAN, VPN & cloud management.',
      },
    ],
  },
  {
    label: 'Solutions',
    href: '/solutions',
    items: [
      {
        label: 'Secure Branch Connectivity',
        href: '/solutions/secure-branch-connectivity',
        description: 'Encrypted multi-WAN branch routing with integrated firewall inspection.',
      },
      {
        label: 'SD-WAN Orchestration',
        href: '/solutions/sd-wan',
        description: 'Bandwidth bonding, cellular failover, and application path selection.',
      },
      {
        label: 'Unified Threat Management',
        href: '/solutions/unified-threat-management',
        description: 'Consolidated firewall, IPS, anti-malware, web control & audit trails.',
      },
      {
        label: 'SASE & Remote Access',
        href: '/solutions/sase',
        description: 'Converged edge routing with AnexShield web guard & cross-platform VPN.',
      },
      {
        label: 'IoT / OT / SCADA Defense',
        href: '/solutions/iot-ot-scada-security',
        description: 'Industrial network isolation and unidirectional data-flow protection.',
      },
      {
        label: 'Hospitality Guest Wi-Fi',
        href: '/solutions/hospitality-guest-wifi',
        description: 'Isolated AnexSPOT captive portal AAA for hotels, campuses & clinics.',
      },
      {
        label: 'Solutions By Industry',
        href: '/solutions/by-industry',
        description: 'Tailored security & SD-WAN architectures across key enterprise sectors.',
      },
    ],
  },
  {
    label: 'Industries',
    href: '/industries',
    items: [
      {
        label: 'Banking & Finance',
        href: '/industries/banking-finance',
        description: 'Resilient multi-WAN ATMs & encrypted branch banking connectivity.',
      },
      {
        label: 'Manufacturing & OT',
        href: '/industries/manufacturing',
        description: 'OT/SCADA segmentation separating shop-floor machinery from IT threats.',
      },
      {
        label: 'Government & Public Sector',
        href: '/industries/government',
        description: 'Make in India Class-1 OEM appliances for sovereign public networks.',
      },
      {
        label: 'Healthcare & Education',
        href: '/industries/healthcare',
        description: 'Protected medical systems, EHR continuity & filtered campus access.',
      },
      {
        label: 'Logistics & Retail',
        href: '/industries/logistics',
        description: 'Zero-touch hub onboarding and resilient branch SD-WAN operations.',
      },
      {
        label: 'Hospitality & Enterprise',
        href: '/industries/enterprise',
        description: 'Head-to-branch VPN orchestration and isolated guest wireless networks.',
      },
    ],
  },
  { label: 'Resources', href: '/resources' },
  {
    label: 'Our Story',
    href: '/about',
    items: [
      {
        label: 'Our Story & Leadership',
        href: '/about',
        description: 'Founded in 2004 by Rahul Gupta in Bengaluru.',
      },
      {
        label: 'Partner & OEM Ecosystem',
        href: '/ecosystem',
        description: 'Authorized channel, ISP, and system integrator partner programs.',
      },
    ],
  },
  {
    label: 'Learning Lab',
    href: ANEXDRAW_URL,
    external: true,
  },
];
