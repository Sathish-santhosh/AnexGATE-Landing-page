/**
 * AnexDraw blueprints: declarative templates turned into draw.io
 * (mxGraphModel) XML.
 *
 * - BlueprintLibrary stores blueprints, their collections (AnexGATE
 *   solutions, network learning, flowcharts, protocol flows) and the
 *   renderer registered for each blueprint type.
 * - BaseRenderer holds the shared XML building blocks (title, notes,
 *   best practices); NetworkRenderer draws zone/device/link networks from
 *   catalog items so every device stays clickable for details.
 * - blueprint-renderers.js adds the flow, sequence and layers renderers;
 *   blueprint content lives in the blueprints-*.js data files (open/closed:
 *   new templates never touch this file).
 *
 * This file also holds the original AnexGATE reference designs rebuilt from
 * the datasheets and case studies.
 */
(function (global) {
	'use strict';

	const AnexDraw = global.AnexDraw;
	const { escapeHtml } = AnexDraw.util;

	// ------------------------------------------------------------- builder

	function xmlAttr(value) {
		return String(value == null ? '' : value)
			.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '&#10;');
	}

	function htmlLabel(text) {
		return escapeHtml(text).replace(/\n/g, '<br>');
	}

	const LABEL_POSITIONS = {
		left: 'labelPosition=left;verticalLabelPosition=middle;align=right;verticalAlign=middle;spacingRight=4;',
		right: 'labelPosition=right;verticalLabelPosition=middle;align=left;verticalAlign=middle;spacingLeft=4;',
		top: 'verticalLabelPosition=top;verticalAlign=bottom;',
	};

	function dashCss(link) {
		if (!link.dash) {
			return 'solid';
		}

		return Number(link.dash.split(' ')[0]) <= 2 ? 'dotted' : 'dashed';
	}

	const BLUEPRINT_DEFAULTS = {
		type: 'network',
		collection: 'anexgate',
		isNew: false,
		zones: [],
		nodes: [],
		links: [],
		texts: [],
		notes: [],
		practices: [],
		steps: [],
		arrows: [],
		lanes: [],
		actors: [],
		messages: [],
		columns: [],
		rows: [],
		tags: '',
	};

	class BlueprintLibrary {
		constructor(catalog, shapes) {
			this.catalog = catalog;
			this.shapes = shapes;
			this.blueprints = new Map();
			this.renderers = new Map();
			this.collections = new Map();
		}

		/** Registers the renderer class used for blueprints of the given type. */
		registerRenderer(type, Renderer) {
			this.renderers.set(type, Renderer);

			return this;
		}

		defineCollection(collection) {
			if (!collection || !collection.id || !collection.title) {
				throw new Error('[AnexDraw.Blueprints] a collection needs id and title');
			}

			this.collections.set(collection.id, { order: 100, description: '', ...collection });

			return this;
		}

		register(blueprint) {
			if (!blueprint || !blueprint.id || !blueprint.title) {
				throw new Error('[AnexDraw.Blueprints] blueprint needs id and title');
			}

			if (this.blueprints.has(blueprint.id)) {
				throw new Error('[AnexDraw.Blueprints] duplicate blueprint id "' + blueprint.id + '"');
			}

			this.blueprints.set(blueprint.id, Object.freeze({ ...BLUEPRINT_DEFAULTS, category: blueprint.category || 'General', ...blueprint }));

			return this;
		}

		/** All blueprints, optionally filtered: list({ collection: 'flow' }), list({ isNew: true }). */
		list(filter) {
			const all = [...this.blueprints.values()];

			if (!filter) {
				return all;
			}

			return all.filter((bp) => (filter.collection == null || bp.collection === filter.collection) &&
				(filter.isNew == null || Boolean(bp.isNew) === filter.isNew));
		}

		/** Collections in display order, each with its blueprint count. */
		listCollections() {
			return [...this.collections.values()]
				.sort((a, b) => a.order - b.order)
				.map((collection) => ({ ...collection, count: this.list({ collection: collection.id }).length }));
		}

		get(id) {
			return this.blueprints.get(id) || null;
		}

		/** Items (with counts) used by a blueprint - handy for a bill of materials. */
		billOfMaterials(id) {
			const bp = this.get(id);
			const counts = new Map();
			const refs = bp ? bp.nodes.concat(bp.steps || [], bp.actors || []).filter((node) => node.item) : [];

			refs.forEach((node) => counts.set(node.item, (counts.get(node.item) || 0) + 1));

			return [...counts.entries()].map(([itemId, count]) => ({ item: this.catalog.getItem(itemId), count })).filter((row) => row.item);
		}

		toXml(id) {
			const bp = this.get(id);

			if (!bp) {
				throw new Error('[AnexDraw.Blueprints] unknown blueprint "' + id + '"');
			}

			const Renderer = this.renderers.get(bp.type);

			if (!Renderer) {
				throw new Error('[AnexDraw.Blueprints] no renderer for blueprint type "' + bp.type + '" (' + id + ')');
			}

			return new Renderer(this.catalog, this.shapes, bp).render();
		}
	}

	/**
	 * Shared XML building blocks for every blueprint renderer: cells, bounds
	 * tracking, the title block and the "How it works" / "Best practices"
	 * notes. Subclasses implement renderBody().
	 */
	class BaseRenderer {
		constructor(catalog, shapes, bp) {
			this.catalog = catalog;
			this.shapes = shapes;
			this.bp = bp;
			this.cells = [];
			this.bounds = { maxX: 0, maxY: 0 };
		}

		cellId(kind, id) {
			return kind + '-' + id;
		}

		/** Absolute position of a zone (zones may be nested). */
		zoneOrigin(zoneId) {
			let x = 0;
			let y = 0;
			let zone = this.zoneById.get(zoneId);

			while (zone) {
				x += zone.x;
				y += zone.y;
				zone = zone.parent ? this.zoneById.get(zone.parent) : null;
			}

			return { x, y };
		}

		track(x, y, w, h) {
			this.bounds.maxX = Math.max(this.bounds.maxX, x + w);
			this.bounds.maxY = Math.max(this.bounds.maxY, y + h);
		}

		vertex(id, value, style, parent, x, y, w, h) {
			this.cells.push('<mxCell id="' + xmlAttr(id) + '" value="' + xmlAttr(value) + '" style="' + xmlAttr(style) +
				'" vertex="1" parent="' + xmlAttr(parent) + '"><mxGeometry x="' + Math.round(x) + '" y="' + Math.round(y) + '" width="' + Math.round(w) + '" height="' + Math.round(h) + '" as="geometry"/></mxCell>');
		}

		/**
		 * Edge between cells (source/target ids) or free points
		 * (sourcePoint/targetPoint [x, y]), with optional waypoints.
		 */
		edge(id, value, style, options) {
			const o = options || {};
			const point = (p, as) => '<mxPoint x="' + Math.round(p[0]) + '" y="' + Math.round(p[1]) + '"' + (as ? ' as="' + as + '"' : '') + '/>';
			const terminals = (o.source ? ' source="' + xmlAttr(o.source) + '"' : '') + (o.target ? ' target="' + xmlAttr(o.target) + '"' : '');
			const inner = (o.sourcePoint ? point(o.sourcePoint, 'sourcePoint') : '') + (o.targetPoint ? point(o.targetPoint, 'targetPoint') : '') +
				(o.points && o.points.length ? '<Array as="points">' + o.points.map((p) => point(p)).join('') + '</Array>' : '');

			this.cells.push('<mxCell id="' + xmlAttr(id) + '" value="' + xmlAttr(value) + '" style="' + xmlAttr(style) + '" edge="1" parent="1"' + terminals +
				'><mxGeometry' + (o.labelAt != null ? ' x="' + o.labelAt + '"' : '') + ' relative="1" as="geometry">' + inner + '</mxGeometry></mxCell>');
		}

		/** Estimated height of a notes box for the given bullet lines. */
		notesHeight(lines, width) {
			return 34 + Math.ceil(lines.reduce((sum, line) => sum + Math.ceil(line.length / (width / 6.2)), 0) * 16);
		}

		notesBox(id, heading, color, fill, stroke, lines, x, y, width, extraStyle) {
			const items = lines.map((line) => '<li style="margin-bottom:3px">' + escapeHtml(line) + '</li>').join('');
			const height = this.notesHeight(lines, width);

			this.vertex(id, '<div style="font-size:11px;line-height:1.45;color:#0F172A"><b style="color:' + color + '">' + escapeHtml(heading) + '</b>' +
				'<ul style="margin:4px 0 0 0;padding-left:16px">' + items + '</ul></div>',
			'rounded=1;arcSize=4;whiteSpace=wrap;html=1;fillColor=' + fill + ';strokeColor=' + stroke + ';align=left;verticalAlign=top;spacingLeft=10;spacingTop=4;spacingRight=8;' + (extraStyle || ''),
			'1', x, y, width, height);

			return height;
		}

		/**
		 * Footer row under the diagram: optional extra box (e.g. legend), then
		 * "How it works" (learning notes) and "Best practices".
		 */
		renderFooter(startX, y, leading) {
			const bp = this.bp;
			let x = startX;

			if (leading) {
				x += leading.width + 20;
			}

			if (bp.notes.length > 0) {
				const width = bp.learnWidth || 440;
				this.notesBox('notes', bp.notesTitle || 'How it works', '#0369A1', '#F0F9FF', '#7DD3FC', bp.notes, x, y, width, 'anexNote=notes;');
				x += width + 20;
			}

			if (bp.practices.length > 0) {
				const at = bp.notesAt || [x, y];
				this.notesBox('practices', 'Best practices', '#B45309', '#FFFBEB', '#FCD34D', bp.practices, at[0], at[1], bp.notesWidth || 520, 'anexNote=practices;');
			}
		}

		/** Wraps the collected cells into an mxGraphModel document. */
		model() {
			return '<mxGraphModel dx="1200" dy="800" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="0" ' +
				'pageScale="1" pageWidth="1169" pageHeight="827" math="0" shadow="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>' +
				this.cells.join('') + '</root></mxGraphModel>';
		}

		render() {
			this.renderTitle();
			this.renderBody();

			return this.model();
		}

		renderTitle() {
			const bp = this.bp;
			const source = bp.source ? '<br><span style="font-size:11px;color:#0284C7">Source: ' + escapeHtml(bp.source.title) + '</span>' : '';
			const value = '<b style="font-size:20px;color:#0F172A">' + escapeHtml(bp.title) + '</b><br><span style="font-size:12px;color:#475569">' +
				escapeHtml(bp.subtitle || '') + '</span>' + source;

			this.vertex('title', value, 'text;html=1;align=left;verticalAlign=top;whiteSpace=wrap;spacing=0;', '1', 40, 16, bp.titleWidth || 1000, 64);
		}
	}

	/** Zones, catalog devices and typed links - the AnexGATE network diagrams. */
	class NetworkRenderer extends BaseRenderer {
		constructor(catalog, shapes, bp) {
			super(catalog, shapes, bp);
			this.zoneById = new Map(bp.zones.map((zone) => [zone.id, zone]));
			this.nodeIds = new Set(bp.nodes.map((node) => node.id));
			this.grid = { x0: 60, y0: 120, dx: 160, dy: 140, ...(bp.grid || {}) };
		}

		/** Node position: explicit x/y, or grid col/row (relative to its zone when it has one). */
		nodePosition(node) {
			if (node.x != null && node.y != null) {
				return { x: node.x, y: node.y };
			}

			const x0 = node.zone ? 30 : this.grid.x0;
			const y0 = node.zone ? 40 : this.grid.y0;

			return { x: x0 + (node.col || 0) * this.grid.dx, y: y0 + (node.row || 0) * this.grid.dy };
		}

		renderZones() {
			this.bp.zones.forEach((zone) => {
				const type = this.catalog.getZone(zone.type);

				if (!type) {
					throw new Error('[AnexDraw.Blueprints] unknown zone type "' + zone.type + '" in ' + this.bp.id);
				}

				const origin = this.zoneOrigin(zone.id);
				const parent = zone.parent ? this.cellId('z', zone.parent) : '1';

				this.vertex(this.cellId('z', zone.id), htmlLabel(zone.label || type.name), this.shapes.zoneStyle(type), parent, zone.x, zone.y, zone.w, zone.h);
				this.track(origin.x, origin.y, zone.w, zone.h);
			});
		}

		renderNodes(inZones) {
			this.bp.nodes.filter((node) => Boolean(node.zone) === inZones).forEach((node) => {
				const item = this.catalog.getItem(node.item);

				if (!item) {
					throw new Error('[AnexDraw.Blueprints] unknown item "' + node.item + '" in ' + this.bp.id);
				}

				const size = this.shapes.sizeFor(item, node.view, node.w, node.h);
				const style = this.shapes.vertexStyle(item, node.view) + (LABEL_POSITIONS[node.labelPos] || '');
				const value = htmlLabel(this.shapes.vertexValue(item, node.label));
				const parent = node.zone ? this.cellId('z', node.zone) : '1';
				const origin = node.zone ? this.zoneOrigin(node.zone) : { x: 0, y: 0 };
				const at = this.nodePosition(node);

				this.vertex(this.cellId('n', node.id), value, style, parent, at.x, at.y, size.w, size.h);
				this.track(origin.x + at.x, origin.y + at.y, size.w, size.h + 16);
			});
		}

		endpoint(ref) {
			if (this.zoneById.has(ref) && !this.nodeIds.has(ref)) {
				return this.cellId('z', ref);
			}

			if (!this.nodeIds.has(ref)) {
				throw new Error('[AnexDraw.Blueprints] unknown link endpoint "' + ref + '" in ' + this.bp.id);
			}

			return this.cellId('n', ref);
		}

		renderLinks() {
			this.bp.links.forEach((link, index) => {
				const type = this.catalog.getLink(link.type);

				if (!type) {
					throw new Error('[AnexDraw.Blueprints] unknown link type "' + link.type + '" in ' + this.bp.id);
				}

				const points = (link.points || []).map(([x, y]) => '<mxPoint x="' + x + '" y="' + y + '"/>').join('');
				const labelAt = link.labelAt != null ? ' x="' + link.labelAt + '"' : '';

				this.cells.push('<mxCell id="' + this.cellId('e', index) + '" value="' + xmlAttr(htmlLabel(link.label || '')) + '" style="' +
					xmlAttr(this.shapes.edgeStyle(type) + (link.style || '')) + '" edge="1" parent="1" source="' + this.endpoint(link.from) +
					'" target="' + this.endpoint(link.to) + '"><mxGeometry' + labelAt + ' relative="1" as="geometry">' +
					(points ? '<Array as="points">' + points + '</Array>' : '') + '</mxGeometry></mxCell>');
			});
		}

		renderTexts() {
			this.bp.texts.forEach((text, index) => {
				this.vertex(this.cellId('t', index), htmlLabel(text.text), this.shapes.textStyle(text), '1', text.x, text.y, text.w, text.h || 30);
				this.track(text.x, text.y, text.w, text.h || 30);
			});
		}

		renderLegendAndPractices() {
			const bp = this.bp;
			const used = [...new Set(bp.links.map((link) => link.type))].map((id) => this.catalog.getLink(id));
			const legendAt = bp.legendAt || [40, this.bounds.maxY + 30];
			const rows = used.map((link) => '<div><span style="display:inline-block;width:34px;margin-right:8px;vertical-align:middle;border-top:' +
				Math.min(3, Math.max(2, link.width)) + 'px ' + dashCss(link) + ' ' + link.color + '"></span>' + escapeHtml(link.name) + '</div>').join('');

			if (used.length > 0) {
				this.vertex('legend', '<div style="font-size:11px;line-height:20px;color:#0F172A"><b>Legend</b>' + rows + '</div>',
					'rounded=1;arcSize=6;whiteSpace=wrap;html=1;fillColor=#FFFFFF;strokeColor=#CBD5E1;align=left;verticalAlign=top;spacingLeft=10;spacingTop=4;',
					'1', legendAt[0], legendAt[1], 230, 30 + 20 * used.length);
			}

			this.renderFooter(legendAt[0], legendAt[1], used.length > 0 ? { width: 230 } : null);
		}

		renderBody() {
			this.renderZones();
			this.renderNodes(true);
			this.renderLinks();
			this.renderNodes(false);
			this.renderTexts();
			this.renderLegendAndPractices();
		}
	}

	AnexDraw.BlueprintLibrary = BlueprintLibrary;
	AnexDraw.BlueprintRenderers = { Base: BaseRenderer, Network: NetworkRenderer, xmlAttr, htmlLabel };
	AnexDraw.blueprints = AnexDraw.blueprints || new BlueprintLibrary(AnexDraw.catalog, AnexDraw.shapes);
	AnexDraw.blueprints
		.registerRenderer('network', NetworkRenderer)
		.defineCollection({ id: 'anexgate', title: 'AnexGATE solutions', order: 10, description: 'Reference designs from AnexGATE datasheets, case studies and industry solutions.' })
		.defineCollection({ id: 'learning', title: 'Network learning', order: 20, description: 'Topologies and concepts every network engineer should know - with notes for learners.' })
		.defineCollection({ id: 'flow', title: 'Flowcharts', order: 30, description: 'Network operations, security and troubleshooting processes.' })
		.defineCollection({ id: 'sequence', title: 'Protocol flows', order: 40, description: 'Step-by-step message sequences of common network protocols.' });

	// ------------------------------------------------------------ blueprints

	const library = AnexDraw.blueprints;

	/** Branch with an ACE router, dual WAN and two LAN devices (used by several case studies). */
	function aceBranch(prefix, label, x, y, options) {
		const o = { ace: 'ace-advanced-pro', aceWidth: 100, devices: [['net-cctv', 'Camera (DVR)'], ['net-pc', 'PC']], w: 320, h: 260, wan: true, ...options };
		const zone = { id: prefix, type: 'branch', label, x, y, w: o.w, h: o.h };
		const nodes = [{ id: prefix + '-ace', item: o.ace, zone: prefix, x: 40, y: 40, w: o.aceWidth, label: 'AnexGATE ACE' }];
		const links = [];

		if (o.wan) {
			nodes.push({ id: prefix + '-sim', item: 'net-sim', zone: prefix, x: 186, y: 42, w: 30, label: 'SIM' });
			nodes.push({ id: prefix + '-isp', item: 'net-isp', zone: prefix, x: 252, y: 36, w: 34, label: 'ISP' });
			links.push({ from: prefix + '-sim', to: prefix + '-ace', type: 'cellular' }, { from: prefix + '-isp', to: prefix + '-ace', type: 'internet', style: 'exitX=0;exitY=0.75;' });
		}

		o.devices.forEach(([item, deviceLabel], index) => {
			nodes.push({ id: prefix + '-d' + index, item, zone: prefix, x: 30 + index * 120, y: o.h - 84, w: 56, label: deviceLabel });
			links.push({ from: prefix + '-ace', to: prefix + '-d' + index, type: 'ethernet' });
		});

		return { zone, nodes, links };
	}

	function merge(parts) {
		return parts.reduce((all, part) => ({
			zones: all.zones.concat(part.zone ? [part.zone] : part.zones || []),
			nodes: all.nodes.concat(part.nodes || []),
			links: all.links.concat(part.links || []),
		}), { zones: [], nodes: [], links: [] });
	}

	// 1 · Specs Makers - Solution 1 ------------------------------------------------
	library.register({
		id: 'branch-ho-ssl-vpn',
		title: 'Branch to Head Office over SSL VPN',
		subtitle: 'Branch cameras (DVR) and PCs reach HO servers through an encrypted SSL VPN tunnel terminated on the AnexGATE USG.',
		category: 'Branch & HO',
		industries: ['Retail', 'Finance', 'Enterprise'],
		source: { title: "Specs Makers · Tailored Network Security Solutions (Solution 1)", datasheet: "AnexGATE's Tailored Network Security Solutions for Specs Markers.pdf" },
		tags: 'ssl vpn branch head office ho usg ace cctv dvr',
		zones: [
			{ id: 'br1', type: 'branch', label: 'Branch 1', x: 40, y: 110, w: 300, h: 330 },
			{ id: 'ho', type: 'ho', label: 'Head Office (HO)', x: 780, y: 110, w: 400, h: 330 },
		],
		nodes: [
			{ id: 'ace', item: 'ace-advanced-pro', zone: 'br1', x: 95, y: 40, w: 110, label: 'AnexGATE ACE' },
			{ id: 'cam', item: 'net-cctv', zone: 'br1', x: 40, y: 230, w: 64, label: 'Camera (DVR)' },
			{ id: 'pc', item: 'net-pc', zone: 'br1', x: 196, y: 226, w: 64, label: 'PC' },
			{ id: 'inet', item: 'net-internet', x: 500, y: 180, w: 120, label: 'Internet' },
			{ id: 'usg', item: 'ag500', zone: 'ho', x: 100, y: 50, w: 200, label: 'AnexGATE USG' },
			{ id: 'mon', item: 'net-monitoring', zone: 'ho', x: 24, y: 200, w: 84, label: 'Monitoring Server' },
			{ id: 'ad', item: 'net-server', zone: 'ho', x: 175, y: 190, w: 50, label: 'AD Server' },
			{ id: 'erp', item: 'net-app-server', zone: 'ho', x: 300, y: 196, w: 58, label: 'ERP / SAP' },
		],
		links: [
			{ from: 'ace', to: 'inet', type: 'ssl-vpn', label: 'SSL VPN Tunnel' },
			{ from: 'inet', to: 'usg', type: 'ssl-vpn', label: 'SSL VPN Tunnel' },
			{ from: 'ace', to: 'cam', type: 'ethernet' },
			{ from: 'ace', to: 'pc', type: 'ethernet' },
			{ from: 'usg', to: 'mon', type: 'ethernet' },
			{ from: 'usg', to: 'ad', type: 'ethernet' },
			{ from: 'usg', to: 'erp', type: 'ethernet' },
		],
		practices: [
			'Encrypt all branch-to-HO traffic in the SSL VPN tunnel (AES-256) - never expose DVR or ERP ports to the internet.',
			'Segment the HO LAN (servers, monitoring, users) and authenticate users by ID/password before they reach critical resources.',
			'Stream branch camera feeds only to the HO monitoring server over the tunnel.',
		],
	});

	// 2 · Centralized NMS (Specs Makers 2/3, NBFC, Dark Kitchen, Restaurants) -----------
	library.register({
		id: 'central-nms-multibranch',
		title: 'Multi-Branch Network with AnexHUB + AnexSHIELD',
		subtitle: 'Branches connect to the HO USG over SSL VPN tunnels while console links feed the AnexHUB / AnexSHIELD NMS console.',
		category: 'Branch & HO',
		industries: ['Finance / NBFC', 'Retail', 'Restaurants', 'Dark kitchens'],
		source: { title: 'NBFC, Dark Kitchen, Restaurant & Specs Makers case studies', datasheet: 'One Pager - NBFC case study.pdf' },
		tags: 'nms anexhub anexshield multi branch nbfc dark kitchen restaurant ssl vpn console',
		...merge([
			{
				zone: { id: 'ho', type: 'ho', label: 'HO', x: 390, y: 100, w: 380, h: 280 },
				nodes: [
					{ id: 'mon', item: 'net-monitoring', zone: 'ho', x: 36, y: 40, w: 84, label: 'Monitoring Server' },
					{ id: 'hopc', item: 'net-pc', zone: 'ho', x: 262, y: 40, w: 64, label: 'PC' },
					{ id: 'erp', item: 'net-server-rack', zone: 'ho', x: 60, y: 122, w: 46, label: 'ERP / SAP' },
					{ id: 'ad', item: 'net-server', zone: 'ho', x: 270, y: 122, w: 50, label: 'AD Server' },
					{ id: 'usg', item: 'ag1000', zone: 'ho', x: 80, y: 214, w: 220, label: 'AnexGATE USG' },
				],
			},
			aceBranch('b1', 'Branch 1', 60, 700),
			aceBranch('b2', 'Branch 2', 430, 700),
			aceBranch('b3', 'Branch 3', 800, 700),
			{
				nodes: [
					{ id: 'inet', item: 'net-internet', x: 505, y: 455, w: 150, label: '' },
					{ id: 'nms', item: 'anex-nms', x: 900, y: 360, w: 230 },
				],
				links: ['b1', 'b2', 'b3'].flatMap((b) => [
					{ from: b + '-ace', to: 'usg', type: 'ssl-vpn', label: 'SSL VPN Tunnel', labelAt: -0.55 },
					{ from: b + '-ace', to: 'nms', type: 'console', label: 'Console Links', labelAt: -0.5 },
				]),
			},
		]),
		legendAt: [40, 110],
		notesAt: [40, 330],
		notesWidth: 320,
		practices: [
			'Give every branch two WAN paths (broadband + 4G SIM) with automatic failover.',
			'Use AnexHUB for zero-touch deployment, central configuration and real-time health of all branches.',
			'Enforce one web-filtering and threat policy everywhere with AnexSHIELD.',
			'Log all branch activity centrally for RBI / audit compliance.',
		],
	});

	// 3 · ATM / Jewellery e-surveillance ---------------------------------------------
	function atmSite(prefix, label, y) {
		return {
			zone: { id: prefix, type: 'site', label, x: 40, y, w: 340, h: 200 },
			nodes: [
				{ id: prefix + '-cam', item: 'net-dome-camera', zone: prefix, x: 24, y: 40, w: 50, label: 'AHD Camera' },
				{ id: prefix + '-atm', item: 'net-atm', zone: prefix, x: 30, y: 110, w: 40, label: 'ATM' },
				{ id: prefix + '-dvr', item: 'net-nvr', zone: prefix, x: 120, y: 54, w: 80, label: 'AHD DVR' },
				{ id: prefix + '-ace', item: 'ace-classic-pro-od', zone: prefix, x: 250, y: 50, w: 62, label: 'AnexGATE ACE' },
			],
			links: [
				{ from: prefix + '-cam', to: prefix + '-dvr', type: 'ethernet' },
				{ from: prefix + '-dvr', to: prefix + '-ace', type: 'ethernet' },
				{ from: prefix + '-atm', to: prefix + '-ace', type: 'ethernet' },
				{ from: prefix + '-ace', to: 'inet', type: 'secure-transmission', label: 'Secure transmission', labelAt: -0.2 },
			],
		};
	}

	function monitoringCenter(prefix, label, y) {
		return {
			zone: { id: prefix, type: 'site', label, x: 470, y, w: 320, h: 150 },
			nodes: [
				{ id: prefix + '-ace', item: 'ace-classic-pro-gigabit', zone: prefix, x: 20, y: 44, w: 70, label: 'AnexGATE ACE' },
				{ id: prefix + '-mon', item: 'net-monitoring', zone: prefix, x: 120, y: 40, w: 90, label: 'Live monitor' },
				{ id: prefix + '-srv', item: 'net-server', zone: prefix, x: 250, y: 36, w: 46, label: 'Monitoring server' },
			],
			links: [
				{ from: prefix + '-ace', to: prefix + '-mon', type: 'ethernet' },
				{ from: prefix + '-ace', to: 'inet', type: 'secure-transmission', label: 'Secure transmission' },
			],
		};
	}

	library.register({
		id: 'atm-esurveillance',
		title: 'ATM & Jewellery E-Surveillance Network',
		subtitle: 'Sites stream CCTV, alarms and sensor data over SD-WAN secure transmission to a multi-link AnexGATE VPN concentrator.',
		category: 'Surveillance',
		industries: ['Banking / ATMs', 'Jewellery retail'],
		source: { title: 'ATM E-Surveillance & Jewellery Retail case studies', datasheet: 'One Pager  E-Surveillance - ATM case study.pdf' },
		tags: 'atm jewellery surveillance cctv dvr vpn concentrator multi link failover sd-wan',
		...merge([
			atmSite('s1', 'ATM Site 1', 100),
			atmSite('s2', 'ATM Site 2', 330),
			atmSite('s3', 'ATM Site N', 560),
			monitoringCenter('mc1', 'Monitoring Center', 90),
			monitoringCenter('mc2', 'Command Center', 590),
			{
				zone: { id: 'srv', type: 'dc', label: 'Server Network', x: 1010, y: 470, w: 250, h: 150 },
				nodes: [
					{ id: 'inet', item: 'net-internet', x: 560, y: 320, w: 140, label: 'Internet Cloud' },
					{ id: 'l1', item: 'net-router', x: 880, y: 250, w: 54, label: 'Link - 1' },
					{ id: 'l2', item: 'net-router', x: 880, y: 380, w: 54, label: 'Link - 2' },
					{ id: 'ln', item: 'net-router', x: 880, y: 510, w: 54, label: 'Link - N' },
					{ id: 'vpn', item: 'ag1000', x: 1030, y: 380, w: 200, label: 'AnexGATE VPN Concentrator' },
					{ id: 'app', item: 'net-app-server', zone: 'srv', x: 24, y: 44, w: 50, label: 'Application' },
					{ id: 'db', item: 'net-server-rack', zone: 'srv', x: 104, y: 36, w: 44, label: 'Database' },
					{ id: 'vms', item: 'net-server', zone: 'srv', x: 178, y: 38, w: 46, label: 'Video' },
				],
				links: [
					{ from: 'inet', to: 'l1', type: 'internet' },
					{ from: 'inet', to: 'l2', type: 'internet' },
					{ from: 'inet', to: 'ln', type: 'internet' },
					{ from: 'l1', to: 'vpn', type: 'internet' },
					{ from: 'l2', to: 'vpn', type: 'internet' },
					{ from: 'ln', to: 'vpn', type: 'internet' },
					{ from: 'vpn', to: 'srv', type: 'ethernet' },
				],
			},
		]),
		texts: [{ text: 'If Link-1 fails, traffic automatically shifts to Link-2', x: 960, y: 270, w: 290, h: 36, color: '#B45309', bold: true, size: 11 }],
		legendAt: [40, 800],
		notesAt: [290, 800],
		notesWidth: 600,
		practices: [
			'Use dual-SIM ACE routers with SD-WAN failover so surveillance never stops when one carrier fails.',
			'Carry video and alarms only inside encrypted tunnels to the VPN concentrator.',
			'Terminate tunnels on a multi-link concentrator so a single ISP outage does not cut off all sites.',
			'Monitor door, tamper, temperature and power alerts from the same dashboard.',
		],
	});

	// 4 · Logistics multi-location CCTV ------------------------------------------------
	function logisticsLocation(prefix, label, y) {
		const cams = [['Camera-1', 30], ['Camera-2', 72], ['Camera-N', 114]];

		return {
			zone: { id: prefix, type: 'site', label, x: 40, y, w: 430, h: 170 },
			nodes: cams.map(([camLabel, cy], i) => ({ id: prefix + '-c' + i, item: 'net-cctv', zone: prefix, x: 100, y: cy, w: 40, label: camLabel, labelPos: 'left' }))
				.concat([
					{ id: prefix + '-nvr', item: 'net-nvr', zone: prefix, x: 190, y: 66, w: 96, label: 'Embedded NVR/DVR' },
					{ id: prefix + '-ace', item: 'ace-classic-pro', zone: prefix, x: 336, y: 46, w: 70, label: 'AnexGATE ACE' },
				]),
			links: cams.map((cam, i) => ({ from: prefix + '-c' + i, to: prefix + '-nvr', type: 'ethernet' }))
				.concat([
					{ from: prefix + '-nvr', to: prefix + '-ace', type: 'ethernet' },
					{ from: prefix + '-ace', to: 'inet', type: 'ssl-vpn', label: 'Secure VPN', labelAt: -0.3 },
				]),
		};
	}

	library.register({
		id: 'logistics-cctv',
		title: 'Logistics: Multi-Location CCTV to HQ',
		subtitle: 'Warehouses stream camera feeds through embedded NVR/DVRs and AnexGATE ACE routers over secure VPN to HQ monitoring centers.',
		category: 'Surveillance',
		industries: ['Logistics', 'Warehousing'],
		source: { title: 'Logistics & Warehousing case study', datasheet: 'One Pager Logistics case study.pdf' },
		tags: 'logistics warehouse cctv nvr dvr hq monitoring remote view vpn',
		...merge([
			logisticsLocation('l1', 'Location 1', 100),
			logisticsLocation('l2', 'Location 2', 290),
			logisticsLocation('l3', 'Location 3', 480),
			logisticsLocation('ln', 'Location N', 670),
			{
				zones: [
					{ id: 'hq', type: 'ho', label: 'HQ', x: 830, y: 100, w: 440, h: 330 },
					{ id: 'remote', type: 'site', label: 'Remote view (authorized)', x: 830, y: 560, w: 440, h: 170 },
				],
				nodes: [
					{ id: 'inet', item: 'net-internet', x: 590, y: 380, w: 140, label: 'Internet Cloud' },
					{ id: 'mc1', item: 'net-monitoring', zone: 'hq', x: 30, y: 50, w: 110, label: 'Monitoring Center 1' },
					{ id: 'mc2', item: 'net-monitoring', zone: 'hq', x: 296, y: 50, w: 110, label: 'Monitoring Center 2' },
					{ id: 'usg', item: 'ag500', zone: 'hq', x: 110, y: 230, w: 220, label: 'AnexGATE USG' },
					{ id: 'rpc', item: 'net-pc', zone: 'remote', x: 30, y: 54, w: 60, label: 'PC' },
					{ id: 'rlap', item: 'net-laptop', zone: 'remote', x: 130, y: 60, w: 66, label: 'Laptop' },
					{ id: 'rtab', item: 'net-tablet', zone: 'remote', x: 250, y: 48, w: 40, label: 'Handheld' },
					{ id: 'rph', item: 'net-smartphone', zone: 'remote', x: 340, y: 46, w: 28, label: 'Smart Phone' },
				],
				links: [
					{ from: 'inet', to: 'usg', type: 'ssl-vpn', label: 'Secure VPN' },
					{ from: 'usg', to: 'mc1', type: 'ethernet' },
					{ from: 'usg', to: 'mc2', type: 'ethernet' },
					{ from: 'usg', to: 'remote', type: 'ssl-vpn', label: 'Authorized monitoring' },
				],
			},
		]),
		legendAt: [40, 870],
		notesAt: [290, 870],
		notesWidth: 640,
		practices: [
			'Record locally on the embedded NVR/DVR and stream to HQ only over the VPN - never port-forward recorders.',
			'Use multi-link failover (broadband, USB dongle, dual SIM) at warehouses with poor broadband.',
			'Grant remote viewing only to authorized users over SSL VPN with MFA.',
		],
	});

	// 5 · EV charging network ---------------------------------------------------------
	function evStation(prefix, label, x) {
		return {
			zone: { id: prefix, type: 'site', label, x, y: 520, w: 440, h: 290 },
			nodes: [
				{ id: prefix + '-ace', item: 'ace-advanced-pro', zone: prefix, x: 40, y: 50, w: 96, label: 'AnexGATE ACE' },
				{ id: prefix + '-sim1', item: 'net-sim', zone: prefix, x: 186, y: 40, w: 28, label: 'SIM 1' },
				{ id: prefix + '-sim2', item: 'net-sim', zone: prefix, x: 186, y: 120, w: 28, label: 'SIM 2' },
				{ id: prefix + '-panel', item: 'net-ev-charger', zone: prefix, x: 310, y: 40, w: 54, label: 'Panel Unit' },
				{ id: prefix + '-ev', item: 'net-ev-car', zone: prefix, x: 290, y: 190, w: 100, label: 'Electric vehicle' },
			],
			links: [
				{ from: prefix + '-sim1', to: prefix + '-ace', type: 'cellular' },
				{ from: prefix + '-sim2', to: prefix + '-ace', type: 'cellular' },
				{ from: prefix + '-ace', to: prefix + '-panel', type: 'ethernet' },
				{ from: prefix + '-ace', to: 'vpn', type: 'ssl-vpn', label: 'SSL VPN Tunnel', labelAt: -0.45 },
				{ from: prefix + '-ace', to: 'nms', type: 'console', label: 'Console Links', labelAt: -0.45 },
			],
		};
	}

	library.register({
		id: 'ev-charging',
		title: 'EV Charging Network',
		subtitle: 'Each charging station uses an AnexGATE ACE with dual SIM; SSL VPN tunnels reach the DC payment gateway and application, console links feed the NMS.',
		category: 'Industry solutions',
		industries: ['EV charging', 'Mobility'],
		source: { title: 'EV Charging Stations case study', datasheet: 'One Pager EV-Charging case study.pdf' },
		tags: 'ev charging station payment gateway vpn concentrator nms dual sim',
		...merge([
			{
				zone: { id: 'dc', type: 'dc', label: 'DC', x: 290, y: 100, w: 560, h: 260 },
				nodes: [
					{ id: 'pay', item: 'net-payment-gateway', zone: 'dc', x: 50, y: 40, w: 40, label: 'Payment Gateway' },
					{ id: 'app', item: 'net-app-server', zone: 'dc', x: 200, y: 44, w: 56, label: 'Application' },
					{ id: 'nms', item: 'net-monitoring', zone: 'dc', x: 380, y: 44, w: 90, label: 'NMS Console' },
					{ id: 'vpn', item: 'ag1000', zone: 'dc', x: 170, y: 180, w: 220, label: 'VPN Concentrator' },
				],
				links: [
					{ from: 'vpn', to: 'pay', type: 'ethernet' },
					{ from: 'vpn', to: 'app', type: 'ethernet' },
				],
			},
			evStation('st1', 'EV Charging Station - 1', 60),
			evStation('st2', 'EV Charging Station - 2', 660),
		]),
		legendAt: [900, 110],
		notesAt: [900, 300],
		notesWidth: 300,
		practices: [
			'Dual SIM (two carriers) at every charger keeps payments flowing in remote locations.',
			'Encrypt payment and billing traffic end-to-end with SSL VPN to the DC concentrator.',
			'Use the NMS console for remote diagnostics and firmware updates.',
		],
	});

	// 6 · Asirvad Finance: data center + branches -------------------------------------
	function hubBranch(prefix, label, x) {
		return {
			zone: { id: prefix, type: 'branch', label, x, y: 560, w: 320, h: 200 },
			nodes: [
				{ id: prefix + '-ace', item: 'ace-classic-pro-gigabit', zone: prefix, x: 36, y: 56, w: 96, label: 'AnexGATE ACE' },
				{ id: prefix + '-isp', item: 'net-isp', zone: prefix, x: 196, y: 40, w: 34, label: 'ISP' },
				{ id: prefix + '-sim', item: 'net-sim', zone: prefix, x: 258, y: 48, w: 30, label: 'SIM' },
			],
			links: [
				{ from: prefix + '-isp', to: prefix + '-ace', type: 'internet' },
				{ from: prefix + '-sim', to: prefix + '-ace', type: 'cellular', style: 'exitX=0.5;exitY=1;entryX=1;entryY=0.75;' },
				{ from: prefix + '-ace', to: 'vpn', type: 'ssl-vpn', label: 'SSL VPN Tunnel', labelAt: -0.5 },
				{ from: prefix + '-ace', to: 'hub', type: 'console', label: 'HUB Controller Link', labelAt: -0.55 },
			],
		};
	}

	library.register({
		id: 'dc-branches-hub',
		title: 'Data Center + 1,743 Branches with AnexHUB',
		subtitle: 'Branches build SSL VPN tunnels to the DC VPN concentrator; HUB controller links give AnexHUB central monitoring and AnexSHIELD policy enforcement.',
		category: 'Data center',
		industries: ['Microfinance', 'Banking', 'Large branch networks'],
		source: { title: 'Asirvad Finance case study', datasheet: 'Asirvad One pager Case Study.pdf' },
		tags: 'asirvad data center vpn concentrator anexhub branches microfinance rbi hub controller',
		...merge([
			{
				zone: { id: 'dc', type: 'dc', label: "Data Center", x: 220, y: 100, w: 700, h: 280 },
				nodes: [
					{ id: 'apps', item: 'net-server-rack', zone: 'dc', x: 60, y: 44, w: 46, label: 'Application Servers' },
					{ id: 'ad', item: 'net-server', zone: 'dc', x: 230, y: 44, w: 50, label: 'AD Server' },
					{ id: 'hub', item: 'anexhub', zone: 'dc', x: 470, y: 36, w: 180, label: 'NMS / Monitoring Services' },
					{ id: 'vpn', item: 'ag2000', zone: 'dc', x: 140, y: 196, w: 230, label: 'VPN Concentrator' },
				],
				links: [
					{ from: 'vpn', to: 'apps', type: 'ethernet' },
					{ from: 'vpn', to: 'ad', type: 'ethernet' },
				],
			},
			hubBranch('b1', 'Branch 1', 40),
			hubBranch('b2', 'Branch 2', 420),
			hubBranch('b3', 'Branch 3', 800),
		]),
		texts: [{ text: '1,743 branches · 404 districts · 23 states & 2 UTs', x: 940, y: 110, w: 200, h: 60, color: '#4F46E5', bold: true, size: 12, align: 'left' }],
		legendAt: [40, 800],
		notesAt: [290, 800],
		notesWidth: 640,
		practices: [
			'Use RBI-compliant encryption: SSL / IPSec VPN from every branch to the DC.',
			'Support multiple ISPs (BSNL, Jio, Airtel) plus SIM failover at each branch.',
			'Push bandwidth, web-filtering and access policies from AnexHUB / AnexSHIELD to all branches at once.',
		],
	});

	// 7 · AnexSPOT multi-store cloud Wi-Fi --------------------------------------------
	function spotStore(prefix, label, x) {
		return {
			zone: { id: prefix, type: 'site', label, x, y: 330, w: 470, h: 470 },
			nodes: [
				{ id: prefix + '-isp1', item: 'net-isp', zone: prefix, x: 110, y: 36, w: 34, label: 'ISP 1' },
				{ id: prefix + '-isp2', item: 'net-isp', zone: prefix, x: 330, y: 36, w: 34, label: 'ISP 2' },
				{ id: prefix + '-gw', item: 'ace-advanced-pro-gigabit', zone: prefix, x: 180, y: 130, w: 110, label: 'AnexGATE ACE (AAA)' },
				{ id: prefix + '-ap1', item: 'net-ap', zone: prefix, x: 70, y: 270, w: 62, label: 'Access Point 1' },
				{ id: prefix + '-ap2', item: 'net-ap', zone: prefix, x: 330, y: 270, w: 62, label: 'Access Point 2' },
				{ id: prefix + '-tab1', item: 'net-tablet', zone: prefix, x: 50, y: 392, w: 34, label: 'TAB' },
				{ id: prefix + '-ph1', item: 'net-smartphone', zone: prefix, x: 124, y: 390, w: 24, label: 'Phone' },
				{ id: prefix + '-tab2', item: 'net-tablet', zone: prefix, x: 310, y: 392, w: 34, label: 'TAB' },
				{ id: prefix + '-ph2', item: 'net-smartphone', zone: prefix, x: 384, y: 390, w: 24, label: 'Phone' },
			],
			links: [
				{ from: prefix + '-isp1', to: prefix + '-gw', type: 'internet' },
				{ from: prefix + '-isp2', to: prefix + '-gw', type: 'internet' },
				{ from: prefix + '-gw', to: prefix + '-ap1', type: 'ethernet' },
				{ from: prefix + '-gw', to: prefix + '-ap2', type: 'ethernet' },
				{ from: prefix + '-ap1', to: prefix + '-tab1', type: 'wifi' },
				{ from: prefix + '-ap1', to: prefix + '-ph1', type: 'wifi' },
				{ from: prefix + '-ap2', to: prefix + '-tab2', type: 'wifi' },
				{ from: prefix + '-ap2', to: prefix + '-ph2', type: 'wifi' },
				{ from: 'spot', to: prefix + '-gw', type: 'console', label: 'User Authentication from AnexSPOT', labelAt: -0.1 },
			],
		};
	}

	library.register({
		id: 'anexspot-retail-wifi',
		title: 'AnexSPOT Cloud Wi-Fi for Multi-Store Retail',
		subtitle: 'Customers join store Wi-Fi; AnexSPOT in the Anex Cloud authenticates them (OTP, Google SSO, voucher) and powers branded campaigns.',
		category: 'Wi-Fi & Hotspot',
		industries: ['Retail', 'Malls', 'Cafés & restaurants', 'Hotels'],
		source: { title: 'AnexSPOT Secure Cloud Hotspot & Kalyan Silks case study', datasheet: 'AnexSPOT - SECURE CLOUD HOTSPOT SOLUTION.pdf' },
		tags: 'anexspot wifi hotspot retail store captive portal otp sso guest',
		...merge([
			{ nodes: [{ id: 'spot', item: 'anexspot', x: 455, y: 100, w: 210 }] },
			spotStore('st1', 'STORE 1', 60),
			spotStore('st2', 'STORE 2', 590),
		]),
		legendAt: [60, 830],
		notesAt: [310, 830],
		notesWidth: 750,
		practices: [
			'Keep guest Wi-Fi on its own SSID/VLAN with client isolation - never on the POS or staff network.',
			'Authenticate every guest (OTP / SSO / voucher) and keep session logs for compliance.',
			'Use two ISPs per store so cloud authentication keeps working during an outage.',
		],
	});

	// 8 · AAA HotSpot network architecture ------------------------------------------
	library.register({
		id: 'aaa-hotspot',
		title: 'AAA HotSpot Network Architecture',
		subtitle: 'Internet → firewall → AnexGATE AWP (AAA) → switch: Wi-Fi users authenticate before access; POS, desktops and AHD cameras share the switch on separate VLANs.',
		category: 'Wi-Fi & Hotspot',
		industries: ['Hospitality', 'Healthcare', 'Education', 'Government offices'],
		source: { title: 'ACE Multi-WAN AAA HotSpot Solution', datasheet: '1.2.9 HotSpot Solution.pdf' },
		tags: 'aaa hotspot awp captive portal access point switch firewall pos cctv anexconnect',
		zones: [{ id: 'site', type: 'site', label: 'Hotspot site (hotel / campus / store)', x: 210, y: 260, w: 880, h: 390 }],
		nodes: [
			{ id: 'spot', item: 'anexspot', x: 360, y: 96, w: 170 },
			{ id: 'connect', item: 'anexconnect', x: 590, y: 96, w: 170 },
			{ id: 'inet', item: 'net-internet', x: 40, y: 390, w: 110, label: 'Internet' },
			{ id: 'fw', item: 'net-firewall', zone: 'site', x: 30, y: 140, w: 70, label: 'Firewall' },
			{ id: 'awp', item: 'awp', zone: 'site', x: 170, y: 146, w: 200, label: 'AnexGATE AWP (AAA)' },
			{ id: 'sw', item: 'net-switch', zone: 'site', x: 450, y: 152, w: 110, label: 'Switch' },
			{ id: 'ap', item: 'net-ap', zone: 'site', x: 660, y: 30, w: 64, label: 'Access Point' },
			{ id: 'pos', item: 'net-pos', zone: 'site', x: 664, y: 124, w: 54, label: 'POS' },
			{ id: 'pc', item: 'net-pc', zone: 'site', x: 660, y: 214, w: 62, label: 'Desktop' },
			{ id: 'cam', item: 'net-cctv', zone: 'site', x: 660, y: 304, w: 62, label: 'AHD cameras' },
			{ id: 'phone', item: 'net-smartphone', zone: 'site', x: 800, y: 24, w: 26, label: 'Guest phone' },
			{ id: 'tab', item: 'net-tablet', zone: 'site', x: 796, y: 100, w: 36, label: 'Guest tablet' },
		],
		links: [
			{ from: 'inet', to: 'fw', type: 'internet' },
			{ from: 'fw', to: 'awp', type: 'ethernet' },
			{ from: 'awp', to: 'sw', type: 'ethernet' },
			{ from: 'sw', to: 'ap', type: 'ethernet' },
			{ from: 'sw', to: 'pos', type: 'ethernet' },
			{ from: 'sw', to: 'pc', type: 'ethernet' },
			{ from: 'sw', to: 'cam', type: 'ethernet' },
			{ from: 'ap', to: 'phone', type: 'wifi' },
			{ from: 'ap', to: 'tab', type: 'wifi' },
			{ from: 'spot', to: 'awp', type: 'console', label: 'Captive portal / AAA' },
			{ from: 'connect', to: 'awp', type: 'console', label: 'Remote management' },
		],
		legendAt: [40, 690],
		notesAt: [290, 690],
		notesWidth: 800,
		practices: [
			'Authenticate every Wi-Fi user (AAA) before granting internet access and keep session logs.',
			'Put POS, desktops, cameras and guest Wi-Fi on separate VLANs; only the AWP/firewall routes between them.',
			'Use multi-WAN with auto failover and manage the fleet remotely with AnexConnect.',
		],
	});

	// 9 · AnexConnect fleet management ------------------------------------------------
	function fleetSite(prefix, label, x, ace, aceWidth, device, deviceLabel) {
		return {
			zone: { id: prefix, type: 'site', label, x, y: 420, w: 250, h: 230 },
			nodes: [
				{ id: prefix + '-ace', item: ace, zone: prefix, x: Math.round(125 - aceWidth / 2), y: 40, w: aceWidth, label: 'AnexGATE ACE' },
				{ id: prefix + '-dev', item: device, zone: prefix, x: 97, y: 156, w: 56, label: deviceLabel },
			],
			links: [
				{ from: prefix + '-ace', to: prefix + '-dev', type: 'ethernet' },
				{ from: prefix + '-ace', to: 'cloud', type: 'console', label: 'Console link', labelAt: -0.4 },
			],
		};
	}

	library.register({
		id: 'anexconnect-fleet',
		title: 'Router Fleet Managed with AnexConnect',
		subtitle: 'Every ACE router is added to AnexConnect by license key and managed remotely from connect.anexgate.com - as if you were on site.',
		category: 'Cloud management',
		industries: ['Retail chains', 'ATMs', 'Logistics', 'Enterprises'],
		source: { title: 'AnexConnect Cloud Guide', datasheet: 'AnexConnect Intro.pdf' },
		tags: 'anexconnect cloud fleet management remote router license key',
		...merge([
			{
				nodes: [
					{ id: 'cloud', item: 'anexconnect', x: 470, y: 100, w: 230 },
					{ id: 'admin', item: 'net-laptop', x: 150, y: 150, w: 76, label: 'Admin\nconnect.anexgate.com' },
				],
				links: [{ from: 'admin', to: 'cloud', type: 'internet', label: 'HTTPS' }],
			},
			fleetSite('f1', 'Retail Store', 40, 'ace-classic-plus', 80, 'net-pos', 'POS'),
			fleetSite('f2', 'ATM', 320, 'ace-classic-pro-od', 64, 'net-atm', 'ATM'),
			fleetSite('f3', 'Warehouse', 600, 'ace-advanced-pro', 84, 'net-cctv', 'CCTV'),
			fleetSite('f4', 'Branch Office', 880, 'ace-advanced-pro-gigabit', 96, 'net-pc', 'PC'),
		]),
		texts: [{ text: 'Onboarding: 1 Sign up at connect.anexgate.com · 2 Log in · 3 Add devices · 4 Enter license keys and save · 5 Verify devices · 6 Manage remotely',
			x: 780, y: 120, w: 340, h: 80, color: '#1D4ED8', size: 11, align: 'left' }],
		legendAt: [40, 690],
		notesAt: [290, 690],
		notesWidth: 820,
		practices: [
			'Add each router to AnexConnect by license key during staging so it is visible before shipping.',
			'Use individual operator accounts and remove access when staff leave.',
			'Watch SIM/WAN status on the dashboard and act on failover alerts.',
		],
	});

	// 10 · Reference: HO perimeter with HA pair, VLANs and DMZ ----------------------
	library.register({
		id: 'ho-ha-perimeter',
		title: 'Head Office Perimeter: USG HA Pair, VLANs & DMZ',
		subtitle: 'Reference design: two ISPs, an Active-Passive AnexGATE USG pair, a core L3 switch, segmented VLANs and a DMZ for public servers.',
		category: 'Reference designs',
		industries: ['Enterprise', 'Banking', 'Healthcare'],
		source: { title: 'AnexGATE USG datasheets (HA Active-Active / Active-Passive)', datasheet: 'AnexGATE - AG1000 Datasheet.pdf' },
		tags: 'ha high availability perimeter vlan dmz core switch usg reference best practice',
		zones: [
			{ id: 'ho', type: 'ho', label: 'Head Office · Perimeter', x: 120, y: 280, w: 920, h: 560 },
			{ id: 'v10', type: 'vlan', parent: 'ho', label: 'VLAN 10 · Users', x: 30, y: 300, w: 200, h: 220 },
			{ id: 'v20', type: 'vlan', parent: 'ho', label: 'VLAN 20 · Servers', x: 255, y: 300, w: 200, h: 220 },
			{ id: 'v30', type: 'vlan', parent: 'ho', label: 'VLAN 30 · CCTV', x: 480, y: 300, w: 200, h: 220 },
			{ id: 'v40', type: 'vlan', parent: 'ho', label: 'VLAN 40 · Guest Wi-Fi', x: 705, y: 300, w: 190, h: 220 },
			{ id: 'dmz', type: 'dmz', label: 'DMZ · Public servers', x: 1090, y: 300, w: 220, h: 190 },
		],
		nodes: [
			{ id: 'inet', item: 'net-internet', x: 525, y: 96, w: 110, label: 'Internet' },
			{ id: 'isp1', item: 'net-isp', x: 330, y: 120, w: 36, label: 'ISP 1 · Fiber' },
			{ id: 'isp2', item: 'net-isp', x: 790, y: 120, w: 36, label: 'ISP 2 · Broadband' },
			{ id: 'remote', item: 'net-remote-user', x: 1090, y: 110, w: 66, label: 'Remote users' },
			{ id: 'usg1', item: 'ag1000', zone: 'ho', x: 150, y: 50, w: 210, label: 'USG-1 · Active' },
			{ id: 'usg2', item: 'ag1000', zone: 'ho', x: 560, y: 50, w: 210, label: 'USG-2 · Passive' },
			{ id: 'core', item: 'net-l3-switch', zone: 'ho', x: 400, y: 170, w: 120, label: 'Core L3 Switch' },
			{ id: 'pc', item: 'net-pc', zone: 'v10', x: 30, y: 60, w: 56, label: 'PCs' },
			{ id: 'lap', item: 'net-laptop', zone: 'v10', x: 116, y: 66, w: 60, label: 'Laptops' },
			{ id: 'ad', item: 'net-server', zone: 'v20', x: 40, y: 56, w: 46, label: 'AD / DNS' },
			{ id: 'erp', item: 'net-app-server', zone: 'v20', x: 116, y: 60, w: 50, label: 'ERP' },
			{ id: 'nvr', item: 'net-nvr', zone: 'v30', x: 20, y: 70, w: 80, label: 'NVR' },
			{ id: 'cam', item: 'net-cctv', zone: 'v30', x: 120, y: 64, w: 56, label: 'Cameras' },
			{ id: 'ap', item: 'net-ap', zone: 'v40', x: 26, y: 60, w: 60, label: 'Guest AP' },
			{ id: 'phone', item: 'net-smartphone', zone: 'v40', x: 124, y: 56, w: 26, label: 'Guests' },
			{ id: 'web', item: 'net-server', zone: 'dmz', x: 40, y: 60, w: 46, label: 'Web' },
			{ id: 'mail', item: 'net-app-server', zone: 'dmz', x: 124, y: 64, w: 50, label: 'Mail' },
		],
		links: [
			{ from: 'inet', to: 'isp1', type: 'internet' },
			{ from: 'inet', to: 'isp2', type: 'internet' },
			{ from: 'isp1', to: 'usg1', type: 'internet' },
			{ from: 'isp2', to: 'usg2', type: 'internet' },
			{ from: 'usg1', to: 'usg2', type: 'ha', label: 'HA sync' },
			{ from: 'usg1', to: 'core', type: 'fiber', label: '10G' },
			{ from: 'usg2', to: 'core', type: 'fiber', label: '10G' },
			{ from: 'core', to: 'v10', type: 'ethernet' },
			{ from: 'core', to: 'v20', type: 'ethernet' },
			{ from: 'core', to: 'v30', type: 'ethernet' },
			{ from: 'core', to: 'v40', type: 'ethernet' },
			{ from: 'usg2', to: 'dmz', type: 'ethernet', label: 'DMZ port' },
			{ from: 'remote', to: 'inet', type: 'ssl-vpn', label: 'SSL VPN · MFA' },
			{ from: 'ap', to: 'phone', type: 'wifi' },
		],
		legendAt: [1090, 540],
		notesAt: [120, 870],
		notesWidth: 920,
		practices: [
			'Deploy the USGs as an Active-Passive HA pair with a dedicated sync link, same model and firmware.',
			'Use two ISPs on different media; SD-WAN health checks decide the active path.',
			'One function per VLAN; inter-VLAN traffic goes through firewall policies (deny by default).',
			'Publish public servers only from the DMZ with IPS enabled; remote users connect with SSL VPN + MFA.',
		],
	});
})(typeof window !== 'undefined' ? window : this);
