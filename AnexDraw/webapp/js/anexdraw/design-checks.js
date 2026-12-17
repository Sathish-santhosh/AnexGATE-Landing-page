/**
 * Design checks: best-practice rules evaluated against a plain snapshot of
 * the diagram (nodes, edges). Rules are small objects registered on the
 * checker, so new checks can be added without touching existing ones.
 */
(function (global) {
	'use strict';

	const AnexDraw = global.AnexDraw;

	const VPN_LINKS = new Set(['ssl-vpn', 'ipsec-vpn', 'secure-transmission', 'console']);
	const WAN_ITEMS = new Set(['net-internet', 'net-isp', 'net-sim', 'net-modem']);
	const WAN_LINKS = new Set(['internet', 'cellular']);
	const RECORDERS = new Set(['net-nvr', 'net-cctv', 'net-dome-camera']);
	const SEVERITY_ORDER = { critical: 0, warning: 1, info: 2 };

	/** Builds a model-independent snapshot from an mxGraph instance. */
	function snapshotGraph(graph, catalog) {
		const model = graph.getModel();
		const nodes = [];
		const edges = [];

		Object.values(model.cells || {}).forEach((cell) => {
			const style = cell.style || '';

			if (cell.edge) {
				const resolved = catalog.resolveStyle(style, true);
				edges.push({
					id: cell.id,
					linkId: resolved ? resolved.entry.id : null,
					source: cell.source ? cell.source.id : null,
					target: cell.target ? cell.target.id : null,
				});
			} else if (cell.vertex) {
				const resolved = catalog.resolveStyle(style, false);

				if (resolved && resolved.type === 'item') {
					nodes.push({
						id: cell.id,
						itemId: resolved.entry.id,
						family: resolved.entry.family,
						label: graph.convertValueToString(cell) || resolved.entry.name,
					});
				}
			}
		});

		return { nodes, edges };
	}

	function plainText(label) {
		return String(label || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
	}

	class DesignChecker {
		constructor(catalog) {
			this.catalog = catalog;
			this.rules = [];
		}

		addRule(rule) {
			this.rules.push(rule);

			return this;
		}

		run(snapshot) {
			const byId = new Map(snapshot.nodes.map((node) => [node.id, node]));
			const context = {
				snapshot,
				byId,
				catalog: this.catalog,
				name: (node) => plainText(node.label) || this.catalog.getItem(node.itemId).name,
				edgesOf: (nodeId) => snapshot.edges.filter((edge) => edge.source === nodeId || edge.target === nodeId),
				peer: (edge, nodeId) => byId.get(edge.source === nodeId ? edge.target : edge.source) || null,
			};

			return this.rules
				.flatMap((rule) => rule.check(context).map((finding) => ({ ruleId: rule.id, severity: rule.severity, title: rule.title, ...finding })))
				.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);
		}
	}

	const DEFAULT_RULES = [
		{
			id: 'exposed-recorder',
			severity: 'critical',
			title: 'Camera / recorder exposed to the internet',
			check(ctx) {
				return ctx.snapshot.nodes.filter((node) => RECORDERS.has(node.itemId)).flatMap((node) => ctx.edgesOf(node.id)
					.filter((edge) => !VPN_LINKS.has(edge.linkId))
					.map((edge) => ({ edge, peer: ctx.peer(edge, node.id) }))
					.filter(({ peer }) => peer && WAN_ITEMS.has(peer.itemId))
					.map(({ edge }) => ({
						message: ctx.name(node) + ' connects straight to the internet. Route video through the ACE/USG and a VPN tunnel instead.',
						cellIds: [node.id, edge.id],
					})));
			},
		},
		{
			id: 'unencrypted-site-link',
			severity: 'warning',
			title: 'Branch to HO link is not encrypted',
			check(ctx) {
				return ctx.snapshot.edges.filter((edge) => !VPN_LINKS.has(edge.linkId)).flatMap((edge) => {
					const a = ctx.byId.get(edge.source);
					const b = ctx.byId.get(edge.target);
					const families = new Set([a && a.family, b && b.family]);

					return families.has('anexgate-ace') && (families.has('anexgate-usg') || families.has('anexgate-edge'))
						? [{ message: ctx.name(a) + ' ↔ ' + ctx.name(b) + ': use an SSL or IPSec VPN tunnel between sites.', cellIds: [edge.id] }]
						: [];
				});
			},
		},
		{
			id: 'single-wan',
			severity: 'warning',
			title: 'Branch router without WAN failover',
			check(ctx) {
				return ctx.snapshot.nodes.filter((node) => node.family === 'anexgate-ace').flatMap((node) => {
					const edges = ctx.edgesOf(node.id);

					if (edges.length === 0) {
						return [];
					}

					const wanPaths = edges.filter((edge) => {
						const peer = ctx.peer(edge, node.id);

						return WAN_LINKS.has(edge.linkId) || (peer && WAN_ITEMS.has(peer.itemId));
					}).length;

					return wanPaths >= 2 ? [] : [{
						message: ctx.name(node) + ' shows ' + (wanPaths === 0 ? 'no' : 'only one') + ' WAN path. Add a second ISP or SIM so SD-WAN can fail over.',
						cellIds: [node.id],
					}];
				});
			},
		},
		{
			id: 'hub-without-ha',
			severity: 'info',
			title: 'VPN hub without high availability',
			check(ctx) {
				const hasHa = ctx.snapshot.edges.some((edge) => edge.linkId === 'ha');

				return hasHa ? [] : ctx.snapshot.nodes
					.filter((node) => (node.family === 'anexgate-usg' && node.itemId !== 'awp') || node.family === 'anexgate-edge')
					.filter((node) => ctx.edgesOf(node.id).filter((edge) => edge.linkId === 'ssl-vpn' || edge.linkId === 'ipsec-vpn').length >= 2)
					.map((node) => ({
						message: ctx.name(node) + ' terminates several VPN tunnels. Consider an Active-Passive HA pair so branches stay connected.',
						cellIds: [node.id],
					}));
			},
		},
		{
			id: 'guest-wifi-auth',
			severity: 'info',
			title: 'Wi-Fi without user authentication',
			check(ctx) {
				const nodes = ctx.snapshot.nodes;
				const aps = nodes.filter((node) => node.itemId === 'net-ap');
				const hasAuth = nodes.some((node) => node.itemId === 'awp' || node.itemId === 'anexspot');

				return aps.length === 0 || hasAuth ? [] : [{
					message: 'Add an AnexGATE AWP or AnexSPOT so Wi-Fi users are authenticated (OTP / SSO / voucher) and logged.',
					cellIds: aps.map((node) => node.id),
				}];
			},
		},
	];

	DesignChecker.snapshotGraph = snapshotGraph;

	AnexDraw.DesignChecker = DesignChecker;
	AnexDraw.designChecker = AnexDraw.designChecker || DEFAULT_RULES.reduce((checker, rule) => checker.addRule(rule), new DesignChecker(AnexDraw.catalog));
})(typeof window !== 'undefined' ? window : this);
