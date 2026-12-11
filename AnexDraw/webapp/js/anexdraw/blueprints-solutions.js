/**
 * AnexGATE solution blueprints (collection "anexgate", marked new): forward-
 * looking reference designs - SD-WAN, zero-trust remote access, campus VLANs,
 * healthcare, education, hospitality, IT/OT, retail, banking, hybrid cloud,
 * smart buildings and 5G pop-up sites. Every device is a catalog item, so a
 * click shows its datasheet details; notes and practices teach the design.
 */
(function (global) {
	'use strict';

	const AnexDraw = global.AnexDraw;

	if (!AnexDraw || !AnexDraw.blueprints) {
		return;
	}

	const library = AnexDraw.blueprints;

	/** Keeps a label line together: narrow icons would otherwise wrap it at their own width. */
	function nb(text) {
		return text.replace(/ /g, '\u00A0').replace(/-/g, '\u2060-\u2060');
	}

	/** Two short, non-wrapping label lines. */
	function lines(...parts) {
		return parts.map(nb).join('\n');
	}

	/** Combines parts ({ zone | zones, nodes, links }) into one blueprint body. */
	function merge(parts) {
		return parts.reduce((all, part) => ({
			zones: all.zones.concat(part.zone ? [part.zone] : part.zones || []),
			nodes: all.nodes.concat(part.nodes || []),
			links: all.links.concat(part.links || []),
		}), { zones: [], nodes: [], links: [] });
	}

	/** Canvas callout: a bold heading over plain body lines. */
	function callout(heading, body, x, y, w, color) {
		return [
			{ text: heading, x, y, w, h: 20, color, bold: true, size: 12, align: 'left' },
			{ text: body.join('\n'), x, y: y + 20, w, h: body.length * 15 + 6, color, size: 11, align: 'left' },
		];
	}

	// 1 · SD-WAN multi-WAN branch ---------------------------------------------------
	library.register({
		id: 'sdwan-multi-wan-branch',
		title: 'SD-WAN Branch: Four WAN Links, One Resilient Overlay',
		subtitle: 'An ACE Advanced Pro-Q runs fiber, broadband and two 4G SIMs at once; SD-WAN policies steer every application to the best link and secure transmission carries it to the HO USG.',
		category: 'SD-WAN',
		collection: 'anexgate',
		isNew: true,
		industries: ['Retail', 'Banking & finance', 'Logistics', 'Enterprise branches'],
		tags: 'sd-wan multi wan load balancing failover bandwidth aggregation 4g lte sim fiber broadband ace pro-q anexconnect zero touch branch ho overlay',
		zones: [
			{ id: 'br', type: 'branch', label: 'Branch office · SD-WAN edge', x: 40, y: 240, w: 470, h: 440 },
			{ id: 'ho', type: 'ho', label: 'Head Office', x: 860, y: 300, w: 440, h: 330 },
		],
		nodes: [
			{ id: 'cloud', item: 'anexconnect', x: 200, y: 112, w: 150 },
			{ id: 'ace', item: 'ace-advanced-pro-q', zone: 'br', x: 320, y: 180, w: 130, label: 'ACE Advanced Pro-Q\n' + nb('4 links all-active') },
			{ id: 'sw', item: 'net-switch', zone: 'br', x: 170, y: 200, w: 90, label: 'LAN switch' },
			{ id: 'pc', item: 'net-pc', zone: 'br', x: 36, y: 50, w: 56, label: 'Staff PCs' },
			{ id: 'pos', item: 'net-pos', zone: 'br', x: 40, y: 140, w: 46, label: 'POS' },
			{ id: 'phone', item: 'net-ip-phone', zone: 'br', x: 37, y: 230, w: 52, label: nb('IP phones') },
			{ id: 'cam', item: 'net-cctv', zone: 'br', x: 36, y: 320, w: 56, label: 'CCTV' },
			{ id: 'guest', item: 'net-smartphone', zone: 'br', x: 290, y: 345, w: 26, label: nb('Guest Wi-Fi') },
			{ id: 'isp1', item: 'net-isp', x: 570, y: 286, w: 40, labelPos: 'top', label: lines('Fiber ISP', 'WAN 1') },
			{ id: 'isp2', item: 'net-isp', x: 570, y: 391, w: 40, labelPos: 'top', label: lines('Broadband', 'WAN 2') },
			{ id: 'sim1', item: 'net-sim', x: 573, y: 498, w: 34, labelPos: 'top', label: lines('4G SIM 1', 'Carrier A') },
			{ id: 'sim2', item: 'net-sim', x: 573, y: 603, w: 34, labelPos: 'top', label: lines('4G SIM 2', 'Carrier B') },
			{ id: 'inet', item: 'net-internet', x: 680, y: 400, w: 100, label: 'Internet' },
			{ id: 'usg', item: 'ag200-plus', zone: 'ho', x: 40, y: 133, w: 180, label: 'AnexGATE AG200 Plus\n' + nb('SD-WAN hub') },
			{ id: 'erp', item: 'net-app-server', zone: 'ho', x: 340, y: 50, w: 48, label: 'ERP' },
			{ id: 'pbx', item: 'net-server', zone: 'ho', x: 342, y: 130, w: 44, label: 'IP-PBX' },
			{ id: 'nvr', item: 'net-nvr', zone: 'ho', x: 322, y: 230, w: 80, label: nb('Video NVR') },
		],
		links: [
			{ from: 'sw', to: 'pc', type: 'ethernet', style: 'exitX=0;exitY=0.5;entryX=1;entryY=0.5;' },
			{ from: 'sw', to: 'pos', type: 'ethernet', style: 'exitX=0;exitY=0.5;entryX=1;entryY=0.5;' },
			{ from: 'sw', to: 'phone', type: 'ethernet', style: 'exitX=0;exitY=0.5;entryX=1;entryY=0.5;' },
			{ from: 'sw', to: 'cam', type: 'ethernet', style: 'exitX=0;exitY=0.5;entryX=1;entryY=0.5;' },
			{ from: 'ace', to: 'sw', type: 'ethernet', style: 'exitX=0;exitY=0.5;entryX=1;entryY=0.5;' },
			{ from: 'ace', to: 'guest', type: 'wifi', style: 'exitX=0;exitY=0.9;entryX=0.5;entryY=0;' },
			{ from: 'ace', to: 'isp1', type: 'internet', style: 'exitX=1;exitY=0.15;entryX=0;entryY=0.5;' },
			{ from: 'ace', to: 'isp2', type: 'internet', style: 'exitX=1;exitY=0.38;entryX=0;entryY=0.5;' },
			{ from: 'ace', to: 'sim1', type: 'cellular', style: 'exitX=1;exitY=0.62;entryX=0;entryY=0.5;' },
			{ from: 'ace', to: 'sim2', type: 'cellular', style: 'exitX=1;exitY=0.85;entryX=0;entryY=0.5;' },
			{ from: 'isp1', to: 'inet', type: 'internet', style: 'exitX=1;exitY=0.5;' },
			{ from: 'isp2', to: 'inet', type: 'internet', style: 'exitX=1;exitY=0.5;' },
			{ from: 'sim1', to: 'inet', type: 'cellular', style: 'exitX=1;exitY=0.5;' },
			{ from: 'sim2', to: 'inet', type: 'cellular', style: 'exitX=1;exitY=0.5;' },
			{ from: 'inet', to: 'usg', type: 'internet', label: 'HO ISP' },
			{ from: 'ace', to: 'usg', type: 'secure-transmission', label: 'Secure transmission · encrypted SD-WAN overlay', points: [[425, 218], [990, 218]], style: 'exitX=0.5;exitY=0;entryX=0.5;entryY=0;' },
			{ from: 'cloud', to: 'ace', type: 'console', label: 'Zero-touch management', style: 'exitX=0.5;exitY=1;entryX=0.3;entryY=0;' },
			{ from: 'usg', to: 'erp', type: 'ethernet', style: 'exitX=1;exitY=0.5;entryX=0;entryY=0.5;' },
			{ from: 'usg', to: 'pbx', type: 'ethernet', style: 'exitX=1;exitY=0.5;entryX=0;entryY=0.5;' },
			{ from: 'usg', to: 'nvr', type: 'ethernet', style: 'exitX=1;exitY=0.5;entryX=0;entryY=0.5;' },
		],
		texts: callout('SD-WAN policy example', ['POS & voice → lowest-latency link, fail over to 4G', 'CCTV upload → fiber + broadband, never on SIM', 'Guest Wi-Fi → broadband only, rate-limited'], 880, 112, 420, '#0F766E'),
		learnWidth: 500,
		notesWidth: 460,
		notes: [
			'The ACE terminates four transports - fiber (WAN 1), broadband (WAN 2) and SIMs from two carriers - and keeps all of them active.',
			'Link monitoring tracks latency and loss on every path; policy routing places each application on the best one, aggregation adds capacity.',
			'When a link degrades or drops, sessions move to the remaining links in seconds, so POS, voice and CCTV keep running.',
			'Branch-to-HO traffic rides an encrypted overlay (secure transmission) to the HO USG, so any ISP can be the underlay.',
			'AnexConnect onboards the router by license key and manages it remotely: configuration, firmware and link alerts.',
		],
		practices: [
			'Mix carriers and last-mile media (fiber, copper, two mobile networks) so a single cut never removes every path.',
			'Pin POS and voice to the lowest-latency link; keep guest Wi-Fi and updates off metered 4G.',
			'Alert on loss and latency thresholds, not only link-down - a degraded ISP hurts more than a dead one.',
			'Track SIM data quotas and RSSI/SINR in AnexConnect, and mount the router where the signal is strongest.',
		],
	});

	// 2 · Zero-trust remote workforce ----------------------------------------------
	library.register({
		id: 'zero-trust-remote-workforce',
		title: 'Zero-Trust Remote Workforce: SSL VPN + MFA',
		subtitle: 'Remote staff connect over SSL VPN, prove who they are with AD/LDAP and MFA, and reach only the application segment their role allows - filtered by AnexSHIELD and logged centrally.',
		category: 'Remote access',
		collection: 'anexgate',
		isNew: true,
		industries: ['Enterprise', 'IT & services', 'Finance', 'Hybrid work'],
		tags: 'zero trust ztna remote access work from home ssl vpn mfa 2fa otp radius ad ldap least privilege segmentation anexshield web filtering logging',
		zones: [
			{ id: 'remote', type: 'site', label: 'Remote & mobile workforce', x: 40, y: 250, w: 300, h: 400 },
			{ id: 'ho', type: 'ho', label: 'Head Office', x: 600, y: 250, w: 700, h: 470 },
			{ id: 'seg-erp', type: 'vlan', parent: 'ho', label: 'ERP · Finance group', x: 330, y: 45, w: 340, h: 130 },
			{ id: 'seg-file', type: 'vlan', parent: 'ho', label: 'Files · All staff', x: 330, y: 190, w: 340, h: 130 },
			{ id: 'seg-crm', type: 'vlan', parent: 'ho', label: 'CRM · Sales & contractors', x: 330, y: 335, w: 340, h: 120 },
		],
		nodes: [
			{ id: 'shield', item: 'anexshield', x: 680, y: 112, w: 140 },
			{ id: 'nms', item: 'anex-nms', x: 900, y: 110, w: 150 },
			{ id: 'lap', item: 'net-laptop', zone: 'remote', x: 40, y: 60, w: 70, label: nb('Home laptop') },
			{ id: 'mob', item: 'net-smartphone', zone: 'remote', x: 205, y: 55, w: 28, label: 'Mobile' },
			{ id: 'tab', item: 'net-tablet', zone: 'remote', x: 55, y: 175, w: 40, label: 'Tablet' },
			{ id: 'travel', item: 'net-remote-user', zone: 'remote', x: 182, y: 170, w: 64, label: 'Travelling staff' },
			{ id: 'vendor', item: 'net-users', zone: 'remote', x: 115, y: 285, w: 64, label: 'Contractors\n' + nb('CRM only') },
			{ id: 'inet', item: 'net-internet', x: 410, y: 400, w: 100, label: 'Internet' },
			{ id: 'usg', item: 'ag500-plus', zone: 'ho', x: 50, y: 182, w: 200, label: 'AnexGATE AG500 Plus\n' + nb('SSL VPN gateway') },
			{ id: 'ad', item: 'net-server', zone: 'ho', x: 47, y: 330, w: 46, label: nb('AD / LDAP') },
			{ id: 'mfa', item: 'net-app-server', zone: 'ho', x: 206, y: 335, w: 48, label: nb('MFA / OTP') },
			{ id: 'erp', item: 'net-app-server', zone: 'seg-erp', x: 70, y: 45, w: 48, label: nb('ERP app') },
			{ id: 'erpdb', item: 'net-server-rack', zone: 'seg-erp', x: 220, y: 40, w: 40, label: nb('ERP DB') },
			{ id: 'nas', item: 'net-nas', zone: 'seg-file', x: 70, y: 45, w: 48, label: nb('File shares') },
			{ id: 'intra', item: 'net-server', zone: 'seg-file', x: 220, y: 40, w: 44, label: 'Intranet' },
			{ id: 'crm', item: 'net-app-server', zone: 'seg-crm', x: 70, y: 40, w: 48, label: 'CRM' },
			{ id: 'desk', item: 'net-app-server', zone: 'seg-crm', x: 220, y: 40, w: 48, label: 'Helpdesk' },
		],
		links: [
			{ from: 'remote', to: 'inet', type: 'ssl-vpn', style: 'exitX=1;exitY=0.5;entryX=0;entryY=0.5;' },
			{ from: 'inet', to: 'usg', type: 'ssl-vpn', label: 'SSL VPN · TLS + MFA' },
			{ from: 'usg', to: 'ad', type: 'ethernet', label: 'LDAP', style: 'exitX=0.1;exitY=1;entryX=0.5;entryY=0;' },
			{ from: 'usg', to: 'mfa', type: 'ethernet', label: 'RADIUS', style: 'exitX=0.9;exitY=1;entryX=0.5;entryY=0;' },
			{ from: 'usg', to: 'seg-erp', type: 'ethernet', style: 'exitX=1;exitY=0.5;entryX=0;entryY=0.5;' },
			{ from: 'usg', to: 'seg-file', type: 'ethernet', style: 'exitX=1;exitY=0.5;entryX=0;entryY=0.5;' },
			{ from: 'usg', to: 'seg-crm', type: 'ethernet', style: 'exitX=1;exitY=0.5;entryX=0;entryY=0.5;' },
			{ from: 'shield', to: 'usg', type: 'console', label: 'Web filtering policy', style: 'exitX=0.5;exitY=1;entryX=0.5;entryY=0;' },
			{ from: 'usg', to: 'nms', type: 'console', label: 'Logs & alerts', labelAt: 0.75, style: 'exitX=0.9;exitY=0;entryX=0.5;entryY=1;' },
		],
		learnWidth: 500,
		notesWidth: 460,
		notes: [
			'Users start the SSL VPN client or web portal; the session is TLS-encrypted across any home, hotel or 4G connection.',
			'The USG checks the password against AD/LDAP and a one-time code over RADIUS - no network access until both pass.',
			'AD groups map to firewall policies: Finance reaches only ERP, contractors only CRM and helpdesk; everything else is denied.',
			'Full-tunnel mode sends web traffic through the USG too, so AnexSHIELD filtering and IPS protect users wherever they work.',
			'Every login, session and denied request is logged to the NMS for audit trails and anomaly alerts.',
		],
		practices: [
			'Enforce MFA on every remote account - admins, staff and vendors - and never share VPN credentials.',
			'Publish applications, not networks: one segment per app or role, deny-by-default between segments.',
			'Drive VPN access from AD groups so leavers lose access the moment their account is disabled.',
			'Set idle and session timeouts; alert on off-hours logins, repeated MFA failures and unusual locations.',
		],
	});

	// 3 · Campus LAN with VLAN segmentation -----------------------------------------
	function campusVlan(id, label, x, devices) {
		return {
			zone: { id, type: 'vlan', label, x, y: 590, w: 195, h: 160 },
			nodes: devices.map(([nodeId, item, dx, dy, w, deviceLabel]) => ({ id: nodeId, item, zone: id, x: dx, y: dy, w, label: deviceLabel })),
		};
	}

	const campus = [
		campusVlan('v10', 'VLAN 10 · Staff', 40, [['pc', 'net-pc', 28, 50, 56, 'PCs'], ['lap', 'net-laptop', 110, 56, 60, 'Laptops']]),
		campusVlan('v20', 'VLAN 20 · Voice', 251, [['phone', 'net-ip-phone', 28, 54, 52, nb('IP phones')], ['pbx', 'net-server', 125, 48, 44, 'IP-PBX']]),
		campusVlan('v30', 'VLAN 30 · CCTV', 462, [['cam', 'net-cctv', 22, 54, 56, 'Cameras'], ['nvr', 'net-nvr', 100, 58, 80, 'NVR']]),
		campusVlan('v40', 'VLAN 40 · IoT', 673, [['iot', 'net-iot-sensor', 32, 50, 46, 'Sensors'], ['door', 'net-access-control', 130, 48, 32, nb('Door access')]]),
		campusVlan('v50', 'VLAN 50 · Guest', 884, [['ap', 'net-ap', 30, 52, 56, nb('Guest AP')], ['guest', 'net-smartphone', 135, 50, 26, 'Guests']]),
		campusVlan('v60', 'VLAN 60 · Servers', 1095, [['srv', 'net-server', 35, 48, 44, nb('AD / DNS')], ['app', 'net-app-server', 120, 50, 48, 'ERP']]),
	];

	library.register({
		id: 'campus-vlan-segmentation',
		title: 'Campus LAN: Core, Access Switches & VLAN Segmentation',
		subtitle: 'The USG guards the internet edge and every inter-VLAN flow; an L3 core trunks six VLANs - Staff, Voice, CCTV, IoT, Guest and Servers - to the access switches.',
		category: 'Campus & LAN',
		collection: 'anexgate',
		isNew: true,
		industries: ['Enterprise campus', 'Education', 'Healthcare', 'Government'],
		tags: 'campus lan vlan 802.1q trunk segmentation core l3 switch access switch inter-vlan firewall voice cctv iot guest servers',
		zones: campus.map((part) => part.zone),
		nodes: [
			{ id: 'inet', item: 'net-internet', x: 600, y: 110, w: 80, label: 'Internet' },
			{ id: 'isp1', item: 'net-isp', x: 470, y: 125, w: 40, labelPos: 'left', label: lines('ISP 1', 'Fiber') },
			{ id: 'isp2', item: 'net-isp', x: 770, y: 125, w: 40, labelPos: 'right', label: lines('ISP 2', 'Broadband') },
			{ id: 'usg', item: 'ag750-plus', x: 530, y: 250, w: 220, labelPos: 'right', label: lines('AnexGATE AG750 Plus', 'Edge + inter-VLAN firewall') },
			{ id: 'core', item: 'net-l3-switch', x: 585, y: 350, w: 110, labelPos: 'left', label: nb('Core L3 switch') },
			{ id: 'acc1', item: 'net-switch', x: 198, y: 470, w: 90, label: 'Access switch\nBlock A' },
			{ id: 'acc2', item: 'net-switch', x: 620, y: 470, w: 90, label: 'Access switch\nBlock B' },
			{ id: 'acc3', item: 'net-switch', x: 1050, y: 470, w: 90, label: 'Access switch\nBlock C' },
		].concat(...campus.map((part) => part.nodes)),
		links: [
			{ from: 'inet', to: 'isp1', type: 'internet' },
			{ from: 'inet', to: 'isp2', type: 'internet' },
			{ from: 'isp1', to: 'usg', type: 'internet' },
			{ from: 'isp2', to: 'usg', type: 'internet' },
			{ from: 'usg', to: 'core', type: 'fiber', label: '10G trunk', style: 'exitX=0.5;exitY=1;entryX=0.5;entryY=0;' },
			{ from: 'core', to: 'acc1', type: 'fiber', style: 'exitX=0.15;exitY=1;entryX=0.5;entryY=0;' },
			{ from: 'core', to: 'acc2', type: 'fiber', style: 'exitX=0.5;exitY=1;entryX=0.5;entryY=0;' },
			{ from: 'core', to: 'acc3', type: 'fiber', style: 'exitX=0.85;exitY=1;entryX=0.5;entryY=0;' },
			{ from: 'acc1', to: 'v10', type: 'ethernet', style: 'exitX=0;exitY=0.5;entryX=0.7;entryY=0;' },
			{ from: 'acc1', to: 'v20', type: 'ethernet', style: 'exitX=1;exitY=0.5;entryX=0.7;entryY=0;' },
			{ from: 'acc2', to: 'v30', type: 'ethernet', style: 'exitX=0;exitY=0.5;entryX=0.7;entryY=0;' },
			{ from: 'acc2', to: 'v40', type: 'ethernet', style: 'exitX=1;exitY=0.5;entryX=0.7;entryY=0;' },
			{ from: 'acc3', to: 'v50', type: 'ethernet', style: 'exitX=0;exitY=0.5;entryX=0.7;entryY=0;' },
			{ from: 'acc3', to: 'v60', type: 'ethernet', style: 'exitX=1;exitY=0.5;entryX=0.8;entryY=0;' },
			{ from: 'ap', to: 'guest', type: 'wifi' },
		],
		texts: callout('Inter-VLAN policy on the USG (deny by default)', ['Staff → Servers, Internet', 'Voice → IP-PBX and SIP trunk only', 'CCTV → NVR only · IoT → vendor cloud only', 'Guest → Internet only, clients isolated'], 60, 245, 400, '#7C3AED'),
		learnWidth: 500,
		notesWidth: 460,
		notes: [
			'Each VLAN is one broadcast domain for one function; access ports carry a single VLAN, uplinks trunk them all with 802.1Q tags.',
			'The core aggregates the access switches over 10G uplinks and trunks every VLAN to the USG, the default gateway of each segment.',
			'Because the USG routes between VLANs, every flow meets a firewall policy with IPS: a hacked camera cannot reach staff PCs.',
			'Voice is prioritised with QoS, CCTV stays local to the NVR and guests only ever reach the internet.',
		],
		practices: [
			'Plan the VLAN and IP scheme first (VLAN 10 = 10.10.10.0/24 ...) and keep it documented on the diagram.',
			'Enable 802.1X or port security on staff ports, BPDU guard on access ports and shut unused ports.',
			'Keep switch, AP and camera management in a separate management VLAN reachable only by admins.',
			'For heavy east-west traffic, route trusted VLANs on the L3 core with ACLs and keep Guest, IoT and CCTV behind the USG.',
		],
	});

	// 4 · Hospital network -----------------------------------------------------------
	library.register({
		id: 'hospital-network',
		title: 'Smart Hospital Network: HA Perimeter & Clinical Segmentation',
		subtitle: 'An HA pair of AnexGATE USGs protects the hospital data center (HIS/EMR, PACS) and keeps clinical, medical-IoT, CCTV and AnexSPOT guest Wi-Fi networks apart.',
		category: 'Healthcare',
		collection: 'anexgate',
		isNew: true,
		industries: ['Hospitals', 'Clinics & diagnostic labs', 'Healthcare chains'],
		tags: 'hospital healthcare his emr pacs dicom hl7 medical iot patient monitor infusion pump nurse call ha high availability guest wifi anexspot awp cctv segmentation',
		zones: [
			{ id: 'dc', type: 'dc', label: 'Data center · clinical systems', x: 40, y: 320, w: 440, h: 150 },
			{ id: 'gz', type: 'site', label: 'Guest Wi-Fi', x: 820, y: 320, w: 440, h: 150 },
			{ id: 'clin', type: 'vlan', label: 'Clinical VLAN · nurses & doctors', x: 40, y: 560, w: 400, h: 170 },
			{ id: 'miot', type: 'vlan', label: 'Medical IoT VLAN', x: 460, y: 560, w: 400, h: 170 },
			{ id: 'sec', type: 'vlan', label: 'CCTV & security VLAN', x: 880, y: 560, w: 380, h: 170 },
		],
		nodes: [
			{ id: 'inet', item: 'net-internet', x: 610, y: 108, w: 80, label: 'Internet' },
			{ id: 'isp1', item: 'net-isp', x: 480, y: 120, w: 40, labelPos: 'left', label: lines('ISP 1', 'Fiber') },
			{ id: 'isp2', item: 'net-isp', x: 780, y: 120, w: 40, labelPos: 'right', label: lines('ISP 2', 'Leased line') },
			{ id: 'usg1', item: 'ag750-plus', x: 400, y: 250, w: 180, labelPos: 'left', label: lines('USG-1 · Active', 'AnexGATE AG750 Plus') },
			{ id: 'usg2', item: 'ag750-plus', x: 720, y: 250, w: 180, labelPos: 'right', label: lines('USG-2 · Standby', 'AnexGATE AG750 Plus') },
			{ id: 'core', item: 'net-l3-switch', x: 595, y: 360, w: 110, labelPos: 'top', label: 'Core switch' },
			{ id: 'spot', item: 'anexspot', x: 1110, y: 112, w: 140 },
			{ id: 'his', item: 'net-app-server', zone: 'dc', x: 40, y: 55, w: 50, label: nb('HIS / EMR') },
			{ id: 'db', item: 'net-server-rack', zone: 'dc', x: 145, y: 52, w: 40, label: nb('EMR DB') },
			{ id: 'pacs', item: 'net-nas', zone: 'dc', x: 240, y: 55, w: 50, label: nb('PACS archive') },
			{ id: 'bak', item: 'net-nas', zone: 'dc', x: 345, y: 55, w: 50, label: 'Backups' },
			{ id: 'awp', item: 'awp', zone: 'gz', x: 30, y: 48, w: 150, label: 'AnexGATE AWP (AAA)' },
			{ id: 'gap', item: 'net-ap', zone: 'gz', x: 230, y: 46, w: 56, label: nb('Guest AP') },
			{ id: 'vis', item: 'net-smartphone', zone: 'gz', x: 330, y: 45, w: 26, label: 'Visitors' },
			{ id: 'pat', item: 'net-tablet', zone: 'gz', x: 385, y: 46, w: 38, label: 'Patients' },
			{ id: 'nurse', item: 'net-pc', zone: 'clin', x: 35, y: 55, w: 56, label: 'Nurse stations' },
			{ id: 'dtab', item: 'net-tablet', zone: 'clin', x: 140, y: 55, w: 38, label: 'Doctor tablets' },
			{ id: 'wlap', item: 'net-laptop', zone: 'clin', x: 220, y: 62, w: 60, label: 'Ward laptops' },
			{ id: 'prn', item: 'net-printer', zone: 'clin', x: 315, y: 60, w: 50, label: 'Label printers' },
			{ id: 'pmon', item: 'net-iot-sensor', zone: 'miot', x: 45, y: 55, w: 46, label: 'Patient monitors' },
			{ id: 'pump', item: 'net-iot-sensor', zone: 'miot', x: 170, y: 55, w: 46, label: 'Infusion pumps' },
			{ id: 'ncall', item: 'net-ip-phone', zone: 'miot', x: 295, y: 57, w: 52, label: 'Nurse call' },
			{ id: 'dome', item: 'net-dome-camera', zone: 'sec', x: 30, y: 60, w: 50, label: 'Ward cameras' },
			{ id: 'nvr', item: 'net-nvr', zone: 'sec', x: 125, y: 61, w: 80, label: 'NVR' },
			{ id: 'door', item: 'net-access-control', zone: 'sec', x: 270, y: 54, w: 32, label: 'Pharmacy access' },
		],
		links: [
			{ from: 'inet', to: 'isp1', type: 'internet' },
			{ from: 'inet', to: 'isp2', type: 'internet' },
			{ from: 'isp1', to: 'usg1', type: 'internet' },
			{ from: 'isp2', to: 'usg2', type: 'internet' },
			{ from: 'usg1', to: 'usg2', type: 'ha', label: 'HA sync' },
			{ from: 'usg1', to: 'core', type: 'fiber', style: 'exitX=0.9;exitY=1;entryX=0.15;entryY=0;' },
			{ from: 'usg2', to: 'core', type: 'fiber', style: 'exitX=0.1;exitY=1;entryX=0.85;entryY=0;' },
			{ from: 'core', to: 'dc', type: 'ethernet', style: 'exitX=0;exitY=0.5;entryX=1;entryY=0.46;' },
			{ from: 'core', to: 'awp', type: 'ethernet', label: 'Guest VLAN', style: 'exitX=1;exitY=0.5;entryX=0;entryY=0.5;' },
			{ from: 'awp', to: 'gap', type: 'ethernet' },
			{ from: 'gap', to: 'vis', type: 'wifi' },
			{ from: 'gap', to: 'pat', type: 'wifi' },
			{ from: 'spot', to: 'awp', type: 'console', label: 'Captive portal', labelAt: -0.5, style: 'exitX=0.5;exitY=1;entryX=0.5;entryY=0;' },
			{ from: 'core', to: 'clin', type: 'ethernet', points: [[617, 520], [360, 520]], style: 'exitX=0.2;exitY=1;entryX=0.8;entryY=0;' },
			{ from: 'core', to: 'miot', type: 'ethernet', style: 'exitX=0.5;exitY=1;entryX=0.475;entryY=0;' },
			{ from: 'core', to: 'sec', type: 'ethernet', points: [[683, 520], [1184, 520]], style: 'exitX=0.8;exitY=1;entryX=0.8;entryY=0;' },
		],
		learnWidth: 500,
		notesWidth: 460,
		notes: [
			'Two AG750 Plus USGs run Active-Passive with a dedicated HA sync link; if the active unit fails, the standby takes over in seconds.',
			'The core trunks every VLAN to the USG, so clinical devices reach HIS/EMR and PACS only through firewall policies with IPS.',
			'Monitors, infusion pumps and nurse call live in a medical IoT VLAN that may talk only to their own servers - never to the internet.',
			'Visitors and patients join guest Wi-Fi through the AWP; AnexSPOT signs them in by OTP or voucher and keeps session logs.',
		],
		practices: [
			'Treat medical devices as untrusted: allow only their server flows (HL7, DICOM) and block everything else.',
			'Keep EMR and PACS backups offline or immutable and test restores - ransomware targets hospitals first.',
			'Never bridge guest or patient Wi-Fi into clinical VLANs; rate-limit it per device.',
			'Upgrade HA members one at a time so clinical systems never lose connectivity.',
		],
	});

	// 5 · School campus -----------------------------------------------------------------
	library.register({
		id: 'school-campus-network',
		title: 'Safe School Campus: Filtered Wi-Fi, Labs & Visitor Access',
		subtitle: 'An AnexGATE USG with AnexSHIELD content filtering protects students on Wi-Fi and in computer labs, keeps staff and admin systems separate and gives visitors AnexSPOT vouchers.',
		category: 'Education',
		collection: 'anexgate',
		isNew: true,
		industries: ['Schools', 'Colleges', 'Coaching institutes'],
		tags: 'school college education campus student wifi content filtering anexshield anexspot voucher google sso computer lab cctv attendance safeguarding',
		zones: [
			{ id: 'admin', type: 'vlan', label: 'Admin office VLAN', x: 40, y: 330, w: 420, h: 150 },
			{ id: 'wifi', type: 'vlan', label: 'Campus Wi-Fi', x: 840, y: 330, w: 420, h: 220 },
			{ id: 'staff', type: 'vlan', label: 'Staff VLAN', x: 40, y: 600, w: 400, h: 170 },
			{ id: 'lab', type: 'vlan', label: 'Computer lab VLAN', x: 460, y: 600, w: 400, h: 170 },
			{ id: 'cctv', type: 'vlan', label: 'CCTV & safety VLAN', x: 880, y: 600, w: 380, h: 170 },
		],
		nodes: [
			{ id: 'shield', item: 'anexshield', x: 80, y: 112, w: 140 },
			{ id: 'spot', item: 'anexspot', x: 1110, y: 112, w: 140 },
			{ id: 'inet', item: 'net-internet', x: 600, y: 108, w: 80, label: 'Internet' },
			{ id: 'isp1', item: 'net-isp', x: 470, y: 120, w: 40, labelPos: 'left', label: lines('ISP 1', 'Fiber') },
			{ id: 'isp2', item: 'net-isp', x: 770, y: 120, w: 40, labelPos: 'right', label: lines('ISP 2', 'Broadband') },
			{ id: 'usg', item: 'ag200-plus', x: 540, y: 250, w: 200, labelPos: 'right', label: lines('AnexGATE AG200 Plus', 'Firewall + web filter') },
			{ id: 'core', item: 'net-l3-switch', x: 585, y: 355, w: 110, labelPos: 'right', label: 'Core switch' },
			{ id: 'apc', item: 'net-pc', zone: 'admin', x: 40, y: 60, w: 56, label: nb('Office PCs') },
			{ id: 'fees', item: 'net-app-server', zone: 'admin', x: 165, y: 60, w: 48, label: nb('Fees & ERP') },
			{ id: 'aprn', item: 'net-printer', zone: 'admin', x: 290, y: 62, w: 50, label: 'Printer' },
			{ id: 'awp', item: 'awp', zone: 'wifi', x: 30, y: 53, w: 150, label: 'AnexGATE AWP (AAA)' },
			{ id: 'ap', item: 'net-ap', zone: 'wifi', x: 280, y: 52, w: 56, labelPos: 'right', label: lines('Wi-Fi', 'APs') },
			{ id: 'stu', item: 'net-laptop', zone: 'wifi', x: 190, y: 130, w: 60, label: lines('Students', 'Google SSO') },
			{ id: 'vis', item: 'net-smartphone', zone: 'wifi', x: 345, y: 125, w: 26, label: lines('Visitors', 'Voucher') },
			{ id: 'spc', item: 'net-pc', zone: 'staff', x: 40, y: 55, w: 56, label: nb('Staff PCs') },
			{ id: 'tlap', item: 'net-laptop', zone: 'staff', x: 160, y: 62, w: 60, label: 'Teacher laptops' },
			{ id: 'sph', item: 'net-ip-phone', zone: 'staff', x: 290, y: 58, w: 52, label: 'Staff phones' },
			{ id: 'lpc', item: 'net-pc', zone: 'lab', x: 40, y: 55, w: 56, label: nb('Lab PCs') },
			{ id: 'lsrv', item: 'net-server', zone: 'lab', x: 165, y: 50, w: 44, label: nb('Lab server') },
			{ id: 'lprn', item: 'net-printer', zone: 'lab', x: 285, y: 58, w: 50, label: nb('Lab printer') },
			{ id: 'cam', item: 'net-cctv', zone: 'cctv', x: 30, y: 58, w: 56, label: 'Gate cameras' },
			{ id: 'nvr', item: 'net-nvr', zone: 'cctv', x: 130, y: 62, w: 80, label: 'NVR' },
			{ id: 'att', item: 'net-access-control', zone: 'cctv', x: 285, y: 52, w: 32, label: 'Biometric attendance' },
		],
		links: [
			{ from: 'inet', to: 'isp1', type: 'internet' },
			{ from: 'inet', to: 'isp2', type: 'internet' },
			{ from: 'isp1', to: 'usg', type: 'internet' },
			{ from: 'isp2', to: 'usg', type: 'internet' },
			{ from: 'usg', to: 'core', type: 'fiber', style: 'exitX=0.5;exitY=1;entryX=0.5;entryY=0;' },
			{ from: 'shield', to: 'usg', type: 'console', label: 'Content filtering', style: 'exitX=1;exitY=0.75;entryX=0;entryY=0.5;' },
			{ from: 'core', to: 'admin', type: 'ethernet', style: 'exitX=0;exitY=0.5;entryX=1;entryY=0.36;' },
			{ from: 'core', to: 'awp', type: 'ethernet', label: 'Wi-Fi VLANs', style: 'exitX=1;exitY=0.85;entryX=0;entryY=0.5;' },
			{ from: 'awp', to: 'ap', type: 'ethernet', style: 'exitX=1;exitY=0.5;entryX=0;entryY=0.5;' },
			{ from: 'ap', to: 'stu', type: 'wifi' },
			{ from: 'ap', to: 'vis', type: 'wifi' },
			{ from: 'spot', to: 'awp', type: 'console', label: 'Voucher & SSO login', labelAt: -0.5, style: 'exitX=0.5;exitY=1;entryX=0.8;entryY=0;' },
			{ from: 'core', to: 'staff', type: 'ethernet', points: [[607, 572], [360, 572]], style: 'exitX=0.2;exitY=1;entryX=0.8;entryY=0;' },
			{ from: 'core', to: 'lab', type: 'ethernet', style: 'exitX=0.5;exitY=1;entryX=0.45;entryY=0;' },
			{ from: 'core', to: 'cctv', type: 'ethernet', points: [[673, 572], [1184, 572]], style: 'exitX=0.8;exitY=1;entryX=0.8;entryY=0;' },
		],
		learnWidth: 500,
		notesWidth: 460,
		notes: [
			'Every connection - wired or Wi-Fi - leaves through the USG, where AnexSHIELD applies category web filtering and application control.',
			'Students sign in to Wi-Fi with their school Google account (SSO), visitors with an AnexSPOT voucher; the AWP enforces each login.',
			'Students get filtered, time-limited internet; lab PCs reach only the lab server and exam portals during tests.',
			'Admin, staff, lab, Wi-Fi and CCTV are separate VLANs, so a student device can never reach fee records or cameras.',
		],
		practices: [
			'Give student SSIDs and labs a stricter filtering profile than staff, and keep web logs for safeguarding reviews.',
			'Issue visitor vouchers with an expiry and a bandwidth cap; never hand out the staff Wi-Fi password.',
			'Schedule policies: block gaming and social media in class hours, relax them after school if required.',
			'Keep the fees/ERP server and CCTV away from student networks and back up admin data daily.',
		],
	});

	// 6 · Hotel guest Wi-Fi ---------------------------------------------------------
	function hotelFloor(n, label, y, guest) {
		const [item, w, guestLabel, dx] = guest;

		return {
			nodes: [
				{ id: 'fsw' + n, item: 'net-switch', zone: 'gz', x: 70, y, w: 80, label: label + ' PoE switch' },
				{ id: 'ap' + n, item: 'net-ap', zone: 'gz', x: 230, y: y - 3, w: 52, label: nb(label + ' APs') },
				{ id: 'g' + n, item, zone: 'gz', x: dx, y: y - 4, w, label: guestLabel },
			],
			links: [
				{ from: 'awp', to: 'fsw' + n, type: 'ethernet', points: [[85, 399], [85, 349 + y]], style: 'exitX=0;exitY=0.5;entryX=0;entryY=0.5;' },
				{ from: 'fsw' + n, to: 'ap' + n, type: 'ethernet', style: 'exitX=1;exitY=0.5;entryX=0;entryY=0.5;' },
				{ from: 'ap' + n, to: 'g' + n, type: 'wifi' },
			],
		};
	}

	function opsVlan(id, label, x, y, devices) {
		return {
			zone: { id, type: 'vlan', parent: 'ops', label, x, y, w: 270, h: 155 },
			nodes: devices.map(([nodeId, item, dx, dy, w, deviceLabel]) => ({ id: nodeId, item, zone: id, x: dx, y: dy, w, label: deviceLabel })),
			links: [{ from: 'core', to: id, type: 'ethernet', style: 'exitX=0.5;exitY=1;entryX=' + (x < 100 ? 1 : 0) + ';entryY=0.5;' }],
		};
	}

	library.register({
		id: 'hotel-guest-wifi',
		title: 'Hotel Guest Wi-Fi with AnexSPOT and Per-Floor Access Points',
		subtitle: 'Guests sign in with OTP, room vouchers or SSO; the AWP enforces per-guest bandwidth while PMS, POS, room phones and CCTV stay on separate VLANs behind the USG.',
		category: 'Hospitality',
		collection: 'anexgate',
		isNew: true,
		industries: ['Hotels & resorts', 'Serviced apartments', 'Hostels'],
		tags: 'hotel hospitality guest wifi anexspot awp captive portal otp voucher sso bandwidth per floor poe access point pms pos ip phone cctv',
		...merge([
			{
				zones: [
					{ id: 'gz', type: 'site', label: 'Guest Wi-Fi · per-floor APs', x: 40, y: 330, w: 520, h: 450 },
					{ id: 'ops', type: 'site', label: 'Hotel operations', x: 680, y: 330, w: 610, h: 450 },
				],
				nodes: [
					{ id: 'spot', item: 'anexspot', x: 150, y: 112, w: 140 },
					{ id: 'inet', item: 'net-internet', x: 620, y: 110, w: 80, label: 'Internet' },
					{ id: 'isp1', item: 'net-isp', x: 490, y: 125, w: 40, labelPos: 'left', label: lines('ISP 1', 'Fiber') },
					{ id: 'isp2', item: 'net-isp', x: 790, y: 125, w: 40, labelPos: 'right', label: lines('ISP 2', 'Broadband') },
					{ id: 'usg', item: 'ag200-plus', x: 560, y: 245, w: 200, label: lines('AnexGATE AG200 Plus', 'Perimeter firewall') },
					{ id: 'awp', item: 'awp', zone: 'gz', x: 190, y: 45, w: 170, label: 'AnexGATE AWP (AAA)' },
					{ id: 'core', item: 'net-l3-switch', zone: 'ops', x: 255, y: 30, w: 100, labelPos: 'right', label: 'Core switch' },
				],
				links: [
					{ from: 'inet', to: 'isp1', type: 'internet' },
					{ from: 'inet', to: 'isp2', type: 'internet' },
					{ from: 'isp1', to: 'usg', type: 'internet' },
					{ from: 'isp2', to: 'usg', type: 'internet' },
					{ from: 'usg', to: 'awp', type: 'ethernet', label: 'Guest leg', style: 'exitX=0;exitY=0.5;entryX=0.5;entryY=0;' },
					{ from: 'usg', to: 'core', type: 'ethernet', label: 'Operations leg', style: 'exitX=1;exitY=0.5;entryX=0.5;entryY=0;' },
					{ from: 'spot', to: 'awp', type: 'console', label: 'Guest login', style: 'exitX=0.5;exitY=1;entryX=0.2;entryY=0;' },
				],
			},
			hotelFloor(3, 'Floor 3', 150, ['net-smartphone', 24, 'Guests', 390]),
			hotelFloor(2, 'Floor 2', 250, ['net-tablet', 36, 'Guests', 384]),
			hotelFloor(1, 'Lobby', 350, ['net-laptop', 60, 'Lobby & conference', 372]),
			opsVlan('pms', 'VLAN 10 · PMS & front desk', 20, 110, [['pmss', 'net-server', 45, 45, 44, nb('PMS server')], ['desk', 'net-pc', 160, 50, 56, nb('Front desk')]]),
			opsVlan('posv', 'VLAN 20 · Restaurant POS', 320, 110, [['pos', 'net-pos', 45, 50, 46, 'POS'], ['kot', 'net-printer', 155, 52, 50, nb('KOT printer')]]),
			opsVlan('voice', 'VLAN 30 · Room phones', 20, 280, [['rph', 'net-ip-phone', 45, 52, 52, nb('Room phones')], ['pbx', 'net-server', 165, 45, 44, 'IP-PBX']]),
			opsVlan('cctv', 'VLAN 40 · CCTV', 320, 280, [['cam', 'net-dome-camera', 45, 56, 50, 'Cameras'], ['nvr', 'net-nvr', 145, 57, 80, 'NVR']]),
		]),
		texts: callout('Guest policy on the AWP', ['10 Mbps per device, client isolation on', 'Room voucher valid until checkout', 'Malware, proxy and VPN apps blocked'], 930, 112, 360, '#0F766E'),
		learnWidth: 500,
		notesWidth: 460,
		notes: [
			'The USG has two inside legs: the AWP for guest Wi-Fi and the core switch for hotel operations - guest traffic never meets internal VLANs.',
			'Guests open the AnexSPOT portal and sign in with mobile OTP, a room voucher or Google SSO; the AWP (AAA) then opens their session.',
			'Per-floor PoE switches power the access points; each guest device gets a bandwidth cap and is isolated from other guests.',
			'PMS, restaurant POS, room phones and CCTV each live in their own VLAN with deny-by-default rules on the USG.',
		],
		practices: [
			'Survey every floor before installing APs - walls and room density decide AP count and channel plan.',
			'Keep guest session logs (who, when, which IP) for the period your regulator requires; AnexSPOT stores them centrally.',
			'Reserve bandwidth for PMS, POS and voice with QoS and cap guests per device.',
			'Keep POS in a PCI-DSS scoped VLAN and never reuse guest Wi-Fi credentials on staff networks.',
		],
	});
})(typeof window !== 'undefined' ? window : this);
