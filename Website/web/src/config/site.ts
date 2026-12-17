/**
 * Contact details and links used across the site. Change them here, not in the pages.
 */
export const site = {
  name: 'AnexGate',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://anexgate.com',
  description:
    'AnexGate provides secure, cloud-managed network security and connectivity solutions including SD-WAN, VPN, and firewalls for enterprises and SMEs.',
  ogTitle: 'Secure Connectivity and Network Security Solutions | AnexGate',
  themeColor: '#002366',
  icon: '/static/icons/anexgate-icon-white.png',
  email: {
    info: 'info@anexgate.com',
    sales: 'sales@anexgate.com',
  },
  phone: {
    sales: { display: '+91 906 676 4493', tel: '+919066764493' },
    support: { display: '+91 99864 64197', tel: '+919986464197' },
  },
  whatsapp:
    'https://api.whatsapp.com/send?phone=919066764493&text=Hello%2C%20I%20want%20to%20know%20more%20about%20some%20AnexGate%20products',
  vcard: '/static/document/contact.vcf',
  address: {
    lines: [
      'AnexGATE Network Security Solutions (Bangalore)',
      'Fourth Floor, AK Arcade, Katha No. 347,',
      'Old Madras Rd, above Unilet Showroom, TC Palya,',
      'Bhattrahalli, Bengaluru, Karnataka 560049 (INDIA)',
    ],
    street:
      'Fourth Floor, AK Arcade, Katha No. 347, Old Madras Rd, above Unilet Showroom, TC Palya, Bhattrahalli',
    locality: 'Bengaluru',
    region: 'Karnataka',
    postalCode: '560049',
    country: 'IN',
  },
  social: {
    twitter: 'https://twitter.com/ANEXGATE',
    facebook: 'https://www.facebook.com/anexgate',
    linkedin: 'https://www.linkedin.com/showcase/anexgate',
    youtube: 'https://www.youtube.com/channel/UC0WEshTCv38Xh01SkStMJ5Q',
    /** The top bar's location pin. */
    maps: 'https://maps.app.goo.gl/sG9BSJsYWahf1HmM6',
    /** The footer's Google icon. */
    googleBusiness: 'https://g.page/anexgate-bengaluru?share',
  },
  copyright: {
    owner: 'Smile Security Solutions Pvt. Ltd.',
    url: 'https://www.sssl.co.in',
    since: 2006,
  },
  /** Marketing tags. Each one loads only when its id is set (see .env.example). */
  analytics: {
    metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID ?? '',
    apolloAppId: process.env.NEXT_PUBLIC_APOLLO_APP_ID ?? '',
  },
} as const;
