/**
 * Tools pane: network calculators, diagram utilities and every AnexDraw
 * setting in one rail pane.
 *
 * Each tool is a small class with an id, a title and render(); the pane
 * shows them as collapsible sections. Adding a tool means adding one class
 * to the list in ToolsPane - nothing else changes.
 */
(function (global) {
	'use strict';

	const AnexDraw = global.AnexDraw;
	const { escapeHtml: esc, h, debounce, clamp } = AnexDraw.util;

	AnexDraw.settings
		.define({
			key: 'startCenter.showOnStartup',
			label: 'Show the Start Center when the canvas is empty',
			section: 'Start',
			default: true,
			order: 5,
		})
		.define({
			key: 'workspace.autoOpenEdit',
			label: 'Open the Edit pane when I click a shape',
			hint: 'Off: the pane you are working in stays open. Open Edit from the rail or with Ctrl+Shift+P.',
			section: 'Canvas',
			default: false,
			order: 20,
		})
		.define({
			key: 'tools.headroom',
			label: 'Growth headroom used by the Product selector',
			type: 'select',
			options: [['1.2', '20%'], ['1.3', '30% (recommended)'], ['1.5', '50%']],
			section: 'Tools',
			default: '1.3',
			order: 60,
		});

	const svg = (body, size) => '<svg viewBox="0 0 24 24" width="' + (size || 18) + '" height="' + (size || 18) +
		'" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';

	const ICONS = {
		pane: svg('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5a2 2 0 0 0 2.8 2.8l5.8-5.8a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.4-.4-2.4z" fill="currentColor" fill-opacity="0.16"/>', 19),
		diagram: svg('<rect x="3" y="3" width="7" height="6" rx="1.4" fill="currentColor" fill-opacity="0.16"/><rect x="14" y="15" width="7" height="6" rx="1.4"/><path d="M6.5 9v4a2 2 0 0 0 2 2H14"/>'),
		selector: svg('<rect x="3" y="7" width="18" height="10" rx="2" fill="currentColor" fill-opacity="0.16"/><path d="M7 12h.01M10.5 12h.01M14 12h3"/>'),
		subnet: svg('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17"/>'),
		cctv: svg('<path d="M3 7l12 3-1.5 5L3 11z" fill="currentColor" fill-opacity="0.16"/><path d="M15 10l4-1M8 13v6H4"/>'),
		ports: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9v2M11 9v2M15 9v2M7 15h10"/>'),
		settings: svg('<circle cx="12" cy="12" r="3" fill="currentColor" fill-opacity="0.16"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
		cube: svg('<path d="M12 2.8 20 7v10l-8 4.2L4 17V7z" fill="currentColor" fill-opacity="0.14"/><path d="M4 7l8 4.2L20 7M12 11.2v10"/>', 16),
		check: svg('<path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>', 16),
		bom: svg('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', 16),
		legend: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h3M7 15h3M13 9h4M13 15h4"/>', 16),
		title: svg('<rect x="3" y="12" width="18" height="8" rx="1.5"/><path d="M7 16h6M3 7h18M7 4v3"/>', 16),
		fit: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', 16),
		plus: svg('<path d="M12 5v14M5 12h14"/>', 14),
		info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>', 14),
	};

	function fmtMbps(mbps) {
		return mbps >= 1000 ? (Math.round(mbps / 100) / 10) + ' Gbps' : Math.round(mbps) + ' Mbps';
	}

	function download(filename, text, type) {
		const blob = new global.Blob([text], { type: type || 'text/plain' });
		const link = global.document.createElement('a');
		link.href = global.URL.createObjectURL(blob);
		link.download = filename;
		global.document.body.appendChild(link);
		link.click();
		global.setTimeout(() => {
			global.URL.revokeObjectURL(link.href);
			link.remove();
		}, 500);
	}

	function csvCell(value) {
		const text = String(value == null ? '' : value);

		return /[",\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
	}

	function field(label, control, hint) {
		return h('label', { class: 'anex-tool-field' }, h('span', { class: 'anex-tool-label' }, label), control, hint ? h('small', null, hint) : null);
	}

	function numberInput(value, min, max, step) {
		return h('input', { type: 'number', class: 'anex-tool-input', value: String(value), min: String(min), max: String(max), step: String(step || 1) });
	}

	function selectInput(options, value) {
		const select = h('select', { class: 'ax-select anex-tool-input' });

		options.forEach(([optionValue, label]) => select.appendChild(h('option', { value: optionValue, selected: String(optionValue) === String(value) }, label)));

		return select;
	}

	function checkbox(label, checked) {
		const input = h('input', { type: 'checkbox', checked: Boolean(checked) });

		return { input, el: h('label', { class: 'anex-tool-check' }, input, h('span', null, label)) };
	}

	function readNumber(input, fallback) {
		const value = Number(input.value);

		return Number.isFinite(value) ? value : fallback;
	}

	// ---------------------------------------------------------- diagram tools

	class DiagramTools {
		constructor(ctx) {
			this.ctx = ctx;
			this.id = 'diagram';
			this.title = 'Diagram tools';
			this.subtitle = '3D view, design check, BOM, legend, title block';
			this.icon = ICONS.diagram;
			this.open = true;
		}

		render() {
			this.results = h('div', { class: 'anex-tool-results', 'aria-live': 'polite' });

			const button = (icon, label, run, primary) => h('button', {
				type: 'button',
				class: 'ax-btn ax-btn--sm' + (primary ? ' ax-btn--primary' : ''),
				html: icon + '<span>' + esc(label) + '</span>',
				onclick: run,
			});

			return h('div', null,
				h('div', { class: 'anex-tool-grid' },
					button(ICONS.cube, '3D view', () => this.ctx.actions.open3d(), true),
					button(ICONS.check, 'Design check', () => this.runDesignCheck()),
					button(ICONS.bom, 'BOM (CSV)', () => this.exportBom()),
					button(ICONS.legend, 'Insert legend', () => this.insertLegend()),
					button(ICONS.title, 'Title block', () => this.insertTitleBlock()),
					button(ICONS.fit, 'Fit diagram', () => this.ctx.runAction('fitWindow'))),
				this.results);
		}

		snapshot() {
			return AnexDraw.DesignChecker.snapshotGraph(this.ctx.graph, AnexDraw.catalog);
		}

		runDesignCheck() {
			const snapshot = this.snapshot();
			const findings = AnexDraw.designChecker.run(snapshot);
			const labels = { critical: 'Critical', warning: 'Warning', info: 'Suggestion' };

			if (!snapshot.nodes.length) {
				this.results.innerHTML = '<div class="anex-tool-note">Add AnexGATE products or network elements to run the design check.</div>';
				return;
			}

			if (!findings.length) {
				this.results.innerHTML = '<div class="anex-tool-ok">No issues found in ' + snapshot.nodes.length + ' devices and ' + snapshot.edges.length + ' links.</div>';
				return;
			}

			this.results.innerHTML = '<div class="anex-tool-results-head">' + findings.length + ' finding' + (findings.length > 1 ? 's' : '') + '</div>' +
				'<ul class="anex-tool-findings">' + findings.map((finding, index) =>
					'<li class="sev-' + esc(finding.severity) + '"><span class="anex-tool-sev">' + esc(labels[finding.severity] || finding.severity) + '</span>' +
					'<b>' + esc(finding.title) + '</b><p>' + esc(finding.message || '') + '</p>' +
					(finding.cellIds && finding.cellIds.length ? '<button type="button" class="ax-link" data-finding="' + index + '">Show on canvas</button>' : '') + '</li>').join('') + '</ul>';

			this.results.querySelectorAll('[data-finding]').forEach((btn) => btn.addEventListener('click', () => {
				const finding = findings[Number(btn.getAttribute('data-finding'))];
				const model = this.ctx.graph.getModel();
				const cells = finding.cellIds.map((id) => model.getCell(id)).filter(Boolean);

				if (cells.length) {
					this.ctx.graph.setSelectionCells(cells);
					this.ctx.graph.scrollCellToVisible(cells[0], true);
				}
			}));
		}

		exportBom() {
			const snapshot = this.snapshot();
			const counts = new Map();

			snapshot.nodes.forEach((node) => counts.set(node.itemId, (counts.get(node.itemId) || 0) + 1));

			if (!counts.size) {
				this.ctx.toast('No AnexGATE products or network devices on this page yet');
				return;
			}

			const rows = [...counts.entries()]
				.map(([itemId, qty]) => ({ item: AnexDraw.catalog.getItem(itemId), qty }))
				.filter((row) => row.item)
				.sort((a, b) => Number(AnexDraw.catalog.isProduct(b.item)) - Number(AnexDraw.catalog.isProduct(a.item)) || b.qty - a.qty);
			const lines = [['Item', 'Type', 'Series / role', 'Quantity', 'Datasheet'].join(',')].concat(rows.map(({ item, qty }) => [
				item.name, AnexDraw.catalog.isProduct(item) ? 'AnexGATE product' : 'Network element', item.series || item.role || '', qty, item.datasheet || '',
			].map(csvCell).join(',')));

			download('anexdraw-bill-of-materials.csv', '﻿' + lines.join('\r\n'), 'text/csv;charset=utf-8');
			this.results.innerHTML = '<div class="anex-tool-ok">Bill of materials exported - ' + rows.length + ' line items, ' +
				rows.reduce((sum, row) => sum + row.qty, 0) + ' units.</div>';
		}

		/** Places new cells to the right of the diagram, or in view on an empty page. */
		placement(width) {
			const graph = this.ctx.graph;
			const bounds = graph.getGraphBounds();
			const scale = graph.view.scale;
			const tr = graph.view.translate;

			if (!bounds || bounds.width === 0) {
				const center = this.ctx.viewportCenter(width, 120);
				return { x: center.x, y: center.y };
			}

			return { x: Math.round(bounds.x / scale - tr.x + bounds.width / scale + 40), y: Math.round(bounds.y / scale - tr.y) };
		}

		insertCells(cells) {
			const graph = this.ctx.graph;
			let inserted = [];

			graph.getModel().beginUpdate();
			try {
				inserted = graph.importCells(cells, 0, 0, graph.getDefaultParent());
			} finally {
				graph.getModel().endUpdate();
			}

			if (inserted.length) {
				graph.setSelectionCells(inserted);
				graph.scrollCellToVisible(inserted[0], true);
			}
		}

		insertLegend() {
			const graph = this.ctx.graph;
			const catalog = AnexDraw.catalog;
			const used = new Map();

			Object.values(graph.getModel().cells || {}).forEach((cell) => {
				if (cell.edge) {
					const resolved = catalog.resolveStyle(cell.style || '', true);

					if (resolved && resolved.entry && !used.has(resolved.entry.id)) {
						used.set(resolved.entry.id, resolved.entry);
					}
				}
			});

			const links = used.size ? [...used.values()] : catalog.listLinks().slice(0, 5);
			const width = 250;
			const rowH = 26;
			const height = 44 + links.length * rowH;
			const pos = this.placement(width);
			const cells = [];
			const box = new global.mxCell('', new global.mxGeometry(pos.x, pos.y, width, height),
				'rounded=1;arcSize=6;whiteSpace=wrap;html=1;fillColor=#FFFFFF;strokeColor=#CBD5E1;shadow=0;anexLegend=1;');
			box.vertex = true;
			cells.push(box);

			const title = new global.mxCell('<b>Legend</b>' + (used.size ? '' : ' <span style="color:#94A3B8;font-weight:400">(link types)</span>'),
				new global.mxGeometry(pos.x + 14, pos.y + 8, width - 28, 24), 'text;html=1;align=left;verticalAlign=middle;fontSize=13;fontColor=#0F172A;anexLegend=1;');
			title.vertex = true;
			cells.push(title);

			links.forEach((link, index) => {
				const y = pos.y + 46 + index * rowH;
				const edge = new global.mxCell('', new global.mxGeometry(0, 0, 0, 0), AnexDraw.shapes.edgeStyle(link).replace('edgeStyle=orthogonalEdgeStyle;', '') + 'anexLegend=1;');
				edge.edge = true;
				edge.geometry.relative = true;
				edge.geometry.setTerminalPoint(new global.mxPoint(pos.x + 14, y), true);
				edge.geometry.setTerminalPoint(new global.mxPoint(pos.x + 70, y), false);
				cells.push(edge);

				const text = new global.mxCell(esc(link.name), new global.mxGeometry(pos.x + 80, y - 11, width - 94, 22),
					'text;html=1;align=left;verticalAlign=middle;fontSize=11;fontColor=#334155;anexLegend=1;');
				text.vertex = true;
				cells.push(text);
			});

			this.insertCells(cells);
			this.ctx.toast(used.size ? 'Legend added for ' + used.size + ' link type' + (used.size > 1 ? 's' : '') : 'Legend added - connect devices with network links to fill it automatically');
		}

		insertTitleBlock() {
			const today = new Date().toISOString().slice(0, 10);
			const width = 340;
			const pos = this.placement(width);
			const row = (key, value) => '<tr><td style="color:#64748B;padding:3px 10px 3px 0;white-space:nowrap">' + key + '</td><td style="font-weight:600;color:#0F172A;padding:3px 0">' + value + '</td></tr>';
			const label = '<div style="text-align:left;font-size:11px;line-height:1.35">' +
				'<div style="font-size:14px;font-weight:700;color:#0369A1;margin-bottom:6px">Network design</div>' +
				'<table style="border-collapse:collapse">' + row('Project', 'Project name') + row('Site', 'Site / location') + row('Prepared by', 'Your name') +
				row('Date', today) + row('Revision', '1.0') + '</table></div>';
			const cell = new global.mxCell(label, new global.mxGeometry(pos.x, pos.y, width, 150),
				'rounded=1;arcSize=5;whiteSpace=wrap;html=1;align=left;verticalAlign=top;spacing=12;fillColor=#F8FAFC;strokeColor=#94A3B8;anexTitleBlock=1;');
			cell.vertex = true;

			this.insertCells([cell]);
			this.ctx.toast('Title block added - double-click it to fill in the project details');
		}
	}

	// -------------------------------------------------------- product selector

	class ProductSelector {
		constructor(ctx) {
			this.ctx = ctx;
			this.id = 'selector';
			this.title = 'AnexGATE product selector';
			this.subtitle = 'Find the right USG or ACE model';
			this.icon = ICONS.selector;
			this.family = 'usg';
		}

		render() {
			this.form = h('div', { class: 'anex-tool-form' });
			this.output = h('div', { class: 'anex-tool-results', 'aria-live': 'polite' });
			this.tabs = h('div', { class: 'anex-tool-seg', role: 'tablist' },
				this.segButton('usg', 'Security gateway (USG)'),
				this.segButton('ace', '4G SD-WAN router (ACE)'));

			this.renderForm();

			return h('div', null, this.tabs, this.form, this.output);
		}

		segButton(family, label) {
			return h('button', {
				type: 'button',
				role: 'tab',
				class: 'anex-tool-seg-btn' + (this.family === family ? ' active' : ''),
				'aria-selected': this.family === family ? 'true' : 'false',
				dataset: { family },
				onclick: () => {
					this.family = family;
					this.tabs.querySelectorAll('[data-family]').forEach((btn) => {
						btn.classList.toggle('active', btn.dataset.family === family);
						btn.setAttribute('aria-selected', btn.dataset.family === family ? 'true' : 'false');
					});
					this.renderForm();
				},
			}, label);
		}

		renderForm() {
			this.form.innerHTML = '';
			this.inputs = {};

			const update = debounce(() => this.recommend(), 150);

			if (this.family === 'usg') {
				this.inputs.bandwidth = numberInput(500, 10, 200000, 10);
				this.inputs.profile = selectInput([['utm', 'Full UTM (IPS, AV, web filter)'], ['fw', 'Firewall + VPN only']], 'utm');
				this.inputs.vpnUsers = numberInput(25, 0, 20000);
				this.inputs.tunnels = numberInput(5, 0, 20000);
				const tenGig = checkbox('10G fibre (SFP+) uplinks', false);
				const hotspot = checkbox('Guest Wi-Fi with login (AAA hotspot)', false);
				const ha = checkbox('High-availability pair', false);
				this.inputs.tenGig = tenGig.input;
				this.inputs.hotspot = hotspot.input;
				this.inputs.ha = ha.input;

				this.form.append(
					field('Internet bandwidth (Mbps)', this.inputs.bandwidth, 'Sum of all ISP links that pass through the firewall'),
					field('Security profile', this.inputs.profile),
					h('div', { class: 'anex-tool-row' },
						field('Remote VPN users', this.inputs.vpnUsers),
						field('Branch VPN tunnels', this.inputs.tunnels)),
					tenGig.el, hotspot.el, ha.el);
			} else {
				this.inputs.users = numberInput(15, 1, 500);
				this.inputs.sim = selectInput([
					['none', 'No SIM - wired broadband (multi-WAN)'],
					['one', 'One 4G SIM'],
					['failover', 'Two SIMs - failover'],
					['bonding', 'Two or more SIMs - active-active'],
				], 'failover');
				const gigabit = checkbox('Gigabit Ethernet ports', false);
				const outdoor = checkbox('Outdoor / weather-resistant', false);
				this.inputs.gigabit = gigabit.input;
				this.inputs.outdoor = outdoor.input;

				this.form.append(field('Users at the site', this.inputs.users), field('Internet links', this.inputs.sim), gigabit.el, outdoor.el);
			}

			this.form.querySelectorAll('input, select').forEach((input) => {
				input.addEventListener('input', update);
				input.addEventListener('change', update);
			});
			this.recommend();
		}

		products(family) {
			return [...AnexDraw.catalog.items.values()].filter((item) => item.family === 'anexgate-' + family && item.sizing);
		}

		recommend() {
			const result = this.family === 'usg' ? this.recommendUsg() : this.recommendAce();

			this.renderResult(result);
		}

		recommendUsg() {
			const headroom = Number(AnexDraw.settings.get('tools.headroom')) || 1.3;
			const need = {
				mbps: readNumber(this.inputs.bandwidth, 0) * headroom,
				profile: this.inputs.profile.value,
				vpnUsers: readNumber(this.inputs.vpnUsers, 0),
				tunnels: readNumber(this.inputs.tunnels, 0),
				tenGig: this.inputs.tenGig.checked,
				hotspot: this.inputs.hotspot.checked,
				ha: this.inputs.ha.checked,
			};
			const capacity = (item) => (need.profile === 'utm' ? item.sizing.utmMbps : item.sizing.throughputMbps);
			const pool = this.products('usg').filter((item) => item.sizing.hotspot === need.hotspot);
			const ranked = pool.slice().sort((a, b) => capacity(a) - capacity(b) || a.sizing.sslVpnUsers - b.sizing.sslVpnUsers);
			const fits = ranked.filter((item) => capacity(item) >= need.mbps && item.sizing.sslVpnUsers >= need.vpnUsers &&
				item.sizing.siteToSiteTunnels >= need.tunnels && (!need.tenGig || item.sizing.tenGig));
			const pick = fits[0] || ranked[ranked.length - 1];
			const reasons = [
				fmtMbps(capacity(pick)) + (need.profile === 'utm' ? ' UTM' : ' real-world') + ' throughput for ' + fmtMbps(need.mbps) + ' needed (' + Math.round((headroom - 1) * 100) + '% headroom)',
				pick.sizing.sslVpnUsers.toLocaleString('en-IN') + ' SSL VPN users, ' + pick.sizing.siteToSiteTunnels.toLocaleString('en-IN') + ' site-to-site tunnels',
			];

			if (need.tenGig) {
				reasons.push('10G SFP+ uplinks');
			}

			return {
				pick,
				quantity: need.ha ? 2 : 1,
				reasons,
				warning: fits.length ? null : 'No single model meets every requirement - consider several gateways or splitting the load.',
				alternatives: fits.slice(1, 3),
				note: need.hotspot ? 'AWP pairs with AnexSPOT for OTP, voucher and social logins.' : (need.ha ? 'Deploy two identical units as an Active-Passive or Active-Active HA pair.' : null),
			};
		}

		recommendAce() {
			const users = readNumber(this.inputs.users, 1);
			const sim = this.inputs.sim.value;
			const gigabit = this.inputs.gigabit.checked;
			const outdoor = this.inputs.outdoor.checked;
			const simOk = (s) => (sim === 'none' ? s.simSlots === 0 : sim === 'one' ? s.simSlots === 1 : sim === 'failover' ? s.simSlots >= 2 : s.activeActive);
			const extras = (s) => s.simSlots + (s.activeActive ? 1 : 0) + (s.gigabit ? 1 : 0) + (s.outdoor ? 2 : 0);
			const fits = this.products('ace')
				.filter((item) => simOk(item.sizing) && (!gigabit || item.sizing.gigabit) && (!outdoor || item.sizing.outdoor))
				.sort((a, b) => extras(a.sizing) - extras(b.sizing));
			const pool = fits.length ? fits : this.products('ace').filter((item) => simOk(item.sizing));
			const pick = pool[0] || this.products('ace')[0];
			const capacity = pick.sizing.users || 20;

			return {
				pick,
				quantity: 1,
				reasons: [
					pick.sizing.simSlots ? pick.sizing.simSlots + ' SIM slot' + (pick.sizing.simSlots > 1 ? 's' : '') + (pick.sizing.activeActive ? ', active-active' : '') : 'Wired multi-WAN (USB 4G optional)',
					'Designed for about ' + capacity + ' users' + (pick.sizing.gigabit ? ', Gigabit ports' : '') + (pick.sizing.outdoor ? ', outdoor casing' : ''),
				],
				warning: !fits.length ? 'No model matches every option - showing the closest one.' :
					users > capacity ? 'More than ~' + capacity + ' users: use an AnexGATE USG at this site and keep the ACE as the 4G backup link.' : null,
				alternatives: fits.slice(1, 3),
				note: 'Terminate the ACE tunnel on the head-office USG and enrol it in AnexConnect for zero-touch management.',
			};
		}

		renderResult(result) {
			const { pick } = result;

			if (!pick) {
				this.output.innerHTML = '<div class="anex-tool-note">No products available.</div>';
				return;
			}

			const highlights = (pick.highlights || []).slice(0, 4).map(([k, v]) => '<div><small>' + esc(k) + '</small><b>' + esc(v) + '</b></div>').join('');

			this.output.innerHTML =
				'<div class="anex-tool-pick">' +
				'<div class="anex-tool-pick-head"><img src="' + esc(pick.image) + '" alt="" loading="lazy"><div><small>Recommended' + (result.quantity > 1 ? ' · 2 units (HA)' : '') + '</small>' +
				'<b>' + esc(pick.name) + '</b><span>' + esc(pick.role || '') + '</span></div></div>' +
				'<div class="anex-tool-pick-specs">' + highlights + '</div>' +
				'<ul class="anex-tool-reasons">' + result.reasons.map((reason) => '<li>' + esc(reason) + '</li>').join('') + '</ul>' +
				(result.warning ? '<div class="anex-tool-warn">' + esc(result.warning) + '</div>' : '') +
				(result.note ? '<div class="anex-tool-note">' + esc(result.note) + '</div>' : '') +
				'<div class="anex-tool-actions"><button type="button" class="ax-btn ax-btn--sm ax-btn--primary" data-add="' + esc(pick.id) + '" data-qty="' + result.quantity + '">' + ICONS.plus + '<span>Add to canvas</span></button></div>' +
				(result.alternatives.length ? '<div class="anex-tool-alts"><small>Also fits</small>' + result.alternatives.map((alt) =>
					'<button type="button" class="ax-chip" data-add="' + esc(alt.id) + '" data-qty="1" title="Add ' + esc(alt.name) + ' to the canvas">' + esc(alt.name) + '</button>').join('') + '</div>' : '') +
				'</div>';

			this.output.querySelectorAll('[data-add]').forEach((btn) => btn.addEventListener('click', () => {
				this.ctx.addProduct(btn.getAttribute('data-add'), Number(btn.getAttribute('data-qty')) || 1);
			}));
		}
	}

	// -------------------------------------------------------- subnet calculator

	const ipToInt = (ip) => ip.split('.').reduce((acc, octet) => (acc << 8) + Number(octet), 0) >>> 0;
	const intToIp = (value) => [24, 16, 8, 0].map((shift) => (value >>> shift) & 255).join('.');

	function parseIpv4(text) {
		const match = /^\s*(\d{1,3}(?:\.\d{1,3}){3})\s*(?:\/\s*(\d{1,2})|\s+(\d{1,3}(?:\.\d{1,3}){3}))?\s*$/.exec(String(text || ''));

		if (!match || match[1].split('.').some((octet) => Number(octet) > 255)) {
			return null;
		}

		let prefix = match[2] != null ? Number(match[2]) : 24;

		if (match[3]) {
			const mask = ipToInt(match[3]);
			const bits = mask.toString(2).padStart(32, '0');

			if (!/^1*0*$/.test(bits)) {
				return null;
			}

			prefix = bits.indexOf('0') === -1 ? 32 : bits.indexOf('0');
		}

		return prefix > 32 ? null : { ip: ipToInt(match[1]), prefix };
	}

	function describeSubnet(ip, prefix) {
		const mask = prefix === 0 ? 0 : (0xFFFFFFFF << (32 - prefix)) >>> 0;
		const network = (ip & mask) >>> 0;
		const broadcast = (network | (~mask >>> 0)) >>> 0;
		const total = 2 ** (32 - prefix);
		const usable = prefix >= 31 ? total : Math.max(0, total - 2);

		return {
			network,
			mask,
			broadcast,
			total,
			usable,
			first: prefix >= 31 ? network : network + 1,
			last: prefix >= 31 ? broadcast : broadcast - 1,
		};
	}

	function addressType(ip) {
		const inRange = (cidr) => {
			const [base, bits] = cidr.split('/');
			const mask = (0xFFFFFFFF << (32 - Number(bits))) >>> 0;

			return ((ip & mask) >>> 0) === ipToInt(base);
		};

		if (inRange('10.0.0.0/8') || inRange('172.16.0.0/12') || inRange('192.168.0.0/16')) return 'Private (RFC 1918)';
		if (inRange('100.64.0.0/10')) return 'Carrier-grade NAT (RFC 6598)';
		if (inRange('127.0.0.0/8')) return 'Loopback';
		if (inRange('169.254.0.0/16')) return 'Link-local (APIPA)';
		if (inRange('224.0.0.0/4')) return 'Multicast';
		if (inRange('240.0.0.0/4')) return 'Reserved';

		return 'Public';
	}

	class SubnetCalculator {
		constructor(ctx) {
			this.ctx = ctx;
			this.id = 'subnet';
			this.title = 'Subnet calculator';
			this.subtitle = 'CIDR, mask, host range, subnetting';
			this.icon = ICONS.subnet;
		}

		render() {
			this.input = h('input', { type: 'text', class: 'anex-tool-input mono', value: '192.168.10.0/24', spellcheck: 'false', 'aria-label': 'IPv4 address with prefix' });
			this.split = selectInput([['0', 'Do not split'], ['1', 'Split into 2'], ['2', 'Split into 4'], ['3', 'Split into 8'], ['4', 'Split into 16']], '0');
			this.output = h('div', { class: 'anex-tool-results', 'aria-live': 'polite' });

			const update = debounce(() => this.calculate(), 120);
			this.input.addEventListener('input', update);
			this.split.addEventListener('change', update);
			this.calculate();

			return h('div', null,
				field('IPv4 address / prefix', this.input, 'For example 10.20.0.0/22 or 192.168.1.10 255.255.255.0'),
				field('Subnetting', this.split),
				this.output);
		}

		calculate() {
			const parsed = parseIpv4(this.input.value);

			if (!parsed) {
				this.output.innerHTML = '<div class="anex-tool-warn">Enter an IPv4 address with a prefix, like 192.168.10.0/24.</div>';
				return;
			}

			const info = describeSubnet(parsed.ip, parsed.prefix);
			const rows = [
				['Network', intToIp(info.network) + '/' + parsed.prefix],
				['Subnet mask', intToIp(info.mask)],
				['Wildcard', intToIp((~info.mask) >>> 0)],
				['Broadcast', intToIp(info.broadcast)],
				['Host range', intToIp(info.first) + ' - ' + intToIp(info.last)],
				['Usable hosts', info.usable.toLocaleString('en-IN')],
				['Type', addressType(parsed.ip)],
			];
			const splitBits = Number(this.split.value);
			let subnets = '';

			if (splitBits && parsed.prefix + splitBits <= 32) {
				const childPrefix = parsed.prefix + splitBits;
				const size = 2 ** (32 - childPrefix);
				const list = [];

				for (let i = 0; i < 2 ** splitBits; i += 1) {
					const child = describeSubnet((info.network + i * size) >>> 0, childPrefix);
					list.push('<tr><td>' + intToIp(child.network) + '/' + childPrefix + '</td><td>' + intToIp(child.first) + ' - ' + intToIp(child.last) + '</td><td>' + child.usable + '</td></tr>');
				}

				subnets = '<table class="anex-tool-table mono"><thead><tr><th>Subnet</th><th>Hosts</th><th>#</th></tr></thead><tbody>' + list.join('') + '</tbody></table>';
			}

			this.output.innerHTML = '<dl class="anex-tool-dl mono">' + rows.map(([k, v]) => '<dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd>').join('') + '</dl>' + subnets;
		}
	}

	// ---------------------------------------------------------- CCTV calculator

	/** Typical H.264 main-stream bitrates at 25 fps (Mbps). H.265 needs about 55%. */
	const CCTV_BITRATES = [['2', '2 MP (1080p)', 4], ['4', '4 MP (1440p)', 6], ['5', '5 MP', 8], ['8', '8 MP (4K)', 12]];

	class CctvCalculator {
		constructor(ctx) {
			this.ctx = ctx;
			this.id = 'cctv';
			this.title = 'CCTV bandwidth & storage';
			this.subtitle = 'Uplink Mbps and NVR storage';
			this.icon = ICONS.cctv;
		}

		render() {
			this.inputs = {
				cameras: numberInput(16, 1, 2000),
				resolution: selectInput(CCTV_BITRATES.map(([id, label]) => [id, label]), '4'),
				codec: selectInput([['h265', 'H.265 / H.265+'], ['h264', 'H.264']], 'h265'),
				fps: selectInput([['15', '15 fps'], ['20', '20 fps'], ['25', '25 fps'], ['30', '30 fps']], '20'),
				hours: numberInput(24, 1, 24),
				days: numberInput(30, 1, 365),
			};
			this.output = h('div', { class: 'anex-tool-results', 'aria-live': 'polite' });

			const update = debounce(() => this.calculate(), 120);
			Object.values(this.inputs).forEach((input) => {
				input.addEventListener('input', update);
				input.addEventListener('change', update);
			});
			this.calculate();

			return h('div', null,
				h('div', { class: 'anex-tool-row' }, field('Cameras', this.inputs.cameras), field('Resolution', this.inputs.resolution)),
				h('div', { class: 'anex-tool-row' }, field('Codec', this.inputs.codec), field('Frame rate', this.inputs.fps)),
				h('div', { class: 'anex-tool-row' }, field('Recording hours / day', this.inputs.hours), field('Retention (days)', this.inputs.days)),
				this.output);
		}

		calculate() {
			const cameras = clamp(readNumber(this.inputs.cameras, 1), 1, 100000);
			const base = (CCTV_BITRATES.find(([id]) => id === this.inputs.resolution.value) || CCTV_BITRATES[1])[2];
			const perCamera = base * (Number(this.inputs.fps.value) / 25) * (this.inputs.codec.value === 'h265' ? 0.55 : 1);
			const totalMbps = perCamera * cameras;
			const hours = clamp(readNumber(this.inputs.hours, 24), 1, 24);
			const days = clamp(readNumber(this.inputs.days, 30), 1, 3650);
			const storageTb = totalMbps * 3600 * hours * days / 8 / 1e6;
			const disks = Math.max(1, Math.ceil(storageTb * 1.1 / 8));
			const remote = Math.min(cameras, 4) * 0.5;

			this.output.innerHTML = '<div class="anex-tool-stats">' +
				'<div><small>Per camera</small><b>' + perCamera.toFixed(1) + ' Mbps</b></div>' +
				'<div><small>Recording load (LAN)</small><b>' + fmtMbps(totalMbps) + '</b></div>' +
				'<div><small>Storage needed</small><b>' + (storageTb >= 1 ? storageTb.toFixed(1) + ' TB' : Math.round(storageTb * 1000) + ' GB') + '</b></div>' +
				'<div><small>Disks (8 TB, +10%)</small><b>' + disks + '</b></div></div>' +
				'<div class="anex-tool-note">Remote viewing of 4 sub-streams needs about ' + remote.toFixed(1) + ' Mbps upload. Keep the NVR on its own VLAN and reach it only through an ACE/USG VPN - never port-forward it.</div>';
		}
	}

	// ----------------------------------------------------------- port reference

	const PORTS = [
		[20, 'TCP', 'FTP data', 'Prefer SFTP/FTPS'], [21, 'TCP', 'FTP control', 'Prefer SFTP/FTPS'], [22, 'TCP', 'SSH / SFTP', 'Restrict by source IP'],
		[23, 'TCP', 'Telnet', 'Insecure - disable'], [25, 'TCP', 'SMTP', 'Server-to-server mail'], [53, 'TCP/UDP', 'DNS', ''],
		[67, 'UDP', 'DHCP server', ''], [68, 'UDP', 'DHCP client', ''], [69, 'UDP', 'TFTP', 'Phone / switch provisioning'],
		[80, 'TCP', 'HTTP', 'Redirect to HTTPS'], [110, 'TCP', 'POP3', 'Prefer 995'], [123, 'UDP', 'NTP', 'Keep clocks in sync for logs'],
		[137, 'UDP', 'NetBIOS name', 'Block at the perimeter'], [143, 'TCP', 'IMAP', 'Prefer 993'], [161, 'UDP', 'SNMP', 'Use SNMPv3'],
		[162, 'UDP', 'SNMP trap', ''], [179, 'TCP', 'BGP', ''], [389, 'TCP/UDP', 'LDAP', 'Prefer LDAPS 636'], [443, 'TCP/UDP', 'HTTPS / QUIC', ''],
		[445, 'TCP', 'SMB', 'Never expose to the internet'], [465, 'TCP', 'SMTPS', ''], [500, 'UDP', 'IPsec IKE', 'Site-to-site VPN'],
		[502, 'TCP', 'Modbus TCP', 'OT network only'], [514, 'UDP', 'Syslog', 'Send to AnexHUB / SIEM'], [554, 'TCP/UDP', 'RTSP', 'CCTV streams'],
		[587, 'TCP', 'SMTP submission', ''], [636, 'TCP', 'LDAPS', ''], [853, 'TCP', 'DNS over TLS', ''], [993, 'TCP', 'IMAPS', ''],
		[995, 'TCP', 'POP3S', ''], [1194, 'UDP', 'OpenVPN', ''], [1433, 'TCP', 'MS SQL', 'Internal only'], [1521, 'TCP', 'Oracle DB', 'Internal only'],
		[1701, 'UDP', 'L2TP', ''], [1723, 'TCP', 'PPTP', 'Obsolete - avoid'], [1812, 'UDP', 'RADIUS auth', '802.1X / Wi-Fi'], [1813, 'UDP', 'RADIUS accounting', ''],
		[1883, 'TCP', 'MQTT', 'IoT - prefer 8883'], [1900, 'UDP', 'SSDP / UPnP', 'Disable on the WAN'], [3306, 'TCP', 'MySQL', 'Internal only'],
		[3389, 'TCP', 'RDP', 'Only through VPN'], [3478, 'UDP', 'STUN / TURN', 'Video calls'], [4500, 'UDP', 'IPsec NAT-T', ''],
		[5060, 'TCP/UDP', 'SIP', 'VoIP signalling'], [5061, 'TCP', 'SIP TLS', ''], [5353, 'UDP', 'mDNS', 'LAN only'], [5432, 'TCP', 'PostgreSQL', 'Internal only'],
		[6514, 'TCP', 'Syslog over TLS', ''], [8080, 'TCP', 'HTTP alternate', 'Proxies, admin UIs'], [8443, 'TCP', 'HTTPS alternate', 'Admin UIs'],
		[8883, 'TCP', 'MQTT over TLS', ''], [9100, 'TCP', 'Printing (RAW)', ''], [47808, 'UDP', 'BACnet', 'Building automation'],
		['10000-20000', 'UDP', 'RTP media', 'VoIP audio / video'],
	];

	class PortReference {
		constructor(ctx) {
			this.ctx = ctx;
			this.id = 'ports';
			this.title = 'Port reference';
			this.subtitle = PORTS.length + ' common TCP / UDP ports';
			this.icon = ICONS.ports;
		}

		render() {
			this.input = h('input', { type: 'search', class: 'anex-tool-input', placeholder: 'Search port, protocol or service', 'aria-label': 'Search ports' });
			this.table = h('div', { class: 'anex-tool-ports' });
			this.input.addEventListener('input', debounce(() => this.filter(), 100));
			this.filter();

			return h('div', null, this.input, this.table);
		}

		filter() {
			const query = this.input.value.trim().toLowerCase();
			const rows = PORTS.filter((row) => !query || row.join(' ').toLowerCase().includes(query));

			this.table.innerHTML = rows.length
				? '<table class="anex-tool-table"><thead><tr><th>Port</th><th>Proto</th><th>Service</th></tr></thead><tbody>' + rows.map(([port, proto, service, note]) =>
					'<tr><td class="mono"><b>' + esc(port) + '</b></td><td>' + esc(proto) + '</td><td>' + esc(service) + (note ? '<small>' + esc(note) + '</small>' : '') + '</td></tr>').join('') + '</tbody></table>'
				: '<div class="anex-tool-note">No matching port.</div>';
		}
	}

	// ----------------------------------------------------------------- settings

	class SettingsPanel {
		constructor(ctx) {
			this.ctx = ctx;
			this.id = 'settings';
			this.title = 'Settings';
			this.subtitle = 'Behaviour of panes, prompts and views';
			this.icon = ICONS.settings;
			this.unsubscribe = null;
		}

		render() {
			this.body = h('div', { class: 'anex-tool-settings' });
			this.refresh();

			if (!this.unsubscribe) {
				this.unsubscribe = AnexDraw.events.on('pref:change', ({ key }) => {
					if (AnexDraw.settings.definitions.has(key) && !this.writing) {
						this.refresh();
					}
				});
			}

			return this.body;
		}

		refresh() {
			const settings = AnexDraw.settings;
			const sections = new Map();

			settings.list().forEach((definition) => {
				if (!sections.has(definition.section)) {
					sections.set(definition.section, []);
				}

				sections.get(definition.section).push(definition);
			});

			this.body.innerHTML = '';
			sections.forEach((definitions, section) => {
				const group = h('div', { class: 'anex-tool-settings-group' }, h('div', { class: 'anex-tool-settings-title' }, section));

				definitions.forEach((definition) => group.appendChild(this.control(definition)));
				this.body.appendChild(group);
			});

			this.body.appendChild(h('button', {
				type: 'button',
				class: 'ax-link anex-tool-reset',
				onclick: () => {
					settings.list().forEach((definition) => this.write(definition.key, definition.default));
					this.refresh();
					this.ctx.toast('Settings restored to their defaults');
				},
			}, 'Restore defaults'));
		}

		write(key, value) {
			this.writing = true;
			try {
				AnexDraw.settings.set(key, value);
			} finally {
				this.writing = false;
			}
		}

		control(definition) {
			const value = AnexDraw.settings.get(definition.key);
			const hint = definition.hint ? h('small', null, definition.hint) : null;

			if (definition.type === 'select') {
				const select = selectInput(definition.options || [], value);
				select.addEventListener('change', () => this.write(definition.key, select.value));

				return h('label', { class: 'anex-tool-setting select' }, h('span', null, h('b', null, definition.label), hint), select);
			}

			const input = h('input', { type: 'checkbox', role: 'switch', checked: Boolean(value) });
			input.addEventListener('change', () => this.write(definition.key, input.checked));

			return h('label', { class: 'anex-tool-setting' }, h('span', null, h('b', null, definition.label), hint), h('span', { class: 'anex-switch' }, input, h('i', null)));
		}
	}

	// --------------------------------------------------------------------- pane

	class ToolsPane {
		/**
		 * @param options { ui, workspace, actions, toast }
		 */
		constructor(options) {
			this.ui = options.ui;
			this.graph = options.ui.editor.graph;
			this.workspace = options.workspace;
			this.actions = options.actions || {};
			this.toastFn = options.toast || (() => {});
			this.sections = new Map();
		}

		context() {
			return {
				graph: this.graph,
				actions: this.actions,
				toast: (message) => this.toastFn(message),
				runAction: (name) => {
					const action = this.ui.actions && this.ui.actions.get(name);

					if (action && typeof action.funct === 'function') {
						action.funct();
					}
				},
				viewportCenter: (w, hgt) => (this.workspace && typeof this.workspace.getViewportCenter === 'function' ? this.workspace.getViewportCenter(w, hgt) : { x: 40, y: 40 }),
				addProduct: (id, quantity) => this.addProduct(id, quantity),
			};
		}

		mount() {
			if (!this.workspace || typeof this.workspace.registerPane !== 'function') {
				return this;
			}

			const ctx = this.context();
			this.tools = [new DiagramTools(ctx), new ProductSelector(ctx), new SubnetCalculator(ctx), new CctvCalculator(ctx), new PortReference(ctx), new SettingsPanel(ctx)];

			const pane = this.workspace.registerPane({
				id: 'tools',
				label: 'Tools',
				desc: 'Calculators, 3D view, design check & settings',
				icon: ICONS.pane,
				after: 'lab',
			});
			const body = h('div', { class: 'anex-pane-scroll anex-tools' });

			this.tools.forEach((tool) => {
				const details = h('details', { class: 'anex-tool', dataset: { tool: tool.id }, open: Boolean(tool.open) },
					h('summary', { html: '<span class="anex-tool-icon">' + tool.icon + '</span><span class="anex-tool-head"><b>' + esc(tool.title) + '</b><small>' + esc(tool.subtitle) + '</small></span>' }),
					h('div', { class: 'anex-tool-body' }, tool.render()));

				this.sections.set(tool.id, details);
				body.appendChild(details);
			});

			pane.appendChild(body);
			this.body = body;
			this.registerCommands();

			return this;
		}

		registerCommands() {
			if (typeof this.workspace.registerCommands !== 'function') {
				return;
			}

			const open = (id) => () => this.focusSection(id);

			this.workspace.registerCommands([
				{ title: 'Open 3D view of the diagram', badge: '3D', run: () => this.actions.open3d && this.actions.open3d() },
				{ title: 'Run design check', badge: 'Tools', run: () => { this.focusSection('diagram'); this.tools[0].runDesignCheck(); } },
				{ title: 'Export bill of materials (CSV)', badge: 'Tools', run: () => this.tools[0].exportBom() },
				{ title: 'Insert legend of link types', badge: 'Tools', run: () => this.tools[0].insertLegend() },
				{ title: 'Insert title block', badge: 'Tools', run: () => this.tools[0].insertTitleBlock() },
				{ title: 'AnexGATE product selector (sizing)', badge: 'Tools', run: open('selector') },
				{ title: 'Subnet calculator', badge: 'Tools', run: open('subnet') },
				{ title: 'CCTV bandwidth & storage calculator', badge: 'Tools', run: open('cctv') },
				{ title: 'Port reference (TCP / UDP)', badge: 'Tools', run: open('ports') },
				{ title: 'Settings', badge: 'Tools', run: open('settings') },
			]);
		}

		/** Opens the Tools pane on one section and scrolls it into view. */
		focusSection(id) {
			if (this.workspace) {
				this.workspace.openTab('tools');
			}

			const details = this.sections.get(id);

			if (details) {
				details.open = true;
				global.setTimeout(() => details.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60);
			}
		}

		addProduct(id, quantity) {
			const item = AnexDraw.catalog.getItem(id);

			if (!item || !this.workspace) {
				return;
			}

			const size = AnexDraw.shapes.sizeFor(item, 'front');
			const style = AnexDraw.shapes.vertexStyle(item, 'front');
			const label = AnexDraw.shapes.vertexValue(item);
			const count = clamp(quantity || 1, 1, 2);
			const cells = [];

			for (let i = 0; i < count; i += 1) {
				const cell = this.workspace.insertStyledNode(count > 1 ? label + (i ? ' (HA standby)' : ' (HA active)') : label, size.w, size.h, style);

				if (cell) {
					if (i > 0 && cells[0]) {
						const geo = cells[0].getGeometry();
						this.graph.getModel().setGeometry(cell, new global.mxGeometry(geo.x + size.w + 60, geo.y, size.w, size.h));
					}

					cells.push(cell);
				}
			}

			if (cells.length) {
				this.graph.setSelectionCells(cells);
				this.toastFn(item.name + (cells.length > 1 ? ' HA pair' : '') + ' added to the canvas');
			}
		}
	}

	AnexDraw.ToolsPane = ToolsPane;
	AnexDraw.toolsInternals = { parseIpv4, describeSubnet, intToIp, ipToInt, addressType };
})(typeof window !== 'undefined' ? window : this);
