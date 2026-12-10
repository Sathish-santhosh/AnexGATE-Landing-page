(function(global) {
	'use strict';

	var COMMON_PORTS = [
		{ port: '22', proto: 'TCP', name: 'SSH' },
		{ port: '53', proto: 'UDP/TCP', name: 'DNS' },
		{ port: '67/68', proto: 'UDP', name: 'DHCP' },
		{ port: '80', proto: 'TCP', name: 'HTTP' },
		{ port: '89', proto: 'IP', name: 'OSPF' },
		{ port: '161/162', proto: 'UDP', name: 'SNMP' },
		{ port: '179', proto: 'TCP', name: 'BGP' },
		{ port: '443', proto: 'TCP', name: 'HTTPS' },
		{ port: '500/4500', proto: 'UDP', name: 'IPsec VPN' },
		{ port: '3306', proto: 'TCP', name: 'MySQL' },
		{ port: '5432', proto: 'TCP', name: 'PostgreSQL' },
		{ port: '6379', proto: 'TCP', name: 'Redis' }
	];

	var TOPOLOGY_PRESETS = {
		campus: 'Internet -> Edge Firewall -> Core Switch\nCore Switch -> VLAN 10 Admin, VLAN 20 Lab PCs, Wi-Fi APs\nCore Switch -> Campus Server -> Local DB',
		cloud: 'Users -> CloudFront CDN -> WAF + ALB -> Web 1, Web 2 -> Primary DB',
		vpn: 'Branch LAN -> Branch Router -> IPsec Tunnel -> HQ Firewall -> Core Switch -> Internal Apps',
		microservices: 'API Gateway -> Auth Service, Order Service, Payment Service\nOrder Service -> Kafka Queue -> Worker\nPayment Service -> Postgres DB'
	};

	function ipToInt(octets) {
		return (((octets[0] << 24) >>> 0) + ((octets[1] << 16) >>> 0) + ((octets[2] << 8) >>> 0) + (octets[3] >>> 0)) >>> 0;
	}

	function intToIp(num) {
		return [
			(num >>> 24) & 255,
			(num >>> 16) & 255,
			(num >>> 8) & 255,
			num & 255
		].join('.');
	}

	function parseCidr(input) {
		var raw = String(input || '').trim();
		var m = raw.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
		if (!m) {
			return { error: 'Use valid IPv4 CIDR format, e.g. 192.168.10.0/24' };
		}
		var octets = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
		var prefix = Number(m[5]);
		if (octets.some(function(o) { return o < 0 || o > 255; }) || prefix < 0 || prefix > 32) {
			return { error: 'Octets must be 0-255 and prefix must be /0 to /32' };
		}
		var ipInt = ipToInt(octets);
		var maskInt = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
		var networkInt = (ipInt & maskInt) >>> 0;
		var wildcardInt = (~maskInt) >>> 0;
		var broadcastInt = (networkInt | wildcardInt) >>> 0;
		var total = Math.pow(2, 32 - prefix);

		var usableCount = 0;
		var firstHost = intToIp(networkInt);
		var lastHost = intToIp(broadcastInt);
		if (prefix === 32) {
			usableCount = 1;
		} else if (prefix === 31) {
			usableCount = 2;
		} else {
			usableCount = Math.max(0, total - 2);
			firstHost = intToIp((networkInt + 1) >>> 0);
			lastHost = intToIp((broadcastInt - 1) >>> 0);
		}

		return {
			cidr: intToIp(networkInt) + '/' + prefix,
			network: intToIp(networkInt),
			broadcast: intToIp(broadcastInt),
			mask: intToIp(maskInt),
			wildcard: intToIp(wildcardInt),
			firstHost: firstHost,
			lastHost: lastHost,
			usableHosts: usableCount.toLocaleString()
		};
	}

	function getTierColor(name) {
		var lower = name.toLowerCase();
		if (/firewall|waf|ddos|ids|sec|auth/.test(lower)) return '#E11D48';
		if (/db|database|sql|redis|storage|cache/.test(lower)) return '#059669';
		if (/router|gateway|bgp|ospf|wan|vpn|tunnel/.test(lower)) return '#7C3AED';
		if (/switch|vlan|pc|client|user|branch|wifi|ap/.test(lower)) return '#0284C7';
		return '#0A9CFF';
	}

	function parseTopologyText(text) {
		var lines = String(text || '')
			.split(/\r?\n/)
			.map(function(l) { return l.trim(); })
			.filter(Boolean);

		var nodesMap = Object.create(null);
		var edges = [];
		var order = [];

		function ensureNode(label, colHint) {
			var clean = label.trim();
			if (!clean) return null;
			if (!nodesMap[clean]) {
				nodesMap[clean] = {
					id: 'n_' + order.length,
					label: clean,
					col: colHint,
					color: getTierColor(clean)
				};
				order.push(clean);
			} else if (colHint > nodesMap[clean].col) {
				nodesMap[clean].col = colHint;
			}
			return clean;
		}

		lines.forEach(function(line) {
			var stages = line.split(/\s*->\s*/).filter(Boolean);
			for (var s = 0; s < stages.length; s++) {
				var group = stages[s].split(/\s*,\s*/).map(function(x) { return x.trim(); }).filter(Boolean);
				group.forEach(function(name) { ensureNode(name, s); });
				if (s > 0) {
					var prevGroup = stages[s - 1].split(/\s*,\s*/).map(function(x) { return x.trim(); }).filter(Boolean);
					prevGroup.forEach(function(src) {
						group.forEach(function(dst) {
							if (src !== dst) {
								edges.push({ from: src, to: dst });
							}
						});
					});
				}
			}
		});

		// Assign row positions per column
		var cols = Object.create(null);
		order.forEach(function(name) {
			var n = nodesMap[name];
			if (!cols[n.col]) cols[n.col] = [];
			cols[n.col].push(n);
		});

		var colKeys = Object.keys(cols).map(Number).sort(function(a, b) { return a - b; });
		var maxRows = 1;
		colKeys.forEach(function(c) {
			if (cols[c].length > maxRows) maxRows = cols[c].length;
		});

		var colSpacing = 220;
		var rowSpacing = 110;
		var startX = 70;
		var startY = 80;
		var canvasHeight = maxRows * rowSpacing;

		var positionedNodes = [];
		colKeys.forEach(function(c) {
			var list = cols[c];
			var colHeight = list.length * rowSpacing;
			var offsetY = startY + Math.max(0, (canvasHeight - colHeight) / 2);
			list.forEach(function(n, idx) {
				n.x = startX + c * colSpacing;
				n.y = offsetY + idx * rowSpacing;
				n.w = 150;
				n.h = 62;
				positionedNodes.push(n);
			});
		});

		return { nodes: positionedNodes, edges: edges };
	}

	global.AnexNetLab = {
		COMMON_PORTS: COMMON_PORTS,
		TOPOLOGY_PRESETS: TOPOLOGY_PRESETS,
		parseCidr: parseCidr,
		parseTopologyText: parseTopologyText
	};
})(window);
