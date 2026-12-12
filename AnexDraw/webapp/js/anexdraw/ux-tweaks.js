/**
 * AnexDRAW UX tweaks on top of the draw.io EditorUi and AnexDraw workspace:
 *  - top-right: Save (local folder) first, then Export ▾ and Print; no Share
 *  - toolbar trimmed to Undo / Redo / Connection / Waypoints / Pen (CSS in anexdraw-ux.css)
 *  - Fullscreen button toggles real browser fullscreen (like F11)
 *  - short hover tooltips that explain Layout tab options
 *  - live text preview in the Edit tab (sticky, like the image preview)
 *  - more quick-access buttons in the bottom dock
 *  - flow animation pauses while dragging / panning / zooming
 */
(function (global) {
	'use strict';

	const AnexDraw = global.AnexDraw = global.AnexDraw || {};
	const doc = global.document;

	const ICON = {
		save: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h11l4 4v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill="currentColor" fill-opacity="0.16"/><path d="M8 3v5h7V3M8 21v-6h8v6"/></svg>',
		download: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
		caret: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
		cube: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l9 5v10l-9 5-9-5V7z" fill="currentColor" fill-opacity="0.18"/><path d="M3 7l9 5 9-5M12 12v10"/></svg>',
		check: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 4.6-3.4 8.3-8 9-4.6-.7-8-4.4-8-9V6z" fill="currentColor" fill-opacity="0.18"/><polyline points="8.5 12 11 14.5 15.5 9.5"/></svg>',
		fit: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
		print: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" fill="currentColor" fill-opacity="0.16"/><rect x="6" y="14" width="12" height="8"/></svg>',
		guide: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.16"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"/><circle cx="12" cy="17.5" r="0.6" fill="currentColor"/></svg>',
		image: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3" fill="currentColor" fill-opacity="0.16"/><circle cx="9" cy="9" r="1.8"/><path d="M21 16l-5-5-9 9"/></svg>',
	};

	function onReady(fn) {
		const timer = global.setInterval(() => {
			const app = AnexDraw.app;

			if (app && app.ui && app.ui.actions && app.workspace && app.workspace() && app.studio && app.studio()) {
				global.clearInterval(timer);
				try {
					fn(app);
				} catch (err) {
					console.error('[AnexDraw] UX tweaks failed', err);
				}
			}
		}, 120);
	}

	function runAction(ui, name) {
		const action = ui.actions.get(name);

		if (action && action.isEnabled() !== false && typeof action.funct === 'function') {
			action.funct();
		}
	}

	function el(tag, attrs, html) {
		const node = doc.createElement(tag);
		Object.keys(attrs || {}).forEach((key) => node.setAttribute(key, attrs[key]));

		if (html != null) {
			node.innerHTML = html;
		}

		return node;
	}

	// ------------------------------------------------------- top-right buttons

	function exportItems(ui) {
		return [
			{ label: 'Save', hint: 'Ctrl+S · .anexdraw to Downloads/AnexDraw', icon: ICON.save, run: () => AnexDraw.saveDiagram && AnexDraw.saveDiagram(false) },
			{ label: 'Save as…', hint: 'Save a copy with a new name', run: () => AnexDraw.saveDiagram && AnexDraw.saveDiagram(true) },
			{ sep: true },
			{ label: 'PNG image', hint: 'Picture for documents & chat', run: () => runAction(ui, 'exportPng') },
			{ label: 'SVG vector', hint: 'Sharp at any size', run: () => runAction(ui, 'exportSvg') },
			{ label: 'PDF', hint: 'For printing / sharing', run: () => runAction(ui, 'exportPdf') },
			{ label: 'HTML page (offline)', hint: 'Open in any browser, images included', run: () => runAction(ui, 'exportHtml') },
			{ label: 'JPEG image', hint: 'Smaller picture file', run: () => runAction(ui, 'exportJpg') },
			{ sep: true },
			{ label: 'Change save folder…', hint: 'Pick a different Downloads folder', run: () => AnexDraw.localSave && AnexDraw.localSave.resetFolder().then(() => AnexDraw.saveDiagram && AnexDraw.saveDiagram(false)) },
		];
	}

	function buildMenu(items, anchor) {
		closeMenus();
		const menu = el('div', { class: 'anex-ux-menu', role: 'menu' });

		items.forEach((item) => {
			if (item.sep) {
				menu.appendChild(el('div', { class: 'anex-ux-menu-sep' }));
				return;
			}

			const row = el('button', { type: 'button', role: 'menuitem', class: 'anex-ux-menu-item' },
				'<b>' + item.label + '</b>' + (item.hint ? '<small>' + item.hint + '</small>' : ''));
			row.addEventListener('click', (evt) => {
				evt.stopPropagation();
				closeMenus();
				item.run();
			});
			menu.appendChild(row);
		});

		doc.body.appendChild(menu);
		const r = anchor.getBoundingClientRect();
		menu.style.top = Math.round(r.bottom + 6) + 'px';
		menu.style.left = Math.round(Math.max(8, Math.min(global.innerWidth - menu.offsetWidth - 8, r.right - menu.offsetWidth))) + 'px';

		return menu;
	}

	function closeMenus() {
		doc.querySelectorAll('.anex-ux-menu').forEach((node) => node.remove());
	}

	function setupTopRight(app) {
		const ui = app.ui;

		const hideShare = () => {
			if (ui.shareButton) {
				ui.shareButton.classList.add('anex-hide-share');
				ui.shareButton.style.setProperty('display', 'none', 'important');
				ui.shareButton.setAttribute('aria-hidden', 'true');
				ui.shareButton.tabIndex = -1;
			}
		};
		hideShare();

		if (typeof ui.updateButtonContainer === 'function' && !ui.updateButtonContainer.__anexUx) {
			const original = ui.updateButtonContainer;
			ui.updateButtonContainer = function () {
				const result = original.apply(this, arguments);
				hideShare();
				return result;
			};
			ui.updateButtonContainer.__anexUx = true;
		}

		const print = doc.getElementById('anex-menubar-print-btn');
		const host = (print && print.parentNode) || (ui.shareButton && ui.shareButton.parentNode);

		if (!host || doc.getElementById('anex-topbar-save')) {
			return;
		}

		const save = el('button', { type: 'button', id: 'anex-topbar-save', class: 'geBtn gePrimaryBtn anex-topbar-btn', 'data-anex-tip': 'Save this diagram to your computer (Downloads/AnexDraw). Shortcut: Ctrl+S' },
			ICON.save + '<span>Save</span>');
		save.addEventListener('click', (evt) => {
			evt.preventDefault();
			AnexDraw.saveDiagram && AnexDraw.saveDiagram(false);
		});

		const exp = el('button', { type: 'button', id: 'anex-topbar-export', class: 'geBtn anex-topbar-btn anex-topbar-btn--ghost', 'aria-haspopup': 'menu', 'data-anex-tip': 'Export as PNG, SVG, PDF or offline HTML — saved to Downloads/AnexDraw' },
			ICON.download + '<span>Export</span>' + ICON.caret);
		exp.addEventListener('click', (evt) => {
			evt.preventDefault();
			evt.stopPropagation();

			if (doc.querySelector('.anex-ux-menu')) {
				closeMenus();
			} else {
				buildMenu(exportItems(ui), exp);
			}
		});

		host.insertBefore(save, print || host.firstChild);
		host.insertBefore(exp, print || null);

		if (print) {
			print.classList.add('anex-topbar-btn--ghost');
		}

		doc.addEventListener('click', closeMenus);
		global.addEventListener('resize', closeMenus);
		global.addEventListener('keydown', (evt) => {
			if (evt.key === 'Escape') {
				closeMenus();
			}
		});
	}

	// --------------------------------------------------------------- fullscreen

	function isFullscreen() {
		return !!(doc.fullscreenElement || doc.webkitFullscreenElement);
	}

	function toggleFullscreen() {
		if (isFullscreen()) {
			(doc.exitFullscreen || doc.webkitExitFullscreen).call(doc);
		} else {
			const root = doc.documentElement;
			const req = root.requestFullscreen || root.webkitRequestFullscreen;

			if (req) {
				Promise.resolve(req.call(root, { navigationUI: 'hide' })).catch(() => {});
			}
		}
	}

	function setupFullscreen(app) {
		const ui = app.ui;
		const action = ui.actions.get('fullscreen');

		if (action) {
			action.funct = toggleFullscreen;
		}

		const isFsButton = (target) => target && target.closest && target.closest('.geToolbarContainer a.geButton[title^="Fullscreen"], .geToolbarContainer a.geButton[title^="Exit Fullscreen"]');
		// draw.io binds its own handler when the button is created; intercept it.
		['pointerdown', 'mousedown', 'touchstart'].forEach((type) => doc.addEventListener(type, (evt) => {
			if (isFsButton(evt.target)) {
				evt.stopImmediatePropagation();
				evt.preventDefault();
			}
		}, true));
		doc.addEventListener('click', (evt) => {
			if (isFsButton(evt.target)) {
				evt.stopImmediatePropagation();
				evt.preventDefault();
				toggleFullscreen();
			}
		}, true);

		const sync = () => {
			const on = isFullscreen();
			doc.body.classList.toggle('anex-is-fullscreen', on);
			doc.querySelectorAll('.geToolbarContainer a.geButton[title^="Fullscreen"], .geToolbarContainer a.geButton[title^="Exit Fullscreen"]').forEach((btn) => {
				btn.setAttribute('title', on ? 'Exit Fullscreen (Esc)' : 'Fullscreen');
			});
			global.setTimeout(() => global.dispatchEvent(new global.Event('resize')), 60);
		};
		doc.addEventListener('fullscreenchange', sync);
		doc.addEventListener('webkitfullscreenchange', sync);
	}

	// ----------------------------------------------------------------- tooltips

	const TIPS = [
		['[data-space="compact"]', 'Tight: keep shapes close together when auto-arranging'],
		['[data-space="balanced"]', 'Normal: comfortable spacing for most diagrams'],
		['[data-space="airy"]', 'Airy: extra space between shapes, easier to read labels'],
		['[data-layout="flow-h"]', 'Arrange left → right, like traffic flow (Internet → firewall → switch → users)'],
		['[data-layout="tree-v"]', 'Top-down hierarchy: core at the top, branches and devices below'],
		['[data-layout="compact-tree"]', 'Indented list-style tree — fits many items in little space'],
		['[data-layout="circle"]', 'Place shapes on a ring — good for peer / mesh / hub views'],
		['[data-layout="organic"]', 'Spread connected shapes naturally so lines cross less'],
		['[data-layout="fit-center"]', 'Zoom and scroll so the whole diagram fits on screen'],
		['[data-align="left"]', 'Line up the selected shapes on their left edges'],
		['[data-align="center"]', 'Line up the selected shapes on one vertical centre line'],
		['[data-align="right"]', 'Line up the selected shapes on their right edges'],
		['[data-align="top"]', 'Line up the selected shapes on their top edges'],
		['[data-align="middle"]', 'Line up the selected shapes on one horizontal centre line'],
		['[data-align="bottom"]', 'Line up the selected shapes on their bottom edges'],
		['[data-action="distributeHorizontally"]', 'Equal left-right gaps between 3 or more selected shapes'],
		['[data-action="distributeVertically"]', 'Equal top-bottom gaps between 3 or more selected shapes'],
		['#anex-match-size', 'Make all selected shapes the same size as the first one'],
		['#anex-flip-h', 'Mirror the selected layout left ↔ right'],
		['#anex-flip-v', 'Mirror the selected layout top ↕ bottom'],
		['[data-pframe="infinite"]', 'No page border — unlimited canvas'],
		['[data-pframe="16-9"]', 'Show a 16:9 slide frame (presentations)'],
		['[data-pframe="a4"]', 'Show an A4 page frame (printing)'],
		['[data-pframe="square"]', 'Show a square 1:1 frame (social posts / cards)'],
		['[data-zoom]', (node) => 'Zoom the canvas to ' + Math.round(parseFloat(node.getAttribute('data-zoom')) * 100) + '%'],
		['[data-canvas-theme]', (node) => 'Canvas background "' + (node.getAttribute('title') || '') + '" — your shapes are not changed'],
		['#anex-opt-grid', 'Show or hide the background grid'],
		['#anex-opt-page', 'Show the printable page area'],
		['#anex-opt-guides', 'Snap guides while moving shapes, for neat alignment'],
		['#anex-opt-arrows', 'Blue arrows on hover to quickly connect / clone shapes'],
		['[data-grid]', (node) => 'Grid step ' + node.getAttribute('data-grid') + 'pt — shapes snap to this spacing'],
		['.anex-toggle-row', (node) => {
			const input = node.querySelector('input[id]');
			const match = input && TIPS.find(([sel]) => sel === '#' + input.id);

			return match ? match[1] : null;
		}],
	];

	function tipFor(node) {
		const own = node.getAttribute('data-anex-tip');

		if (own) {
			return own;
		}

		for (const [selector, text] of TIPS) {
			if (node.matches(selector)) {
				return typeof text === 'function' ? text(node) : text;
			}
		}

		return null;
	}

	function setupTooltips() {
		const tip = el('div', { id: 'anex-ux-tip', role: 'tooltip' });
		doc.body.appendChild(tip);
		let timer = null;
		let current = null;
		const selector = '[data-anex-tip], ' + TIPS.map(([sel]) => '.anex-left-drawer ' + sel).join(', ');

		const hide = () => {
			global.clearTimeout(timer);
			current = null;
			tip.classList.remove('show');
		};

		doc.addEventListener('mouseover', (evt) => {
			const target = evt.target && evt.target.closest ? evt.target.closest(selector) : null;

			if (target === current) {
				return;
			}

			hide();

			if (!target) {
				return;
			}

			const text = tipFor(target);

			if (!text) {
				return;
			}

			current = target;
			// The native title would show a second, slower tooltip.
			if (target.hasAttribute('title')) {
				target.setAttribute('data-anex-title', target.getAttribute('title'));
				target.removeAttribute('title');
			}

			timer = global.setTimeout(() => {
				if (current !== target || !target.isConnected) {
					return;
				}

				tip.textContent = text;
				tip.classList.add('show');
				const r = target.getBoundingClientRect();
				const w = tip.offsetWidth;
				const h = tip.offsetHeight;
				let top = r.bottom + 8;

				if (top + h > global.innerHeight - 8) {
					top = r.top - h - 8;
				}

				tip.style.top = Math.round(top) + 'px';
				tip.style.left = Math.round(Math.max(8, Math.min(global.innerWidth - w - 8, r.left + r.width / 2 - w / 2))) + 'px';
			}, 260);
		});
		doc.addEventListener('mousedown', hide, true);
		doc.addEventListener('scroll', hide, true);
	}

	// ------------------------------------------------------ text edit preview

	function stripHtml(value) {
		const div = doc.createElement('div');
		div.innerHTML = String(value == null ? '' : value).replace(/<br\s*\/?>/gi, '\n').replace(/<\/(div|p)>/gi, '\n');

		return (div.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
	}

	function setupTextPreview(app) {
		const ws = app.workspace();
		const graph = app.ui.editor.graph;
		const card = ws.editTextCard || doc.getElementById('anex-edit-text-card');

		if (!card || card.querySelector('.anex-etxt-preview')) {
			return;
		}

		const box = el('div', { class: 'anex-etxt-preview', 'aria-live': 'polite' }, '<div class="anex-etxt-preview-label">Preview</div><div class="anex-etxt-preview-text"></div>');
		const title = card.querySelector('.anex-sec-title');
		card.insertBefore(box, title ? title.nextSibling : card.firstChild);
		const text = box.querySelector('.anex-etxt-preview-text');
		let raf = 0;

		const update = () => {
			raf = 0;
			const cell = graph.getSelectionCell();

			if (!cell || card.style.display === 'none') {
				return;
			}

			const style = graph.getCellStyle(cell) || {};
			const fontStyle = parseInt(style.fontStyle || '0', 10) || 0;
			const label = stripHtml(graph.getLabel(cell)) || 'Double-click the shape to type a label';
			const fill = style.labelBackgroundColor && style.labelBackgroundColor !== 'none' && style.labelBackgroundColor !== 'default'
				? style.labelBackgroundColor
				: (style.fillColor && style.fillColor !== 'none' && style.fillColor !== 'default' ? style.fillColor : '#FFFFFF');

			text.textContent = label.length > 220 ? label.slice(0, 220) + '…' : label;
			text.style.fontFamily = style.fontFamily || 'Helvetica, Arial, sans-serif';
			text.style.fontSize = Math.max(10, Math.min(30, parseFloat(style.fontSize) || 12)) + 'px';
			text.style.color = style.fontColor && style.fontColor !== 'default' ? style.fontColor : '#0F172A';
			text.style.fontWeight = fontStyle & 1 ? '700' : '400';
			text.style.fontStyle = fontStyle & 2 ? 'italic' : 'normal';
			text.style.textDecoration = fontStyle & 4 ? 'underline' : 'none';
			text.style.textAlign = style.align || 'center';
			text.style.background = /^#|^rgb/i.test(fill) ? fill : '#FFFFFF';
		};
		const schedule = () => {
			if (!raf) {
				raf = global.requestAnimationFrame(update);
			}
		};

		graph.getSelectionModel().addListener(global.mxEvent.CHANGE, schedule);
		graph.getModel().addListener(global.mxEvent.CHANGE, schedule);
		new global.MutationObserver(schedule).observe(card, { attributes: true, attributeFilter: ['style'] });
		schedule();
	}

	// ------------------------------------------------------------- quick dock

	function setupDock(app) {
		const dock = doc.getElementById('anex-studio-dock');

		if (!dock || dock.querySelector('#anex-dock-save')) {
			return;
		}

		const ui = app.ui;
		const tools = app.tools;
		const items = [
			{ id: 'anex-dock-save', icon: ICON.save, label: 'Save', tip: 'Save to Downloads/AnexDraw (Ctrl+S)', run: () => AnexDraw.saveDiagram && AnexDraw.saveDiagram(false), accent: 'accent-emerald' },
			{ id: 'anex-dock-png', icon: ICON.image, label: 'PNG', tip: 'Export the diagram as a PNG picture', run: () => runAction(ui, 'exportPng') },
			{ id: 'anex-dock-print', icon: ICON.print, label: 'Print', tip: 'Print with AnexGATE watermark & paper size', run: () => (global.AnexPrint && global.AnexPrint.open ? global.AnexPrint.open() : runAction(ui, 'print')) },
			{ sep: true },
			{ id: 'anex-dock-3d', icon: ICON.cube, label: '3D View', tip: 'See each component of the diagram in 3D', run: () => {
				const cell = ui.editor.graph.getSelectionCell();
				app.view3d && app.view3d.open(cell || undefined);
			} },
			{ id: 'anex-dock-check', icon: ICON.check, label: 'Design Check', tip: 'Check the network design for risks (single WAN, no HA, exposed NVR…)', run: () => {
				if (tools && typeof tools.focusSection === 'function') {
					tools.focusSection('diagram');

					if (tools.tools && tools.tools[0] && typeof tools.tools[0].runDesignCheck === 'function') {
						tools.tools[0].runDesignCheck();
					}
				}
			} },
			{ id: 'anex-dock-fit', icon: ICON.fit, label: 'Fit', tip: 'Fit the whole diagram on screen', run: () => {
				const studio = app.studio();
				studio && typeof studio.fitAndRecenter === 'function' ? studio.fitAndRecenter() : runAction(ui, 'fitWindow');
			} },
			{ id: 'anex-dock-guide', icon: ICON.guide, label: 'Guide', tip: 'Quick how-to guide', run: () => app.guide && app.guide.open() },
		];

		dock.appendChild(el('span', { class: 'anex-dock-sep' }));
		items.forEach((item) => {
			if (item.sep) {
				dock.appendChild(el('span', { class: 'anex-dock-sep' }));
				return;
			}

			const btn = el('button', {
				type: 'button',
				id: item.id,
				class: 'anex-pill-btn anex-dock-btn anex-dock-hover-pill' + (item.accent ? ' ' + item.accent : ''),
				'data-anex-tip': item.tip,
				'aria-label': item.label,
			}, '<span class="anex-dock-ico">' + item.icon + '</span><span class="anex-dock-expand-lbl">' + item.label + '</span>');
			btn.addEventListener('click', (evt) => {
				evt.preventDefault();
				item.run();
			});
			dock.appendChild(btn);
		});

		// Existing dock buttons: short explanations too.
		const tips = {
			'anex-flow-toggle': 'Play / pause the moving traffic on links (off = faster editing)',
			'anex-walk-btn': 'Step-by-step walkthrough of how traffic flows',
			'anex-quiz-btn': 'Hide labels and test yourself',
			'anex-dark-btn': 'Give selected (or all) shapes the AnexGATE glass style',
			'anex-tools-btn': 'Lab tools: smart builder, CIDR, export & more',
			'anex-cmd-btn': 'Search any command or template (Ctrl+K)',
		};
		Object.keys(tips).forEach((id) => {
			const node = doc.getElementById(id);

			if (node) {
				node.setAttribute('data-anex-tip', tips[id]);
				node.removeAttribute('title');
			}
		});

		const studio = app.studio();

		if (studio && typeof studio.syncPositions === 'function') {
			studio.syncPositions();
		}
	}

	// ----------------------------------------------------- flow & performance

	function setupFlowPerformance(app) {
		const ui = app.ui;
		const graph = ui.editor.graph;
		const studio = app.studio();
		const body = doc.body;
		let idleTimer = null;

		// Keep newly drawn connectors in step with the Flow toggle.
		const syncNewEdgeFlow = () => {
			const value = studio.flowEnabled ? '1' : '0';
			[graph.currentEdgeStyle, graph.defaultEdgeStyle].forEach((style) => {
				if (style) {
					style.flowAnimation = value;
				}
			});
		};

		if (studio && typeof studio.applyFlowSettings === 'function' && !studio.applyFlowSettings.__anexUx) {
			const original = studio.applyFlowSettings;
			studio.applyFlowSettings = function () {
				const result = original.apply(this, arguments);
				syncNewEdgeFlow();
				return result;
			};
			studio.applyFlowSettings.__anexUx = true;
		}

		syncNewEdgeFlow();

		// New connectors: 3pt by default.
		[graph.currentEdgeStyle, graph.defaultEdgeStyle].forEach((style) => {
			if (style && (style.strokeWidth == null || String(style.strokeWidth) === '1')) {
				style.strokeWidth = '3';
			}
		});

		// draw.io builds a new connector's style from a fixed key list that leaves out the width.
		if (typeof graph.createCurrentEdgeStyle === 'function' && !graph.createCurrentEdgeStyle.__anexUx) {
			const originalCreate = graph.createCurrentEdgeStyle;
			graph.createCurrentEdgeStyle = function () {
				let style = originalCreate.apply(this, arguments);
				const width = this.currentEdgeStyle && this.currentEdgeStyle.strokeWidth;

				if (width && !/(^|;)strokeWidth=/.test(style)) {
					style += (/;$/.test(style) || !style ? '' : ';') + 'strokeWidth=' + width + ';';
				}

				return style;
			};
			graph.createCurrentEdgeStyle.__anexUx = true;
		}

		const busy = () => {
			if (!body.classList.contains('anex-interacting')) {
				body.classList.add('anex-interacting');
			}

			global.clearTimeout(idleTimer);
			idleTimer = global.setTimeout(() => body.classList.remove('anex-interacting'), 450);
		};
		const container = graph.container;

		container.addEventListener('pointerdown', busy, { passive: true });
		container.addEventListener('pointermove', (evt) => {
			if (evt.buttons) {
				busy();
			}
		}, { passive: true });
		container.addEventListener('wheel', busy, { passive: true });
	}

	onReady((app) => {
		[setupTopRight, setupFullscreen, setupTextPreview, setupDock, setupFlowPerformance].forEach((step) => {
			try {
				step(app);
			} catch (err) {
				console.error('[AnexDraw] UX tweak failed:', step.name, err);
			}
		});
		setupTooltips();
	});
})(typeof window !== 'undefined' ? window : this);
