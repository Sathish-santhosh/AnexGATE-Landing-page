/**
 * Official AnexGATE appliance datasheet catalog.
 * Every value in `specs` is transcribed from the published PDF datasheets
 * (document version v1.0_12-2025) in /public/Datasheet. Throughput values are in Mbps.
 */

export interface DatasheetThroughput {
  /** Throughput with all features enabled (under test condition) */
  allFeatures: number;
  /** Real world / production performance (under test condition) */
  realWorld: number;
  firewall: number;
  threatProtection: number;
  ngfw: number;
  ips: number;
  utm: number;
}

export interface DatasheetInterfaces {
  /** Number of GE copper (RJ45) interfaces */
  gbeCopper: number;
  /** Number of 10G SFP+ interfaces */
  sfpPlus10g: number;
  /** Number of 40G QSFP+ interfaces */
  qsfp40g: number;
  /** Number of 1G SFP interfaces */
  sfp1g: number;
}

export interface DatasheetSpecs {
  type: string;
  formFactor: '1U' | '2U';
  throughputMbps: DatasheetThroughput;
  concurrentSessions: number;
  newSessionsPerSec: number;
  interfaces: DatasheetInterfaces;
  vpnPeers: {
    ipsecSiteToSite: number;
    ipsecClientToSite: number;
    sslClientToSite: number;
  };
  storageGB: number;
  powerSupply: 'Single' | 'Dual / Single';
  expansionSlots: number;
  ngipsSignatures: number;
  powerConsumptionW: number;
}

export type DatasheetDocumentKind = 'hardware-datasheet' | 'solution-guide' | 'case-study';

export interface AceDatasheetSpecs {
  wanPorts: string;
  lanPorts: string;
  portSpeed: string;
  simSlots: number;
  simMode: string;
  wifi: string;
  usbPorts: string;
  users: string;
  sslTunnels: number;
  ipsecTunnels: number;
  greTunnels: number;
  dimensions: string;
  tunnelBandwidth?: string;
  hardwareNote?: string;
}

export interface VpnDatasheetSpecs {
  platform: string;
  portSpeedMbps: string;
  rj45Ports: number;
  sfpPorts: number;
  wanPorts: string;
  lanPorts: string;
  usbPorts: number;
  vpnClients: string;
  ipsecVpn: string;
  sslVpnServers: string;
  tier: 'Small' | 'Medium' | 'Large';
}

export interface DatasheetEntry {
  id: string;
  modelName: string;
  seriesLabel: string;
  fileName: string;
  kind?: DatasheetDocumentKind;
  productSlugs: string[];
  industrySlugs?: string[];
  solutionSlugs?: string[];
  highlights?: string[];
  specs?: DatasheetSpecs;
  aceSpecs?: AceDatasheetSpecs;
  vpnSpecs?: VpnDatasheetSpecs;
}

const NGFW_UTM = 'NGFW+UTM';

const io = (gbeCopper: number, sfpPlus10g = 0, qsfp40g = 0, sfp1g = 0): DatasheetInterfaces => ({
  gbeCopper,
  sfpPlus10g,
  qsfp40g,
  sfp1g,
});

const tp = (
  allFeatures: number,
  realWorld: number,
  firewall: number,
  threatProtection: number,
  ngfw: number,
  ips: number,
  utm: number
): DatasheetThroughput => ({ allFeatures, realWorld, firewall, threatProtection, ngfw, ips, utm });

const vpn = (ipsecSiteToSite: number, ipsecClientToSite: number, sslClientToSite: number) => ({
  ipsecSiteToSite,
  ipsecClientToSite,
  sslClientToSite,
});

export const DATASHEETS: DatasheetEntry[] = [
  {
    id: 'ag25',
    modelName: 'AG25',
    seriesLabel: 'Unified Security Gateway · Desktop / Branch',
    fileName: 'AnexGATE - AG25 Datasheet.pdf',
    productSlugs: ['usg'],
    specs: {
      type: NGFW_UTM,
      formFactor: '1U',
      throughputMbps: tp(1800, 1750, 1800, 380, 680, 1080, 250),
      concurrentSessions: 3_000_000,
      newSessionsPerSec: 27_000,
      interfaces: io(4),
      vpnPeers: vpn(275, 275, 175),
      storageGB: 128,
      powerSupply: 'Single',
      expansionSlots: 0,
      ngipsSignatures: 15_000,
      powerConsumptionW: 65,
    },
  },
  {
    id: 'ag25-plus',
    modelName: 'AG25 Plus',
    seriesLabel: 'Unified Security Gateway · Desktop / Branch',
    fileName: 'AnexGATE - AG25 Plus Datasheet.pdf',
    productSlugs: ['usg'],
    specs: {
      type: NGFW_UTM,
      formFactor: '1U',
      throughputMbps: tp(1800, 1750, 1800, 380, 680, 1080, 250),
      concurrentSessions: 4_000_000,
      newSessionsPerSec: 40_000,
      interfaces: io(4),
      vpnPeers: vpn(500, 500, 300),
      storageGB: 128,
      powerSupply: 'Single',
      expansionSlots: 0,
      ngipsSignatures: 15_000,
      powerConsumptionW: 65,
    },
  },
  {
    id: 'ag50',
    modelName: 'AG50',
    seriesLabel: 'Unified Security Gateway · Branch UTM',
    fileName: 'AnexGATE - AG50 Datasheet.pdf',
    productSlugs: ['usg'],
    specs: {
      type: NGFW_UTM,
      formFactor: '1U',
      throughputMbps: tp(3000, 2600, 2700, 570, 1020, 1620, 375),
      concurrentSessions: 5_000_000,
      newSessionsPerSec: 50_000,
      interfaces: io(6),
      vpnPeers: vpn(725, 725, 330),
      storageGB: 128,
      powerSupply: 'Single',
      expansionSlots: 0,
      ngipsSignatures: 15_000,
      powerConsumptionW: 65,
    },
  },
  {
    id: 'ag50-plus',
    modelName: 'AG50 Plus',
    seriesLabel: 'Unified Security Gateway · Branch UTM',
    fileName: 'AnexGATE - AG50 Plus Datasheet.pdf',
    productSlugs: ['usg'],
    specs: {
      type: NGFW_UTM,
      formFactor: '1U',
      throughputMbps: tp(11000, 10000, 10800, 2280, 4080, 6480, 1500),
      concurrentSessions: 5_000_000,
      newSessionsPerSec: 57_000,
      interfaces: io(4, 2),
      vpnPeers: vpn(1265, 1265, 420),
      storageGB: 128,
      powerSupply: 'Single',
      expansionSlots: 0,
      ngipsSignatures: 22_000,
      powerConsumptionW: 65,
    },
  },
  {
    id: 'ag100',
    modelName: 'AG100',
    seriesLabel: 'Unified Security Gateway · Mid-Office',
    fileName: 'AnexGATE - AG100 Datasheet.pdf',
    productSlugs: ['usg'],
    specs: {
      type: NGFW_UTM,
      formFactor: '1U',
      throughputMbps: tp(4000, 3000, 3600, 760, 1360, 2160, 500),
      concurrentSessions: 8_000_000,
      newSessionsPerSec: 72_000,
      interfaces: io(6, 0, 0, 2),
      vpnPeers: vpn(1715, 1715, 495),
      storageGB: 256,
      powerSupply: 'Single',
      expansionSlots: 0,
      ngipsSignatures: 25_000,
      powerConsumptionW: 65,
    },
  },
  {
    id: 'ag100-plus',
    modelName: 'AG100 Plus',
    seriesLabel: 'Unified Security Gateway · Mid-Office',
    fileName: 'AnexGATE - AG100 Plus Datasheet.pdf',
    productSlugs: ['usg'],
    specs: {
      type: NGFW_UTM,
      formFactor: '1U',
      throughputMbps: tp(4000, 3000, 3600, 760, 1360, 2160, 500),
      concurrentSessions: 8_000_000,
      newSessionsPerSec: 118_000,
      interfaces: io(8),
      vpnPeers: vpn(2120, 2120, 585),
      storageGB: 256,
      powerSupply: 'Single',
      expansionSlots: 0,
      ngipsSignatures: 30_000,
      powerConsumptionW: 65,
    },
  },
  {
    id: 'ag200',
    modelName: 'AG200',
    seriesLabel: 'Unified Security Gateway · Enterprise Campus',
    fileName: 'AnexGATE - AG200 Datasheet.pdf',
    productSlugs: ['usg'],
    specs: {
      type: NGFW_UTM,
      formFactor: '1U',
      throughputMbps: tp(3000, 2600, 2700, 570, 1020, 1620, 375),
      concurrentSessions: 9_000_000,
      newSessionsPerSec: 120_000,
      interfaces: io(6),
      vpnPeers: vpn(2210, 2210, 615),
      storageGB: 256,
      powerSupply: 'Dual / Single',
      expansionSlots: 0,
      ngipsSignatures: 25_000,
      powerConsumptionW: 65,
    },
  },
  {
    id: 'ag200-plus',
    modelName: 'AG200 Plus',
    seriesLabel: 'Unified Security Gateway · Enterprise Campus',
    fileName: 'AnexGATE - AG200 Plus Datasheet.pdf',
    productSlugs: ['usg'],
    specs: {
      type: NGFW_UTM,
      formFactor: '1U',
      throughputMbps: tp(12000, 11000, 11700, 2470, 4420, 7020, 1625),
      concurrentSessions: 10_000_000,
      newSessionsPerSec: 130_000,
      interfaces: io(6, 2),
      vpnPeers: vpn(2450, 2450, 690),
      storageGB: 256,
      powerSupply: 'Single',
      expansionSlots: 0,
      ngipsSignatures: 21_000,
      powerConsumptionW: 65,
    },
  },
  {
    id: 'ag200-plus-pro',
    modelName: 'AG200 Plus Pro',
    seriesLabel: 'Unified Security Gateway · Enterprise Campus',
    fileName: 'AnexGATE - AG200 Plus Pro Datasheet.pdf',
    productSlugs: ['usg'],
    specs: {
      type: NGFW_UTM,
      formFactor: '1U',
      throughputMbps: tp(13000, 12000, 12600, 2660, 4760, 7560, 1750),
      concurrentSessions: 10_000_000,
      newSessionsPerSec: 150_000,
      interfaces: io(8, 2),
      vpnPeers: vpn(2870, 2870, 780),
      storageGB: 512,
      powerSupply: 'Dual / Single',
      expansionSlots: 0,
      ngipsSignatures: 22_000,
      powerConsumptionW: 250,
    },
  },
  {
    id: 'ag500',
    modelName: 'AG500',
    seriesLabel: 'Unified Security Gateway · 1U Rackmount',
    fileName: 'AnexGATE - AG500 Datasheet.pdf',
    productSlugs: ['usg'],
    specs: {
      type: NGFW_UTM,
      formFactor: '1U',
      throughputMbps: tp(4000, 3000, 3600, 760, 1360, 2160, 500),
      concurrentSessions: 15_000_000,
      newSessionsPerSec: 160_000,
      interfaces: io(8),
      vpnPeers: vpn(3050, 3050, 840),
      storageGB: 512,
      powerSupply: 'Dual / Single',
      expansionSlots: 0,
      ngipsSignatures: 22_000,
      powerConsumptionW: 250,
    },
  },
  {
    id: 'ag500-plus',
    modelName: 'AG500 Plus',
    seriesLabel: 'Unified Security Gateway · 1U Rackmount',
    fileName: 'AnexGATE - AG500 Plus Datasheet.pdf',
    productSlugs: ['usg'],
    specs: {
      type: NGFW_UTM,
      formFactor: '1U',
      throughputMbps: tp(13000, 12000, 12600, 2660, 4760, 7560, 1750),
      concurrentSessions: 15_000_000,
      newSessionsPerSec: 185_000,
      interfaces: io(8, 2),
      vpnPeers: vpn(3290, 3290, 900),
      storageGB: 512,
      powerSupply: 'Dual / Single',
      expansionSlots: 0,
      ngipsSignatures: 25_000,
      powerConsumptionW: 60,
    },
  },
  {
    id: 'ag500-plus-pro',
    modelName: 'AG500 Plus Pro',
    seriesLabel: 'Unified Security Gateway · 1U High-Speed SFP+',
    fileName: 'AnexGATE - AG500 Plus Pro Datasheet.pdf',
    productSlugs: ['usg'],
    specs: {
      type: NGFW_UTM,
      formFactor: '1U',
      throughputMbps: tp(25000, 23000, 21600, 4560, 8160, 12960, 3000),
      concurrentSessions: 15_000_000,
      newSessionsPerSec: 350_000,
      interfaces: io(8, 4),
      vpnPeers: vpn(3770, 3770, 2015),
      storageGB: 512,
      powerSupply: 'Dual / Single',
      expansionSlots: 0,
      ngipsSignatures: 35_000,
      powerConsumptionW: 250,
    },
  },
  {
    id: 'ag750',
    modelName: 'AG750',
    seriesLabel: 'Unified Security Gateway · High-Throughput Core',
    fileName: 'AnexGATE - AG750 Datasheet.pdf',
    productSlugs: ['usg'],
    specs: {
      type: NGFW_UTM,
      formFactor: '1U',
      throughputMbps: tp(25000, 23000, 23400, 4940, 8840, 14040, 3250),
      concurrentSessions: 15_000_000,
      newSessionsPerSec: 350_000,
      interfaces: io(6, 4, 0, 6),
      vpnPeers: vpn(4000, 4000, 2000),
      storageGB: 1024,
      powerSupply: 'Dual / Single',
      expansionSlots: 2,
      ngipsSignatures: 35_000,
      powerConsumptionW: 250,
    },
  },
  {
    id: 'ag750-plus',
    modelName: 'AG750 Plus',
    seriesLabel: 'Unified Security Gateway · High-Throughput Core',
    fileName: 'AnexGATE - AG750 Plus Datasheet.pdf',
    productSlugs: ['usg'],
    specs: {
      type: NGFW_UTM,
      formFactor: '1U',
      throughputMbps: tp(55000, 54000, 57600, 12160, 21760, 34560, 8000),
      concurrentSessions: 15_000_000,
      newSessionsPerSec: 350_000,
      interfaces: io(6, 4, 2, 2),
      vpnPeers: vpn(4500, 4500, 2500),
      storageGB: 128,
      powerSupply: 'Dual / Single',
      expansionSlots: 2,
      ngipsSignatures: 35_000,
      powerConsumptionW: 250,
    },
  },
  {
    id: 'ag1000',
    modelName: 'AG1000',
    seriesLabel: 'Unified Security Gateway · Data Center Perimeter',
    fileName: 'AnexGATE - AG1000 Datasheet.pdf',
    productSlugs: ['usg'],
    specs: {
      type: NGFW_UTM,
      formFactor: '1U',
      throughputMbps: tp(22000, 21000, 21600, 4560, 8160, 12960, 4660),
      concurrentSessions: 18_000_000,
      newSessionsPerSec: 380_000,
      interfaces: io(8, 4),
      vpnPeers: vpn(5000, 5000, 3000),
      storageGB: 1024,
      powerSupply: 'Dual / Single',
      expansionSlots: 0,
      ngipsSignatures: 35_000,
      powerConsumptionW: 450,
    },
  },
  {
    id: 'ag1000-plus',
    modelName: 'AG1000 Plus',
    seriesLabel: 'Unified Security Gateway · Data Center Perimeter',
    fileName: 'AnexGATE - AG1000 Plus Datasheet.pdf',
    productSlugs: ['usg'],
    specs: {
      type: NGFW_UTM,
      formFactor: '1U',
      throughputMbps: tp(42000, 40000, 43200, 9120, 16320, 25920, 6000),
      concurrentSessions: 20_000_000,
      newSessionsPerSec: 400_000,
      interfaces: io(10, 4, 2, 8),
      vpnPeers: vpn(6000, 6000, 3500),
      storageGB: 1024,
      powerSupply: 'Dual / Single',
      expansionSlots: 4,
      ngipsSignatures: 35_000,
      powerConsumptionW: 550,
    },
  },
  {
    id: 'ag2000',
    modelName: 'AG2000',
    seriesLabel: 'Unified Security Gateway · Core Enterprise',
    fileName: 'AnexGATE - AG2000 Datasheet.pdf',
    productSlugs: ['usg'],
    specs: {
      type: NGFW_UTM,
      formFactor: '1U',
      throughputMbps: tp(75000, 70000, 76500, 16150, 28900, 45900, 10625),
      concurrentSessions: 30_000_000,
      newSessionsPerSec: 450_000,
      interfaces: io(10, 8, 2),
      vpnPeers: vpn(8000, 8000, 4500),
      storageGB: 2048,
      powerSupply: 'Dual / Single',
      expansionSlots: 0,
      ngipsSignatures: 35_000,
      powerConsumptionW: 550,
    },
  },
  {
    id: 'ag5000',
    modelName: 'AG5000',
    seriesLabel: 'Unified Security Gateway · Carrier & Flagship',
    fileName: 'AnexGATE - AG5000 Datasheet.pdf',
    productSlugs: ['usg'],
    specs: {
      type: NGFW_UTM,
      formFactor: '2U',
      throughputMbps: tp(130000, 120000, 123300, 26030, 46580, 73980, 17125),
      concurrentSessions: 40_000_000,
      newSessionsPerSec: 500_000,
      interfaces: io(18, 8, 4, 16),
      vpnPeers: vpn(10000, 10000, 5000),
      storageGB: 2048,
      powerSupply: 'Dual / Single',
      expansionSlots: 8,
      ngipsSignatures: 35_000,
      powerConsumptionW: 900,
    },
  },
  {
    id: 'ag5000-plus',
    modelName: 'AG5000 Plus',
    seriesLabel: 'Unified Security Gateway · Carrier & Flagship',
    fileName: 'AnexGATE - AG5000 Plus Datasheet.pdf',
    productSlugs: ['usg'],
    specs: {
      type: NGFW_UTM,
      formFactor: '2U',
      throughputMbps: tp(168000, 153000, 170100, 35910, 64260, 102060, 23625),
      concurrentSessions: 50_000_000,
      newSessionsPerSec: 550_000,
      interfaces: io(10, 12, 6, 8),
      vpnPeers: vpn(20000, 20000, 10000),
      storageGB: 2048,
      powerSupply: 'Dual / Single',
      expansionSlots: 0,
      ngipsSignatures: 35_000,
      powerConsumptionW: 900,
    },
  },
  {
    id: 'awp',
    modelName: 'AWP',
    seriesLabel: 'Unified Security Gateway · Wireless & SD-WAN Edge',
    fileName: 'AnexGATE - AWP Datasheet.pdf',
    kind: 'hardware-datasheet',
    productSlugs: ['usg', 'ace-sdwan'],
    specs: {
      type: NGFW_UTM,
      formFactor: '1U',
      throughputMbps: tp(1800, 1750, 1800, 380, 680, 1080, 250),
      concurrentSessions: 1_500_000,
      newSessionsPerSec: 20_000,
      interfaces: io(4),
      vpnPeers: vpn(175, 175, 100),
      storageGB: 64,
      powerSupply: 'Single',
      expansionSlots: 0,
      ngipsSignatures: 15_000,
      powerConsumptionW: 65,
    },
  },
  {
    id: 'ace-classic-plus',
    modelName: 'ACE Classic Plus',
    seriesLabel: 'ACE SD-WAN Router · Multi-WAN Branch Gateway',
    fileName: 'ACE_Classic Plus.pdf',
    kind: 'hardware-datasheet',
    productSlugs: ['ace-sdwan'],
    aceSpecs: {
      wanPorts: '2',
      lanPorts: '3',
      portSpeed: '10/100 Mbps',
      simSlots: 0,
      simMode: 'USB 3G/4G',
      wifi: '2T2R (802.11 b/g/n)',
      usbPorts: '1',
      users: '~20',
      sslTunnels: 3,
      ipsecTunnels: 5,
      greTunnels: 2,
      dimensions: '130 × 90 × 25 mm',
    },
  },
  {
    id: 'ace-classic-plus-gigabit',
    modelName: 'ACE Classic Plus Gigabit',
    seriesLabel: 'ACE SD-WAN Router · Gigabit Branch Gateway',
    fileName: 'ACE_Classic_Plus_Gigabit-Updated.pdf',
    kind: 'hardware-datasheet',
    productSlugs: ['ace-sdwan'],
    aceSpecs: {
      wanPorts: '2*',
      lanPorts: '3*',
      portSpeed: '10/100/1000 Mbps',
      simSlots: 0,
      simMode: 'USB 3G/4G Dongle',
      wifi: '802.11 b/g/n/ac',
      usbPorts: '1',
      users: 'Branch',
      sslTunnels: 20,
      ipsecTunnels: 10,
      greTunnels: 10,
      dimensions: '16 × 14 × 3 cm',
      tunnelBandwidth: 'AES-128: 46–52 Mbps · AES-256: 40–45 Mbps',
      hardwareNote: 'Multi Core MIPS · 128 MB RAM · 16 MB Flash · 12V 2A DC',
    },
  },
  {
    id: 'ace-classic-pro',
    modelName: 'ACE Classic Pro',
    seriesLabel: 'ACE SD-WAN Router · Single-SIM 4G LTE Branch',
    fileName: 'ACE-Classic_Pro.pdf',
    kind: 'hardware-datasheet',
    productSlugs: ['ace-sdwan'],
    aceSpecs: {
      wanPorts: '2*',
      lanPorts: '3*',
      portSpeed: '10/100 Mbps',
      simSlots: 1,
      simMode: 'Active 4G SIM',
      wifi: '802.11 b/g/n',
      usbPorts: '1',
      users: 'Branch',
      sslTunnels: 10,
      ipsecTunnels: 5,
      greTunnels: 5,
      dimensions: '12 × 9 × 3.5 cm',
      tunnelBandwidth: 'AES-128: 46–52 Mbps · AES-256: 40–45 Mbps',
      hardwareNote: 'Multi Core MIPS · 128 MB RAM · 16 MB Flash · 12V 2A DC',
    },
  },
  {
    id: 'ace-classic-pro-gigabit',
    modelName: 'ACE Classic Pro Gigabit',
    seriesLabel: 'ACE SD-WAN Router · Gigabit Single-SIM 4T4R',
    fileName: 'ACE Classic pro Gigabit.pdf',
    kind: 'hardware-datasheet',
    productSlugs: ['ace-sdwan'],
    aceSpecs: {
      wanPorts: '2',
      lanPorts: '3',
      portSpeed: '10/100/1000 Mbps',
      simSlots: 1,
      simMode: 'Single SIM + USB',
      wifi: '4T4R (802.11 b/g/n)',
      usbPorts: '1',
      users: '~20',
      sslTunnels: 3,
      ipsecTunnels: 5,
      greTunnels: 5,
      dimensions: '235 × 165 × 25 mm',
    },
  },
  {
    id: 'ace-classic-pro-od',
    modelName: 'ACE Classic Pro (OD)',
    seriesLabel: 'ACE SD-WAN Router · Outdoor Weather-Resistant',
    fileName: 'ACE Classic Pro (OD).pdf',
    kind: 'hardware-datasheet',
    productSlugs: ['ace-sdwan'],
    aceSpecs: {
      wanPorts: '2',
      lanPorts: '3',
      portSpeed: '10/100 Mbps',
      simSlots: 1,
      simMode: 'Active to Passive',
      wifi: '2T2R (802.11 b/g/n)',
      usbPorts: '1',
      users: '~25',
      sslTunnels: 5,
      ipsecTunnels: 10,
      greTunnels: 5,
      dimensions: '270 × 170 × 80 mm',
      hardwareNote: 'Sealed casing for outdoor environments',
    },
  },
  {
    id: 'ace-advanced',
    modelName: 'ACE Advanced',
    seriesLabel: 'ACE SD-WAN Router · Dual-SIM Active-Passive',
    fileName: 'ACE_Advanced.pdf',
    kind: 'hardware-datasheet',
    productSlugs: ['ace-sdwan'],
    aceSpecs: {
      wanPorts: '2',
      lanPorts: '3',
      portSpeed: '10/100 Mbps',
      simSlots: 2,
      simMode: 'Active to Passive',
      wifi: '2T2R (802.11 b/g/n)',
      usbPorts: '1',
      users: '~25',
      sslTunnels: 5,
      ipsecTunnels: 10,
      greTunnels: 5,
      dimensions: '150 × 100 × 35 mm',
    },
  },
  {
    id: 'ace-advanced-pro',
    modelName: 'ACE Advanced Pro',
    seriesLabel: 'ACE SD-WAN Router · Dual-SIM Active-Active 4T5R',
    fileName: 'ACE_Advanced_pro.pdf',
    kind: 'hardware-datasheet',
    productSlugs: ['ace-sdwan'],
    aceSpecs: {
      wanPorts: '2',
      lanPorts: '3',
      portSpeed: '10/100 Mbps',
      simSlots: 2,
      simMode: 'Active to Active',
      wifi: '4T5R (802.11 b/g/n)',
      usbPorts: '1',
      users: '~25',
      sslTunnels: 5,
      ipsecTunnels: 10,
      greTunnels: 5,
      dimensions: '150 × 100 × 35 mm',
    },
  },
  {
    id: 'ace-advanced-pro-gigabit',
    modelName: 'ACE Advanced Pro Gigabit',
    seriesLabel: 'ACE SD-WAN Router · Dual-SIM Active-Active Gigabit',
    fileName: 'ACE Advanced Pro Giga.pdf',
    kind: 'hardware-datasheet',
    productSlugs: ['ace-sdwan'],
    aceSpecs: {
      wanPorts: '2*',
      lanPorts: '3*',
      portSpeed: 'Gigabit (10/100/1000 Mbps)',
      simSlots: 2,
      simMode: 'Active to Active',
      wifi: '2T2R (802.11 b/g/n)',
      usbPorts: '1',
      users: '~25',
      sslTunnels: 20,
      ipsecTunnels: 10,
      greTunnels: 5,
      dimensions: '24 × 16 × 3 cm',
    },
  },
  {
    id: 'ace-advanced-pro-q',
    modelName: 'ACE Advanced Pro-Q',
    seriesLabel: 'ACE SD-WAN Router · Quad-SIM All Active',
    fileName: 'ACE_Advanced Pro-Q.pdf',
    kind: 'hardware-datasheet',
    productSlugs: ['ace-sdwan'],
    aceSpecs: {
      wanPorts: '2',
      lanPorts: '3',
      portSpeed: '10/100 Mbps',
      simSlots: 4,
      simMode: '4 SIM All Active',
      wifi: '2T2R (802.11 b/g/n)',
      usbPorts: '1',
      users: '~25',
      sslTunnels: 5,
      ipsecTunnels: 10,
      greTunnels: 5,
      dimensions: '150 × 100 × 35 mm',
      hardwareNote: 'Quad-SIM Active to Active · Built-in Stateful Firewall & Policy Routing',
    },
  },
  // ---------------- VPN Concentrator Series ----------------
  {
    id: 'vpn10',
    modelName: 'VPN 10',
    seriesLabel: 'VPN Concentrator · Small Enterprise Hub (~15 Clients)',
    fileName: 'VPN_10__Datasheet_LQ.pdf',
    kind: 'hardware-datasheet',
    productSlugs: ['vpn-concentrators'],
    vpnSpecs: {
      platform: 'Intel',
      portSpeedMbps: '10/100/1000',
      rj45Ports: 5,
      sfpPorts: 0,
      wanPorts: '3*',
      lanPorts: '1*',
      usbPorts: 1,
      vpnClients: '~15',
      ipsecVpn: 'Yes',
      sslVpnServers: '1',
      tier: 'Small',
    },
  },
  {
    id: 'vpn25',
    modelName: 'VPN 25',
    seriesLabel: 'VPN Concentrator · Small Enterprise Hub (~30 Clients)',
    fileName: 'VPN_25__Datasheet.pdf',
    kind: 'hardware-datasheet',
    productSlugs: ['vpn-concentrators'],
    vpnSpecs: {
      platform: 'Intel',
      portSpeedMbps: '10/100/1000',
      rj45Ports: 4,
      sfpPorts: 0,
      wanPorts: '3*',
      lanPorts: '1*',
      usbPorts: 2,
      vpnClients: '~30',
      ipsecVpn: 'Yes',
      sslVpnServers: '20',
      tier: 'Small',
    },
  },
  {
    id: 'vpn50',
    modelName: 'VPN 50',
    seriesLabel: 'VPN Concentrator · Medium Enterprise (~50 Clients)',
    fileName: 'VPN  50 & 100 Datasheet.pdf',
    kind: 'hardware-datasheet',
    productSlugs: ['vpn-concentrators'],
    vpnSpecs: {
      platform: 'Intel',
      portSpeedMbps: '10/100/1000',
      rj45Ports: 6,
      sfpPorts: 0,
      wanPorts: '5*',
      lanPorts: '1*',
      usbPorts: 2,
      vpnClients: '~50',
      ipsecVpn: 'Yes',
      sslVpnServers: '20',
      tier: 'Medium',
    },
  },
  {
    id: 'vpn100',
    modelName: 'VPN 100',
    seriesLabel: 'VPN Concentrator · Medium Enterprise (~100 Clients)',
    fileName: 'VPN  50 & 100 Datasheet.pdf',
    kind: 'hardware-datasheet',
    productSlugs: ['vpn-concentrators'],
    vpnSpecs: {
      platform: 'Intel',
      portSpeedMbps: '10/100/1000',
      rj45Ports: 6,
      sfpPorts: 0,
      wanPorts: '5*',
      lanPorts: '1*',
      usbPorts: 2,
      vpnClients: '~100',
      ipsecVpn: 'Yes',
      sslVpnServers: 'Unlimited',
      tier: 'Medium',
    },
  },
  {
    id: 'vpn200',
    modelName: 'VPN 200',
    seriesLabel: 'VPN Concentrator · High-Density Branch Aggregator (~400 Clients)',
    fileName: 'VPN_200_Rev_1.0.pdf',
    kind: 'hardware-datasheet',
    productSlugs: ['vpn-concentrators'],
    vpnSpecs: {
      platform: 'Intel',
      portSpeedMbps: '10/100/1000',
      rj45Ports: 6,
      sfpPorts: 0,
      wanPorts: '5*',
      lanPorts: '1*',
      usbPorts: 2,
      vpnClients: '~400',
      ipsecVpn: 'Yes',
      sslVpnServers: 'Unlimited',
      tier: 'Large',
    },
  },
  {
    id: 'vpn250',
    modelName: 'VPN 250',
    seriesLabel: 'VPN Concentrator · Large Enterprise (~250 Clients)',
    fileName: 'VPN  250 & 400 Datasheet.pdf',
    kind: 'hardware-datasheet',
    productSlugs: ['vpn-concentrators'],
    vpnSpecs: {
      platform: 'Intel',
      portSpeedMbps: '10/100/1000',
      rj45Ports: 6,
      sfpPorts: 0,
      wanPorts: '5*',
      lanPorts: '1*',
      usbPorts: 2,
      vpnClients: '~250',
      ipsecVpn: 'Yes',
      sslVpnServers: 'Unlimited',
      tier: 'Large',
    },
  },
  {
    id: 'vpn400',
    modelName: 'VPN 400',
    seriesLabel: 'VPN Concentrator · Large Enterprise with Dual SFP (~400 Clients)',
    fileName: 'VPN_400_Rev_1.0_HQ.pdf',
    kind: 'hardware-datasheet',
    productSlugs: ['vpn-concentrators'],
    vpnSpecs: {
      platform: 'Intel',
      portSpeedMbps: '10/100/1000',
      rj45Ports: 6,
      sfpPorts: 2,
      wanPorts: '7*',
      lanPorts: '1*',
      usbPorts: 2,
      vpnClients: '~400',
      ipsecVpn: 'Yes',
      sslVpnServers: 'Unlimited',
      tier: 'Large',
    },
  },
  {
    id: 'vpn500',
    modelName: 'VPN 500',
    seriesLabel: 'VPN Concentrator · Flagship Enterprise Hub (~500 Clients, Dual SFP)',
    fileName: 'VPN_500_Rev_1.0_LQ.pdf',
    kind: 'hardware-datasheet',
    productSlugs: ['vpn-concentrators'],
    vpnSpecs: {
      platform: 'Intel',
      portSpeedMbps: '10/100/1000',
      rj45Ports: 6,
      sfpPorts: 2,
      wanPorts: '7*',
      lanPorts: '1*',
      usbPorts: 2,
      vpnClients: '~500',
      ipsecVpn: 'Yes',
      sslVpnServers: 'Unlimited',
      tier: 'Large',
    },
  },
  {
    id: 'anexgate-patrol-datasheet',
    modelName: 'AnexGATE Patrol',
    seriesLabel: 'Endpoint DLP & Internal Threat Prevention Datasheet',
    fileName: 'AnexGATE Patrol Datasheet.pdf',
    kind: 'hardware-datasheet',
    productSlugs: ['anexgate-patrol'],
    solutionSlugs: ['internal-threat-management', 'data-loss-prevention', 'work-from-home'],
    highlights: [
      'USB / Removable Storage Blocking & Transfer Activity Monitoring',
      'Block Print, Personal Mail Attachments, File Uploads & Drag-and-Drop',
      'Integrated Secure VPN Tunnel over Head Office Server · Win 7/10 · 4GB RAM · 35MB Storage',
    ],
  },
];

/** Product guides and solution briefs matched to AnexConnect, AnexSPOT, AnexHub, AnexShield, ACE, VPN, and Portfolio. */
export const SOLUTION_AND_GUIDE_DOCS: DatasheetEntry[] = [
  {
    id: 'solutions-portfolio',
    modelName: 'AnexGATE Solutions Portfolio',
    seriesLabel: 'Complete Enterprise Networking, Security & Industry Use-Case Portfolio',
    fileName: 'Solutions Portfolio.pdf',
    kind: 'solution-guide',
    productSlugs: ['usg', 'ace-sdwan', 'vpn-concentrators', 'anexspot', 'anexstore', 'anexgate-patrol'],
    solutionSlugs: [
      'secure-branch-connectivity',
      'sd-wan',
      'unified-threat-management',
      'vpn-connectivity',
      'integrated-security',
      'mpls-replacement',
    ],
    highlights: [
      'Integrated Network Security & Surveillance Architecture (BFSI, Logistics, Manufacturing, Hospitals, Hospitality)',
      'SSL vs IPsec VPN & Cloud-Based UTM / Fencing / Remote Surveillance Monitoring',
      'Full AnexGATE Hardware & Software Ecosystem Overview',
    ],
  },
  {
    id: 'ace-comparison-sheet',
    modelName: 'AnexGATE ACE Family Comparison Sheet',
    seriesLabel: 'ACE Classic Plus through Advanced Pro Gigabit & AWP 4P Side-by-Side Specs',
    fileName: 'ACE Comparision (1).pdf',
    kind: 'solution-guide',
    productSlugs: ['ace-sdwan'],
    solutionSlugs: ['sd-wan', 'secure-branch-connectivity', 'mpls-replacement', 'multilink-failover'],
    highlights: [
      'Compares ACE Classic Plus, Classic Pro, Advanced, Advanced Pro & AWP 4P side-by-side',
      'IPsec Tunnel Bandwidth (AES-128: 46–52 Mbps · AES-256: 40–45 Mbps) & SIM switching criteria',
      'Routing (BGP, ECMP, Policy Route), Zone Firewall, QoS & AnexConnect NMS / SMS Management',
    ],
  },
  {
    id: 'vpn10-25-brochure',
    modelName: 'VPN 10 & 25 Family Datasheet',
    seriesLabel: 'Combined Small Enterprise VPN Concentrator Brochure (VPN 10 & VPN 25)',
    fileName: 'VPN 10 & 25 Datasheet.pdf',
    kind: 'solution-guide',
    productSlugs: ['vpn-concentrators'],
    solutionSlugs: ['vpn-connectivity', 'secure-remote-access'],
    highlights: [
      'Combined hardware comparison for VPN 10 (~15 clients) & VPN 25 (~30 clients)',
      '19-point IPsec vs SSL VPN technical comparison matrix',
      'Multi-virtual VPN servers & up to 5000+ scalable clients',
    ],
  },
  {
    id: 'vpn250-400-brochure',
    modelName: 'VPN 250 & 400 Family Datasheet',
    seriesLabel: 'Combined Large Enterprise VPN Concentrator Brochure (VPN 250 & VPN 400)',
    fileName: 'VPN  250 & 400 Datasheet.pdf',
    kind: 'solution-guide',
    productSlugs: ['vpn-concentrators'],
    solutionSlugs: ['vpn-connectivity', 'secure-remote-access'],
    highlights: [
      'Combined hardware comparison for VPN 250 (~250 clients) & VPN 400 (~400 clients, 2 × SFP)',
      'Full encryption suite (AES, 3DES, Blowfish, RC2) & message integrity (SHA-512, MD5)',
      'Unlimited SSL VPN server containers with real-time connected client telemetry',
    ],
  },
  {
    id: 'anexconnect-intro',
    modelName: 'AnexConnect Cloud Guide',
    seriesLabel: 'Cloud NMS · Fleet Onboarding & Remote Management Deck',
    fileName: 'AnexConnect Intro.pdf',
    kind: 'solution-guide',
    productSlugs: ['anexconnect'],
    solutionSlugs: ['centralised-network-management', 'network-monitoring'],
    highlights: [
      'Manage ACE router fleets from connect.anexgate.com',
      'License-key onboarding & cloud verification workflow',
      'Live fleet dashboard & remote device access',
    ],
  },
  {
    id: 'anexspot-cloud-hotspot',
    modelName: 'AnexSPOT Cloud Wi-Fi Solution',
    seriesLabel: 'AnexSPOT · Secure Cloud-Managed Guest Wi-Fi & AAA',
    fileName: 'AnexSPOT - SECURE CLOUD HOTSPOT SOLUTION.pdf',
    kind: 'solution-guide',
    productSlugs: ['anexspot'],
    solutionSlugs: ['hospitality-guest-wifi'],
    highlights: [
      'Mobile OTP, MAC + 2FA, Google SSO & voucher login',
      'Custom captive portals, campaigns & customer analytics',
      'AnexShield malware, proxy & VPN misuse protection',
    ],
  },
  {
    id: 'ace-hotspot-solution',
    modelName: 'ACE Multi-WAN AAA HotSpot Solution',
    seriesLabel: 'AnexSPOT & ACE · Multi-WAN AAA Hotspot Architecture',
    fileName: '1.2.9 HotSpot Solution.pdf',
    kind: 'solution-guide',
    productSlugs: ['anexspot'],
    solutionSlugs: ['hospitality-guest-wifi'],
    highlights: [
      'Cloud-enabled AAA integration with multi-WAN failover',
      'Compares ACE Classic Plus, Classic Plus Gigabit & AWP 4P',
      'SSL / IPsec / GRE VPN + AnexConnect NMS support',
    ],
  },
  {
    id: 'tailored-network-solutions',
    modelName: 'AnexHUB & AnexSHIELD Solutions Brief',
    seriesLabel: 'Multi-Branch Security · AnexHUB, AnexSHIELD, USG & ACE',
    fileName: "AnexGATE's Tailored Network Security Solutions for Specs Markers.pdf",
    kind: 'solution-guide',
    productSlugs: ['anexhub', 'anexshield'],
    industrySlugs: ['enterprise'],
    solutionSlugs: ['secure-branch-connectivity', 'centralised-network-management', 'sase'],
    highlights: [
      'Branch-to-HO SSL VPN encryption & LAN segmentation',
      'Centralized monitoring & ZTD with AnexHUB',
      'Real-time threat & web control with AnexSHIELD',
    ],
  },
];

/** Customer and vertical industry case study one-pagers. */
export const CASE_STUDY_DOCS: DatasheetEntry[] = [
  {
    id: 'case-asirvad-finance',
    modelName: 'Asirvad Finance Case Study',
    seriesLabel: 'Banking & Microfinance · 1,743 Branches Across India',
    fileName: 'Asirvad One pager Case Study.pdf',
    kind: 'case-study',
    productSlugs: [],
    industrySlugs: ['banking-finance'],
    solutionSlugs: ['centralised-network-management', 'vpn-connectivity'],
    highlights: [
      '1,743 branches across 404 districts managed via AnexHUB',
      'RBI-compliant SSL & IPsec VPN concentrator tunnels',
      'Branch web filtering & compliance via AnexShield',
    ],
  },
  {
    id: 'case-nbfc',
    modelName: 'NBFC Financial Network Case Study',
    seriesLabel: 'Banking & Finance · RBI-Compliant Branch Connectivity',
    fileName: 'One Pager - NBFC case study.pdf',
    kind: 'case-study',
    productSlugs: [],
    industrySlugs: ['banking-finance'],
    solutionSlugs: ['secure-branch-connectivity', 'unified-threat-management'],
    highlights: [
      'Encrypted SSL/IPsec branch-to-HQ financial traffic',
      'Broadband + 4G/5G SIM failover replacing costly MPLS',
      'Firewall, IPS/IDS & centralized audit logging',
    ],
  },
  {
    id: 'case-atm-esurveillance',
    modelName: 'ATM E-Surveillance Case Study',
    seriesLabel: 'Banking & ATMs · Always-On Surveillance Connectivity',
    fileName: 'One Pager  E-Surveillance - ATM case study.pdf',
    kind: 'case-study',
    productSlugs: [],
    industrySlugs: ['banking-finance'],
    solutionSlugs: ['sd-wan', 'vpn-connectivity'],
    highlights: [
      '99.9% uptime via ACE multi-link SD-WAN & 4G SIM backup',
      'Low-latency VPN tunnels for CCTV & anomaly alerts',
      'Centralized monitoring across remote ATM kiosks',
    ],
  },
  {
    id: 'case-kalyan-silks',
    modelName: 'Kalyan Silks AnexSPOT Case Study',
    seriesLabel: 'Retail · Customer Wi-Fi & Engagement at Kalyan Silks',
    fileName: 'Kalyan Silks - AnexSPOT.pdf',
    kind: 'case-study',
    productSlugs: ['anexspot'],
    industrySlugs: ['retail'],
    solutionSlugs: ['hospitality-guest-wifi'],
    highlights: [
      'In-store OTP, Google SSO & voucher guest Wi-Fi',
      'Branded login portals & seasonal retail promotions',
      'AnexShield malware/proxy defense across store locations',
    ],
  },
  {
    id: 'case-jewellery-retail',
    modelName: 'Jewellery Retail Chains Case Study',
    seriesLabel: 'Retail · Showroom Connectivity & CCTV Security',
    fileName: 'One Pager Jewellery Solution case study.pdf',
    kind: 'case-study',
    productSlugs: [],
    industrySlugs: ['retail'],
    solutionSlugs: ['secure-branch-connectivity'],
    highlights: [
      'Multi-link SD-WAN + SIM backup for POS & CRM uptime',
      'Real-time CCTV streaming over VPN to headquarters',
      'USG firewalling & role-based AAA access control',
    ],
  },
  {
    id: 'case-restaurants',
    modelName: 'Multi-Location Restaurants Case Study',
    seriesLabel: 'Hospitality · Unified Network for 100+ Outlets',
    fileName: 'One Pager Large Fleet Restaurant case study.pdf',
    kind: 'case-study',
    productSlugs: [],
    industrySlugs: ['hospitality'],
    solutionSlugs: ['sd-wan', 'hospitality-guest-wifi'],
    highlights: [
      'Broadband + 4G SIM failover keeping POS & billing online',
      'Staff vs. guest Wi-Fi segmentation & AAA control',
      'Central HQ policy push & outage alerts via AnexHUB',
    ],
  },
  {
    id: 'case-dark-kitchen',
    modelName: 'Dark Kitchens Case Study',
    seriesLabel: 'Hospitality & Retail · Zero-Downtime Delivery Operations',
    fileName: 'One Pager Dark Kitchen case study.pdf',
    kind: 'case-study',
    productSlugs: [],
    industrySlugs: ['hospitality', 'retail'],
    solutionSlugs: ['sd-wan', 'zero-touch-deployment'],
    highlights: [
      'Dual 4G/5G SIM + broadband SD-WAN for order queues',
      'Separate VLANs for POS, kitchen printers & cameras',
      'Zero-Touch Deployment for rapid franchise rollouts',
    ],
  },
  {
    id: 'case-logistics',
    modelName: 'Logistics & Warehousing Case Study',
    seriesLabel: 'Logistics · Warehouse Connectivity & Surveillance',
    fileName: 'One Pager Logistics case study.pdf',
    kind: 'case-study',
    productSlugs: [],
    industrySlugs: ['logistics'],
    solutionSlugs: ['sd-wan', 'secure-branch-connectivity'],
    highlights: [
      'Dual-SIM + USB dongle + broadband SD-WAN failover',
      'Secure VPN tunnels for warehouse CCTV & ERP tracking',
      'Centralized audit logging across distribution hubs',
    ],
  },
  {
    id: 'case-ev-charging',
    modelName: 'EV Charging Stations Case Study',
    seriesLabel: 'Enterprise & Mobility · Reliable Charging Network Links',
    fileName: 'One Pager EV-Charging case study.pdf',
    kind: 'case-study',
    productSlugs: [],
    industrySlugs: ['enterprise'],
    solutionSlugs: ['sd-wan', 'vpn-connectivity'],
    highlights: [
      'AnexGATE ACE + dual-SIM 4G/5G backup for remote chargers',
      'Encrypted SSL VPN tunnels for payment & billing traffic',
      'Centralized telemetry via AnexHUB & AnexShield',
    ],
  },
];

/** Complete catalog of all 42 downloadable datasheets, guides, and case studies. */
export const ALL_RESOURCE_DOCUMENTS: DatasheetEntry[] = [
  ...DATASHEETS,
  ...SOLUTION_AND_GUIDE_DOCS,
  ...CASE_STUDY_DOCS,
];

/** Datasheet document revision printed on every PDF. */
export const DATASHEET_VERSION = 'v1.0_12-2025';

/** Footnote printed under every datasheet specification table. */
export const THROUGHPUT_TEST_NOTE =
  'All throughput values are measured under controlled laboratory test conditions using standardized traffic mixes and packet sizes. Actual performance may vary with real-world network environments, enabled features, concurrent sessions, inspection profiles, encrypted traffic ratios, and hardware/software configuration.';

/** Interface expansion module options (datasheet footnote 3). */
export const EXPANSION_MODULE_OPTIONS = ['4 × 1G', '8 × 1G', '4 × 10G SFP+', '4 × 1G SFP', '8 × 1G SFP', '2 × 40G QSFP'];

export interface PlatformSpecGroup {
  title: string;
  items: string[];
}

/** Specifications identical across every AG-series and AWP datasheet. */
export const USG_PLATFORM_COMMON_SPECS: PlatformSpecGroup[] = [
  {
    title: 'Hardware & Power',
    items: [
      'NGFW+UTM appliance on x86 processor with SSD storage',
      'Redundant fan on every model',
      '2 WAN ports by default; all ports configurable as LAN / WAN / DMZ / Management',
      'Internal auto-ranging 100–240V AC, 50–60Hz',
      'Operating temperature -10°C to 60°C · Relative humidity 10–75%',
    ],
  },
  {
    title: 'High Availability',
    items: [
      'Active-Active with clustering & state sync, Active-Active hot spare, Active-Passive cold spare',
      'Up to 32 devices in an HA cluster with VRRP-based failover',
      'Zero packet loss failover with virtual MAC / floating IP',
    ],
  },
  {
    title: 'Threat Intelligence & AI',
    items: [
      '2,00,000+ threats updated hourly from AnexGate Cloud',
      '2,000+ applications & L7 protocols database with hourly updates',
      'AnexAI Malware Analysis Agent & AnexAI Data Leak Prevention Agent',
      'DLP detects Aadhaar, PAN, Passport, IFSC & credit cards with OCR scanning',
    ],
  },
  {
    title: 'Networking & VPN',
    items: [
      'SD-WAN controller with packet loss, jitter, latency & connectivity rules',
      'BGP, OSPF, RIP v1/v2, policy & application-aware routing',
      'IPsec (IKEv1/IKEv2), SSL VPN, PPTP, GRE, EoGRE',
      'First-party VPN clients for Android, iOS, Windows, Linux & macOS',
      'IPv6 ready from day 1 (dual stack, NAT64)',
    ],
  },
  {
    title: 'Access & Management',
    items: [
      'AAA / Hotspot / BYOD captive portal with OTP, 2FA, CAPTCHA & SSO login',
      'TLS 1.3 interception for AV, web security, DLP & IDS/IPS',
      'Virtual firewalls, Web UI, CLI (SSH/Telnet/Console) & API-key configuration',
      'HTTP SMS API Integration & AnexConnect NMS / AnexHub Zero Touch Deployment',
    ],
  },
  {
    title: 'Certification & Compliance',
    items: [
      'TEC (MTCTE-ER) Unified Threat Management variant',
      'Common Criteria (In Progress)',
      'FCC Class B, CE Emission, UL/cUL, RoHS',
      'Make in India — design, development & manufacturing',
    ],
  },
];

/** Formats a Mbps value as "380 Mbps" or "1.8 Gbps". */
export function formatMbps(mbps: number): string {
  if (mbps < 1000) return `${mbps} Mbps`;
  return `${Number((mbps / 1000).toFixed(3))} Gbps`;
}

/** Formats a count as "27K" / "1.5M". */
export function formatCount(value: number): string {
  if (value >= 1_000_000) return `${Number((value / 1_000_000).toFixed(1))}M`;
  if (value >= 1_000) return `${Number((value / 1_000).toFixed(1))}K`;
  return `${value}`;
}

/** Formats an integer with thousands separators, e.g. 20000 -> "20,000". */
export function formatInt(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** Joins a min/max pair, dropping the repeated unit: "1.8 – 170.1 Gbps". */
export function formatRange(min: number, max: number, format: (v: number) => string): string {
  const lo = format(min);
  const hi = format(max);
  if (lo === hi) return lo;
  const loUnit = lo.includes(' ') ? lo.slice(lo.lastIndexOf(' ')) : '';
  const hiUnit = hi.includes(' ') ? hi.slice(hi.lastIndexOf(' ')) : '';
  const loText = loUnit && loUnit === hiUnit ? lo.slice(0, -loUnit.length) : lo;
  return `${loText} – ${hi}`;
}

/** Formats storage as "128 GB" / "1 TB". */
export function formatStorage(gb: number): string {
  return gb >= 1024 ? `${gb / 1024} TB` : `${gb} GB`;
}

/** Interface list, e.g. ["4 × 1GbE", "2 × 10G SFP+"]. */
export function describeInterfaces(i: DatasheetInterfaces): string[] {
  const parts: string[] = [];
  if (i.gbeCopper) parts.push(`${i.gbeCopper} × 1GbE`);
  if (i.sfpPlus10g) parts.push(`${i.sfpPlus10g} × 10G SFP+`);
  if (i.qsfp40g) parts.push(`${i.qsfp40g} × 40G QSFP+`);
  if (i.sfp1g) parts.push(`${i.sfp1g} × 1G SFP`);
  return parts;
}

export function totalPorts(i: DatasheetInterfaces): number {
  return i.gbeCopper + i.sfpPlus10g + i.qsfp40g + i.sfp1g;
}

export interface SpecRange {
  min: number;
  max: number;
}

/** Min/max of a numeric spec across entries that define hardware `specs`. */
export function getSpecRange(entries: DatasheetEntry[], pick: (s: DatasheetSpecs) => number): SpecRange {
  const values = entries.flatMap((e) => (e.specs ? [pick(e.specs)] : []));
  if (values.length === 0) return { min: 0, max: 0 };
  return { min: Math.min(...values), max: Math.max(...values) };
}

export function getDatasheetUrl(fileName: string): string {
  return `/Datasheet/${encodeURIComponent(fileName)}`;
}

/** The 19 AG-series model datasheets (every entry with USG specs except AWP). */
export const AG_SERIES_DATASHEETS: DatasheetEntry[] = DATASHEETS.filter(
  (d) => d.modelName.startsWith('AG') && Boolean(d.specs)
);

/** All 20 USG-series datasheets (19 AG models + AWP). */
export const USG_DATASHEETS: DatasheetEntry[] = DATASHEETS.filter((d) => d.productSlugs.includes('usg'));

/** The 9 dedicated ACE SD-WAN router datasheets. */
export const ACE_SERIES_DATASHEETS: DatasheetEntry[] = DATASHEETS.filter((d) => Boolean(d.aceSpecs));

/** All 10 ACE SD-WAN & AWP router datasheets. */
export const ACE_DATASHEETS: DatasheetEntry[] = [
  ...ACE_SERIES_DATASHEETS,
  ...DATASHEETS.filter((d) => d.id === 'awp'),
];

/** All 8 VPN Concentrator hardware specifications (VPN 10 through VPN 500). */
export const VPN_SERIES_DATASHEETS: DatasheetEntry[] = DATASHEETS.filter((d) => Boolean(d.vpnSpecs));

/** Official IPsec vs SSL VPN technical comparison matrix from the VPN Concentrator datasheets. */
export const VPN_IPSEC_VS_SSL_COMPARISON: { feature: string; ipsec: string; sslVpn: string }[] = [
  { feature: 'Ease of configuration / maintenance', ipsec: 'Hard', sslVpn: 'Easy' },
  { feature: 'Encryption Strength', ipsec: 'Good', sslVpn: 'Good' },
  { feature: 'Client Required', ipsec: 'Depends on Peer', sslVpn: 'Yes' },
  { feature: 'Client-to-Site VPN (Road Warrior)', ipsec: 'Yes', sslVpn: 'Yes' },
  { feature: 'Concentrator Load Balancing', ipsec: 'Hard', sslVpn: 'Easy' },
  { feature: 'Concentrator Failover on Link Change', ipsec: 'Hard (External Load Balancer)', sslVpn: 'Easy (Built-in)' },
  { feature: 'VPN Termination on Link change', ipsec: 'Yes', sslVpn: 'No' },
  { feature: 'Multi-cast traffic', ipsec: 'No', sslVpn: 'Yes' },
  { feature: 'Bridge interfaces', ipsec: 'No', sslVpn: 'Yes' },
  { feature: 'Multi-Tunnel Load Balancing', ipsec: 'No', sslVpn: 'Yes' },
  { feature: 'Tunnel Interface Routing', ipsec: 'No', sslVpn: 'Yes' },
  { feature: 'IP Addressable Tunnel', ipsec: 'No', sslVpn: 'Yes' },
  { feature: 'Certificate Based / PSK Authentication', ipsec: 'Yes', sslVpn: 'Yes' },
  { feature: 'NAT Traversal', ipsec: 'Depends upon ISP of client', sslVpn: 'Yes' },
  { feature: 'Works with Dynamic IP', ipsec: 'Only in Certain Scenarios', sslVpn: 'Yes' },
  { feature: 'Number of Ports required', ipsec: '4', sslVpn: '1' },
  { feature: 'Ports Required', ipsec: '50, 51, 500 and 4500', sslVpn: 'User Defined' },
  { feature: 'Layer-2 Tunnel', ipsec: 'No', sslVpn: 'Yes' },
  { feature: 'Dynamic Route Management', ipsec: 'No', sslVpn: 'Yes' },
];

/** Product features printed across the official VPN Concentrator datasheets (VPN 10 – VPN 500). */
export const VPN_DATASHEET_FEATURES: string[] = [
  'Multiple virtual VPN servers on the same hardware for scalability, performance, and failover between instances',
  'SD-WAN support for application traffic QoS guarantees across multiple uplinks and VPN connections',
  'Multi-ISP Aggregation, Load Balance, and Failover support',
  'Load balance by load level or load percentage, and failover by weight / priority',
  'Per-application load balancing and automatic link failover',
  'Multi WAN, LAN, and VPN security zones',
  'Bandwidth allocation provisioning for connected VPN site-to-site clients',
  'VPN deployment over broadband and LTE wireless data links with multi-broadband failover',
  'Perfect Forward Secrecy (PFS) preventing brute-force key compromise',
  'Supported Encryption: DES, 3DES, AES-128, AES-192, AES-256, RC2, Blowfish',
  'Supported Message Integrity: MD-5, SHA-1, SHA-2, SHA-512',
  'Password-protected private key support for client certificates',
  'Dynamic public IP address support for both VPN server and client peers',
  'Support for NAT of VPN tunnel traffic',
  'Site-to-site and road-warrior SSL / IPsec VPN clients scalable up to 5,000+ clients without hardware replacement',
  'Real-time monitoring of connected and disconnected VPN clients',
];

/** Spec printed on a product's datasheet tags. */
export type DatasheetTagMetric = 'firewall' | 'utm' | 'ips' | 'sessions' | 'ipsec';

export const DATASHEET_TAG_METRICS: Record<
  DatasheetTagMetric,
  { label: string; pick: (s: DatasheetSpecs) => number; format: (v: number) => string }
> = {
  firewall: { label: 'firewall throughput', pick: (s) => s.throughputMbps.firewall, format: formatMbps },
  utm: { label: 'UTM throughput', pick: (s) => s.throughputMbps.utm, format: formatMbps },
  ips: { label: 'IPS throughput', pick: (s) => s.throughputMbps.ips, format: formatMbps },
  sessions: { label: 'concurrent sessions', pick: (s) => s.concurrentSessions, format: formatCount },
  ipsec: { label: 'IPsec site-to-site peers', pick: (s) => s.vpnPeers.ipsecSiteToSite, format: formatInt },
};

export interface ProductDatasheetProfile {
  /** `models` for hardware editions, `guides` for product/solution briefs and case studies. */
  relation: 'models' | 'guides';
  /** Short tag text for product cards. */
  tag: string;
  /** Heading of the datasheet block on the product page. */
  heading: string;
  /** Why these PDFs apply. */
  basis: string;
  /** Spec printed on each USG/AWP datasheet tag. */
  metric: DatasheetTagMetric;
}

/** Related-datasheet configuration ONLY for products that have verified PDFs in /public/Datasheet. */
export const PRODUCT_DATASHEET_PROFILES: Record<string, ProductDatasheetProfile> = {
  usg: {
    relation: 'models',
    tag: 'Model datasheets',
    heading: 'AG-series & AWP model datasheets',
    basis: 'One official datasheet per USG model, from the AG25 to the 2U AG5000 Plus, plus the AWP edition.',
    metric: 'firewall',
  },
  'ace-sdwan': {
    relation: 'models',
    tag: 'Model datasheets',
    heading: 'ACE SD-WAN, Comparison Sheet & AWP datasheets',
    basis:
      'Official hardware datasheets for all 9 ACE SD-WAN editions (Classic Plus through Advanced Pro-Q), the AWP edition, plus the full ACE Comparison Sheet.',
    metric: 'firewall',
  },
  'vpn-concentrators': {
    relation: 'models',
    tag: 'Model datasheets',
    heading: 'VPN Concentrator datasheets (VPN 10 – VPN 500)',
    basis: 'Official VPN Concentrator datasheets covering Small (VPN 10/25), Medium (VPN 50/100), and Large Enterprise (VPN 200/250/400/500) appliances.',
    metric: 'ipsec',
  },
  anexconnect: {
    relation: 'guides',
    tag: 'Product guide',
    heading: 'AnexConnect cloud management guide',
    basis: 'Official 11-page walkthrough covering cloud onboarding, license-key activation, and fleet management.',
    metric: 'firewall',
  },
  anexhub: {
    relation: 'guides',
    tag: 'Solution brief',
    heading: 'AnexHUB & AnexSHIELD solution brief',
    basis: 'Official multi-branch solution brief detailing centralized monitoring, Zero-Touch provisioning, and ACE/USG integration.',
    metric: 'firewall',
  },
  anexshield: {
    relation: 'guides',
    tag: 'Solution brief',
    heading: 'AnexHUB & AnexSHIELD solution brief',
    basis: 'Official multi-branch solution brief detailing cloud web filtering, threat detection, and centralized AnexSHIELD monitoring.',
    metric: 'firewall',
  },
  anexspot: {
    relation: 'guides',
    tag: 'HotSpot & case study',
    heading: 'AnexSPOT cloud Wi-Fi & HotSpot resources',
    basis: 'Official AnexSPOT Cloud Wi-Fi datasheet, ACE Multi-WAN AAA HotSpot solution sheet, and Kalyan Silks deployment case study.',
    metric: 'sessions',
  },
  'anexgate-patrol': {
    relation: 'models',
    tag: 'Product datasheet',
    heading: 'AnexGATE Patrol Datasheet',
    basis: 'Official datasheet detailing USB/print/upload/drag-and-drop DLP controls, Integrated Secure VPN tunnel, and system requirements.',
    metric: 'sessions',
  },
};

export function getProductDatasheetProfile(slug: string): ProductDatasheetProfile | undefined {
  return PRODUCT_DATASHEET_PROFILES[slug];
}

/** Datasheets and guides belonging directly to a product (by `productSlugs`), deduplicated by `fileName` when selecting downloads. */
export function getModelDatasheetsForProduct(slug: string): DatasheetEntry[] {
  if (slug === 'ace-sdwan') {
    const aceDocs = [...ACE_DATASHEETS, ...SOLUTION_AND_GUIDE_DOCS.filter((d) => d.id === 'ace-comparison-sheet')];
    return aceDocs;
  }
  return ALL_RESOURCE_DOCUMENTS.filter((d) => d.productSlugs.includes(slug));
}

/** Every verified PDF mapped to a product (deduplicated by fileName so combined brochures like VPN 50 & 100 never repeat in download pickers). */
export function getDatasheetsForProduct(slug: string): DatasheetEntry[] {
  if (!PRODUCT_DATASHEET_PROFILES[slug]) return [];
  const raw = getModelDatasheetsForProduct(slug);
  const seen = new Set<string>();
  return raw.filter((item) => {
    if (seen.has(item.fileName)) return false;
    seen.add(item.fileName);
    return true;
  });
}

/** Short label for ACE router tags in grids and modals. */
export function formatAceTagMetric(ace: AceDatasheetSpecs): string {
  const sim = ace.simSlots > 0 ? `${ace.simSlots} SIM` : 'Multi-WAN';
  const speed = ace.portSpeed.includes('1000') ? '1GbE' : '10/100';
  return `${sim} · ${speed}`;
}

/** Case studies and solution briefs mapped to an industry slug. */
export function getDocumentsForIndustry(slug: string): DatasheetEntry[] {
  return ALL_RESOURCE_DOCUMENTS.filter((d) => d.industrySlugs?.includes(slug));
}

/** Solution briefs and case studies mapped to a solution slug. */
export function getDocumentsForSolution(slug: string): DatasheetEntry[] {
  return ALL_RESOURCE_DOCUMENTS.filter((d) => d.solutionSlugs?.includes(slug));
}

/** Card tag text, e.g. "20 model datasheets", "10 model datasheets", "Product guide · 1 PDF". */
export function getDatasheetTagLabel(slug: string): string {
  const profile = PRODUCT_DATASHEET_PROFILES[slug];
  const entries = getDatasheetsForProduct(slug);
  if (!profile || entries.length === 0) return '';
  if (profile.relation === 'guides') {
    return `${profile.tag} · ${entries.length} ${entries.length === 1 ? 'PDF' : 'PDFs'}`;
  }
  return entries.length === 1 ? `${entries[0].modelName} datasheet` : `${entries.length} model datasheets`;
}

export function findDatasheetByFileName(fileName: string): DatasheetEntry | undefined {
  return ALL_RESOURCE_DOCUMENTS.find((d) => d.fileName === fileName);
}

export function triggerBrowserDownload(fileName: string): void {
  if (typeof document === 'undefined') return;
  const link = document.createElement('a');
  link.href = getDatasheetUrl(fileName);
  link.download = fileName;
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
