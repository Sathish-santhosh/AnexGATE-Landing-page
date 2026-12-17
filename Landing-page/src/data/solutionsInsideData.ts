export interface SolutionInsideContent {
  slug: string;
  breadcrumbLabel: string;
  overviewParagraphs: string[];
  businessChallengesParagraphs?: string[];
  solutionOverviewParagraphs?: string[];
  challengeBullets?: string[];
  solutionBullets?: string[];
  diagramImage?: string;
  diagramCaption?: string;
  secondaryImages?: { src: string; caption: string }[];
  coreCapabilities: string[];
  businessBenefits: string[];
  video?: { src: string; caption: string };
  richFeatureBlocks?: {
    title: string;
    groups: { heading?: string; bullets: string[] }[];
  }[];
  iconCards?: { icon: string; title: string }[];
  productSpotlights?: { title: string; icon: string; description: string; href: string }[];
  closingBannerText?: string;
}

/** Authentic Website (anexgate.com) Solution inside content mapped to Landing-page slugs (deduplicated). */
export const SOLUTION_INSIDE_DATA: Record<string, SolutionInsideContent> = {
  'secure-branch-connectivity': {
    slug: 'secure-branch-connectivity',
    breadcrumbLabel: 'Secure Branch Connectivity & ACE SD-WAN Solution',
    overviewParagraphs: [
      'Modern enterprises operate across geographically distributed branch locations, cloud platforms, and hybrid IT environments. Reliable, secure, and high-performance connectivity is essential to ensure uninterrupted operations, consistent application performance, and centralized governance. Traditional wide area network architectures struggle to meet these expectations due to rigid routing models and limited adaptability.',
      'The Secure Branch Connectivity and SD-WAN Solution modernizes enterprise networking by introducing intelligent traffic management, centralized orchestration, and resilient connectivity across all branch locations.',
    ],
    businessChallengesParagraphs: [
      'Legacy WAN infrastructures rely on static routing and expensive leased lines, resulting in limited flexibility and high operational costs. As organizations adopt cloud applications and real-time collaboration tools, these networks experience congestion, latency, and outages.',
      'Decentralized branch management further complicates visibility and troubleshooting, increasing downtime and operational risk.',
    ],
    solutionOverviewParagraphs: [
      'This solution uses application-aware routing and continuous link monitoring to dynamically select the best available path for traffic. Policies automatically adjust routing behavior during link degradation or failure to maintain performance.',
      'Centralized management ensures consistent configuration, monitoring, and policy enforcement across all branch locations.',
    ],
    diagramImage: '/legacy-media/img/solutions/sd_branch_conn.png',
    diagramCaption: 'AnexGATE Secure Branch Connectivity & SD-WAN Multi-WAN Topology',
    coreCapabilities: [
      'Application-aware traffic prioritization',
      'Dynamic path selection',
      'Multi-link aggregation',
      'Automatic failover',
      'Centralized policy management',
    ],
    businessBenefits: [
      'Improved application performance',
      'Higher network availability',
      'Reduced connectivity costs',
      'Simplified branch operations',
      'Scalable enterprise connectivity',
    ],
  },

  'sd-wan': {
    slug: 'sd-wan',
    breadcrumbLabel: 'SD-WAN Orchestration',
    overviewParagraphs: [
      'AnexGATE SD-WAN bonds broadband, MPLS leased circuits, USB 3G/4G modems, and Dual/Quad 4G LTE SIM uplinks to deliver near-100% branch continuity and predictable application performance at a fraction of legacy leased-line cost.',
      'Powered by AnexGATE ACE SD-WAN routers and packet-level AnexFUSE controllers, branch traffic continuously adapts to real-time latency, jitter, packet loss, and link availability metrics.',
    ],
    businessChallengesParagraphs: [
      'High recurring costs and long provisioning delays of MPLS circuits stall multi-branch expansion, while standard consumer ISPs experience frequent brownouts.',
      'Voice, video, POS billing, and cloud ERP sessions degrade quickly without dynamic link-quality monitoring and policy-based steering.',
    ],
    solutionOverviewParagraphs: [
      'Continuously monitors WAN + SIM link health across every branch and dynamically routes business-critical traffic onto optimal circuits.',
      'Combines hardware failover (based on ping, signal strength, latency, and data quota) with centralized fleet telemetry through AnexConnect and AnexHub.',
    ],
    coreCapabilities: [
      'Multi-WAN & SIM Bandwidth Aggregation + Equal Cost Multi-Path (ECMP) routing',
      'WAN+SIM Link Performance monitoring with packet loss, jitter & latency rules',
      'BGP, Policy Routing & Source/Destination IP/Port priority rules',
      'Zero Packet Loss deduplication option via AnexFUSE',
      'Unified fleet health, alerts & config sync in AnexConnect & AnexHub',
    ],
    businessBenefits: [
      'Eliminate branch downtime with sub-second multi-link failover',
      'Maximize usable throughput across affordable broadband and LTE circuits',
      'Launch new locations rapidly with Zero-Touch Provisioning',
      'Replace or augment expensive MPLS links cleanly',
      'Monitor every branch circuit live from headquarters',
    ],
  },

  'unified-threat-management': {
    slug: 'unified-threat-management',
    breadcrumbLabel: 'Unified Threat Management Solution (Unified Security Gateway)',
    overviewParagraphs: [
      'Unified Threat Management provides comprehensive network security by consolidating multiple protection functions into a single integrated platform. It simplifies operations while delivering consistent threat defense.',
      'This solution is designed for organizations seeking strong security with centralized control and reduced complexity.',
    ],
    businessChallengesParagraphs: [
      'Multiple standalone security appliances increase administrative overhead and create policy inconsistencies. Fragmented visibility delays threat detection and response.',
      'Organizations struggle to manage security effectively across growing networks.',
    ],
    solutionOverviewParagraphs: [
      'The UTM Solution integrates firewalling, intrusion prevention, application control, and secure connectivity into one system. Centralized management ensures consistent policy enforcement.',
      'Security operations are simplified without compromising protection.',
    ],
    diagramImage: '/legacy-media/img/solutions/UTM.jpg',
    diagramCaption: 'AnexGATE Unified Threat Management (USG) Consolidated Perimeter Architecture',
    coreCapabilities: [
      'Firewall and intrusion prevention',
      'Application visibility and control',
      'Secure VPN connectivity',
      'Threat detection and response',
      'Centralized management',
    ],
    businessBenefits: [
      'Simplified security operations',
      'Reduced operational overhead',
      'Improved threat visibility',
      'Consistent policy enforcement',
      'Scalable network protection',
    ],
  },

  'zero-touch-deployment': {
    slug: 'zero-touch-deployment',
    breadcrumbLabel: 'Zero Touch Deployment and Central Network Management (AnexHub)',
    overviewParagraphs: [
      'Zero Touch Deployment enables rapid provisioning of network devices without manual configuration. Central Network Management provides unified visibility and control across distributed environments.',
      'Together, they simplify network operations and support rapid scalability.',
    ],
    businessChallengesParagraphs: [
      'Manual device provisioning is time-consuming and error-prone. Distributed networks increase operational effort and reduce configuration consistency.',
      'Limited visibility complicates troubleshooting and lifecycle management.',
    ],
    solutionOverviewParagraphs: [
      'Devices automatically receive configurations upon connection. Centralized management enables real-time monitoring, updates, and policy enforcement across all sites.',
      'Operations become faster, more consistent, and easier to manage.',
    ],
    diagramImage: '/legacy-media/img/solutions/Zero_touch.jpg',
    diagramCaption: 'AnexHub Zero-Touch Provisioning & Centralized Cloud Synchronization Architecture',
    coreCapabilities: [
      'Automated device onboarding',
      'Centralized configuration management',
      'Real-time monitoring and alerts',
      'Network analytics',
      'Lifecycle management',
    ],
    businessBenefits: [
      'Faster deployment',
      'Reduced configuration errors',
      'Improved visibility',
      'Lower operational costs',
      'Simplified network management',
    ],
  },

  'centralised-network-management': {
    slug: 'centralised-network-management',
    breadcrumbLabel: 'Centralized Network Monitoring & Security (AnexHub & AnexConnect)',
    overviewParagraphs: [
      'Built for IT teams administering tens to thousands of distributed sites (proven in 1,743+ branch BFSI estates), AnexConnect and AnexHub unify health monitoring, license/firmware tracking, zone segregation, and AnexShield policy control from a single pane of glass.',
    ],
    businessChallengesParagraphs: [
      'Logging into isolated branch firewalls one by one consumes engineering hours and leaves configuration drift unchecked.',
      'Without real-time offline alerts and centralized diagnostics, intermittent ISP dropouts take hours to isolate.',
    ],
    solutionOverviewParagraphs: [
      'Aggregates WAN state, uptime/downtime history, Wi-Fi usage, and security telemetry across head office and every remote branch.',
      'Combines AnexConnect remote GUI/troubleshooting with AnexHub bidirectional config push and zone delegation.',
    ],
    coreCapabilities: [
      'Single-screen uptime/downtime & offline alerting via AnexConnect',
      'Zone-segregated management & Zone Manager role delegation in AnexHub',
      'Real-time device health, firmware version & WAN utilization telemetry',
      'Integrated AnexShield DNS web usage governance & threat alerts',
      'Audit-ready centralized security & compliance logs via AnexGATE Nexus',
    ],
    businessBenefits: [
      'Administer distributed national fleets with a lean central IT team',
      'Eliminate truck rolls for routine policy and firmware updates',
      'Accelerate MTTR using real-time branch link diagnostics',
      'Standardize security posture across every rural and metro branch',
      'Full lifecycle visibility across ACE, USG, and AnexFUSE appliances',
    ],
  },

  sase: {
    slug: 'sase',
    breadcrumbLabel: 'Secure Access Service Edge Solution (SASE Architecture)',
    overviewParagraphs: [
      'Secure Access Service Edge is a cloud-centric networking and security framework designed for modern, distributed enterprises. It converges access, connectivity, and security services into a unified model delivered closer to users and applications.',
      'This approach supports cloud adoption, remote work, and branch-to-cloud connectivity while maintaining consistent security enforcement.',
    ],
    businessChallengesParagraphs: [
      'Traditional security architectures backhaul traffic through centralized data centers, increasing latency and operational complexity. This model performs poorly for cloud applications and remote users.',
      'As enterprises expand beyond traditional perimeters, these architectures lack scalability and visibility.',
    ],
    solutionOverviewParagraphs: [
      'The SASE Solution integrates networking and security services into a single cloud-delivered framework. Security policies are enforced at the edge, reducing latency while maintaining centralized visibility.',
      'Unified orchestration enables consistent access control across all users and locations.',
    ],
    diagramImage: '/legacy-media/img/solutions/SASE.jpg',
    diagramCaption: 'AnexGATE SASE Architecture converging ACE SD-WAN, AnexShield Cloud Web Security & VPN',
    coreCapabilities: [
      'Cloud-delivered networking and security',
      'Identity-aware access control',
      'Edge-based enforcement',
      'Centralized policy orchestration',
      'Scalable cloud architecture',
    ],
    businessBenefits: [
      'Improved cloud application performance',
      'Secure remote access',
      'Reduced infrastructure complexity',
      'Unified security management',
      'Enhanced enterprise agility',
    ],
  },

  'secure-remote-access': {
    slug: 'secure-remote-access',
    breadcrumbLabel: 'Secure Remote Work Enablement with SSL VPN Access',
    overviewParagraphs: [
      'Remote and hybrid work environments require secure and reliable access to enterprise applications. This solution enables encrypted connectivity for remote users while maintaining enterprise-grade security.',
      'It ensures business continuity without compromising data protection.',
    ],
    businessChallengesParagraphs: [
      'Remote users often connect from unsecured networks and unmanaged devices. Traditional perimeter security models cannot adequately protect these environments.',
      'Unauthorized access and data exposure risks increase significantly.',
    ],
    solutionOverviewParagraphs: [
      'Encrypted tunnels establish secure connections between users and enterprise resources. Access is controlled using identity-based policies.',
      'Centralized management enables monitoring and enforcement across all remote connections.',
    ],
    coreCapabilities: [
      'Encrypted remote access',
      'Strong authentication',
      'Secure access to enterprise systems',
      'Centralized session control',
      'Scalable remote connectivity',
    ],
    businessBenefits: [
      'Secure remote operations',
      'Protection of sensitive data',
      'Improved user productivity',
      'Compliance with security standards',
      'Support for hybrid work',
    ],
  },

  'vpn-connectivity': {
    slug: 'vpn-connectivity',
    breadcrumbLabel: 'Site-to-Site & Hub-and-Spoke VPN Connectivity',
    overviewParagraphs: [
      'Connect headquarters, data centers, CBS servers, and remote branch offices over resilient encrypted IPsec and SSL VPN meshes replacing costly dedicated leased lines.',
      'Engineered to operate reliably over dynamic public broadband and multi-SIM cellular circuits with Perfect Forward Secrecy and Priority Tunnel Failover.',
    ],
    businessChallengesParagraphs: [
      'Branches operating behind dynamic ISP IP addresses or carrier NAT struggle to keep traditional IPsec tunnels stable.',
      'Expanding multi-hundred-site branch meshes without central VPN concentrator HA quickly creates operational bottlenecks.',
    ],
    solutionOverviewParagraphs: [
      'Terminates high-density SSL VPN and IPSec site-to-site tunnels on AnexGATE VPN Concentrators (VPN 10–500) and USG appliances at HQ.',
      'Pairs naturally with AnexGATE ACE branch routers for automatic primary/backup WAN tunnel failover and live tunnel health telemetry.',
    ],
    diagramImage: '/legacy-media/img/product/dep.png',
    diagramCaption: 'Hub-and-Spoke Encrypted IPSec / SSL VPN Concentrator Deployment',
    coreCapabilities: [
      'IPSec (IKEv1/IKEv2, DPD, PFS) & Virtual SSL VPN Server Containers (up to Unlimited)',
      'Works seamlessly across Dynamic IPs & NAT Traversal environments',
      'Built-in Concentrator Load Balancing & Automatic Link-Change Failover',
      'L2 Bridging & Dynamic Route Management over SSL VPN Tunnels',
      'Per-tunnel bandwidth reservation & real-time connected/disconnected client visibility',
    ],
    businessBenefits: [
      'Dramatic WAN cost reduction versus private leased lines',
      'Scale up to 5,000+ concurrent clients without replacing core hardware',
      'Third-party IPSec peer compatibility across heterogeneous estates',
      'Split and Full Tunnel policies isolating ERP & CCTV traffic cleanly',
      'Hardware-accelerated cryptographic throughput across branches',
    ],
  },

  'iot-ot-scada-security': {
    slug: 'iot-ot-scada-security',
    breadcrumbLabel: 'IoT OT and SCADA Network Security and Remote Maintenance',
    overviewParagraphs: [
      'Industrial and critical infrastructure environments rely on interconnected systems that must operate continuously and reliably. IoT, OT, and SCADA networks control essential processes across manufacturing, utilities, energy, transportation, and public infrastructure. Any disruption, compromise, or unauthorized access can lead to significant operational downtime, safety risks, and financial loss.',
      'The IoT OT and SCADA Network Security and Remote Maintenance Solution is designed to protect these sensitive environments by introducing purpose-built security controls that do not interfere with operational availability. It enables organizations to secure industrial networks while supporting modern requirements such as remote diagnostics, centralized visibility, and regulatory compliance.',
    ],
    businessChallengesParagraphs: [
      'Most industrial systems were originally designed for isolated environments and lack modern cybersecurity protections. Flat network architectures allow attackers to move laterally once access is gained, increasing the impact of a single breach. Limited visibility into industrial traffic further complicates threat detection and incident response.',
      'Additionally, the growing need for remote maintenance and vendor access introduces new risks. Without proper authentication, segmentation, and monitoring, remote access can become a critical attack vector. Organizations require security solutions that protect operations without disrupting industrial processes.',
    ],
    solutionOverviewParagraphs: [
      'This solution introduces strong network segmentation, secure gateways, and controlled communication paths between IT, OT, and SCADA environments. By isolating critical assets and enforcing strict access controls, the solution significantly reduces the attack surface and limits the impact of potential threats.',
      'Secure remote maintenance capabilities allow authorized personnel to access industrial systems through encrypted and authenticated connections. All access is monitored and logged, ensuring operational transparency, accountability, and compliance.',
    ],
    coreCapabilities: [
      'Segmentation of IoT, OT, and SCADA networks to isolate critical systems',
      'Secure gateways controlling communication between industrial zones',
      'Encrypted and authenticated remote maintenance access',
      'Continuous monitoring of industrial network traffic',
      'Configuration and firmware control for edge devices',
      'Policy enforcement aligned with operational and safety requirements',
    ],
    businessBenefits: [
      'Protects mission-critical industrial and infrastructure operations',
      'Reduces risk of cyber incidents and operational disruption',
      'Enables secure and controlled remote diagnostics and maintenance',
      'Improves resilience of industrial networks',
      'Supports industry regulations and compliance mandates',
    ],
  },

  'hospitality-guest-wifi': {
    slug: 'hospitality-guest-wifi',
    breadcrumbLabel: 'Hospitality Guest Wi-Fi and Captive Portal AAA Powered by AnexSpot',
    overviewParagraphs: [
      'Guest connectivity has become a standard expectation across hospitality, healthcare, education, retail, and public venues. While guests demand seamless and high-quality internet access, organizations must ensure that providing this service does not expose internal systems or sensitive data to risk.',
      'The Hospitality Guest Wi-Fi and Captive Portal AAA Solution delivers secure, controlled, and user-friendly guest access while maintaining strict separation between guest traffic and enterprise networks. It enables organizations to offer a professional digital experience without compromising security or operational control.',
    ],
    businessChallengesParagraphs: [
      'Unmanaged guest Wi-Fi environments pose significant security risks, including unauthorized access to internal systems, malware propagation, and compliance violations. Without proper authentication and isolation, guest traffic can become an entry point for attacks.',
      'Organizations also face challenges related to limited visibility into guest usage, lack of policy enforcement, and inconsistent access control across locations. Balancing user experience with security and governance remains a critical requirement.',
    ],
    solutionOverviewParagraphs: [
      'This solution uses captive portal authentication to control guest access while enforcing bandwidth, time, and usage policies. Guests are authenticated before gaining internet access, ensuring accountability and controlled usage.',
      'Guest traffic is fully isolated from internal enterprise networks, preventing unauthorized access to business systems. Centralized management enables consistent policy enforcement, monitoring, and reporting across single or multiple locations.',
    ],
    diagramImage: '/legacy-media/img/solutions/Wifi.jpg',
    diagramCaption: 'AnexSPOT Captive Portal AAA & Guest-to-Enterprise Isolation Topology',
    coreCapabilities: [
      'Customizable captive portal authentication',
      'Multiple access methods including credentials and vouchers',
      'Bandwidth management and access control policies',
      'Complete isolation of guest and enterprise traffic',
      'Centralized monitoring and usage analytics',
      'Scalable architecture for multi-location deployments',
    ],
    businessBenefits: [
      'Delivers a seamless and secure guest internet experience',
      'Protects internal systems from external access',
      'Improves visibility into guest network usage',
      'Supports security and compliance requirements',
      'Enables consistent guest access across locations',
    ],
  },

  'network-monitoring': {
    slug: 'network-monitoring',
    breadcrumbLabel: 'Network Monitoring, Analytics & SIEM Observability',
    overviewParagraphs: [
      'Gain unified visibility across distributed gateways, WAN uplinks, user bandwidth consumption, blocked web/IPS threats, and historical audit trails.',
      'Combines AnexGATE USG on-appliance graphical reporting, AnexConnect real-time fleet alerts, and AnexGATE Nexus log correlation.',
    ],
    businessChallengesParagraphs: [
      'IT teams lack fast insight into sudden bandwidth spikes, intermittent ISP packet loss, and top consuming endpoints.',
      'Regulatory audits demand verifiable historical traffic, authentication, and threat logs exported in structured reports.',
    ],
    solutionOverviewParagraphs: [
      'Live Network Meter monitors real-time interface throughput, connected VPN clients, and protocol logs from a single interface.',
      'Built-in Daily/Weekly/Monthly reports automatically deliver PDF, Excel, and HTML summaries alongside Syslog / SNMP feeds.',
    ],
    coreCapabilities: [
      'Live Network Meter & Real-Time Port Status Telemetry',
      'Graphical Historical Bandwidth Reports by Time, Date, Week & Month',
      'Built-in Network Diagnostics (nmap, ping, traceroute, speedtest)',
      'Automated Scheduled Email Alerts & Exportable PDF / Excel / HTML Reports',
      'Centralized SIEM correlation & log retention with AnexGATE Nexus',
    ],
    businessBenefits: [
      'Eliminate network blind spots during latency or bandwidth incidents',
      'Meet regulatory and audit log-retention mandates effortlessly',
      'Identify top bandwidth users and enforce fair QoS policies fast',
      'Correlate multi-site firewall, IPS & VPN alerts from one console',
      'Proactive downtime notification across head office & branches',
    ],
  },

  'data-loss-prevention': {
    slug: 'data-loss-prevention',
    breadcrumbLabel: 'AI Powered Data Loss Prevention',
    overviewParagraphs: [
      'Sensitive data is one of the most valuable assets for enterprises and government organizations. Protecting confidential information from accidental exposure or malicious exfiltration is critical to maintaining trust, regulatory compliance, and operational integrity.',
      'The AI Powered Data Loss Prevention Solution provides intelligent and adaptive protection against data leakage by monitoring how data is accessed, used, and shared across endpoints and networks. It enables organizations to proactively prevent data loss rather than reacting after incidents occur.',
    ],
    businessChallengesParagraphs: [
      'Traditional data protection tools rely on static rules and predefined patterns, making them ineffective against modern threats such as insider misuse and accidental data sharing. These tools lack contextual awareness and struggle to differentiate between normal and risky behavior.',
      'Organizations face increasing challenges in monitoring data movement across devices, applications, removable media, and external sharing platforms. Without intelligent analysis, data loss incidents often go undetected until damage has already occurred.',
    ],
    solutionOverviewParagraphs: [
      'This solution continuously monitors data movement and user behavior using advanced analytics. By understanding context and usage patterns, it can identify risky activities and enforce protection policies in real time.',
      'Policies can automatically block, alert, or log actions that violate data security rules. Centralized dashboards and reports provide visibility into incidents, trends, and compliance status across the organization.',
    ],
    diagramImage: '/legacy-media/img/solutions/Date_loss_prevention.jpg',
    diagramCaption: 'AnexGATE AI-Powered Data Loss Prevention (DLP) Inspection Architecture',
    coreCapabilities: [
      'Continuous monitoring of data movement across endpoints and networks',
      'Policy-based blocking, alerting, and enforcement',
      'Control over removable devices and external media',
      'Risk analysis and behavioral correlation',
      'Centralized reporting for audits and investigations',
    ],
    businessBenefits: [
      'Reduces insider threats and accidental data leaks',
      'Improves compliance with data protection regulations',
      'Automates enforcement of data security policies',
      'Enhances visibility into sensitive data usage',
      'Strengthens overall data governance posture',
    ],
  },

  'malware-analysis': {
    slug: 'malware-analysis',
    breadcrumbLabel: 'Malware Sandbox and AI Threat Analysis',
    overviewParagraphs: [
      'Modern cyber threats are increasingly sophisticated, using techniques designed to evade traditional signature-based security controls. Zero-day malware, polymorphic attacks, and targeted threats often bypass conventional defences, placing organizations at significant risk.',
      'The Malware Sandbox and AI Threat Analysis Solution provides proactive detection of unknown threats by analyzing suspicious files in a secure, isolated environment. It enables organizations to identify and neutralize threats before they impact production systems.',
    ],
    businessChallengesParagraphs: [
      'Signature-based security tools are limited to known threats and cannot effectively detect new or evolving malware. As a result, organizations often discover breaches only after systems have been compromised.',
      'Delayed detection increases the likelihood of lateral movement, data theft, and operational disruption. Security teams require advanced analysis capabilities that can identify malicious behavior rather than relying solely on known indicators.',
    ],
    solutionOverviewParagraphs: [
      'Suspicious files are executed in a controlled sandbox environment where their behavior is closely observed. The solution analyses system interactions, network activity, and execution patterns to determine malicious intent.',
      'Advanced analytics generate actionable verdicts that integrate with existing security infrastructure, enabling rapid response, containment, and remediation.',
    ],
    diagramImage: '/legacy-media/img/solutions/Malware_sandbox.jpg',
    diagramCaption: 'AnexGATE Malware Sandbox & AI Threat Analysis Isolation Flow',
    coreCapabilities: [
      'Isolated execution of suspicious files',
      'Behavioral and anomaly-based threat analysis',
      'Automated threat classification and scoring',
      'Integration with enterprise security systems',
      'Centralized reporting and threat intelligence sharing',
    ],
    businessBenefits: [
      'Early detection of zero-day and advanced threats',
      'Reduced false positives and alert fatigue',
      'Faster incident response and containment',
      'Improved prevention of large-scale breaches',
      'Stronger and more proactive security posture',
    ],
  },

  'integrated-security': {
    slug: 'integrated-security',
    breadcrumbLabel: 'Integrated Security & Surveillance',
    overviewParagraphs: [
      'We create custom solutions for Network Security and Secure Connectivity, offering comprehensive integrated security solutions. This enables a secure perimeter for any institution to maintain protected communication even across remote locations, while unifying surveillance and security systems inside one network.',
      'Having an advanced secure connectivity and surveillance system in place ensures you focus on growing your business rather than worrying about network security.',
    ],
    solutionBullets: [
      'Maintain completely secure network communication throughout every branch and head office.',
      'Monitor all locations and security camera systems for authorized personnel over encrypted VPN channels worldwide.',
      'Reduce capital investment for new sites with a unified solution combining network security and surveillance.',
    ],
    diagramImage: '/legacy-media/img/solutions/Integrated Solutions.png',
    diagramCaption: 'Integrated Network Security & Remote IP Surveillance Architecture',
    richFeatureBlocks: [
      {
        title: '100% Uptime with Secure Connectivity using VPN',
        groups: [
          {
            bullets: [
              'Using multiple WAN inputs (primary broadband + secondary USB Tethering or 4G SIM card connectivity paired with Auto Failover) delivers near-100% Internet uptime even in remote sites.',
              'AnexGATE ACE establishes a secure SSL VPN tunnel to communicate safely with Head Office or Data Centers.',
            ],
          },
        ],
      },
      {
        title: 'Additional Operational Features',
        groups: [
          {
            heading: 'Online Health Check-up',
            bullets: [
              'Monitor the complete uptime and downtime history of all gateways and IP cameras on a single screen from anywhere.',
            ],
          },
          {
            heading: 'Logs & Reporting',
            bullets: [
              'Generate custom health and security reports across the entire estate delivered to email at scheduled intervals.',
            ],
          },
        ],
      },
      {
        title: 'Authorized Access for Remote Monitoring',
        groups: [
          {
            bullets: [
              'Dedicated authorized users sign in to inspect all branch locations on a centralized monitoring console.',
              'All remote camera feeds traverse encrypted VPN channels keeping footage shielded from external interception.',
            ],
          },
        ],
      },
      {
        title: 'High-Precision Security & Surveillance (AnexSECURE Division)',
        groups: [
          {
            bullets: [
              'Scalable PoE-switch connected high-resolution CCTV cameras that expand seamlessly with new sites.',
              'High-channel DVR/NVR aggregation consolidating multi-camera feeds within the site network.',
              'High-precision beam sensors, biometric pre-registered entry systems, and fire/door alarms.',
              'Remote site cameras integrated seamlessly over Dual-SIM AnexGATE ACE cellular links.',
            ],
          },
        ],
      },
    ],
    coreCapabilities: [
      'Unified Network Security + IP Surveillance Deployment',
      'Multi-WAN + Dual-SIM Auto Failover with Encrypted SSL VPN Feeds',
      'Online Camera & Appliance Health Check-up Console',
      'PoE CCTV, High-Channel NVR/DVR, Beam Sensors & Biometric Access Integration',
    ],
    businessBenefits: [
      'Lower branch CapEx via unified security & surveillance rollout',
      'Remote centralized visual oversight from HQ over VPN',
      'Zero blind spots during broadband outages using Dual-SIM ACE routers',
      'Scheduled executive health & uptime email reporting',
    ],
  },

  'mpls-replacement': {
    slug: 'mpls-replacement',
    breadcrumbLabel: 'MPLS Replacement',
    overviewParagraphs: [
      'In the conventional architecture, distributed offices rely on MPLS circuits for branch connectivity. While effective in select metro hubs, MPLS introduces serious operational and financial bottlenecks across pan-India networks.',
      'We engineered AnexGATE ACE as a drop-in, cost-beneficial SD-WAN replacement delivering near-100% uptime and encrypted head-office access over commodity broadband, USB tethering, and Dual 4G SIM uplinks.',
    ],
    challengeBullets: [
      'Organizations are forced to stitch together multiple MPLS clouds because no single ISP offers MPLS nationwide.',
      '10–15% of branch sites lack MPLS availability altogether, requiring mixed broadband workarounds.',
      'CIOs lose end-to-end control coordinating across multiple third-party MPLS service providers.',
      'MPLS bandwidth—especially for HD video and surveillance—carries prohibitive recurring costs and stops all branch communication when down.',
    ],
    solutionBullets: [
      'Drops straight into your existing network setup without disrupting running infrastructure.',
      'Built-in Bandwidth Aggregation, SD-WAN Load Balancing, and Multilink Failover optimize throughput across links.',
      'When an MPLS link fails, AnexGATE ACE automatically shifts traffic seamlessly to local broadband without dropping branch connectivity.',
      'When wired broadband also fails, 3G/4G LTE SIM cards or USB Tethering keep the branch live—automatically failing back once MPLS or broadband recovers.',
      'Substantially lowers per-branch telecom cost across multi-location networks.',
    ],
    diagramImage: '/legacy-media/img/solutions/MPLS Image(1).png',
    diagramCaption: 'AnexGATE ACE Drop-In MPLS Replacement & Multi-WAN Failover Architecture',
    coreCapabilities: [
      'Zero-disruption drop-in MPLS overlay & failover',
      'Bandwidth Aggregation + SD-WAN Policy Routing across MPLS, Broadband & 4G SIMs',
      'Automatic failback upon MPLS / Primary ISP restoration',
      'Encrypted SSL & IPSec VPN replacement over public broadband',
    ],
    businessBenefits: [
      'Dramatically cuts recurring MPLS lease costs across branch estates',
      'Covers 100% of Tier-2, Tier-3 & rural locations without MPLS dependency',
      'Restores single-pane IT control without coordinating multiple carriers',
      'Eliminates costly hours of branch downtime',
    ],
  },

  'multilink-failover': {
    slug: 'multilink-failover',
    breadcrumbLabel: 'Multi-Link Failover',
    overviewParagraphs: [
      'Almost 100% Internet Uptime. Most companies rely on a single leased line or MPLS connection for all their internet requirements—meaning every hour of link downtime costs the organization productivity and revenue.',
      'To guarantee smooth workflows, AnexGATE appliances combine Multilink Auto Failover and Bandwidth Aggregation across primary wired connections, USB tethering modems, and Dual 4G LTE SIM cards.',
    ],
    businessChallengesParagraphs: [
      'Single-carrier leased lines leave branches stranded during ISP fiber cuts or maintenance windows.',
      'Remote branch offices often have scarce wired ISP availability and highly unpredictable broadband uptime.',
    ],
    solutionOverviewParagraphs: [
      'Scenario 1 — MPLS + Backup Broadband: When the primary MPLS connection drops, traffic shifts automatically onto the backup broadband line without manual intervention.',
      'Scenario 2 — Remote Office Triple Failover (Broadband -> USB Tethering -> 4G SIM): When primary WAN drops, ACE fails over to USB tethering and then to 4G SIM cards—aggregating USB and SIM bandwidth for higher combined output and automatically shifting back once primary WAN recovers.',
    ],
    video: {
      src: '/legacy-media/videos/multi1.mp4',
      caption: 'AnexGATE Multi-Link Auto Failover & Failback Demonstration',
    },
    coreCapabilities: [
      'Multi-ISP automatic primary-to-secondary-to-tertiary failover',
      'Support for Ethernet Broadband, MPLS, USB Dongle Tethering & Single/Dual/Quad 4G SIMs',
      'Bandwidth Aggregation combining wired, USB & cellular throughput simultaneously',
      'Automatic seamless failback when primary WAN circuit restores',
    ],
    businessBenefits: [
      'Virtually eliminates single-ISP downtime across branches & kiosks',
      'Maintains active POS, ERP, VoIP & CCTV operations during link failures',
      'Zero manual intervention required on-site by branch staff',
      'Optimizes combined link capacity rather than leaving backup links idle',
    ],
  },

  'internal-threat-management': {
    slug: 'internal-threat-management',
    breadcrumbLabel: 'Internal Threat Management',
    overviewParagraphs: [
      'Every company handles sensitive assets—invoices, patented designs, confidential emails, and employee/client records—that face risk not only from outside attackers, but also from unauthorized copying or sharing inside the organization or from remote endpoints.',
      'AnexGATE Patrol provides an economical, customizable Internal Threat Management solution enabling admins to block USB removable storage transfers, block drag-and-drop / cut-copy, block email uploads/attachments, and prevent local printing of confidential documents—or permit controlled channels with full backend tracking.',
    ],
    iconCards: [
      { icon: '/legacy-media/img/threat/1.png', title: 'Block Transfer over USB' },
      { icon: '/legacy-media/img/threat/2.png', title: 'Block Drag & Drop, Cut & Copy of Files' },
      { icon: '/legacy-media/img/threat/3.png', title: 'Block Upload & Attachment of Files' },
      { icon: '/legacy-media/img/threat/4.png', title: 'Block Printing of Any Documents' },
    ],
    video: {
      src: '/legacy-media/videos/internal_threat.mp4',
      caption: 'AnexGATE Patrol Internal Threat Management Walkthrough',
    },
    coreCapabilities: [
      'Prevent confidential file copying across USB drives & removable media',
      'Disable drag-and-drop, clipboard cut & copy exfiltration across apps',
      'Block unauthorized uploads and attachments over personal email or file sharing sites',
      'Prevent physical document printing of intellectual property files',
    ],
    businessBenefits: [
      'Safeguards patented designs, bills & confidential client databases from insider leaks',
      'Adapts per department via centralized admin exceptions (e.g. allow approved server upload while blocking USB)',
      'Economical deployment scaling from SMB teams to enterprise estates',
      'Protects both in-office and remote work-from-home endpoints uniformly',
    ],
  },

  'work-from-home': {
    slug: 'work-from-home',
    breadcrumbLabel: 'Work From Home',
    overviewParagraphs: [
      'As remote and hybrid teams connect back from hometown residences over residential internet connections, enterprises face two major risks: unreliable home connectivity interrupting meetings/operations, and confidential data leaving corporate servers onto unmanaged home devices.',
      'AnexGATE’s Work From Home architecture pairs Secure SSL VPN via AnexGATE ACE (with multi-link 4G failover and bandwidth aggregation) alongside AnexGATE Patrol endpoint protection for complete operational continuity and zero IP leakage.',
    ],
    secondaryImages: [
      {
        src: '/legacy-media/img/work/WFH2.png',
        caption: 'Remote Workforce Connectivity Challenges Across Home Broadband',
      },
      {
        src: '/legacy-media/img/work/WFH1.png',
        caption: 'Head Office Server & Data Center Access with AnexGATE ACE + Patrol',
      },
    ],
    diagramImage: '/legacy-media/img/work/WFH Diagram1.jpg',
    diagramCaption: 'End-to-End Secure Work From Home Architecture with Encrypted VPN & Endpoint DLP',
    productSpotlights: [
      {
        title: 'AnexGATE ACE Secure SSL VPN',
        icon: '/legacy-media/icons/ACE NEW_1.png',
        description:
          'Creates encrypted SSL VPN tunnels for remote employees to reach Head Office servers safely while adding Multi-Link Failover and Bandwidth Aggregation (4G + broadband) for crisp video meetings.',
        href: '/products/ace-sdwan',
      },
      {
        title: 'AnexGATE Patrol Data Protection',
        icon: '/legacy-media/icons/Patrol Logo.png',
        description:
          'Allows admins to block USB transfer, local printing, cut/copy, and public file uploads for confidential documents accessed from home laptops.',
        href: '/products/anexgate-patrol',
      },
    ],
    video: {
      src: '/legacy-media/videos/WorkFromHome.mp4',
      caption: 'Secure Work From Home Solutions with 4G Backup & Endpoint DLP',
    },
    coreCapabilities: [
      '4G LTE-backed AnexGATE ACE SSL VPN from home/hometown offices',
      'Multilink Auto Failover & Bandwidth Aggregation for interruption-free conferencing',
      'Endpoint DLP (USB, Print, Upload & Cut-Copy blocking) via AnexGATE Patrol',
      'Centralized Head Office authentication and activity auditing',
    ],
    businessBenefits: [
      'Uninterrupted remote employee productivity even on unstable residential broadband',
      'Complete intellectual property protection outside office premises',
      'Seamless encrypted access to Head Office ERP, CRM & file servers',
      'Turnkey security governance without sacrificing remote flexibility',
    ],
    closingBannerText:
      'If you want to create Secure Work From Home Environments, connect with our engineering team.',
  },
};
