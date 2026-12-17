/**
 * The header menu and the footer lists. The order and wording are the live site's.
 * A link with `href: null` is a menu entry the live site shows without a destination
 * (its link is "#"); it renders the same way and does nothing when clicked.
 */
export interface NavLink {
  label: string;
  href: string | null;
  external?: boolean;
}
export interface NavColumn {
  /** A column can hold several titled groups (the Downloads menu stacks two per column). */
  groups: { title: string; links: NavLink[] }[];
}
export interface NavItem {
  label: string;
  href?: string;
  columns?: NavColumn[];
}

export const products: NavLink[] = [
  { label: 'Unified Security Gateway', href: '/products/anexgate-unified-security-gateway/' },
  { label: 'ACE SD-WAN Router', href: '/products/anexgate-ace-sdwan-router/' },
  { label: 'VPN Concentrators', href: '/products/anexgate-vpn-concentrator/' },
  { label: 'AnexConnect', href: '/products/anexconnect/' },
  { label: 'AnexHub', href: '/products/anexhub-zero-touch-deployment/' },
  { label: 'AnexShield', href: '/products/anexshield-cloud-web-security/' },
  { label: 'AnexSPOT', href: '/products/anexspot-cloud-based-aaa-solution/' },
];

export const solutions: NavLink[] = [
  { label: 'Secure Branch Connectivity & SD-WAN Solution', href: '/solutions/secure-branch-connectivity/' },
  { label: 'Secure Access Service Edge (SASE) Solution', href: '/solutions/secure-access-service-edge/' },
  { label: 'Unified Threat Management Solution', href: '/solutions/unified-threat-management/' },
  { label: 'Zero-Touch Deployment & Central Network Management', href: '/solutions/zero-touch-deployment/' },
  { label: 'Secure Remote Work & VPN Access Solution', href: '/solutions/secure-remote-work/' },
  {
    label: 'IoT/OT/ SCADA Network Security & Remote Maintenance',
    href: '/solutions/scada-network-security/',
  },
  { label: 'Hospitality Guest Wi-Fi & Captive Portal AAA', href: '/solutions/hospitality-guest/' },
  { label: 'AI-Powered Data Loss Prevention (DLP)', href: '/solutions/ai-powered-data-loss-prevention/' },
  { label: 'Malware Sandbox & AI Threat Analysis', href: '/solutions/malware-sandbox/' },
];

export const mainNav: NavItem[] = [
  { label: 'Home', href: '/' },
  {
    label: 'Products & Solutions',
    columns: [
      { groups: [{ title: 'Products', links: products }] },
      { groups: [{ title: 'Solutions', links: solutions }] },
      {
        groups: [
          {
            title: 'Literature',
            links: [
              { label: 'Case Studies', href: '/media/case-study/' },
              { label: 'Product Datasheets', href: '/media/datasheets/' },
              { label: 'Corporate Profile', href: '/media/corporate/' },
            ],
          },
        ],
      },
    ],
  },
  { label: 'Partners', href: '/information/become-partner/' },
  {
    label: 'Company',
    columns: [
      {
        groups: [
          {
            title: 'About Us',
            links: [
              { label: 'Company Overview', href: '/about/overview/' },
              { label: 'Our Team', href: '/about/our-team/' },
              { label: 'Openings/Careers', href: '/about/career/' },
              { label: 'Company Blog', href: 'https://blog.anexgate.com/', external: true },
            ],
          },
        ],
      },
      {
        groups: [
          {
            title: 'Support',
            links: [
              { label: 'Support Subscription - AnexCare', href: '/support/anexCare/' },
              { label: 'Support Portal', href: 'https://support.anexgate.com', external: true },
              { label: 'Product Documentation', href: 'https://docs.anexgate.com', external: true },
              { label: 'AnexGate Cloud Status', href: 'https://status.anexgate.com', external: true },
            ],
          },
        ],
      },
    ],
  },
  {
    label: 'Downloads',
    columns: [
      {
        groups: [
          {
            title: 'AnexGate VPN Client',
            links: [
              { label: 'Windows Client', href: null },
              {
                label: 'Android Client',
                href: 'https://play.google.com/store/apps/details?id=com.anexgate.anexgatevpn',
                external: true,
              },
              {
                label: 'iOS Client',
                href: 'https://apps.apple.com/in/app/anexgate-vpn-client/id6746161253',
                external: true,
              },
              {
                label: 'macOS Client',
                href: 'https://apps.apple.com/in/app/anexgate-vpn-client/id6746161253',
                external: true,
              },
            ],
          },
          {
            title: 'Tools',
            links: [
              { label: 'Captive Portal Detection Utility', href: null },
              { label: 'AnexDebug', href: null },
            ],
          },
        ],
      },
      {
        groups: [
          {
            title: 'AnexHub',
            links: [
              {
                label: 'Android App',
                href: 'https://play.google.com/store/apps/details?id=com.anexhub.notification&hl=en',
                external: true,
              },
              {
                label: 'iOS App',
                href: 'https://apps.apple.com/in/app/anexhub/id6754831195',
                external: true,
              },
            ],
          },
          {
            title: 'AnexConnect',
            links: [
              {
                label: 'Android App',
                href: 'https://play.google.com/store/apps/details?id=com.anexconnect.notification&pcampaignid=web_share',
                external: true,
              },
              {
                label: 'iOS App',
                href: 'https://apps.apple.com/in/app/anexconnect/id6754837513',
                external: true,
              },
            ],
          },
        ],
      },
    ],
  },
  { label: 'Contact Us', href: '/support/contact/' },
];
