/**
 * AnexGATE product-page blueprints (collection "website"): the flow and
 * deployment diagrams published on the anexgate.com product pages, rebuilt
 * from catalog items so every device stays clickable for its details.
 *
 * - AnexConnect      · ACE router fleet across cities, managed from the cloud
 * - VPN Concentrator · branch ↔ HO deployment with B1/B2 ↔ H1/H2 auto failover
 * - AnexFUSE         · Combined Throughput, Active/Passive Failover and
 *                      Fault Tolerance (zero packet loss) modes
 * - AnexSHIELD / DNS · the four-step DNS web-filtering flow
 * - AnexHUB          · the four-step zero-touch configuration sync
 * - AnexSPOT         · HO + remote-location network diagram
 *
 * Source images live in Website/web/public/static/img (EDM-3.png,
 * product/dep.png, fusion/*, dns/d1-d4.png, anexspot/rect2185.png).
 */
(function (global) {
	'use strict';

	const AnexDraw = global.AnexDraw;

	if (!AnexDraw || !AnexDraw.blueprints) {
		return;
	}

	const library = AnexDraw.blueprints;
	const CATEGORY = 'AnexGATE products';

	library.defineCollection({ id: 'website', title: 'AnexGATE product flows', order: 12,
		description: 'Flow and deployment diagrams from the anexgate.com product pages: AnexFUSE, VPN Concentrator, AnexConnect, AnexHUB, AnexSHIELD DNS and AnexSPOT.' });

	const network = (bp) => library.register({ type: 'network', collection: 'website', category: CATEGORY, isNew: true, ...bp });
	const flow = (bp) => library.register({ type: 'flow', collection: 'website', category: CATEGORY, isNew: true, ...bp });

	function source(product, path, datasheet) {
		return { title: 'anexgate.com · ' + product + ' product page', page: 'https://anexgate.com/products/' + path + '/', datasheet: datasheet || '' };
	}

	/** Combines parts ({ zone | zones, nodes, links, texts }) into one blueprint body. */
	function merge(parts) {
		return parts.reduce((all, part) => ({
			zones: all.zones.concat(part.zone ? [part.zone] : part.zones || []),
			nodes: all.nodes.concat(part.nodes || []),
			links: all.links.concat(part.links || []),
			texts: all.texts.concat(part.texts || []),
		}), { zones: [], nodes: [], links: [], texts: [] });
	}

	/** Canvas callout: a bold heading over plain body lines. */
	function callout(heading, body, x, y, w, color) {
		return [
			{ text: heading, x, y, w, h: 20, color, bold: true, size: 12, align: 'left' },
			{ text: body.join('\n'), x, y: y + 20, w, h: body.length * 16 + 6, color, size: 11, align: 'left' },
		];
	}

	// 1 · AnexConnect: ACE fleet across cities (EDM-3.png) ----------------------------

	/** City branch: ACE on the side facing HO, staff on the outer side. */
	function cityBranch(prefix, label, x, y, aceOnRight) {
		return {
			zone: { id: prefix, type: 'branch', label, x, y, w: 300, h: 200 },
			nodes: [
				{ id: prefix + '-ace', item: 'ace-advanced-pro', zone: prefix, x: aceOnRight ? 180 : 30, y: 45, w: 100, label: 'AnexGATE ACE' },
				{ id: prefix + '-staff', item: 'net-users', zone: prefix, x: aceOnRight ? 30 : 190, y: 60, w: 80, label: 'Branch staff' },
			],
			links: [
				{ from: prefix + '-ace', to: prefix + '-staff', type: 'ethernet' },
				{ from: prefix + '-ace', to: 'usg', type: 'ssl-vpn', style: aceOnRight ? 'entryX=0;entryY=0.5;entryDx=0;entryDy=0;' : 'entryX=1;entryY=0.5;entryDx=0;entryDy=0;' },
				{ from: prefix + '-ace', to: 'cloud', type: 'console', style: 'exitX=0.5;exitY=0;exitDx=0;exitDy=0;' },
			],
		};
	}

	network({
		id: 'web-anexconnect-city-fleet',
		title: 'Manage Your ACE Router Fleet Through the Cloud (AnexConnect)',
		subtitle: 'Head office and branches in Mumbai, Delhi, Kolkata and Pune: data flows over SSL VPN to HO, while every ACE router is managed from the AnexConnect cloud.',
		source: source('AnexConnect', 'anexconnect', 'AnexConnect Intro.pdf'),
		industries: ['Retail chains', 'Finance', 'Logistics', 'Enterprises'],
		tags: 'anexconnect cloud fleet ace router multi city branch head office mumbai delhi kolkata pune ssl vpn',
		...merge([
			{
				zone: { id: 'ho', type: 'ho', label: 'Head Office', x: 430, y: 330, w: 340, h: 260 },
				nodes: [
					{ id: 'cloud', item: 'anexconnect', x: 500, y: 105, w: 200 },
					{ id: 'usg', item: 'ag500', zone: 'ho', x: 85, y: 90, w: 170, label: 'AnexGATE USG', labelPos: 'top' },
					{ id: 'admin', item: 'net-monitoring', zone: 'ho', x: 100, y: 165, w: 66, label: 'IT admin' },
					{ id: 'servers', item: 'net-server-rack', zone: 'ho', x: 200, y: 160, w: 40, label: 'HO servers' },
				],
				links: [
					{ from: 'usg', to: 'cloud', type: 'internet', label: 'HTTPS · connect.anexgate.com', labelAt: 0.4, style: 'exitX=0.9;exitY=0;exitDx=0;exitDy=0;entryX=0.84;entryY=1;entryDx=0;entryDy=0;' },
					{ from: 'usg', to: 'admin', type: 'ethernet' },
					{ from: 'usg', to: 'servers', type: 'ethernet' },
				],
				texts: callout('Through the cloud', [
					'Each ACE is added to AnexConnect with its license key,',
					'then configured, monitored and troubleshot remotely -',
					'as if the admin were standing in front of it.',
				], 420, 620, 370, '#1D4ED8'),
			},
			cityBranch('mum', 'Mumbai', 40, 110, true),
			cityBranch('del', 'Delhi', 860, 110, false),
			cityBranch('kol', 'Kolkata', 40, 580, true),
			cityBranch('pun', 'Pune', 860, 580, false),
		]),
		legendAt: [40, 830],
		notesWidth: 410,
		notes: [
			'Branch traffic to HO applications travels inside SSL VPN tunnels terminated on the HO USG.',
			'Management is separate: every ACE keeps an outbound console link to AnexConnect, so no inbound port is opened at the branch.',
			'The admin sees the whole fleet (status, SIM / WAN, alerts) on one cloud dashboard.',
		],
		practices: [
			'Register each router by license key during staging, before it ships to the city branch.',
			'Use individual operator accounts and remove access when staff leave.',
			'Act on WAN / SIM failover alerts from the dashboard before users notice.',
		],
	});

	// 2 · VPN Concentrator deployment scenario (product/dep.png) ------------------------

	/** One side of the deployment: gateway, LAN switch and three PCs on a /24. */
	function vpnSite(prefix, type, label, x, gateway, gatewayItem, gatewayWidth, gatewayX, gatewayY, subnet, gatewayLabelPos) {
		return {
			zone: { id: prefix, type, label, x, y: 110, w: 330, h: 560 },
			nodes: [
				{ id: prefix + '-gw', item: gatewayItem, zone: prefix, x: gatewayX, y: gatewayY, w: gatewayWidth, label: gateway, labelPos: gatewayLabelPos },
				{ id: prefix + '-sw', item: 'net-switch', zone: prefix, x: 115, y: 230, w: 100, label: 'LAN Switch', labelPos: 'left' },
				{ id: prefix + '-pc1', item: 'net-pc', zone: prefix, x: 30, y: 360, w: 60, label: 'PC' },
				{ id: prefix + '-pc2', item: 'net-pc', zone: prefix, x: 135, y: 360, w: 60, label: 'PC' },
				{ id: prefix + '-pc3', item: 'net-pc', zone: prefix, x: 240, y: 360, w: 60, label: 'PC' },
			],
			links: [
				{ from: prefix + '-gw', to: prefix + '-sw', type: 'ethernet' },
				{ from: prefix + '-sw', to: prefix + '-pc1', type: 'ethernet', style: 'exitX=0.15;exitY=1;exitDx=0;exitDy=0;' },
				{ from: prefix + '-sw', to: prefix + '-pc2', type: 'ethernet' },
				{ from: prefix + '-sw', to: prefix + '-pc3', type: 'ethernet', style: 'exitX=0.85;exitY=1;exitDx=0;exitDy=0;' },
			],
			texts: [{ text: 'Local LAN ' + subnet + '.0/24\nGateway ' + subnet + '.1', x: x + 20, y: 600, w: 290, h: 40, color: '#334155', bold: true, size: 11 }],
		};
	}

	network({
		id: 'web-vpn-concentrator-failover',
		title: 'VPN Concentrator Deployment: Dual-Link Auto Failover',
		subtitle: 'Branch (links B1, B2) to Head Office (links H1, H2): the secure VPN tunnel re-builds over any surviving link pair, so traffic stays encrypted when a link goes down.',
		source: source('AnexGATE VPN Concentrator', 'anexgate-vpn-concentrator', 'VPN  50 & 100 Datasheet.pdf'),
		industries: ['Enterprise', 'Finance', 'Manufacturing', 'Government'],
		tags: 'vpn concentrator secure vpn deployment scenario branch head office dual link failover b1 b2 h1 h2 ipsec ssl',
		...merge([
			vpnSite('br', 'branch', 'Branch Office · links B1 & B2', 40, 'AnexGATE ACE', 'ace-advanced-pro', 110, 110, 40, '192.168.2', 'left'),
			vpnSite('ho', 'ho', 'Head Office · links H1 & H2', 830, 'AnexGATE VPN Concentrator', 'anex-vpn100', 200, 65, 80, '192.168.1', 'top'),
			{
				nodes: [
					{ id: 'b1', item: 'net-router', x: 430, y: 200, w: 70, label: 'Link B1' },
					{ id: 'b2', item: 'net-router', x: 430, y: 470, w: 70, label: 'Link B2' },
					{ id: 'h1', item: 'net-router', x: 700, y: 200, w: 70, label: 'Link H1' },
					{ id: 'h2', item: 'net-router', x: 700, y: 470, w: 70, label: 'Link H2' },
					{ id: 'inet', item: 'net-internet', x: 545, y: 300, w: 110, label: 'Internet' },
				],
				links: [
					{ from: 'br-gw', to: 'b1', type: 'internet' },
					{ from: 'br-gw', to: 'b2', type: 'internet' },
					{ from: 'b1', to: 'inet', type: 'internet' },
					{ from: 'b2', to: 'inet', type: 'internet' },
					{ from: 'inet', to: 'h1', type: 'internet' },
					{ from: 'inet', to: 'h2', type: 'internet' },
					{ from: 'h1', to: 'ho-gw', type: 'internet' },
					{ from: 'h2', to: 'ho-gw', type: 'internet' },
					{ from: 'br-gw', to: 'ho-gw', type: 'ssl-vpn', label: 'Secure VPN tunnel (B1 / B2 ↔ H1 / H2)',
						style: 'exitX=1;exitY=0.1;exitDx=0;exitDy=0;entryX=1;entryY=0.5;entryDx=0;entryDy=0;', points: [[300, 160], [300, 96], [1130, 96], [1130, 208]] },
				],
				texts: callout('VPN auto failover if any link goes down', [
					'• B1 down → tunnel is built between B2 and H1 or H2.',
					'• B2 down → tunnel is built between B1 and H1 or H2.',
					'• Every path stays encrypted and completely secure.',
				], 410, 570, 380, '#B91C1C'),
			},
		]),
		legendAt: [40, 700],
		notesWidth: 400,
		notes: [
			'Both ends have two internet links; the concentrator keeps one tunnel up over whichever B-link and H-link are alive.',
			'Failover is automatic - users keep working with the same LAN addressing on both sides.',
			'The VPN concentrator supports PPTP, IPSec and SSL VPN on one platform, including road-warrior clients.',
		],
		practices: [
			'Buy B1/B2 and H1/H2 from different ISPs (or one fiber + one 4G) so one outage never takes both links.',
			'Keep the two LANs on different subnets (192.168.2.0/24 vs 192.168.1.0/24) so routes over the tunnel stay unambiguous.',
			'Use AES-256 with Perfect Forward Secrecy and monitor connected / disconnected tunnels.',
		],
	});

	// 3-5 · AnexFUSE modes (fusion/Artboard 6-8.png, AnexFUSE_Fault_Tolerance.png) ------

	const ACE_EDGE_X = 370;
	const FUSE_TOP_X = 1122;
	const FUSE_BOTTOM_X = 1140;
	/* Tunnels leave the ACE corners (clear of its label) and end right of the controller label / servers. */
	const TOP_TUNNEL = 'curved=0;exitX=1;exitY=0;exitDx=0;exitDy=0;entryX=0.9;entryY=0;entryDx=0;entryDy=0;';
	const BOTTOM_TUNNEL = 'curved=0;exitX=1;exitY=1;exitDx=0;exitDy=0;entryX=0.96;entryY=1;entryDx=0;entryDy=0;';

	/**
	 * Client → switch → ACE (SIM 1 + SIM 2) → Internet → AnexFUSE Controller in
	 * the data center. `top` / `bottom` are the two tunnel overlays (via SIM 1 /
	 * SIM 2) with their label and optional style override.
	 */
	function fuseTopology(top, bottom, sim1Style) {
		return {
			zone: { id: 'dc', type: 'dc', label: 'Datacenter', x: 840, y: 230, w: 340, h: 290 },
			nodes: [
				{ id: 'client', item: 'net-pc', x: 60, y: 150, w: 80, label: 'Client', labelPos: 'right' },
				{ id: 'sw', item: 'net-switch', x: 50, y: 320, w: 100, label: 'Switch' },
				{ id: 'ace', item: 'ace-advanced-pro', x: 260, y: 300, w: 110, label: 'AnexGATE ACE' },
				{ id: 'sim1', item: 'net-sim', x: 480, y: 236, w: 34, label: 'SIM 1' },
				{ id: 'sim2', item: 'net-sim', x: 480, y: 426, w: 34, label: 'SIM 2' },
				{ id: 'inet', item: 'net-internet', x: 610, y: 300, w: 110, label: 'Internet' },
				{ id: 'fuse', item: 'anexfuse-controller', zone: 'dc', x: 30, y: 50, w: 280, label: 'AnexFUSE Controller', labelPos: 'top' },
				{ id: 'srv1', item: 'net-server-rack', zone: 'dc', x: 15, y: 170, w: 50, label: 'App servers' },
				{ id: 'srv2', item: 'net-server', zone: 'dc', x: 95, y: 170, w: 50, label: 'File / backup' },
				{ id: 'srv3', item: 'net-app-server', zone: 'dc', x: 175, y: 170, w: 56, label: 'VoIP / ERP' },
			],
			links: [
				{ from: 'client', to: 'sw', type: 'ethernet' },
				{ from: 'sw', to: 'ace', type: 'ethernet' },
				{ from: 'ace', to: 'sim1', type: 'cellular', style: sim1Style || '' },
				{ from: 'ace', to: 'sim2', type: 'cellular' },
				{ from: 'sim1', to: 'inet', type: 'cellular', style: sim1Style || '' },
				{ from: 'sim2', to: 'inet', type: 'cellular' },
				{ from: 'inet', to: 'fuse', type: 'internet' },
				{ from: 'fuse', to: 'srv1', type: 'ethernet' },
				{ from: 'fuse', to: 'srv2', type: 'ethernet' },
				{ from: 'fuse', to: 'srv3', type: 'ethernet' },
				{ from: 'ace', to: 'fuse', type: 'secure-transmission', label: top.label, style: TOP_TUNNEL + (top.style || ''), points: [[ACE_EDGE_X, 196], [FUSE_TOP_X, 196]] },
				{ from: 'ace', to: 'fuse', type: 'secure-transmission', label: bottom.label, style: BOTTOM_TUNNEL + (bottom.style || ''), points: [[ACE_EDGE_X, 560], [FUSE_BOTTOM_X, 560]] },
			],
		};
	}

	const FUSE_SOURCE = source('AnexFUSE Controller', 'anexfuse-controller');
	const FUSE_INDUSTRIES = ['Logistics', 'Manufacturing', 'Hospitals', 'Surveillance'];
	const FUSE_PRACTICES = [
		'Use SIMs from two different carriers (or SIM + broadband) so both paths never fail together.',
		'Host the AnexFUSE Controller in the data center on a stable, high-bandwidth line.',
		'Pick the mode per site: Combined Throughput for speed, Active/Passive to save data, Fault Tolerance for VoIP.',
	];
	const OFFLINE = 'strokeColor=#DC2626;fontColor=#DC2626;dashed=1;dashPattern=3 5;';

	network({
		id: 'web-anexfuse-combined-throughput',
		title: 'AnexFUSE: Combined Throughput (Packet-Level Bonding)',
		subtitle: 'The ACE spreads the packets of a single session across SIM 1 and SIM 2; the AnexFUSE Controller re-assembles them in the data center - true aggregation even for one TCP connection.',
		source: FUSE_SOURCE,
		industries: FUSE_INDUSTRIES,
		tags: 'anexfuse fuse controller combined throughput bandwidth aggregation bonding packet level sdwan sim ftp smb rsync',
		...merge([
			fuseTopology({ label: 'Packets 1, 3, 5 … via SIM 1' }, { label: 'Packets 2, 4, 6 … via SIM 2' }),
			{ texts: callout('Combined Throughput', [
				'When more than one WAN is online, packets are distributed across all WAN links',
				'and re-assembled at the controller - each packet may take a different path, so',
				'all links are used even for single-session traffic (FTP, SMB, rsync).',
			], 330, 600, 600, '#15803D') },
		]),
		legendAt: [40, 720],
		notes: [
			'Classic load balancing pins each connection to one link; AnexFUSE balances individual packets.',
			'The controller puts packets back in order before they reach the data-center servers.',
			'Result: the bandwidth of SIM 1 + SIM 2 for one download or backup job.',
		],
		practices: FUSE_PRACTICES,
	});

	network({
		id: 'web-anexfuse-active-passive',
		title: 'AnexFUSE: Active/Passive Failover Mode',
		subtitle: 'The VPN runs over the highest-priority WAN (SIM 1). When SIM 1 goes offline, SIM 2 takes over and the VPN re-establishes automatically - about 5x faster than a traditional VPN.',
		source: FUSE_SOURCE,
		industries: FUSE_INDUSTRIES,
		tags: 'anexfuse fuse controller active passive failover sim1 sim2 offline vpn priority wan',
		...merge([
			fuseTopology(
				{ label: '✕ SIM 1 offline - primary VPN down', style: OFFLINE },
				{ label: 'VPN over SIM 2 - entire connection' },
				OFFLINE,
			),
			{ texts: callout('Active/Passive Failover', [
				'When the highest-priority WAN goes offline, the next-priority (secondary) WAN takes over.',
				'The VPN is re-established automatically and connectivity resumes over SIM 2.',
				'AnexFUSE works at Layer 2 and Layer 3, so failover is ~5x faster than traditional VPNs.',
			], 330, 600, 620, '#B91C1C') },
		]),
		legendAt: [40, 720],
		notes: [
			'Only one WAN carries traffic at a time, so the backup SIM uses data only during an outage.',
			'Traditional VPNs can take minutes to move to another WAN; AnexFUSE keeps the session alive.',
			'When SIM 1 recovers, traffic returns to the higher-priority link.',
		],
		practices: FUSE_PRACTICES,
	});

	network({
		id: 'web-anexfuse-fault-tolerance',
		title: 'AnexFUSE: Fault Tolerance - Zero Packet Loss',
		subtitle: 'Every packet is sent over both links; the AnexFUSE Controller keeps the first copy and drops the duplicate, so packet loss on one link never reaches the application.',
		source: FUSE_SOURCE,
		industries: FUSE_INDUSTRIES,
		tags: 'anexfuse fuse controller fault tolerance zero packet loss duplicate deduplication voip jitter redundancy',
		...merge([
			fuseTopology({ label: 'Copy A of every packet (SIM 1)' }, { label: 'Copy B of every packet (SIM 2)' }),
			{ texts: callout('Fault Tolerance - Zero Packet Loss', [
				'Multiple copies of the same packet data are sent across both connections.',
				'If a packet is lost on one link, the copy from the other link is restored at the',
				'controller (de-duplication) - mitigating jitter and loss for VoIP and video.',
			], 330, 600, 600, '#7C3AED') },
		]),
		legendAt: [40, 720],
		notes: [
			'Full redundancy: both links carry the same data at all times.',
			'The controller de-duplicates, so the servers see each packet exactly once.',
			'Ideal for VoIP or any application where a single lost packet causes a disruption.',
		],
		practices: FUSE_PRACTICES.concat(['Budget data plans for double traffic - every packet is sent twice.']),
	});

	// 6 · AnexSHIELD / AnexGATE DNS: four-step web filtering (dns/d1-d4.png) ----------

	flow({
		id: 'web-flow-dns-web-filtering',
		title: 'How Does AnexGATE DNS Work? (AnexSHIELD Web Filtering)',
		subtitle: 'The four steps from the product page: user request → ACE → AnexGATE DNS policy check → access granted or blocked.',
		source: source('AnexSHIELD / AnexGATE DNS Cloud Web Security', 'anexshield-cloud-web-security'),
		tags: 'anexshield anexgate dns web filtering cloud web security policy block allow ace step',
		steps: [
			{ id: 'user', kind: 'start', text: 'User / location opens\na website or app', col: 1, row: 0, w: 200 },
			{ id: 'ace', kind: 'process', text: 'STEP 01 · Request goes out\nthrough the AnexGATE ACE', col: 1, row: 1, w: 230 },
			{ id: 'redirect', kind: 'process', text: 'STEP 02 · ACE redirects the request\nto AnexGATE DNS for confirmation', col: 1, row: 2, w: 260, h: 64 },
			{ id: 'policy', kind: 'data', text: 'Web policy\n(categories, allow /\nblock per user & location)', col: 0, row: 2, w: 170, h: 90 },
			{ id: 'check', kind: 'decision', text: 'STEP 03 · Request\nallowed by the\nweb policy?', col: 1, row: 3, w: 200, h: 110 },
			{ id: 'allow', kind: 'success', text: 'STEP 04 · Access granted:\nDNS returns the real IP', col: 0, row: 4, w: 210 },
			{ id: 'block', kind: 'alert', text: 'STEP 04 · Access blocked:\nblock page shown', col: 2, row: 4, w: 210 },
			{ id: 'log', kind: 'document', text: 'Logged: user, location,\ncategory, action', col: 1, row: 5, w: 210 },
		],
		arrows: [
			{ from: 'user', to: 'ace' },
			{ from: 'ace', to: 'redirect' },
			{ from: 'redirect', to: 'check' },
			{ from: 'policy', to: 'check', label: 'Checked against', exit: 'bottom', entry: 'left' },
			{ from: 'check', to: 'allow', label: 'Yes', tone: 'yes', exit: 'bottom', entry: 'right' },
			{ from: 'check', to: 'block', label: 'No', tone: 'no', exit: 'right', entry: 'top' },
			{ from: 'allow', to: 'log', exit: 'bottom', entry: 'left' },
			{ from: 'block', to: 'log', exit: 'bottom', entry: 'right' },
		],
		notes: [
			'Filtering happens at the DNS step: a blocked domain never resolves, so the device never connects to it.',
			'One cloud policy covers every branch and location that sends its DNS through the ACE.',
			'Because the decision is per user / location, the same site can be allowed at HO and blocked at a branch.',
		],
		practices: [
			'Force all DNS through the ACE (block outbound port 53 / DoH to other resolvers) so users cannot bypass the filter.',
			'Start with malware, phishing and proxy categories blocked, then allow-list business domains.',
			'Review blocked-request reports monthly and tune the policy.',
		],
	});

	// 7 · AnexHUB: zero-touch configuration sync ------------------------------------

	flow({
		id: 'web-flow-anexhub-config-sync',
		title: 'How Does AnexHUB Work? (Zero-Touch Configuration Sync)',
		subtitle: 'An ACE talks to the AnexHUB cloud, sets itself up and syncs its configuration; later changes on either side are synced and the most recent configuration wins.',
		source: source('AnexHUB Zero Touch Deployment', 'anexhub-zero-touch-deployment'),
		tags: 'anexhub zero touch deployment ztp configuration sync ace cloud push newest config zones dashboard',
		grid: { dx: 270 },
		lanes: [
			{ id: 'ace', label: 'AnexGATE ACE (device)', color: '#0F766E', fill: '#F0FDFA' },
			{ id: 'hub', label: 'AnexHUB cloud', color: '#EA580C', fill: '#FFF7ED' },
			{ id: 'admin', label: 'Network admin', color: '#1D4ED8', fill: '#EFF6FF' },
		],
		steps: [
			{ id: 'boot', kind: 'start', text: 'ACE powers on\n(new or reset)', lane: 'ace', row: 0 },
			{ id: 'setup', kind: 'process', text: '1 · ACE talks to AnexHUB,\nsets itself up & syncs config', lane: 'hub', row: 1, w: 230 },
			{ id: 'local', kind: 'manual', text: '2 · Change made directly\non the ACE', lane: 'ace', row: 2, w: 200 },
			{ id: 'cloud', kind: 'process', text: '2 · Change made in the\nAnexHUB cloud', lane: 'admin', row: 2, w: 200 },
			{ id: 'newer', kind: 'decision', text: '4 · Which configuration\nis newer?', lane: 'hub', row: 3, w: 200, h: 104 },
			{ id: 'pushDown', kind: 'process', text: 'Cloud is newer →\npushed down to the ACE', lane: 'ace', row: 4, w: 210 },
			{ id: 'pushUp', kind: 'process', text: 'Device is newer →\npushed up to AnexHUB', lane: 'hub', row: 4, w: 210 },
			{ id: 'synced', kind: 'success', text: '3 · Configuration in sync\non device and AnexHUB', lane: 'hub', row: 5, w: 220 },
			{ id: 'dash', kind: 'document', text: 'Dashboard: online / offline,\nbandwidth, alerts, zones', lane: 'admin', row: 6, w: 220 },
		],
		arrows: [
			{ from: 'boot', to: 'setup', exit: 'right', entry: 'top' },
			{ from: 'setup', to: 'local', exit: 'left', entry: 'top' },
			{ from: 'setup', to: 'cloud', exit: 'right', entry: 'top' },
			{ from: 'local', to: 'newer', exit: 'right', entry: 'top' },
			{ from: 'cloud', to: 'newer', exit: 'bottom', entry: 'right' },
			{ from: 'newer', to: 'pushDown', label: 'Cloud', exit: 'left', entry: 'top' },
			{ from: 'newer', to: 'pushUp', label: 'Device', exit: 'bottom', entry: 'top' },
			{ from: 'pushDown', to: 'synced', exit: 'bottom', entry: 'left' },
			{ from: 'pushUp', to: 'synced' },
			{ from: 'synced', to: 'dash', exit: 'right', entry: 'top' },
		],
		notes: [
			'Zero-touch: the ACE only needs power and internet - it fetches its configuration from AnexHUB by itself.',
			'Configuration can be changed in the cloud or on the device; nothing is lost because both copies are synced.',
			'The newest configuration always wins, in either direction.',
		],
		practices: [
			'Make planned changes in AnexHUB so they are versioned centrally; use local changes only for emergencies.',
			'Group devices into device zones and give each admin only the user zone they manage.',
			'Watch the alerts list for devices that stay offline or reboot repeatedly.',
		],
	});

	// 8 · AnexSPOT network diagram (anexspot/rect2185.png) -----------------------------

	const SWITCH_RIGHT = 'exitX=1;exitY=0.5;exitDx=0;exitDy=0;';

	network({
		id: 'web-anexspot-ho-remote',
		title: 'AnexSPOT Network Diagram: Head Office + Remote Location',
		subtitle: 'Central monitoring & triage at HO with the AnexGATE USG and AnexSPOT; the remote location connects over the internet through an AnexGATE ACE, managed switch and access points.',
		source: source('AnexSPOT Cloud-based AAA Solution', 'anexspot-cloud-based-aaa-solution', 'AnexSPOT - SECURE CLOUD HOTSPOT SOLUTION.pdf'),
		industries: ['Hotels', 'Cafés', 'Airports', 'Hospitals', 'Education', 'Malls'],
		tags: 'anexspot cloud wifi hotspot aaa captive portal head office remote location access point managed switch ace monitoring',
		zones: [
			{ id: 'ho', type: 'ho', label: 'Head Office', x: 40, y: 110, w: 760, h: 300 },
			{ id: 'remote', type: 'branch', label: 'Remote location', x: 40, y: 650, w: 760, h: 330 },
		],
		nodes: [
			{ id: 'mon', item: 'net-monitoring', zone: 'ho', x: 40, y: 40, w: 110, label: 'Central monitoring & triage' },
			{ id: 'usg', item: 'ag200', zone: 'ho', x: 420, y: 60, w: 240, label: 'AnexGATE USG' },
			{ id: 'spot', item: 'anexspot', zone: 'ho', x: 155, y: 175, w: 140 },
			{ id: 'inet', item: 'net-internet', x: 210, y: 470, w: 110, label: 'Internet', labelPos: 'left' },
			{ id: 'ace', item: 'ace-advanced-pro', zone: 'remote', x: 170, y: 50, w: 110, label: 'AnexGATE ACE' },
			{ id: 'sw', item: 'net-switch', zone: 'remote', x: 370, y: 80, w: 110, label: 'Managed switch' },
			{ id: 'ap1', item: 'net-ap', zone: 'remote', x: 500, y: 200, w: 70, label: 'Access point' },
			{ id: 'ap2', item: 'net-ap', zone: 'remote', x: 590, y: 200, w: 70, label: 'Access point' },
			{ id: 'ap3', item: 'net-ap', zone: 'remote', x: 680, y: 200, w: 70, label: 'Access point' },
			{ id: 'guests', item: 'net-users', zone: 'remote', x: 250, y: 210, w: 80, label: 'Guests' },
		],
		links: [
			{ from: 'mon', to: 'usg', type: 'ethernet' },
			{ from: 'spot', to: 'mon', type: 'console' },
			{ from: 'spot', to: 'inet', type: 'internet' },
			{ from: 'inet', to: 'ace', type: 'internet' },
			{ from: 'ace', to: 'sw', type: 'ethernet' },
			{ from: 'sw', to: 'ap1', type: 'ethernet', style: SWITCH_RIGHT },
			{ from: 'sw', to: 'ap2', type: 'ethernet', style: SWITCH_RIGHT },
			{ from: 'sw', to: 'ap3', type: 'ethernet', style: SWITCH_RIGHT },
			{ from: 'ap1', to: 'guests', type: 'wifi' },
		],
		texts: callout('Secure cloud Wi-Fi', [
			'Guests log in on the AnexSPOT portal (OTP, social, voucher); bandwidth,',
			'session time and data are controlled per user, malware and proxies are',
			'blocked, and HO monitors every location from one dashboard.',
		], 360, 480, 430, '#0F766E'),
		legendAt: [40, 1010],
		notesWidth: 470,
		notes: [
			'Every remote location needs only an ACE, a managed switch and access points - authentication runs in AnexSPOT.',
			'Guest sessions are tied to a verified identity (OTP / social / voucher) for compliance logs.',
			'Ads, surveys and campaigns are shown on the landing page and measured centrally.',
		],
		practices: [
			'Run guest Wi-Fi on its own SSID / VLAN with client isolation - never on POS or staff networks.',
			'Set per-user bandwidth, session time and data limits; block proxy / VPN apps on the guest network.',
			'Collect consent on the landing page before using customer data for campaigns.',
		],
	});
})(typeof window !== 'undefined' ? window : this);
