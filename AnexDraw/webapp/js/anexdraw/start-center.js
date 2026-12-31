/**
 * Start center: the centered welcome shown on an empty canvas. Network first:
 * AnexGATE blueprints (the datasheet reference designs) with live
 * thumbnails, plus the most useful ways to start. Replaces the old floating
 * "Start Designing" box.
 */
(function (global) {
	'use strict';

	const AnexDraw = global.AnexDraw;
	const { escapeHtml: esc, debounce } = AnexDraw.util;

	const PREF_SHOW = 'startCenter.showOnStartup';

	const ICONS = {
		blank: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2.5" fill="currentColor" fill-opacity="0.12"/><path d="M12 9v6M9 12h6"/></svg>',
		open: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="currentColor" fill-opacity="0.12"/><path d="M12 10v6M9.5 12.5 12 10l2.5 2.5"/></svg>',
		templates: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="2" fill="currentColor" fill-opacity="0.14"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2" fill="currentColor" fill-opacity="0.14"/></svg>',
		close: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
		arrow: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
	};

	/** Diagram chrome left out of thumbnails so the network itself fills the card. */
	const THUMB_HIDDEN_CELLS = ['title', 'legend', 'practices'];

	/** Renders blueprint XML into SVG markup with an off-screen draw.io graph (cached). */
	class ThumbnailRenderer {
		constructor(blueprints) {
			this.blueprints = blueprints;
			this.cache = new Map();
		}

		graph() {
			if (!this.offscreen) {
				const host = global.document.createElement('div');
				host.style.cssText = 'position:absolute;left:-10000px;top:-10000px;width:1px;height:1px;overflow:hidden;visibility:hidden;';
				global.document.body.appendChild(host);
				this.offscreen = new global.Graph(host);
				this.offscreen.setEnabled(false);
				this.offscreen.setTooltips(false);
			}

			return this.offscreen;
		}

		render(id) {
			if (this.cache.has(id)) {
				return this.cache.get(id);
			}

			const graph = this.graph();
			const doc = global.mxUtils.parseXml(this.blueprints.toXml(id));
			const model = graph.getModel();

			model.beginUpdate();
			try {
				model.clear();
				new global.mxCodec(doc).decode(doc.documentElement, model);
				THUMB_HIDDEN_CELLS.map((cellId) => model.getCell(cellId)).filter(Boolean).forEach((cell) => model.remove(cell));
			} finally {
				model.endUpdate();
			}

			const svg = graph.getSvg(null, 1, 8, false, null, true);
			svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
			svg.style.width = '100%';
			svg.style.height = '100%';

			const markup = new global.XMLSerializer().serializeToString(svg);
			this.cache.set(id, markup);

			return markup;
		}
	}

	class StartCenter {
		constructor(options) {
			this.ui = options.ui;
			this.graph = options.ui.editor.graph;
			this.blueprints = options.blueprints;
			this.prefs = options.prefs;
			this.actions = options.actions;
			this.thumbs = new ThumbnailRenderer(options.blueprints);
			this.dismissed = Boolean(options.startDismissed);
			this.forced = false;
			this.filter = 'all';
		}

		mount() {
			this.root = global.document.createElement('div');
			this.root.id = 'anex-start-center';
			this.root.className = 'anex-start';
			this.root.setAttribute('role', 'dialog');
			this.root.setAttribute('aria-label', 'Start a new network design');
			this.root.innerHTML = this.markup();
			global.document.body.appendChild(this.root);

			this.root.addEventListener('click', (evt) => this.onClick(evt));
			this.root.querySelector('[data-pref="show"]').addEventListener('change', (evt) => this.prefs.set(PREF_SHOW, evt.target.checked));
			this.root.addEventListener('keydown', (evt) => {
				if (evt.key === 'Escape') {
					this.dismiss();
				}
			});

			this.graph.getModel().addListener(global.mxEvent.CHANGE, debounce(() => this.sync(), 60));
			global.addEventListener('resize', debounce(() => this.position(), 80));
			AnexDraw.events.on('layout:refresh', () => this.position());

			this.renderGallery();
			this.sync();
		}

		markup() {
			const categories = ['all'].concat([...new Set(this.blueprints.list().map((bp) => bp.category))]);

			return '<div class="anex-start-card">' +
				'<header class="anex-start-head"><div><div class="anex-start-eyebrow">AnexDRAW · Network design studio</div>' +
				'<h1>Design your network</h1><p>Start from an AnexGATE reference design taken from our datasheets and case studies, or build your own from AnexGATE products.</p></div>' +
				'<button type="button" class="ax-icon-btn" data-action="dismiss" title="Close (Esc)">' + ICONS.close + '</button></header>' +
				'<div class="anex-start-actions">' +
				this.actionTile('blank', ICONS.blank, 'Blank network canvas', 'Drag AnexGATE products & network elements', true) +
				this.actionTile('open', ICONS.open, 'Open a diagram', '.anexdraw, .drawio or .xml file') +
				this.actionTile('templates', ICONS.templates, 'Browse all templates', 'Network, cloud, study & business') +
				'</div>' +
				'<div class="anex-start-gallery-head"><h2>AnexGATE network blueprints</h2><div class="anex-start-filters" role="tablist">' +
				categories.map((cat) => '<button type="button" class="ax-chip' + (cat === 'all' ? ' active' : '') + '" data-filter="' + esc(cat) + '">' + esc(cat === 'all' ? 'All' : cat) + '</button>').join('') +
				'</div></div><div class="anex-start-gallery" data-role="gallery"></div>' +
				'<footer class="anex-start-foot"><div class="anex-start-more"><span>More ways to start:</span>' +
				'<button type="button" class="ax-link" data-action="system-design">System design from .md / .txt</button>' +
				'<button type="button" class="ax-link" data-action="from-text">Draw from text</button>' +
				'<button type="button" class="ax-link" data-action="guide">Quick guide</button></div>' +
				'<label class="anex-start-pref"><input type="checkbox" data-pref="show"' + (this.prefs.get(PREF_SHOW, true) ? ' checked' : '') + '> Show on startup</label></footer></div>';
		}

		actionTile(action, icon, title, subtitle, primary) {
			return '<button type="button" class="anex-start-tile' + (primary ? ' primary' : '') + '" data-action="' + action + '">' +
				'<span class="anex-start-tile-icon">' + icon + '</span><span class="anex-start-tile-text"><b>' + esc(title) + '</b><small>' + esc(subtitle) + '</small></span></button>';
		}

		renderGallery() {
			const gallery = this.root.querySelector('[data-role="gallery"]');
			const blueprints = this.blueprints.list().filter((bp) => this.filter === 'all' || bp.category === this.filter);

			gallery.innerHTML = blueprints.map((bp) => '<button type="button" class="anex-start-bp" data-blueprint="' + esc(bp.id) + '" title="' + esc(bp.subtitle) + '">' +
				'<span class="anex-start-bp-thumb" data-thumb="' + esc(bp.id) + '"><span class="anex-start-skeleton"></span></span>' +
				'<span class="anex-start-bp-body"><span class="anex-start-bp-cat">' + esc(bp.category) + '</span>' +
				'<b>' + esc(bp.title) + '</b><small>' + esc(bp.source ? 'From: ' + bp.source.title : '') + '</small>' +
				'<span class="anex-start-bp-cta">Use blueprint ' + ICONS.arrow + '</span></span></button>').join('');

			this.queueThumbnails();
		}

		/**
		 * Renders thumbnails lazily: only cards that scroll into view while the
		 * start center is open, one per idle slot. Nothing renders while it is
		 * closed, so the editor stays idle (rendering every blueprint up front
		 * kept the CPU busy for seconds after start-up).
		 */
		queueThumbnails() {
			const gallery = this.root.querySelector('[data-role="gallery"]');
			const pending = [];
			let scheduled = false;
			const idle = global.requestIdleCallback
				? (fn) => global.requestIdleCallback(fn, { timeout: 250 })
				: (fn) => global.setTimeout(fn, 16);
			const pump = () => {
				scheduled = false;
				const slot = pending.shift();

				if (slot && slot.isConnected && !slot.dataset.rendered) {
					slot.dataset.rendered = '1';
					try {
						slot.innerHTML = this.thumbs.render(slot.getAttribute('data-thumb'));
					} catch (err) {
						slot.innerHTML = '<span class="anex-start-thumb-error">Preview unavailable</span>';
					}
				}

				if (pending.length) {
					schedule();
				}
			};
			const schedule = () => {
				if (!scheduled) {
					scheduled = true;
					idle(pump);
				}
			};

			if (this.thumbObserver) {
				this.thumbObserver.disconnect();
			}

			if (!global.IntersectionObserver) {
				gallery.querySelectorAll('[data-thumb]').forEach((slot) => pending.push(slot));
				schedule();
				return;
			}

			this.thumbObserver = new global.IntersectionObserver((entries) => {
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						this.thumbObserver.unobserve(entry.target);
						pending.push(entry.target);
					}
				});
				schedule();
			}, { rootMargin: '240px 0px' });
			gallery.querySelectorAll('[data-thumb]').forEach((slot) => this.thumbObserver.observe(slot));
		}

		// ------------------------------------------------------------ state

		isCanvasEmpty() {
			const cells = this.graph.getModel().cells || {};

			return !Object.keys(cells).some((id) => id !== '0' && id !== '1');
		}

		shouldShow() {
			if (global.__anexStartupTarget && !this.forced) {
				return false;
			}

			return this.isCanvasEmpty() && !this.dismissed && (this.forced || this.prefs.get(PREF_SHOW, true));
		}

		sync() {
			const visible = this.shouldShow();

			this.root.classList.toggle('open', visible);

			if (visible) {
				this.position();
			} else {
				this.forced = false;
			}
		}

		open() {
			if (typeof global.__anexClearStartupTarget === 'function') {
				global.__anexClearStartupTarget();
			}

			this.dismissed = false;
			this.forced = true;

			if (!this.isCanvasEmpty()) {
				this.root.classList.add('open');
				this.position();
				return;
			}

			this.sync();
		}

		dismiss() {
			this.dismissed = true;
			this.forced = false;
			this.root.classList.remove('open');
		}

		position() {
			const container = global.document.querySelector('.geDiagramContainer');

			if (!container) {
				return;
			}

			const r = container.getBoundingClientRect();

			Object.assign(this.root.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
		}

		// ---------------------------------------------------------- events

		onClick(evt) {
			if (evt.target === this.root) {
				return;
			}

			const filter = evt.target.closest('[data-filter]');

			if (filter) {
				this.filter = filter.getAttribute('data-filter');
				this.root.querySelectorAll('[data-filter]').forEach((chip) => chip.classList.toggle('active', chip === filter));
				this.renderGallery();
				return;
			}

			const card = evt.target.closest('[data-blueprint]');

			if (card) {
				this.dismiss();
				this.actions.loadBlueprint(card.getAttribute('data-blueprint'));
				return;
			}

			const button = evt.target.closest('[data-action]');
			const action = button && button.getAttribute('data-action');
			const handlers = {
				dismiss: () => this.dismiss(),
				blank: () => this.actions.blankCanvas(),
				open: () => this.actions.openFile(),
				templates: () => this.actions.openTemplates(),
				'system-design': () => this.actions.openSystemDesign(),
				'from-text': () => this.actions.drawFromText(),
				guide: () => this.actions.openGuide(),
			};

			if (handlers[action]) {
				if (action !== 'guide') {
					this.dismiss();
				}

				handlers[action]();
			}
		}
	}

	AnexDraw.StartCenter = StartCenter;
	AnexDraw.ThumbnailRenderer = ThumbnailRenderer;
})(typeof window !== 'undefined' ? window : this);
