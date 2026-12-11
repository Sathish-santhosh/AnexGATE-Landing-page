/**
 * Network learning topologies (collection "learning", marked new).
 *
 * Ten classic topologies and design patterns for students and junior
 * engineers, each with "How it works" notes and best practices. Firewalls,
 * gateways and SD-WAN routers are AnexGATE products (a click shows their
 * datasheet); everything else uses generic network items.
 *
 * Devices are placed by their centre (device()) so star, ring and mesh
 * layouts stay symmetric whatever the image aspect ratio.
 */
(function (global) {
	'use strict';

	const AnexDraw = global.AnexDraw;

	if (!AnexDraw || !AnexDraw.blueprints) {
		return;
	}

	const library = AnexDraw.blueprints;
	const LEARNING = { collection: 'learning', isNew: true };

	// Link style helpers (appended to the catalog link style).
	const STRAIGHT = 'edgeStyle=none;';
	const ORTHO = 'edgeStyle=orthogonalEdgeStyle;';
	// Parent-to-children "bus": square corners so sibling links split cleanly.
	const DOWN = 'exitX=0.5;exitY=1;entryX=0.5;entryY=0;rounded=0;';
	const LEFT_LEG = 'exitX=0;exitY=0.5;entryX=0.5;entryY=0;';
	const RIGHT_LEG = 'exitX=1;exitY=0.5;entryX=0.5;entryY=0;';
	// A blocked / standby link carries no traffic: static (no flow animation), grey and dashed.
	const BLOCKED = 'anexStatic=1;dashed=1;dashPattern=4 4;strokeColor=#94A3B8;fontColor=#64748B;';

	const GREEN = '#15803D';
	const RED = '#B91C1C';
	const SLATE = '#475569';
	const BLUE = '#1D4ED8';

	/** Image size of a catalog item drawn at width w (height keeps the aspect ratio). */
	function sizeOf(item, w) {
		const entry = AnexDraw.catalog && AnexDraw.catalog.getItem(item);

		return entry && AnexDraw.shapes ? AnexDraw.shapes.sizeFor(entry, null, w) : { w, h: w };
	}

	/** Device whose image is centred on (cx, cy), in canvas coordinates. */
	function device(id, item, cx, cy, w, label, extra) {
		const size = sizeOf(item, w);

		return { id, item, x: Math.round(cx - size.w / 2), y: Math.round(cy - size.h / 2), w, label, ...(extra || {}) };
	}

	/** Moves canvas-positioned devices into a zone (x/y become zone-relative). */
	function inZone(zone, nodes) {
		return nodes.map((node) => ({ ...node, zone: zone.id, x: node.x - zone.x, y: node.y - zone.y }));
	}

	/** Point on an ellipse around (cx, cy); 0° = right, 90° = up. */
	function polar(cx, cy, rx, ry, degrees) {
		const rad = degrees * Math.PI / 180;

		return [Math.round(cx + rx * Math.cos(rad)), Math.round(cy - ry * Math.sin(rad))];
	}

	/** Bold heading with a plain body text underneath (body texts are centred vertically, so size them to their lines). */
	function caption(x, y, w, heading, body, color, bodyLines) {
		const lines = bodyLines || 2;

		return [
			{ text: heading, x, y, w, h: 18, size: 12, bold: true, color, align: 'left' },
			{ text: body, x, y: y + 18, w, h: 4 + lines * 15, size: 11, color: SLATE, align: 'left' },
		];
	}

	// 1 · Star -------------------------------------------------------------------
	const STAR = { cx: 610, cy: 470, rx: 270, ry: 200 };
	const STAR_SPOKES = [
		['pc1', 'net-pc', 150, 60, 'PC 1', 'top'],
		['pc2', 'net-pc', 210, 60, 'PC 2'],
		['srv', 'net-server', 270, 48, 'Server'],
		['prn', 'net-printer', 330, 58, 'Printer'],
		['ap', 'net-ap', 30, 60, 'Wi-Fi AP', 'top'],
	];

	library.register({
		id: 'topology-star',
		title: 'Star Topology',
		subtitle: 'Every device has its own cable to one central switch; the AnexGATE USG connects the star to the internet.',
		category: 'Topologies',
		...LEARNING,
		tags: 'star topology hub switch lan basics learning beginner office cabling',
		nodes: [
			device('inet', 'net-internet', STAR.cx, 150, 64, 'Internet', { labelPos: 'right' }),
			device('usg', 'ag50', STAR.cx, 270, 180, 'AnexGATE USG (AG50)', { labelPos: 'right' }),
			device('hub', 'net-switch', STAR.cx, STAR.cy, 120, 'Central switch', { labelPos: 'right' }),
			...STAR_SPOKES.map(([id, item, angle, w, label, labelPos]) => {
				const [x, y] = polar(STAR.cx, STAR.cy, STAR.rx, STAR.ry, angle);

				return device(id, item, x, y, w, label, labelPos ? { labelPos } : null);
			}),
			device('lap', 'net-laptop', 1010, 320, 62, 'Laptop'),
			device('phone', 'net-smartphone', 1010, 430, 30, 'Phone'),
		],
		links: [
			{ from: 'inet', to: 'usg', type: 'internet', label: 'WAN' },
			{ from: 'usg', to: 'hub', type: 'ethernet', label: 'LAN uplink' },
			...STAR_SPOKES.map(([id]) => ({ from: 'hub', to: id, type: 'ethernet', style: STRAIGHT })),
			{ from: 'ap', to: 'lap', type: 'wifi' },
			{ from: 'ap', to: 'phone', type: 'wifi' },
		],
		learnWidth: 520,
		notesWidth: 440,
		notes: [
			'Every device has its own cable to one central switch - the hub of the star. Devices are not cabled to each other; all traffic passes through the switch.',
			'The switch learns which MAC address sits on which port and forwards each frame only out of the right port (broadcasts still go to every port).',
			'Pros: simple to install, extend and troubleshoot - a broken cable or PC affects only that one device.',
			'Cons: the central switch is a single point of failure, and every device needs its own cable run (max. 100 m on copper).',
			'The most common LAN layout in homes and offices. The USG on the uplink connects the star to the internet and protects it.',
		],
		practices: [
			'Use a managed switch so you can see port status, set VLANs and spot faulty cables quickly.',
			'Label both ends of every cable with the switch port number and keep a port map.',
			'Keep a spare switch (or stack two switches): the hub is the single point of failure.',
			'Connect the switch to a LAN port of the AnexGATE USG - never directly to the ISP modem.',
		],
	});

	// 2 · Ring -------------------------------------------------------------------
	const RING = { cx: 655, cy: 560, rx: 280, ry: 200 };
	const RING_SWITCHES = [
		['sw1', 'net-l3-switch', 90, 'SW-1 · Core', 'right'],
		['sw2', 'net-switch', 18, 'SW-2', 'right'],
		['sw3', 'net-switch', 306, 'SW-3'],
		['sw4', 'net-switch', 234, 'SW-4 · RPL owner'],
		['sw5', 'net-switch', 162, 'SW-5', 'left'],
	];

	library.register({
		id: 'topology-ring',
		title: 'Ring Topology',
		subtitle: 'Switches connect in a closed fiber loop; ERPS blocks one link in normal operation and opens it in milliseconds when another link fails.',
		category: 'Topologies',
		...LEARNING,
		tags: 'ring topology erps g.8032 stp rstp rpl loop redundancy fiber backbone learning',
		nodes: [
			device('inet', 'net-internet', RING.cx, 150, 64, 'Internet', { labelPos: 'right' }),
			device('usg', 'ag200-plus', RING.cx, 255, 180, 'AnexGATE USG', { labelPos: 'right' }),
			...RING_SWITCHES.map(([id, item, angle, label, labelPos]) => {
				const [x, y] = polar(RING.cx, RING.cy, RING.rx, RING.ry, angle);

				return device(id, item, x, y, 110, label, labelPos ? { labelPos } : null);
			}),
		],
		links: [
			{ from: 'inet', to: 'usg', type: 'internet' },
			{ from: 'usg', to: 'sw1', type: 'ethernet' },
			{ from: 'sw1', to: 'sw2', type: 'fiber' },
			{ from: 'sw2', to: 'sw3', type: 'fiber' },
			{ from: 'sw3', to: 'sw4', type: 'fiber', label: 'RPL · blocked (standby)', style: BLOCKED },
			{ from: 'sw4', to: 'sw5', type: 'fiber' },
			{ from: 'sw5', to: 'sw1', type: 'fiber' },
		],
		texts: [
			...caption(40, 600, 270, 'Normal operation', 'SW-4 blocks the RPL, so frames cannot loop round the ring forever.', GREEN, 2),
			...caption(1000, 600, 270, 'If one link fails', 'SW-4 opens the RPL in < 50 ms and traffic reaches every switch the other way round.', RED, 2),
		],
		learnWidth: 520,
		notesWidth: 440,
		notes: [
			'Each switch is cabled to exactly two neighbours, so the links form a closed loop and every switch can be reached in both directions.',
			'A loop on its own would make broadcast frames circle forever (a broadcast storm), so a ring protocol blocks one link - the Ring Protection Link (RPL) - in normal operation.',
			'If any ring link or switch fails, the RPL owner unblocks the RPL and traffic flows the other way round. ERPS (ITU-T G.8032) heals in under 50 ms; classic STP can take 30-50 seconds.',
			'Pros: survives any single cable cut with fewer links than a mesh. Cons: a second failure splits the ring, and traffic may cross many switches (more hops, more delay).',
			'Used for campus and factory fiber backbones, metro Ethernet and CCTV along roads, railways or pipelines.',
		],
		practices: [
			'Run ERPS (or at least RSTP) on every ring switch; plain STP is too slow for voice and video.',
			'Configure exactly one RPL owner per ring and document which link it blocks.',
			'Lay the two directions of the ring in different cable ducts so one dig cannot cut both.',
			'Alert on ring-link failures (SNMP / syslog): a ring with one broken link still works, so faults are easy to miss.',
		],
	});

	// 3 · Mesh: full vs partial ---------------------------------------------------
	const MESH_FULL = { id: 'full', type: 'site', label: 'Full mesh', x: 40, y: 110, w: 590, h: 520 };
	const MESH_PARTIAL = { id: 'partial', type: 'site', label: 'Partial mesh', x: 680, y: 110, w: 590, h: 520 };

	function meshSites(zone, prefix) {
		const left = zone.x + 150;
		const right = zone.x + 440;
		const sites = [['a', left, 250, 'top'], ['b', right, 250, 'top'], ['c', right, 470], ['d', left, 470]];

		return inZone(zone, sites.map(([id, cx, cy, labelPos]) =>
			device(prefix + id, 'ace-advanced-pro-q', cx, cy, 96, 'Site ' + id.toUpperCase(), labelPos ? { labelPos } : null)));
	}

	function meshLinks(prefix, pairs) {
		return pairs.map(([from, to]) => ({ from: prefix + from, to: prefix + to, type: 'ipsec-vpn' }));
	}

	library.register({
		id: 'topology-mesh',
		title: 'Mesh Topology: Full Mesh vs Partial Mesh',
		subtitle: 'The same four sites (AnexGATE ACE SD-WAN routers) linked by IPSec tunnels: every pair connected, or only the important paths.',
		category: 'Topologies',
		...LEARNING,
		tags: 'mesh full mesh partial mesh topology redundancy n(n-1)/2 sd-wan ipsec tunnels wan learning',
		zones: [MESH_FULL, MESH_PARTIAL],
		nodes: [...meshSites(MESH_FULL, 'f'), ...meshSites(MESH_PARTIAL, 'p')],
		links: [
			...meshLinks('f', [['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'a'], ['a', 'c'], ['b', 'd']]),
			...meshLinks('p', [['a', 'b'], ['b', 'c'], ['d', 'a'], ['a', 'c'], ['b', 'd']]),
		],
		texts: [
			...caption(90, 552, 500, '6 links = 4 × 3 ÷ 2', 'Every site has a direct tunnel to every other site.', '#7C3AED', 1),
			...caption(730, 552, 500, '5 links', 'A and B link to every site; C ↔ D traffic goes via A or B.', '#7C3AED', 1),
			{ text: '(no direct C-D link)', x: 900, y: 458, w: 150, h: 24, size: 10, color: '#94A3B8' },
		],
		learnWidth: 460,
		notesWidth: 500,
		notes: [
			'Full mesh: every node has a direct link to every other node. n nodes need n(n-1)/2 links - 4 sites need 6, but 10 sites already need 45.',
			'Traffic goes straight to its destination in one hop, and if a link fails there are still other paths, so a full mesh is the most redundant topology.',
			'Partial mesh: only the important paths get a direct link. Here sites A and B connect to everyone, while C reaches D through A or B.',
			'Pros: very high availability and low delay. Cons: cost and configuration grow fast - every new site needs links (or VPN tunnels) to all the others.',
			'Used for SD-WAN overlays between key sites, ISP backbones and links between data centers; small branches usually join as partial mesh or hub-and-spoke.',
		],
		practices: [
			'Full-mesh only the critical sites (HO, DC, DR site); attach small branches as partial mesh or hub-and-spoke.',
			'Use dynamic routing (OSPF/BGP) or SD-WAN path selection so traffic moves to another path when a link fails.',
			'Push tunnel settings from a central console (AnexHUB / AnexConnect) instead of building n(n-1)/2 tunnels by hand.',
			'Give every site its own unique, non-overlapping IP subnet so routing stays simple.',
		],
	});

	// 4 · Tree (hierarchical) ----------------------------------------------------
	const TREE_LEVELS = [
		[170, 'CORE (ROOT)', 'Top of the tree; uplink to the USG'],
		[320, 'DISTRIBUTION', 'Branches: each one feeds access switches'],
		[470, 'ACCESS', 'Ports for the end devices'],
		[610, 'END DEVICES', 'Leaves of the tree'],
	];
	const TREE_ACCESS = [
		['acc1', 340, 'dist1', [['pc', 'net-pc', 60, 'PC'], ['lap', 'net-laptop', 62, 'Laptop']]],
		['acc2', 600, 'dist1', [['tel', 'net-ip-phone', 56, 'IP phone'], ['prn', 'net-printer', 56, 'Printer']]],
		['acc3', 860, 'dist2', [['ap', 'net-ap', 58, 'Wi-Fi AP'], ['cam', 'net-cctv', 58, 'Camera']]],
		['acc4', 1120, 'dist2', [['srv', 'net-server', 46, 'Server'], ['nas', 'net-nas', 50, 'NAS']]],
	];

	library.register({
		id: 'topology-tree',
		title: 'Tree (Hierarchical) Topology',
		subtitle: 'A root core switch feeds distribution switches, which feed access switches and end devices - a hierarchy of stars.',
		category: 'Topologies',
		...LEARNING,
		tags: 'tree hierarchical topology core distribution access root branch leaf star of stars learning',
		nodes: [
			device('core', 'net-l3-switch', 730, 170, 110, 'Core switch (root)', { labelPos: 'left' }),
			device('usg', 'ag100', 995, 170, 160, 'AnexGATE USG'),
			device('inet', 'net-internet', 1180, 170, 60, 'Internet'),
			device('dist1', 'net-l3-switch', 470, 320, 100, 'Dist 1', { labelPos: 'right' }),
			device('dist2', 'net-l3-switch', 990, 320, 100, 'Dist 2', { labelPos: 'right' }),
			...TREE_ACCESS.flatMap(([id, cx, , endpoints], index) => [
				device(id, 'net-switch', cx, 470, 100, 'Access ' + (index + 1), { labelPos: 'right' }),
				...endpoints.map(([suffix, item, w, label], i) => device(id + '-' + suffix, item, cx + (i ? 62 : -62), 610, w, label)),
			]),
		],
		links: [
			{ from: 'core', to: 'usg', type: 'ethernet', style: 'exitX=1;exitY=0.5;entryX=0;entryY=0.5;' },
			{ from: 'usg', to: 'inet', type: 'internet' },
			{ from: 'core', to: 'dist1', type: 'fiber', style: ORTHO + DOWN },
			{ from: 'core', to: 'dist2', type: 'fiber', style: ORTHO + DOWN },
			...TREE_ACCESS.flatMap(([id, , parent, endpoints]) => [
				{ from: parent, to: id, type: 'fiber', style: ORTHO + DOWN },
				...endpoints.map(([suffix]) => ({ from: id, to: id + '-' + suffix, type: 'ethernet', style: DOWN })),
			]),
		],
		texts: TREE_LEVELS.flatMap(([cy, heading, body]) => caption(40, cy - 24, 160, heading, body, BLUE, 2)),
		learnWidth: 480,
		notesWidth: 480,
		notes: [
			'A tree is a hierarchy of stars: one root switch at the top, distribution switches as branches, and access switches with end devices as leaves.',
			'Traffic between two devices climbs only as high as their common parent switch and comes back down; internet traffic goes all the way up to the root and the USG.',
			'Easy to grow and troubleshoot: add an access switch under a distribution switch without touching the rest, and isolate faults branch by branch.',
			'Cons: every parent is a single point of failure - if a distribution switch fails, everything below it is cut off - and the root carries the most traffic.',
			'Real campus networks keep this hierarchy but add a second uplink at every level (see the Three-Tier Campus template).',
		],
		practices: [
			'Keep the tree shallow (core - distribution - access); every extra level adds delay and another point of failure.',
			'Size each uplink for all the traffic below it, e.g. 10G fiber from distribution to core.',
			'In production give every switch two uplinks to different parents and use RSTP or LACP so the extra links do not create loops.',
			'Name switches by level and location (e.g. DIST-1, ACC-1-2) so faults can be traced from leaf to root.',
		],
	});

	// 5 · Hybrid: ring backbone + star access -------------------------------------
	const HYBRID = { cx: 655, top: 340, side: 450, bottom: 560, dx: 250 };
	const HYBRID_STARS = [
		// ring switch, centre, star radius, angles, label position, devices
		['west', [HYBRID.cx - HYBRID.dx, HYBRID.side], 180, [150, 180, 210], 'left', [['net-pc', 60, 'PC 1'], ['net-pc', 60, 'PC 2'], ['net-printer', 56, 'Printer']]],
		['east', [HYBRID.cx + HYBRID.dx, HYBRID.side], 180, [30, 0, 330], 'right', [['net-ip-phone', 56, 'IP phone'], ['net-laptop', 62, 'Laptop'], ['net-ap', 58, 'Wi-Fi AP']]],
		['south', [HYBRID.cx, HYBRID.bottom], 150, [225, 270, 315], null, [['net-server', 46, 'Server'], ['net-app-server', 50, 'App'], ['net-nas', 50, 'NAS']]],
	];

	library.register({
		id: 'topology-hybrid',
		title: 'Hybrid Topology: Ring Backbone + Star Access',
		subtitle: 'A fiber ring links the core and building switches; inside each building every device has its own cable to its switch (star).',
		category: 'Topologies',
		...LEARNING,
		tags: 'hybrid topology ring star star-of-stars backbone campus building learning',
		nodes: [
			device('inet', 'net-internet', HYBRID.cx, 145, 60, 'Internet', { labelPos: 'right' }),
			device('usg', 'ag100', HYBRID.cx, 240, 160, 'AnexGATE USG', { labelPos: 'right' }),
			device('core', 'net-l3-switch', HYBRID.cx, HYBRID.top, 110, 'Core switch', { labelPos: 'right' }),
			device('west', 'net-l3-switch', HYBRID.cx - HYBRID.dx, HYBRID.side, 100, 'Bldg A switch', { labelPos: 'right' }),
			device('east', 'net-l3-switch', HYBRID.cx + HYBRID.dx, HYBRID.side, 100, 'Bldg B switch', { labelPos: 'left' }),
			device('south', 'net-l3-switch', HYBRID.cx, HYBRID.bottom, 100, 'Server switch', { labelPos: 'top' }),
			...HYBRID_STARS.flatMap(([hub, [cx, cy], radius, angles, labelPos, devices]) => devices.map(([item, w, label], i) => {
				const [x, y] = polar(cx, cy, radius, radius, angles[i]);

				return device(hub + i, item, x, y, w, label, labelPos ? { labelPos } : null);
			})),
		],
		links: [
			{ from: 'inet', to: 'usg', type: 'internet' },
			{ from: 'usg', to: 'core', type: 'ethernet' },
			{ from: 'core', to: 'west', type: 'fiber' },
			{ from: 'west', to: 'south', type: 'fiber' },
			{ from: 'south', to: 'east', type: 'fiber' },
			{ from: 'east', to: 'core', type: 'fiber' },
			...HYBRID_STARS.flatMap(([hub, , , , , devices]) => devices.map((d, i) => ({ from: hub, to: hub + i, type: 'ethernet', style: STRAIGHT }))),
		],
		texts: [
			{ text: 'Fiber ring\nbackbone', x: 595, y: 428, w: 120, h: 44, size: 12, bold: true, color: '#B45309' },
			{ text: 'Building A · star', x: 130, y: 300, w: 200, h: 22, size: 12, bold: true, color: BLUE },
			{ text: 'Building B · star', x: 980, y: 300, w: 200, h: 22, size: 12, bold: true, color: BLUE },
			{ text: 'Server room · star', x: 810, y: 700, w: 180, h: 22, size: 12, bold: true, color: BLUE },
		],
		learnWidth: 480,
		notesWidth: 480,
		notes: [
			'A hybrid topology mixes basic topologies. Here a fiber ring links the core and building switches, and every building switch is the centre of its own star.',
			'Inside a building, devices use simple copper star cabling. Between buildings, traffic travels on the ring, which keeps working if one fiber is cut (ERPS/STP blocks one link to stop loops).',
			'Internet traffic goes from the device to its building switch, across the ring to the core and out through the AnexGATE USG.',
			'Pros: redundancy where it matters (backbone) and simplicity at the edge. Cons: harder to design and troubleshoot, and each star switch is still a single point of failure for its devices.',
			'Most real networks are hybrids: campuses, factories, hospitals and multi-building offices.',
		],
		practices: [
			'Use fiber for the backbone ring and copper for the star cabling inside buildings.',
			'Run fast ring protection (ERPS or RSTP) on the backbone and BPDU guard on access ports.',
			'Use the same switch models and configuration templates in every star to simplify spares and troubleshooting.',
			'Keep one internet exit through the AnexGATE USG so every building gets the same security policy.',
		],
	});

	// 6 · Three-tier campus ------------------------------------------------------
	const CAMPUS = { left: 570, right: 910 };
	// Building zones hold the access layer and users; the core-to-distribution mesh stays above them.
	const CAMPUS_BLDG_A = { id: 'bldgA', type: 'site', label: 'Building A', x: 210, y: 596, w: 510, h: 254 };
	const CAMPUS_BLDG_B = { id: 'bldgB', type: 'site', label: 'Building B', x: 760, y: 596, w: 510, h: 254 };

	function campusBuilding(zone, key, xs, endpoints) {
		const [x1, x2] = xs;

		return {
			nodes: [
				device('dist' + key + '1', 'net-l3-switch', x1, 515, 100, 'Dist ' + key + '1', { labelPos: 'left' }),
				device('dist' + key + '2', 'net-l3-switch', x2, 515, 100, 'Dist ' + key + '2', { labelPos: 'right' }),
			].concat(inZone(zone, [
				device('acc' + key + '1', 'net-switch', x1, 655, 100, 'Access ' + key + '1', { labelPos: 'left' }),
				device('acc' + key + '2', 'net-switch', x2, 655, 100, 'Access ' + key + '2', { labelPos: 'right' }),
				device('ep' + key + '1', endpoints[0][0], x1, 770, endpoints[0][1], endpoints[0][2]),
				device('ep' + key + '2', endpoints[1][0], x2, 770, endpoints[1][1], endpoints[1][2]),
			])),
			links: [
				{ from: 'dist' + key + '1', to: 'dist' + key + '2', type: 'fiber' },
				...['1', '2'].flatMap((a) => ['1', '2'].map((d) => ({ from: 'dist' + key + d, to: 'acc' + key + a, type: 'fiber' }))),
				{ from: 'acc' + key + '1', to: 'ep' + key + '1', type: 'ethernet' },
				{ from: 'acc' + key + '2', to: 'ep' + key + '2', type: 'ethernet' },
			],
		};
	}

	const CAMPUS_A = campusBuilding(CAMPUS_BLDG_A, 'A', [330, CAMPUS.left], [['net-users', 64, 'Users'], ['net-ap', 58, 'Wi-Fi AP']]);
	const CAMPUS_B = campusBuilding(CAMPUS_BLDG_B, 'B', [CAMPUS.right, 1150], [['net-ip-phone', 56, 'IP phones'], ['net-pc', 60, 'PCs']]);

	library.register({
		id: 'three-tier-campus',
		title: 'Three-Tier Campus Network',
		subtitle: 'Core, distribution and access layers with redundant uplinks at every level and an AnexGATE USG HA pair at the internet edge.',
		category: 'Campus design',
		...LEARNING,
		tags: 'three tier 3-tier campus core distribution access hierarchical redundancy vrrp lacp ha usg design learning',
		zones: [CAMPUS_BLDG_A, CAMPUS_BLDG_B],
		nodes: [
			device('inet', 'net-internet', 740, 145, 64, 'Internet', { labelPos: 'right' }),
			device('usg1', 'ag1000-plus', CAMPUS.left, 255, 180, 'USG-1 · Active', { labelPos: 'left' }),
			device('usg2', 'ag1000-plus', CAMPUS.right, 255, 180, 'USG-2 · Standby', { labelPos: 'right' }),
			device('core1', 'net-l3-switch', CAMPUS.left, 375, 110, 'Core 1', { labelPos: 'left' }),
			device('core2', 'net-l3-switch', CAMPUS.right, 375, 110, 'Core 2', { labelPos: 'right' }),
			...CAMPUS_A.nodes,
			...CAMPUS_B.nodes,
		],
		links: [
			{ from: 'inet', to: 'usg1', type: 'internet' },
			{ from: 'inet', to: 'usg2', type: 'internet' },
			{ from: 'usg1', to: 'usg2', type: 'ha', label: 'HA sync' },
			{ from: 'usg1', to: 'core1', type: 'fiber' },
			{ from: 'usg2', to: 'core2', type: 'fiber' },
			{ from: 'core1', to: 'core2', type: 'fiber', label: 'LACP' },
			...['core1', 'core2'].flatMap((core) => ['distA1', 'distA2', 'distB1', 'distB2'].map((dist) => ({ from: core, to: dist, type: 'fiber' }))),
			...CAMPUS_A.links,
			...CAMPUS_B.links,
		],
		texts: [
			...caption(40, 231, 160, 'EDGE', 'Internet, NAT, VPN and firewall (USG HA pair)', '#E11D48', 2),
			...caption(40, 351, 160, 'CORE', 'High-speed backbone between buildings', BLUE, 2),
			...caption(40, 491, 160, 'DISTRIBUTION', 'Routing between VLANs, policies, redundancy', BLUE, 2),
			...caption(40, 631, 160, 'ACCESS', 'Ports for users, IP phones and access points', BLUE, 2),
		],
		learnWidth: 480,
		notesWidth: 480,
		notes: [
			'Three layers, each with one job: Access connects users, Distribution aggregates access switches and routes between VLANs, and Core moves traffic between buildings and to the edge as fast as possible.',
			'Every switch has two uplinks - each access switch to both distribution switches, each distribution switch to both cores - so one failed cable or switch never cuts users off.',
			'The two distribution switches share one virtual default-gateway IP (VRRP), so users keep working if one of them fails.',
			'At the edge, two AnexGATE USGs run as an HA pair: if the active unit fails, the standby takes over within seconds.',
			'Pros: scales to large campuses and is easy to troubleshoot layer by layer. Cons: more switches and cabling - smaller sites merge core and distribution (collapsed core).',
		],
		practices: [
			'Keep the core simple and fast: no user ports and no heavy filtering - just routing and redundancy.',
			'Use routed (L3) uplinks or LACP port-channels so both uplinks carry traffic instead of being blocked by STP.',
			'End VLANs at the distribution layer and control traffic between zones with USG policies.',
			'Run the USG pair with a dedicated HA link, the same model and firmware, and test failover regularly.',
		],
	});

	// 7 · Spine-leaf data center --------------------------------------------------
	const FABRIC = { id: 'dc', type: 'dc', label: 'Data center fabric', x: 90, y: 200, w: 1170, h: 480 };
	const LEAVES = [
		['leaf1', 230, 'Leaf 1', [['web1', 'net-server', 46, 'Web 1'], ['web2', 'net-server', 46, 'Web 2']]],
		['leaf2', 450, 'Leaf 2', [['app1', 'net-app-server', 50, 'App 1'], ['app2', 'net-app-server', 50, 'App 2']]],
		['leaf3', 670, 'Leaf 3', [['nas1', 'net-nas', 50, 'NAS 1'], ['nas2', 'net-nas', 50, 'NAS 2']]],
		['border', 890, 'Border leaf', []],
	];

	library.register({
		id: 'spine-leaf-dc',
		title: 'Spine-Leaf Data Center Fabric',
		subtitle: 'Every leaf connects to every spine, so servers on different leaves are always just leaf → spine → leaf apart; a border leaf links the fabric to the AnexGATE USG.',
		category: 'Data center',
		...LEARNING,
		tags: 'spine leaf clos data center fabric ecmp vxlan evpn east-west north-south border leaf learning',
		zones: [FABRIC],
		nodes: [
			device('inet', 'net-internet', 1130, 150, 64, 'Internet', { labelPos: 'right' }),
			...inZone(FABRIC, [
				device('spine1', 'net-l3-switch', 380, 290, 120, 'Spine 1', { labelPos: 'top' }),
				device('spine2', 'net-l3-switch', 740, 290, 120, 'Spine 2', { labelPos: 'top' }),
				device('usg', 'ag2000', 1130, 290, 180, 'AnexGATE USG', { labelPos: 'left' }),
				...LEAVES.flatMap(([id, cx, label, servers]) => [
					device(id, 'net-l3-switch', cx, 470, 100, label, { labelPos: 'right' }),
					...servers.map(([sid, item, w, slabel], i) => device(sid, item, cx + (i ? 55 : -55), 610, w, slabel)),
				]),
			]),
		],
		links: [
			{ from: 'inet', to: 'usg', type: 'internet' },
			...['spine1', 'spine2'].flatMap((spine) => LEAVES.map(([leaf]) => ({ from: spine, to: leaf, type: 'fiber' }))),
			...LEAVES.flatMap(([leaf, , , servers]) => servers.map(([sid]) => ({ from: leaf, to: sid, type: 'ethernet', style: DOWN }))),
			{ from: 'border', to: 'usg', type: 'fiber', label: 'North-south' },
		],
		texts: [
			{ text: 'East-west (server ↔ server): leaf → spine → leaf - the same short path between any two leaves, spread over both spines (ECMP).', x: 60, y: 112, w: 940, h: 22, size: 12, bold: true, color: '#4F46E5', align: 'left' },
			{ text: 'North-south (users / internet ↔ servers): through the border leaf and the AnexGATE USG.', x: 60, y: 140, w: 900, h: 22, size: 12, bold: true, color: '#E11D48', align: 'left' },
			{ text: 'no spine-to-spine link', x: 470, y: 280, w: 180, h: 20, size: 10, color: '#94A3B8' },
			...caption(990, 560, 250, 'Scale out', 'Need more server ports? Add a leaf.\nNeed more bandwidth? Add a spine.', BLUE, 2),
		],
		learnWidth: 480,
		notesWidth: 480,
		notes: [
			'Two layers only: every leaf switch connects to every spine switch; spines never connect to each other and leaves never connect to leaves.',
			'Servers and storage plug into leaves (usually top-of-rack switches). Traffic between servers on different leaves always goes leaf → spine → leaf, so delay is low and predictable.',
			'All uplinks forward at once: routing with ECMP (often BGP with VXLAN/EVPN) spreads flows over both spines - no link is blocked by STP.',
			'Built for heavy east-west traffic (virtual machines, storage, microservices) that a three-tier network would push up through aggregation and core.',
			'The border leaf connects the fabric to the outside world through the AnexGATE USG, which inspects north-south (internet) traffic.',
		],
		practices: [
			'Use identical spines and equal-speed uplinks (e.g. 100G) so ECMP shares the load evenly.',
			'Connect every server to two leaves (MLAG / EVPN multihoming) so one leaf failure does not take servers offline.',
			'Keep leaf-to-spine oversubscription low (3:1 or better) for storage and virtualization traffic.',
			'Inspect north-south traffic on a USG HA pair at the border leaf and separate tenants with VRFs.',
		],
	});

	// 8 · Three-legged DMZ --------------------------------------------------------
	const DMZ_LAN = { id: 'lan', type: 'vlan', label: 'Inside LAN · 10.10.10.0/24 (trusted)', x: 60, y: 400, w: 520, h: 290 };
	const DMZ_ZONE = { id: 'dmz', type: 'dmz', label: 'DMZ · 10.10.30.0/24 (public servers)', x: 730, y: 400, w: 520, h: 290 };

	library.register({
		id: 'dmz-three-legged',
		title: 'Three-Legged DMZ Firewall',
		subtitle: 'One AnexGATE USG with three legs - Outside (internet), Inside (LAN) and DMZ (public web and mail servers) - and rules for every flow between them.',
		category: 'Security design',
		...LEARNING,
		tags: 'dmz three legged firewall zones outside inside nat port forwarding web mail server security policy learning',
		zones: [DMZ_LAN, DMZ_ZONE],
		nodes: [
			device('inet', 'net-internet', 655, 150, 70, 'Internet', { labelPos: 'right' }),
			device('usg', 'ag500-plus', 655, 290, 220, 'AnexGATE USG\nOutside · Inside · DMZ'),
			...inZone(DMZ_LAN, [
				device('lanSw', 'net-switch', 320, 465, 100, 'LAN switch', { labelPos: 'right' }),
				device('pcs', 'net-pc', 200, 600, 60, 'Staff PCs'),
				device('admin', 'net-laptop', 320, 600, 62, 'Admin PC'),
				device('ad', 'net-server', 440, 600, 46, 'File / AD'),
			]),
			...inZone(DMZ_ZONE, [
				device('dmzSw', 'net-switch', 990, 465, 100, 'DMZ switch', { labelPos: 'right' }),
				device('web', 'net-server', 900, 600, 46, 'Web server'),
				device('mail', 'net-app-server', 1080, 600, 50, 'Mail server'),
			]),
		],
		links: [
			{ from: 'inet', to: 'usg', type: 'internet', label: 'Leg 1 · Outside' },
			{ from: 'usg', to: 'lanSw', type: 'ethernet', label: 'Leg 2 · Inside', style: LEFT_LEG },
			{ from: 'usg', to: 'dmzSw', type: 'ethernet', label: 'Leg 3 · DMZ', style: RIGHT_LEG },
			{ from: 'lanSw', to: 'pcs', type: 'ethernet', style: DOWN },
			{ from: 'lanSw', to: 'admin', type: 'ethernet', style: DOWN },
			{ from: 'lanSw', to: 'ad', type: 'ethernet', style: DOWN },
			{ from: 'dmzSw', to: 'web', type: 'ethernet', style: DOWN },
			{ from: 'dmzSw', to: 'mail', type: 'ethernet', style: DOWN },
		],
		texts: [
			...caption(60, 112, 460, 'ALLOWED flows', '✓ Internet → Web server: HTTPS 443 (NAT)\n✓ Internet → Mail server: SMTP 25 (NAT)\n✓ LAN → Internet: web and e-mail (NAT)\n✓ Admin PC → DMZ: SSH / RDP to manage servers', GREEN, 4),
			...caption(790, 112, 460, 'BLOCKED (default deny)', '✗ Internet → LAN: any new connection\n✗ DMZ → LAN: any new connection\n✗ Internet → DMZ: every other port', RED, 3),
		],
		learnWidth: 520,
		notesWidth: 440,
		notes: [
			'The USG has three legs (interfaces): Outside to the internet, Inside to the trusted LAN, and DMZ for servers the public must reach.',
			'Each leg is its own security zone. The USG checks every new connection between zones against the rules (default deny); replies to allowed connections come back automatically (stateful).',
			'Internet users reach only the published services in the DMZ - HTTPS to the web server, SMTP to the mail server - through destination NAT. The LAN is never reachable from outside.',
			'If a DMZ server is hacked, the attacker is still outside the LAN, because new DMZ → LAN connections are blocked.',
			'A three-legged firewall is cheaper than two back-to-back firewalls, but it is a single point of failure - use an HA pair in production.',
		],
		practices: [
			'Start from deny-all, allow only the listed flows and log the final deny rule.',
			'Publish only the ports a service needs (443, 25) and enable IPS and anti-malware on DMZ rules.',
			'Keep databases and file servers in the LAN; if a DMZ app needs data, allow one port from that server only.',
			'Patch DMZ servers first and send their logs to a central log server.',
		],
	});

	// 9 · Hub-and-spoke VPN -------------------------------------------------------
	const HUB_HO = { id: 'ho', type: 'ho', label: 'Head office (hub)', x: 430, y: 110, w: 450, h: 230 };
	const SPOKES = [
		['b1', 'Branch 1', 'ipsec-vpn', 'IPSec VPN', 0.2, [['net-pc', 60, 'PC'], ['net-pos', 50, 'POS']]],
		['b2', 'Branch 2', 'ssl-vpn', 'SSL VPN', 0.4, [['net-pc', 60, 'PC'], ['net-cctv', 58, 'Camera']]],
		['b3', 'Branch 3', 'ssl-vpn', 'SSL VPN', 0.6, [['net-laptop', 62, 'Laptop'], ['net-pos', 50, 'POS']]],
		['b4', 'Branch 4', 'ipsec-vpn', 'IPSec VPN', 0.8, [['net-pc', 60, 'PC'], ['net-ip-phone', 54, 'IP phone']]],
	];

	function spokeBranch([id, label, type, tunnelLabel, entryX, devices], index) {
		const zone = { id, type: 'branch', label, x: 40 + index * 315, y: 440, w: 285, h: 230 };
		const cx = zone.x + 142;

		return {
			zone,
			nodes: inZone(zone, [
				device(id + '-ace', 'ace-advanced-pro', cx, 505, 80, 'AnexGATE ACE', { labelPos: 'right' }),
				...devices.map(([item, w, deviceLabel], i) => device(id + '-d' + i, item, cx + (i ? 62 : -62), 612, w, deviceLabel)),
			]),
			links: [
				{ from: id + '-ace', to: 'usg', type, label: tunnelLabel, style: 'exitX=0.5;exitY=0;entryX=' + entryX + ';entryY=1;' },
				...devices.map((d, i) => ({ from: id + '-ace', to: id + '-d' + i, type: 'ethernet', style: DOWN })),
				{ from: 'connect', to: id, type: 'console', style: 'entryX=0.5;entryY=1;' },
			],
		};
	}

	const HUB_SPOKES = SPOKES.map(spokeBranch);

	library.register({
		id: 'hub-spoke-vpn',
		title: 'Hub-and-Spoke VPN',
		subtitle: 'Four branches (AnexGATE ACE) each build one VPN tunnel to the head-office USG; AnexConnect manages every branch router from the cloud.',
		category: 'WAN design',
		...LEARNING,
		tags: 'hub and spoke hub-spoke vpn ipsec ssl vpn wan branch head office star wan anexconnect sd-wan learning',
		zones: [HUB_HO, ...HUB_SPOKES.map((b) => b.zone)],
		nodes: [
			device('inet', 'net-internet', 300, 230, 70, 'Internet'),
			device('connect', 'anexconnect', 655, 760, 150),
			...inZone(HUB_HO, [
				device('erp', 'net-app-server', 560, 185, 50, 'ERP', { labelPos: 'top' }),
				device('files', 'net-server', 750, 185, 46, 'File / AD', { labelPos: 'top' }),
				device('usg', 'ag500-plus', 655, 290, 200, 'Hub USG', { labelPos: 'right' }),
			]),
			...HUB_SPOKES.flatMap((b) => b.nodes),
		],
		links: [
			{ from: 'inet', to: 'usg', type: 'internet', style: 'entryX=0;entryY=0.5;' },
			{ from: 'usg', to: 'erp', type: 'ethernet', style: 'exitX=0.5;exitY=0;entryX=0.5;entryY=1;' },
			{ from: 'usg', to: 'files', type: 'ethernet', style: 'exitX=0.5;exitY=0;entryX=0.5;entryY=1;' },
			...HUB_SPOKES.flatMap((b) => b.links),
		],
		texts: [
			...caption(910, 130, 350, 'Hub-and-spoke vs full mesh', 'Hub-and-spoke: 4 branches = 4 tunnels; branch ↔ branch traffic goes via the hub.\nFull mesh: 5 sites = 5 × 4 ÷ 2 = 10 tunnels - direct paths, but each new site needs a tunnel to every other site.', BLUE, 4),
			{ text: 'Cloud management: configuration, firmware and SIM / WAN alerts for every ACE', x: 745, y: 766, w: 330, h: 34, size: 11, color: '#0369A1', align: 'left' },
		],
		learnWidth: 480,
		notesWidth: 480,
		notes: [
			'Each branch (spoke) builds one encrypted VPN tunnel to the head-office USG (hub). Branches have no tunnels to each other.',
			'Branch-to-branch traffic travels spoke → hub → spoke, so the hub applies one central security policy and log to everything.',
			'IPSec is the usual choice for site-to-site tunnels; SSL VPN runs over TCP 443 and passes networks that block IPSec. Both encrypt traffic over the public internet or 4G.',
			'Pros: n branches need only n tunnels, and adding a branch touches only the hub. Cons: the hub is a single point of failure and a bandwidth bottleneck, and branch-to-branch traffic takes a longer path.',
			'AnexConnect manages every ACE router from the cloud - configuration, firmware and SIM/WAN status - as if you were on site.',
		],
		practices: [
			'Size the hub USG for the total VPN throughput of all branches and run it as an HA pair.',
			'Give each branch two WAN links (broadband + 4G) with automatic failover so its tunnel stays up.',
			'Use a unique, non-overlapping subnet per branch and send only the needed subnets through the tunnel.',
			'Use IKEv2 with AES-256 / SHA-256 for IPSec, and certificates or MFA for SSL VPN.',
		],
	});

	// 10 · Home & small office (SOHO) --------------------------------------------
	const SOHO_HOME = { id: 'home', type: 'vlan', label: 'Home LAN · VLAN 10', x: 120, y: 430, w: 880, h: 280 };
	const SOHO_GUEST = { id: 'guest', type: 'vlan', label: 'Guest · VLAN 20', x: 1030, y: 430, w: 230, h: 280 };

	library.register({
		id: 'soho-home-network',
		title: 'Home & Small Office (SOHO) Network',
		subtitle: 'ISP modem in bridge mode, an AnexGATE AG25 as firewall and router, a switch for wired devices and one Wi-Fi AP with Home and Guest SSIDs.',
		category: 'Home & SOHO',
		...LEARNING,
		tags: 'home soho small office network modem ont bridge mode wifi ssid guest vlan nas printer ag25 learning',
		zones: [SOHO_HOME, SOHO_GUEST],
		nodes: [
			device('inet', 'net-internet', 655, 145, 60, 'Internet', { labelPos: 'right' }),
			device('ont', 'net-modem', 655, 240, 100, 'ISP modem / ONT\n(bridge mode)', { labelPos: 'right' }),
			device('usg', 'ag25', 655, 350, 190, 'AnexGATE AG25\nfirewall · router · DHCP'),
			...inZone(SOHO_HOME, [
				device('sw', 'net-switch', 330, 500, 100, 'Switch', { labelPos: 'right' }),
				device('ap', 'net-ap', 800, 500, 60, 'Wi-Fi AP', { labelPos: 'left' }),
				device('pc', 'net-pc', 210, 630, 60, 'PC'),
				device('prn', 'net-printer', 330, 630, 56, 'Printer'),
				device('nas', 'net-nas', 450, 630, 50, 'NAS'),
				device('lap', 'net-laptop', 690, 630, 62, 'Laptop'),
				device('phone', 'net-smartphone', 800, 630, 30, 'Phone'),
				device('tv', 'net-iot-sensor', 910, 630, 56, 'Smart TV'),
			]),
			...inZone(SOHO_GUEST, [
				device('guests', 'net-users', 1145, 625, 72, 'Visitors'),
			]),
		],
		links: [
			{ from: 'inet', to: 'ont', type: 'internet' },
			{ from: 'ont', to: 'usg', type: 'ethernet', label: 'WAN port' },
			{ from: 'usg', to: 'sw', type: 'ethernet', label: 'LAN', style: LEFT_LEG },
			{ from: 'usg', to: 'ap', type: 'ethernet', label: 'Trunk: VLAN 10 + 20', style: RIGHT_LEG },
			{ from: 'sw', to: 'pc', type: 'ethernet', style: DOWN },
			{ from: 'sw', to: 'prn', type: 'ethernet', style: DOWN },
			{ from: 'sw', to: 'nas', type: 'ethernet', style: DOWN },
			{ from: 'ap', to: 'lap', type: 'wifi' },
			{ from: 'ap', to: 'phone', type: 'wifi', label: 'SSID "Home"' },
			{ from: 'ap', to: 'tv', type: 'wifi' },
			{ from: 'ap', to: 'guests', type: 'wifi', label: 'SSID "Guest"', labelAt: -0.2 },
		],
		learnWidth: 500,
		notesWidth: 460,
		notes: [
			'The ISP modem / ONT runs in bridge mode, so the AnexGATE AG25 gets the public IP and does all routing, NAT and firewalling - no double NAT.',
			'The AG25 is the default gateway: it hands out IP addresses (DHCP), forwards DNS and blocks unsolicited connections from the internet.',
			'Wired devices (PC, printer, NAS) plug into the switch; laptops, phones and the smart TV join the Home SSID. Both are the same trusted LAN, so everyone can print and reach the NAS.',
			'Visitors join the Guest SSID, a separate VLAN: they get internet access only and cannot see the PC, printer or NAS.',
			'Use cables for fixed devices (faster, more stable) and Wi-Fi for mobile ones; add a second AP in larger homes.',
		],
		practices: [
			'Change every default password (modem, AG25, AP, NAS) and keep firmware updated.',
			'Use WPA3 (or WPA2-AES) with a long passphrase and turn off WPS.',
			'Keep guests - and ideally smart TVs and other IoT gadgets - on their own VLAN/SSID, away from PCs and the NAS.',
			'Never port-forward the NAS or cameras to the internet; use the AG25 SSL VPN for remote access, and back up the NAS.',
		],
	});
})(typeof window !== 'undefined' ? window : this);
