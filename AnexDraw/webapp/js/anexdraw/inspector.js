/**
 * AnexGATE product inspector: right-docked panel that explains the AnexGATE
 * product selected on the canvas - overview, specifications, best practices,
 * connections and datasheet - with quick actions (swap model, spec card,
 * rear view). Only AnexGATE products open it; generic shapes, links and
 * third-party devices never do. Opened from its toggle with nothing selected
 * it shows the design overview: bill of materials and best-practice checks.
 */
(function (global) {
	'use strict';

	const AnexDraw = global.AnexDraw;
	const { escapeHtml: esc, debounce } = AnexDraw.util;

	AnexDraw.settings.define({
		key: 'inspector.autoShow',
		label: 'Show product details on click',
		hint: 'Open the details panel when you click an AnexGATE product on the canvas.',
		section: 'Canvas',
		default: true,
		order: 10,
	});

	const PANEL_WIDTH = 340;
	const GAP = 12;
	const FAMILY_LABELS = {
		'anexgate-usg': 'AnexGATE · Security Gateway',
		'anexgate-ace': 'AnexGATE · SD-WAN Router',
		'anexgate-edge': 'AnexGATE · AnexFUSE / VPN Concentrator',
		'anexgate-cloud': 'AnexGATE · Cloud Service',
	};
	const SEVERITY_LABELS = { critical: 'Critical', warning: 'Warning', info: 'Suggestion' };

	const ICONS = {
		close: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
		pin: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h6l-1 6 4 4H6l4-4z"/><path d="M12 14v6"/></svg>',
		info: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
		check: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
		doc: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
	};

	function plainText(html) {
		return String(html || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
	}

	function list(items, className) {
		return items && items.length ? '<ul class="' + className + '">' + items.map((item) => '<li>' + esc(item) + '</li>').join('') + '</ul>' : '';
	}

	class Inspector {
		constructor(options) {
			this.ui = options.ui;
			this.graph = options.ui.editor.graph;
			this.catalog = options.catalog;
			this.shapes = options.shapes;
			this.checker = options.checker;
			this.layout = options.layout;
			this.prefs = options.prefs;
			this.toast = options.toast || (() => {});
			this.isOpen = false;
			this.pinned = this.prefs.get('inspector.pinned', false);
			this.autoShow = AnexDraw.settings.get('inspector.autoShow');
			this.tab = 'overview';
			this.scheduleRender = debounce(() => this.render(), 120);
		}

		mount() {
			this.panel = document.createElement('aside');
			this.panel.id = 'anex-inspector';
			this.panel.className = 'anex-inspector';
			this.panel.setAttribute('role', 'complementary');
			this.panel.setAttribute('aria-label', 'Network item details');
			this.panel.addEventListener('click', (evt) => this.onClick(evt));
			this.panel.addEventListener('change', (evt) => this.onChange(evt));

			this.toggleBtn = document.createElement('button');
			this.toggleBtn.type = 'button';
			this.toggleBtn.id = 'anex-inspector-toggle';
			this.toggleBtn.className = 'ax-btn anex-insp-toggle';
			this.toggleBtn.title = 'AnexGATE product details, bill of materials and design checks';
			this.toggleBtn.innerHTML = ICONS.info + '<span>Details</span>';
			this.toggleBtn.addEventListener('click', () => (this.isOpen ? this.close(true) : this.open(true)));

			document.body.appendChild(this.panel);
			document.body.appendChild(this.toggleBtn);

			this.graph.getSelectionModel().addListener(global.mxEvent.CHANGE, () => this.onSelectionChange());
			const syncToggle = debounce(() => this.syncToggle(), 200);
			this.graph.getModel().addListener(global.mxEvent.CHANGE, () => {
				if (this.isOpen) {
					this.scheduleRender();
				}

				syncToggle();
			});
			global.addEventListener('resize', debounce(() => this.position(), 80));
			AnexDraw.events.on('layout:refresh', () => this.position());
			AnexDraw.events.on('pref:change', ({ key, value }) => {
				if (key === 'inspector.autoShow') {
					this.autoShow = Boolean(value);

					if (this.isOpen) {
						this.render();
					}
				}
			});
			this.syncToggle();

			if (this.pinned) {
				this.open(false);
			} else {
				this.position();
			}
		}

		// ------------------------------------------------------------ state

		onSelectionChange() {
			const target = this.currentTarget();

			if (target.kind === 'product') {
				if (this.isOpen || this.autoShow) {
					if (!this.isOpen) {
						this.tab = 'overview';
					}

					this.open(false);
					this.reveal(target.cell);
				}
			} else if (target.kind === 'none' && this.pinned) {
				this.open(false);
			} else if (this.isOpen) {
				// Generic shapes, links and third-party devices never show details.
				this.close(false);
			}
		}

		/** The toggle only appears once the diagram contains network items. */
		syncToggle() {
			if (this.toggleBtn) {
				this.toggleBtn.hidden = !this.isOpen && !this.hasNetworkContent();
			}
		}

		hasNetworkContent() {
			const cells = this.graph.getModel().cells || {};

			return Object.keys(cells).some((id) => {
				const style = cells[id] && cells[id].style;

				return typeof style === 'string' && style.indexOf('anexItem=') >= 0;
			});
		}

		open(byUser) {
			if (byUser) {
				this.pinned = true;
				this.prefs.set('inspector.pinned', true);
			}

			this.isOpen = true;
			this.panel.classList.add('open');
			this.toggleBtn.classList.add('active');
			this.syncToggle();
			this.position();
			this.render();
		}

		close(byUser) {
			if (byUser) {
				this.pinned = false;
				this.prefs.set('inspector.pinned', false);
			}

			this.isOpen = false;
			this.panel.classList.remove('open');
			this.toggleBtn.classList.remove('active');
			this.syncToggle();
			this.position();
		}

		position() {
			const container = document.querySelector('.geDiagramContainer');

			if (!container || !this.panel) {
				return;
			}

			const r = container.getBoundingClientRect();
			const right = Math.max(0, global.innerWidth - r.right) + GAP;
			const width = Math.min(PANEL_WIDTH, Math.max(260, r.width * 0.42));

			Object.assign(this.panel.style, {
				top: (r.top + GAP) + 'px',
				right: right + 'px',
				width: width + 'px',
				height: Math.max(200, r.height - 2 * GAP) + 'px',
			});

			Object.assign(this.toggleBtn.style, {
				top: (r.top + GAP) + 'px',
				right: (this.isOpen ? right + width + 8 : right) + 'px',
			});

			this.layout.setInset('right', this.isOpen ? width + GAP + 8 : 0);
		}

		/** Scrolls the canvas when the selected cell sits behind the docked panel. */
		reveal(cell) {
			const state = this.graph.view.getState(cell);
			const visible = this.layout.canvasRect();
			const container = this.graph.container;

			if (!state || !visible || !container) {
				return;
			}

			const screenRight = container.getBoundingClientRect().left - container.scrollLeft + state.x + state.width;
			const overflow = screenRight - (visible.right - 2 * GAP);

			if (overflow > 0) {
				container.scrollLeft += Math.ceil(overflow + 2 * GAP);
			}
		}

		/** Classifies the current selection: one AnexGATE product, nothing, or anything else. */
		currentTarget() {
			const cells = this.graph.getSelectionCells();

			if (cells.length === 0) {
				return { kind: 'none' };
			}

			if (cells.length === 1 && this.graph.getModel().isVertex(cells[0])) {
				const resolved = this.catalog.productForStyle(cells[0].style || '');

				if (resolved) {
					return { kind: 'product', cell: cells[0], resolved };
				}
			}

			return { kind: 'other', cells };
		}

		// ---------------------------------------------------------- render

		render() {
			if (!this.isOpen) {
				return;
			}

			const target = this.currentTarget();
			const html = target.kind === 'product' ? this.renderItem(target.cell, target.resolved) : this.renderOverview();

			const scroll = this.panel.querySelector('.anex-insp-body');
			const scrollTop = scroll && this.lastKey === this.renderKey(target) ? scroll.scrollTop : 0;

			this.panel.innerHTML = html + this.renderFooter();
			this.lastKey = this.renderKey(target);

			const body = this.panel.querySelector('.anex-insp-body');

			if (body) {
				body.scrollTop = scrollTop;
			}
		}

		renderKey(target) {
			return target.kind + ':' + (target.cell ? target.cell.id : '') + ':' + this.tab;
		}

		header(options) {
			const media = options.image
				? '<div class="anex-insp-media"><img src="' + esc(options.image) + '" alt=""></div>'
				: options.swatch ? '<div class="anex-insp-media swatch"><span style="border-top:4px ' + options.swatch.style + ' ' + esc(options.swatch.color) + '"></span></div>' : '';

			return '<header class="anex-insp-head">' + media +
				'<div class="anex-insp-titles"><div class="anex-insp-eyebrow">' + esc(options.eyebrow || '') + '</div>' +
				'<h2 title="' + esc(options.title) + '">' + esc(options.title) + '</h2>' +
				(options.subtitle ? '<div class="anex-insp-sub">' + esc(options.subtitle) + '</div>' : '') + '</div>' +
				'<div class="anex-insp-head-actions">' +
				'<button type="button" class="ax-icon-btn' + (this.pinned ? ' active' : '') + '" data-action="pin" title="' + (this.pinned ? 'Unpin panel' : 'Keep panel open') + '" aria-pressed="' + this.pinned + '">' + ICONS.pin + '</button>' +
				'<button type="button" class="ax-icon-btn" data-action="close" title="Close details">' + ICONS.close + '</button></div></header>';
		}

		tabs(names) {
			if (!names.includes(this.tab)) {
				this.tab = names[0];
			}

			const labels = { overview: 'Overview', specs: 'Specifications', practices: 'Best practices', connections: 'Connections' };

			return '<nav class="anex-insp-tabs" role="tablist">' + names.map((name) =>
				'<button type="button" role="tab" class="anex-insp-tab' + (name === this.tab ? ' active' : '') + '" aria-selected="' + (name === this.tab) + '" data-tab="' + name + '">' + labels[name] + '</button>').join('') + '</nav>';
		}

		practices(items) {
			return items && items.length
				? '<ol class="anex-insp-practices">' + items.map((tip) => '<li><span class="anex-insp-tick">' + ICONS.check + '</span><span>' + esc(tip) + '</span></li>').join('') + '</ol>'
				: '<p class="anex-insp-muted">No specific practices for this item. See the design checks in the overview.</p>';
		}

		renderItem(cell, resolved) {
			const item = resolved.entry;
			const tabs = ['overview', 'specs', 'practices', 'connections']
				.filter((name) => (name !== 'specs' || item.specs.length > 0) && (name !== 'connections' || !resolved.specCard));
			const connections = this.connectionsOf(cell);
			let body = '';

			if (this.tab === 'overview' || !tabs.includes(this.tab)) {
				body = this.itemOverview(cell, resolved);
			} else if (this.tab === 'specs') {
				body = '<table class="anex-insp-specs">' + item.specs.map(([key, value]) => '<tr><th>' + esc(key) + '</th><td>' + esc(value) + '</td></tr>').join('') + '</table>';
			} else if (this.tab === 'practices') {
				body = this.practices(item.bestPractices);
			} else {
				body = this.connectionsList(connections);
			}

			return this.header({
				image: resolved.view === 'rear' && item.rearImage ? item.rearImage : item.image,
				eyebrow: FAMILY_LABELS[item.family] || (this.catalog.categories.get(item.category) || {}).title || 'Network item',
				title: item.name,
				subtitle: item.series || '',
			}) + this.tabs(tabs) + '<div class="anex-insp-body">' + body + '</div>';
		}

		itemOverview(cell, resolved) {
			const item = resolved.entry;
			const parts = [];

			if (resolved.specCard) {
				parts.push('<div class="anex-insp-banner">Spec card for <b>' + esc(item.name) + '</b>. Select the product itself to swap the model or show its rear panel.</div>');
			}

			if (item.summary) {
				parts.push('<p class="anex-insp-summary">' + esc(item.summary) + '</p>');
			}

			if (item.highlights.length) {
				parts.push('<div class="anex-insp-tiles">' + item.highlights.map(([label, value]) =>
					'<div class="anex-insp-tile"><span>' + esc(label) + '</span><b>' + esc(value) + '</b></div>').join('') + '</div>');
			}

			parts.push(this.itemActions(cell, resolved));

			if (item.useCases.length) {
				parts.push('<h3>Ideal for</h3>' + list(item.useCases, 'anex-insp-list'));
			}

			if (item.features.length) {
				parts.push('<h3>Key features</h3>' + list(item.features, 'anex-insp-list'));
			}

			if (item.recommendation) {
				const choices = item.recommendation.items.map((id) => this.catalog.getItem(id)).filter(Boolean);
				parts.push('<div class="anex-insp-reco"><h3>AnexGATE recommendation</h3><p>' + esc(item.recommendation.text) + '</p><div class="anex-insp-chips">' +
					choices.map((choice) => '<button type="button" class="ax-btn ax-btn--sm" data-action="replace" data-item="' + esc(choice.id) + '" title="Replace with ' + esc(choice.name) + '">' + esc(choice.name.replace(/^AnexGATE /, '')) + '</button>').join('') + '</div></div>');
			}

			parts.push('<h3>Top best practices</h3>' + this.practices(item.bestPractices.slice(0, 3)) +
				(item.bestPractices.length > 3 ? '<button type="button" class="ax-link" data-tab="practices">See all ' + item.bestPractices.length + ' best practices →</button>' : ''));

			return parts.join('');
		}

		itemActions(cell, resolved) {
			const item = resolved.entry;
			const buttons = [];
			const datasheet = this.catalog.datasheetUrl(item);

			if (datasheet) {
				buttons.push('<a class="ax-btn ax-btn--primary ax-btn--sm" href="' + esc(datasheet) + '" target="_blank" rel="noopener">' + ICONS.doc + '<span>Datasheet</span></a>');
			}

			if (resolved.specCard) {
				return '<div class="anex-insp-actions">' + buttons.join('') + '</div>';
			}

			if (item.kind === 'product') {
				buttons.push('<button type="button" class="ax-btn ax-btn--sm" data-action="spec-card">Add spec card</button>');
			}

			if (item.rearImage) {
				buttons.push('<button type="button" class="ax-btn ax-btn--sm" data-action="toggle-view">' + (resolved.view === 'rear' ? 'Show front' : 'Show rear panel') + '</button>');
			}

			const alternatives = this.catalog.alternativesFor(item.id);
			const swap = alternatives.length
				? '<label class="anex-insp-field"><span>Swap model</span><select class="ax-select" data-action="swap"><option value="">' + esc(item.name) + ' (current)</option>' +
					alternatives.map((alt) => '<option value="' + esc(alt.id) + '">' + esc(alt.name) + (alt.highlights[0] ? ' - ' + esc(alt.highlights[0][1]) : '') + '</option>').join('') + '</select></label>'
				: '';

			return '<div class="anex-insp-actions">' + buttons.join('') + '</div>' + swap;
		}

		connectionsOf(cell) {
			const model = this.graph.getModel();

			return this.graph.getEdges(cell, null, true, true, true).map((edge) => {
				const resolved = this.catalog.resolveStyle(edge.style || '', true);
				const peer = model.getTerminal(edge, true) === cell ? model.getTerminal(edge, false) : model.getTerminal(edge, true);

				return { edge, link: resolved ? resolved.entry : null, peer };
			});
		}

		connectionsList(connections) {
			if (!connections.length) {
				return '<p class="anex-insp-muted">No connections yet. Drag a link from <b>Network · Sites, Zones &amp; Links</b> or hover the device and drag an arrow to connect it.</p>';
			}

			return '<ul class="anex-insp-conns">' + connections.map(({ edge, link, peer }) => {
				const name = peer ? (plainText(this.graph.convertValueToString(peer)) || this.peerName(peer)) : 'Unconnected end';

				return '<li><button type="button" data-action="select" data-cells="' + esc(peer ? peer.id : edge.id) + '">' +
					'<span class="anex-insp-line" style="border-top-color:' + esc(link ? link.color : '#94A3B8') + '"></span>' +
					'<span><b>' + esc(name) + '</b><small>' + esc(link ? link.name : 'Connector') + '</small></span></button></li>';
			}).join('') + '</ul>';
		}

		peerName(cell) {
			const resolved = this.catalog.resolveStyle(cell.style || '', false);

			return resolved ? resolved.entry.name : 'Shape';
		}

		renderOverview() {
			const snapshot = AnexDraw.DesignChecker.snapshotGraph(this.graph, this.catalog);
			const findings = this.checker.run(snapshot);
			const items = snapshot.nodes.map((node) => this.catalog.getItem(node.itemId));
			const products = items.filter((item) => item.kind === 'product').length;
			const tip = '<div class="anex-insp-banner">Click any AnexGATE product on the canvas to see its specifications, datasheet and best practices.</div>';

			const checks = snapshot.nodes.length === 0
				? '<p class="anex-insp-muted">Add AnexGATE products and network elements to run design checks.</p>'
				: findings.length === 0
					? '<div class="anex-insp-ok">' + ICONS.check + '<span>No issues found - the design follows AnexGATE best practices.</span></div>'
					: '<ul class="anex-insp-findings">' + findings.map((finding) => '<li class="sev-' + finding.severity + '"><div><span class="anex-insp-sev">' + SEVERITY_LABELS[finding.severity] + '</span><b>' + esc(finding.title) + '</b></div><p>' + esc(finding.message) + '</p>' +
						'<button type="button" class="ax-link" data-action="select" data-cells="' + esc(finding.cellIds.join(',')) + '">Show on canvas →</button></li>').join('') + '</ul>';

			return this.header({ eyebrow: 'AnexDraw', title: 'Design overview', subtitle: snapshot.nodes.length + ' devices · ' + products + ' AnexGATE products · ' + snapshot.edges.length + ' links' }) +
				'<div class="anex-insp-body">' + tip + '<h3>Design checks</h3>' + checks + this.bomTable(items, true) + '</div>';
		}

		bomTable(items, withCopy) {
			if (!items.length) {
				return '';
			}

			const counts = new Map();
			items.forEach((item) => counts.set(item, (counts.get(item) || 0) + 1));
			const rows = [...counts.entries()].sort((a, b) => (a[0].kind === 'product' ? 0 : 1) - (b[0].kind === 'product' ? 0 : 1) || b[1] - a[1]);
			this.lastBom = rows;

			return '<h3>Bill of materials</h3><table class="anex-insp-bom"><thead><tr><th>Item</th><th>Qty</th></tr></thead><tbody>' +
				rows.map(([item, qty]) => '<tr><td><b>' + esc(item.name) + '</b>' + (item.series ? '<small>' + esc(item.series) + '</small>' : '') + '</td><td>' + qty + '</td></tr>').join('') +
				'</tbody></table>' + (withCopy ? '<button type="button" class="ax-btn ax-btn--sm" data-action="copy-bom">Copy BOM as CSV</button>' : '');
		}

		renderFooter() {
			return '<footer class="anex-insp-foot"><label><input type="checkbox" data-action="auto-show"' + (this.autoShow ? ' checked' : '') + '> Show details when I click an AnexGATE product</label></footer>';
		}

		// ---------------------------------------------------------- events

		onClick(evt) {
			const tabBtn = evt.target.closest('[data-tab]');

			if (tabBtn) {
				this.tab = tabBtn.getAttribute('data-tab');
				this.render();
				return;
			}

			const btn = evt.target.closest('button[data-action]');

			if (!btn) {
				return;
			}

			const action = btn.getAttribute('data-action');
			const target = this.currentTarget();

			if (action === 'close') {
				this.close(true);
			} else if (action === 'pin') {
				this.pinned = !this.pinned;
				this.prefs.set('inspector.pinned', this.pinned);
				this.render();
			} else if (action === 'select') {
				this.selectCells(btn.getAttribute('data-cells').split(','));
			} else if (action === 'copy-bom') {
				this.copyBom();
			} else if (target.cell && action === 'spec-card') {
				this.addSpecCard(target.cell, target.resolved.entry);
			} else if (target.cell && action === 'toggle-view') {
				this.replaceItem(target.cell, target.resolved, target.resolved.entry, target.resolved.view === 'rear' ? 'front' : 'rear');
			} else if (target.cell && action === 'replace') {
				this.replaceItem(target.cell, target.resolved, this.catalog.getItem(btn.getAttribute('data-item')), 'front');
			}
		}

		onChange(evt) {
			const action = evt.target.getAttribute('data-action');
			const target = this.currentTarget();

			if (action === 'auto-show') {
				AnexDraw.settings.set('inspector.autoShow', evt.target.checked);
			} else if (action === 'swap' && evt.target.value && target.cell) {
				this.replaceItem(target.cell, target.resolved, this.catalog.getItem(evt.target.value), 'front');
			}
		}

		// --------------------------------------------------------- actions

		selectCells(ids) {
			const model = this.graph.getModel();
			const cells = ids.map((id) => model.getCell(id)).filter(Boolean);

			if (cells.length) {
				this.graph.setSelectionCells(cells);
				this.graph.scrollCellToVisible(cells[0], true);
			}
		}

		setLabel(cell, label) {
			const model = this.graph.getModel();
			const value = cell.value;

			if (value != null && typeof value === 'object' && typeof value.cloneNode === 'function') {
				const clone = value.cloneNode(true);
				clone.setAttribute('label', label);
				model.setValue(cell, clone);
			} else {
				model.setValue(cell, label);
			}
		}

		replaceItem(cell, resolved, item, view) {
			if (!item) {
				return;
			}

			const model = this.graph.getModel();
			const geo = cell.geometry.clone();
			const size = this.shapes.sizeFor(item, view, view === 'rear' ? geo.width : null);
			const center = { x: geo.x + geo.width / 2, y: geo.y + geo.height / 2 };
			const oldLabel = plainText(this.graph.convertValueToString(cell));
			const keepLabel = oldLabel && (!resolved || oldLabel !== resolved.entry.label);

			geo.width = size.w;
			geo.height = size.h;
			geo.x = Math.round(center.x - size.w / 2);
			geo.y = Math.round(center.y - size.h / 2);

			model.beginUpdate();
			try {
				model.setStyle(cell, this.shapes.vertexStyle(item, view));
				model.setGeometry(cell, geo);

				if (!keepLabel) {
					this.setLabel(cell, this.shapes.vertexValue(item));
				}
			} finally {
				model.endUpdate();
			}

			this.toast(view === 'rear' ? 'Showing rear panel' : 'Now using ' + item.name);
		}

		addSpecCard(cell, item) {
			const card = this.shapes.specCard(item);
			const geo = cell.geometry;
			const graph = this.graph;

			graph.getModel().beginUpdate();
			try {
				graph.insertVertex(graph.getModel().getParent(cell), null, card.value, geo.x + geo.width + 24, geo.y, card.size.w, card.size.h, card.style);
			} finally {
				graph.getModel().endUpdate();
			}

			graph.setSelectionCell(cell);
			this.toast('Spec card added next to ' + item.name);
		}

		copyBom() {
			const rows = [['Item', 'Series', 'Qty']].concat((this.lastBom || []).map(([item, qty]) => [item.name, item.series || '', String(qty)]));
			const csv = rows.map((row) => row.map((value) => '"' + String(value).replace(/"/g, '""') + '"').join(',')).join('\n');
			const done = () => this.toast('Bill of materials copied (' + (rows.length - 1) + ' lines)');

			if (global.navigator && global.navigator.clipboard) {
				global.navigator.clipboard.writeText(csv).then(done, () => this.toast('Copy failed - clipboard not available'));
			}
		}
	}

	AnexDraw.Inspector = Inspector;
})(typeof window !== 'undefined' ? window : this);
