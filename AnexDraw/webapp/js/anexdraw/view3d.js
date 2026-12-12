/**
 * 3D component viewer.
 *
 * Lists every component on the current page (devices, AnexGATE products,
 * links and title/legend/note decals) in a side panel; the picked one is
 * shown alone as a solid 3D object (a CSS box whose front face is the
 * component's own image or a clone of its live SVG) that can be rotated,
 * zoomed and browsed one by one. The diagram itself is never changed.
 *
 * Public API: new AnexDraw.View3D({ ui }), .open([cell]), .close()
 */
(function (global) {
	'use strict';

	const AnexDraw = global.AnexDraw;
	const { h, clamp } = AnexDraw.util;
	const SVG_NS = 'http://www.w3.org/2000/svg';

	AnexDraw.settings
		.define({ key: 'view3d.animateLinks', label: 'Animate traffic on links in 3D view', section: '3D view', default: true, order: 41 })
		.define({ key: 'view3d.autoRotate', label: 'Spin the component when the 3D view opens', section: '3D view', default: false, order: 42 });

	const ZONE_RE = /swimlane|container=1|anexZone|group/;
	const DECAL_RE = /(^|;)text;|anexLegend|anexTitleBlock|anexNote|anexSpecCard/;
	const DECAL_ID_RE = /^(notes|practices|legend|title)/;

	const GROUPS = [
		{ id: 'product', title: 'AnexGATE products', pill: 'AnexGATE product' },
		{ id: 'device', title: 'Devices & shapes', pill: 'Device' },
		{ id: 'link', title: 'Links', pill: 'Link' },
		{ id: 'note', title: 'Titles, legends & notes', pill: 'Note' },
	];
	const GROUP_ORDER = Object.fromEntries(GROUPS.map((group, index) => [group.id, index]));

	const VIEWS = { iso: { tilt: 22, spin: -34 }, front: { tilt: 2, spin: 0 }, top: { tilt: 88, spin: 0 } };

	/* Face normals in object space (CSS axes: x right, y down, z towards the viewer). */
	const FACES = { front: [0, 0, 1], back: [0, 0, -1], right: [1, 0, 0], left: [-1, 0, 0], top: [0, -1, 0], bottom: [0, 1, 0] };
	const LIGHT = (() => {
		const v = [-0.45, -0.75, 0.55];
		const len = Math.hypot(...v);

		return v.map((n) => n / len);
	})();

	const colorCache = new Map();
	let decoder = null;

	// ------------------------------------------------------------- helpers

	function toText(html) {
		const text = String(html == null ? '' : html)
			.replace(/<\/?(br|div|p|li|ul|ol|h\d|tr|td|th|table)\b[^>]*>/gi, ' ')
			.replace(/<[^>]*>/g, '');

		decoder = decoder || global.document.createElement('textarea');
		decoder.innerHTML = text;

		return decoder.value.replace(/\s+/g, ' ').trim();
	}

	function shorten(text, max) {
		return text.length > max ? text.slice(0, max - 1).trimEnd() + '…' : text;
	}

	function titleCase(text) {
		return String(text || '').replace(/[-_.]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/\b\w/g, (c) => c.toUpperCase());
	}

	function styleValue(style, key) {
		const match = new RegExp('(?:^|;)' + key + '=([^;]*)').exec(style || '');

		return match ? match[1] : null;
	}

	function imageUrl(state) {
		let url = (state.style && state.style.image) || styleValue(state.cell.style, 'image');

		if (!url) {
			return null;
		}

		// draw.io stores base64 data URIs without ";base64" (";" separates style keys)
		if (/^data:image\//.test(url) && !/;base64,/.test(url) && !/^data:image\/svg\+xml,(%3C|<)/i.test(url)) {
			url = url.replace(',', ';base64,');
		}

		return url;
	}

	function parseColor(value) {
		const text = String(value || '').trim();
		let match = /^#([0-9a-f]{3})$/i.exec(text);

		if (match) {
			return match[1].split('').map((c) => parseInt(c + c, 16));
		}

		match = /^#([0-9a-f]{6})/i.exec(text);

		if (match) {
			return [0, 2, 4].map((i) => parseInt(match[1].slice(i, i + 2), 16));
		}

		match = /^rgba?\(([^)]+)\)/i.exec(text);

		return match ? match[1].split(',').slice(0, 3).map((n) => parseFloat(n) || 0) : null;
	}

	/** t > 0 mixes towards white, t < 0 towards black. */
	function shade(rgb, t) {
		const target = t > 0 ? 255 : 0;

		return rgb.map((c) => Math.round(c + (target - c) * Math.abs(t)));
	}

	function css(rgb) {
		return 'rgb(' + rgb.join(',') + ')';
	}

	/** Average colour of the opaque pixels of an image (cached per URL). */
	function sampleColor(url) {
		if (colorCache.has(url)) {
			return colorCache.get(url);
		}

		const promise = new Promise((resolve) => {
			const img = new global.Image();

			img.onload = () => {
				try {
					const canvas = global.document.createElement('canvas');
					canvas.width = 24;
					canvas.height = 24;
					const ctx = canvas.getContext('2d', { willReadFrequently: true });
					ctx.drawImage(img, 0, 0, 24, 24);
					const data = ctx.getImageData(0, 0, 24, 24).data;
					const sum = [0, 0, 0];
					let count = 0;

					for (let i = 0; i < data.length; i += 4) {
						if (data[i + 3] > 100) {
							sum[0] += data[i];
							sum[1] += data[i + 1];
							sum[2] += data[i + 2];
							count += 1;
						}
					}

					resolve(count ? sum.map((v) => Math.round(v / count)) : null);
				} catch (err) {
					resolve(null);
				}
			};
			img.onerror = () => resolve(null);
			img.src = url;
		});

		colorCache.set(url, promise);

		return promise;
	}

	function img(src, className) {
		return h('img', { class: className, src, alt: '', draggable: 'false', decoding: 'async' });
	}

	// ---------------------------------------------------------------- view

	class View3D {
		constructor(options) {
			this.ui = options.ui;
			this.graph = options.ui.editor.graph;
			this.view = { ...VIEWS.iso, zoom: 1 };
			this.items = [];
			this.raf = null;
			this.onKey = (evt) => this.handleKey(evt);
			this.onResize = () => this.requestFrame(true);
			this.tick = (time) => this.frame(time);
		}

		// ------------------------------------------------------- the model

		/** Every listable component on the current page, sorted by group and name. */
		collect() {
			const graph = this.graph;
			const model = graph.getModel();
			const items = [];
			const byId = new Map();
			const visit = (cell) => {
				const state = graph.view.getState(cell);

				if (state && state.shape && state.shape.node && (cell.vertex || cell.edge) && graph.isCellVisible(cell)) {
					const item = this.describe(cell, state);

					if (item) {
						items.push(item);
						byId.set(cell.id, item);
					}
				}

				for (let i = 0; i < model.getChildCount(cell); i += 1) {
					visit(model.getChildAt(cell, i));
				}
			};

			visit(model.getRoot());

			items.forEach((item) => {
				item.links = [];
			});
			items.filter((item) => item.group === 'link').forEach((edge) => {
				const ends = [model.getTerminal(edge.cell, true), model.getTerminal(edge.cell, false)];

				edge.ends = ends.filter(Boolean).map((cell) => ({ item: byId.get(cell.id) || null, name: this.cellName(cell) }));
				ends.forEach((cell, index) => {
					const owner = cell && byId.get(cell.id);
					const other = ends[1 - index];

					if (owner && other) {
						owner.links.push({ item: byId.get(other.id) || null, name: this.cellName(other), via: edge });
					}
				});
			});

			items.sort((a, b) => (GROUP_ORDER[a.group] - GROUP_ORDER[b.group])
				|| a.label.localeCompare(b.label, undefined, { numeric: true, sensitivity: 'base' }));
			items.forEach((item, index) => {
				item.index = index;
			});
			this.byId = byId;

			return items;
		}

		cellName(cell) {
			const text = toText(this.graph.convertValueToString(cell));
			const resolved = !text && cell.vertex && AnexDraw.catalog && AnexDraw.catalog.resolveStyle(cell.style || '', false);
			const known = resolved && resolved.entry && resolved.entry.name;

			return shorten(text || known || this.fallbackName(cell, this.graph.view.getState(cell)) || String(cell.id), 60);
		}

		fallbackName(cell, state) {
			const url = state && imageUrl(state);

			if (url && !/^data:/.test(url)) {
				return titleCase(url.split(/[?#]/)[0].split('/').pop().replace(/\.[a-z0-9]+$/i, ''));
			}

			const shape = (state && state.style && state.style.shape) || styleValue(cell.style, 'shape');

			if (shape && shape !== 'image') {
				return /^(label|rect|rectangle)$/.test(shape) ? 'Rectangle' : titleCase(String(shape).split('.').pop());
			}

			return url ? 'Image' : (cell.vertex ? 'Rectangle' : '');
		}

		describe(cell, state) {
			const graph = this.graph;
			const catalog = AnexDraw.catalog;
			const style = cell.style || '';
			const geo = cell.geometry;
			const area = geo ? geo.width * geo.height : 0;
			const url = imageUrl(state);
			const isImage = Boolean(url) && state.style && state.style.shape === 'image';
			const item = { cell, state, id: cell.id, url: isImage ? url : null, product: null, entry: null };

			if (cell.edge) {
				const resolved = catalog && catalog.resolveStyle(style, true);
				item.group = 'link';
				item.mode = 'link';
				item.entry = resolved && resolved.type === 'link' ? resolved.entry : null;
				item.type = item.entry ? item.entry.name : 'Connector';
			} else if (DECAL_RE.test(style) || DECAL_ID_RE.test(String(cell.id))) {
				const spec = catalog && catalog.productForStyle(style);
				item.group = 'note';
				item.mode = 'note';
				item.product = spec && spec.specCard ? spec : null;
				item.type = /anexSpecCard/.test(style) ? 'Spec card'
					: /anexTitleBlock/.test(style) || /^title/.test(cell.id) ? 'Title'
						: /anexLegend/.test(style) || /^legend/.test(cell.id) ? 'Legend'
							: /anexNote/.test(style) || /^(notes|practices)/.test(cell.id) ? 'Note' : 'Text';
			} else if (graph.getModel().getChildCount(cell) > 0 || ZONE_RE.test(style) || (!isImage && area > 90000)) {
				return null;
			} else {
				const product = catalog && catalog.productForStyle(style);

				if (product && !product.specCard) {
					item.group = 'product';
					item.product = product;
				} else {
					const resolved = catalog && catalog.resolveStyle(style, false);
					item.group = 'device';
					item.entry = resolved && resolved.type === 'item' ? resolved.entry : null;
				}

				// hardware front/rear panel photos become a deep appliance box; logos and icons become tiles
				const hardware = item.product && (item.product.entry.rearImage || /-(front|rear)\.\w+$/i.test(url || ''));
				item.mode = isImage ? (hardware ? 'panel' : 'tile') : 'shape';
			}

			const text = toText(graph.convertValueToString(cell));
			let label = text;

			if (!label && cell.edge) {
				const model = graph.getModel();
				const ends = [model.getTerminal(cell, true), model.getTerminal(cell, false)].map((end) => (end ? this.cellName(end) : '?'));
				label = ends.join(' ↔ ');
			}

			const known = (item.product && item.product.entry) || item.entry;
			item.fullLabel = label || (known && known.name) || this.fallbackName(cell, state) || String(cell.id);
			item.label = shorten(item.fullLabel, 80);
			item.sub = this.subtitle(item);
			item.search = [item.fullLabel, item.sub, item.type, item.id, GROUPS[GROUP_ORDER[item.group]].title].join(' ').toLowerCase();
			this.measure(item);

			return item;
		}

		categoryTitle(entry) {
			const category = entry && AnexDraw.catalog && AnexDraw.catalog.categories.get(entry.category);

			return category ? category.title.replace(/^AnexGATE\s*·\s*/, '') : '';
		}

		subtitle(item) {
			const entry = item.product ? item.product.entry : item.entry;

			if (item.group === 'product' || (item.group === 'device' && entry)) {
				item.type = entry.model || entry.name;

				return [item.type, this.categoryTitle(entry)].filter(Boolean).join(' · ');
			}

			if (item.group === 'device') {
				item.type = item.mode === 'shape' ? (this.fallbackName(item.cell, item.state) || 'Shape') : 'Image';

				return item.type;
			}

			return item.type;
		}

		/** Face bounds (view coordinates) and the object's base size/depth in diagram units. */
		measure(item) {
			const { state } = item;
			const s = this.graph.view.scale || 1;
			const box = new global.mxRectangle(state.x, state.y, Math.max(1, state.width), Math.max(1, state.height));
			const st = state.style || {};
			const labelOutside = /^(top|bottom)$/.test(st.verticalLabelPosition) || /^(left|right)$/.test(st.labelPosition);
			const textBox = state.text && state.text.boundingBox;

			item.withText = item.mode === 'link' || item.mode === 'note' || (item.mode === 'shape' && !labelOutside);

			if (item.withText && textBox && textBox.width > 0 && item.mode !== 'shape') {
				box.add(textBox);
			}

			if (item.mode === 'link') {
				box.grow(12 * s);
			}

			item.bounds = box;
			item.w = box.width / s;
			item.h = box.height / s;
			const min = Math.min(item.w, item.h);
			const depth = {
				panel: item.w * 0.5,
				tile: min * 0.28,
				shape: clamp(min * 0.16, 6, 36),
				note: clamp(min * 0.04, 4, 10),
				link: 5,
			};
			item.d = depth[item.mode];
		}

		/** A standalone <svg> showing a clone of the cell's live draw.io nodes. */
		cloneSvg(item) {
			const doc = global.document;
			const { bounds, state } = item;
			const svg = doc.createElementNS(SVG_NS, 'svg');
			svg.setAttribute('viewBox', [bounds.x, bounds.y, bounds.width, bounds.height].join(' '));
			svg.setAttribute('width', '100%');
			svg.setAttribute('height', '100%');
			svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
			// draw.io zooms with a transform on its draw pane; reuse it so the clone matches the state bounds
			let target = svg;
			const pane = this.graph.view.getDrawPane();

			[pane && pane.parentNode, pane].forEach((node) => {
				const transform = node && node.getAttribute && node.getAttribute('transform');

				if (transform) {
					const group = doc.createElementNS(SVG_NS, 'g');
					group.setAttribute('transform', transform);
					target.appendChild(group);
					target = group;
				}
			});

			target.appendChild(state.shape.node.cloneNode(true));

			if (item.withText && state.text && state.text.node) {
				target.appendChild(state.text.node.cloneNode(true));
			}

			return svg;
		}

		// -------------------------------------------------------------- UI

		open(cell) {
			this.close();

			const items = this.collect();

			if (items.length === 0) {
				AnexDraw.app && AnexDraw.app.toast && AnexDraw.app.toast('Add something to the canvas to see it in 3D');
				return;
			}

			this.items = items;
			this.visible = items;
			this.buildUi();
			global.document.body.appendChild(this.root);
			this.observeThumbs();
			global.document.addEventListener('keydown', this.onKey, true);
			global.addEventListener('resize', this.onResize);

			const wanted = cell && cell.id != null ? cell : this.graph.getSelectionCell();
			const start = (wanted && this.byId.get(wanted.id)) || items[0];

			this.view = { ...VIEWS.iso, zoom: 1 };
			this.select(start);
			this.root.focus({ preventScroll: true });

			if (AnexDraw.settings.get('view3d.autoRotate')) {
				this.setSpin(true);
			}
		}

		buildUi() {
			const btn = (label, run, title, extra) => h('button', { type: 'button', class: 'ax-btn ax-btn--sm' + (extra ? ' ' + extra : ''), title: title || label, onclick: run }, label);

			this.search = h('input', { type: 'search', class: 'anex-v3d-search', placeholder: 'Search components…', 'aria-label': 'Search components', spellcheck: 'false' });
			this.search.addEventListener('input', () => this.filter(this.search.value));
			this.count = h('span', { class: 'anex-v3d-count' });
			this.list = h('div', { class: 'anex-v3d-list', role: 'listbox', 'aria-label': 'Components' });
			this.list.addEventListener('click', (evt) => {
				const row = evt.target.closest('.anex-v3d-row');

				if (row) {
					this.select(this.items[Number(row.dataset.i)]);
				}
			});
			this.renderList();

			this.spinBtn = btn('Spin', () => this.setSpin(!this.spinning), 'Auto-rotate', 'anex-v3d-toggle');
			this.spinBtn.setAttribute('aria-pressed', 'false');
			this.counter = h('span', { class: 'anex-v3d-counter' });
			this.tag = h('div', { class: 'anex-v3d-tag' });
			this.scene = h('div', { class: 'anex-v3d-scene' });
			this.stage = h('div', { class: 'anex-v3d-stage' },
				this.scene,
				this.tag,
				h('div', { class: 'anex-v3d-hint' }, 'Drag to rotate · Wheel to zoom · ↑/↓ next component · Esc to close'));
			this.details = h('div', { class: 'anex-v3d-details' });
			this.bindPointer(this.stage);

			this.root = h('div', { class: 'anex-v3d', role: 'dialog', 'aria-modal': 'true', 'aria-label': '3D component view', tabindex: '-1' },
				h('aside', { class: 'anex-v3d-side' },
					h('div', { class: 'anex-v3d-side-head' }, h('b', null, 'Components'), this.count),
					this.search,
					this.list),
				h('section', { class: 'anex-v3d-main' },
					h('div', { class: 'anex-v3d-bar' },
						h('div', { class: 'anex-v3d-title' }, h('b', null, '3D view'), this.counter),
						h('div', { class: 'anex-v3d-group' },
							btn('Front', () => this.setView('front'), 'Front view'),
							btn('Top', () => this.setView('top'), 'Top view'),
							btn('Iso', () => this.setView('iso'), 'Isometric view')),
						h('div', { class: 'anex-v3d-group' }, this.spinBtn, btn('Reset', () => this.reset(), 'Reset rotation and zoom')),
						h('div', { class: 'anex-v3d-group' },
							btn('‹ Prev', () => this.step(-1), 'Previous component (↑)'),
							btn('Next ›', () => this.step(1), 'Next component (↓)')),
						h('button', { type: 'button', class: 'ax-btn ax-btn--sm ax-btn--primary', title: 'Close (Esc)', onclick: () => this.close() }, 'Close')),
					this.stage,
					this.details));
			this.updateCount();
		}

		renderList() {
			const frag = global.document.createDocumentFragment();
			this.headers = {};

			GROUPS.forEach((group) => {
				const members = this.items.filter((item) => item.group === group.id);

				if (members.length === 0) {
					return;
				}

				const header = h('div', { class: 'anex-v3d-group-head', role: 'presentation' }, group.title, h('span', null, String(members.length)));
				this.headers[group.id] = { el: header, count: header.lastChild, total: members.length };
				frag.appendChild(header);
				members.forEach((item) => {
					const thumb = h('span', { class: 'anex-v3d-thumb' });

					if (item.url) {
						thumb.appendChild(h('img', { src: item.url, alt: '', loading: 'lazy', decoding: 'async', draggable: 'false' }));
					} else {
						thumb.dataset.i = String(item.index);
						thumb.classList.add('is-pending');
					}

					item.thumb = thumb;
					item.row = h('div', { class: 'anex-v3d-row', role: 'option', 'aria-selected': 'false', dataset: { i: String(item.index) }, title: item.fullLabel },
						thumb,
						h('span', { class: 'anex-v3d-row-text' },
							h('span', { class: 'anex-v3d-row-label' }, item.label),
							h('span', { class: 'anex-v3d-row-sub' }, item.sub)));
					frag.appendChild(item.row);
				});
			});

			this.list.replaceChildren(frag);
		}

		/** Cloned SVG thumbnails are only built when their row scrolls into view. */
		observeThumbs() {
			const pending = this.items.filter((item) => !item.url);
			const render = (item) => {
				if (item.thumb.classList.contains('is-pending')) {
					item.thumb.classList.remove('is-pending');

					try {
						item.thumb.appendChild(this.cloneSvg(item));
					} catch (err) {
						item.thumb.textContent = '◇';
					}
				}
			};

			if (!global.IntersectionObserver) {
				pending.forEach(render);
				return;
			}

			this.observer = new global.IntersectionObserver((entries) => {
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						this.observer.unobserve(entry.target);
						render(this.items[Number(entry.target.dataset.i)]);
					}
				});
			}, { root: this.list, rootMargin: '160px 0px' });
			pending.forEach((item) => this.observer.observe(item.thumb));
		}

		filter(text) {
			const tokens = String(text || '').toLowerCase().split(/\s+/).filter(Boolean);
			const shown = {};

			this.visible = this.items.filter((item) => {
				const match = tokens.every((token) => item.search.includes(token));
				item.row.hidden = !match;

				if (match) {
					shown[item.group] = (shown[item.group] || 0) + 1;
				}

				return match;
			});
			Object.entries(this.headers).forEach(([id, header]) => {
				header.el.hidden = !shown[id];
				header.count.textContent = tokens.length ? (shown[id] || 0) + ' / ' + header.total : String(header.total);
			});
			this.updateCount();
		}

		updateCount() {
			const total = this.items.length;
			const shown = this.visible.length;
			this.count.textContent = shown === total ? String(total) : shown + ' of ' + total;

			if (this.current) {
				const index = this.visible.indexOf(this.current);
				this.counter.textContent = index >= 0 ? (index + 1) + ' / ' + shown : '— / ' + shown;
			}
		}

		step(delta) {
			const list = this.visible.length ? this.visible : this.items;
			const index = list.indexOf(this.current);
			const next = index < 0 ? list[0] : list[(index + delta + list.length) % list.length];

			if (next) {
				this.select(next);
			}
		}

		select(item) {
			if (!item || !this.root) {
				return;
			}

			if (this.current && this.current.row) {
				this.current.row.setAttribute('aria-selected', 'false');
			}

			this.current = item;
			item.row.setAttribute('aria-selected', 'true');
			item.row.scrollIntoView({ block: 'nearest' });
			this.view.zoom = 1;
			this.renderObject(item);
			this.renderDetails(item);
			this.tag.replaceChildren(h('b', null, item.label), h('span', null, item.type));
			this.updateCount();
		}

		// ------------------------------------------------------ 3D object

		renderObject(item) {
			const faces = {};

			Object.keys(FACES).forEach((name) => {
				faces[name] = h('div', { class: 'anex-v3d-face anex-v3d-face--' + name });
			});

			const entry = item.product && item.product.entry;

			if (item.url) {
				faces.front.appendChild(img(item.url, 'anex-v3d-art'));

				if (item.mode === 'panel' && entry) {
					const rear = item.product.view === 'rear' ? entry.image : entry.rearImage;

					if (rear) {
						faces.back.appendChild(img(rear, 'anex-v3d-art'));
					}
				}
			} else {
				try {
					const svg = this.cloneSvg(item);

					if (item.mode === 'link' && AnexDraw.settings.get('view3d.animateLinks')) {
						svg.classList.add('is-flow');
					}

					faces.front.appendChild(svg);
				} catch (err) {
					faces.front.appendChild(h('span', { class: 'anex-v3d-missing' }, item.label));
				}
			}

			this.shadow = h('div', { class: 'anex-v3d-shadow' });
			this.floor = h('div', { class: 'anex-v3d-floor' }, this.shadow);
			this.faces = faces;
			this.obj = h('div', { class: 'anex-v3d-obj anex-v3d-obj--' + item.mode }, ...Object.values(faces));
			this.scene.replaceChildren(this.floor, this.obj);
			this.paint(this.obj, item, null);

			if (item.url) {
				const obj = this.obj;
				sampleColor(item.url).then((rgb) => {
					if (rgb && this.obj === obj) {
						this.paint(obj, item, rgb);
					}
				});
			}

			this.layout();
			this.apply();
		}

		/** Derives the side/top/back colours of the box from the component. */
		paint(obj, item, sampled) {
			const st = item.state.style || {};
			const fill = parseColor(st.fillColor);
			const stroke = parseColor(st.strokeColor);
			let palette;

			if (item.mode === 'panel') {
				const base = sampled ? shade(sampled, -0.45) : [51, 65, 85];
				palette = { front: css(shade(base, -0.2)), side: css(base), top: css(shade(base, 0.18)), back: css(shade(base, -0.12)) };
			} else if (item.mode === 'tile') {
				const base = sampled || [2, 132, 199];
				palette = { front: 'linear-gradient(150deg, #FFFFFF 0%, ' + css(shade(base, 0.86)) + ' 100%)', side: css(shade(base, 0.35)), top: css(shade(base, 0.7)), back: css(shade(base, 0.6)) };
			} else if (item.mode === 'link') {
				const base = stroke || [71, 85, 105];
				palette = { front: 'rgba(255,255,255,.92)', side: css(base), top: css(shade(base, 0.25)), back: css(shade(base, 0.85)) };
			} else {
				const base = fill || (item.mode === 'note' ? [255, 255, 255] : [241, 245, 249]);
				const edge = stroke || shade(base, -0.25);
				palette = { front: css(base), side: css(shade(edge, 0.15)), top: css(shade(edge, 0.45)), back: css(shade(base, -0.06)) };
			}

			Object.entries(palette).forEach(([key, value]) => obj.style.setProperty('--v3d-' + key, value));
		}

		/** Sizes the box to the stage; zoom changes real sizes so content re-rasterises crisply. */
		layout() {
			const item = this.current;

			if (!item || !this.faces) {
				return;
			}

			const sw = this.stage.clientWidth || 800;
			const sh = this.stage.clientHeight || 500;
			// leave room for the depth that shows when the object is turned or tilted
			const reachW = item.w + item.d * 0.55;
			const reachH = item.h + item.d * 0.45;
			const fit = clamp(Math.min(sw * 0.52 / reachW, sh * 0.5 / reachH), 0.2, 12);
			const k = fit * this.view.zoom;
			const W = item.w * k;
			const H = item.h * k;
			const D = Math.max(3, item.d * k);
			const place = (el, w, hgt, transform) => {
				el.style.width = w + 'px';
				el.style.height = hgt + 'px';
				el.style.left = (-w / 2) + 'px';
				el.style.top = (-hgt / 2) + 'px';
				el.style.transform = transform;
			};
			const f = this.faces;

			place(f.front, W, H, 'translateZ(' + D / 2 + 'px)');
			place(f.back, W, H, 'rotateY(180deg) translateZ(' + D / 2 + 'px)');
			place(f.right, D, H, 'rotateY(90deg) translateZ(' + W / 2 + 'px)');
			place(f.left, D, H, 'rotateY(-90deg) translateZ(' + W / 2 + 'px)');
			place(f.top, W, D, 'rotateX(90deg) translateZ(' + H / 2 + 'px)');
			place(f.bottom, W, D, 'rotateX(-90deg) translateZ(' + H / 2 + 'px)');

			const floor = Math.max(W, D) * 2.2 + 240;
			place(this.floor, floor, floor, 'rotateX(90deg) translateZ(' + (-(H / 2 + 3)) + 'px)');
			this.shadow.style.width = (W * 1.25 + 30) + 'px';
			this.shadow.style.height = (D * 1.25 + 30) + 'px';
		}

		apply() {
			if (!this.scene) {
				return;
			}

			const { tilt, spin } = this.view;
			// positive tilt looks down on the object (CSS rotateX(+a) would tip its top away)
			this.scene.style.transform = 'rotateX(' + (-tilt) + 'deg) rotateY(' + spin + 'deg)';

			if (!this.faces) {
				return;
			}

			// cheap directional lighting: darken each face by how far it turns from the light
			const ry = spin * Math.PI / 180;
			const rx = -tilt * Math.PI / 180;
			const [cy, sy, cx, sx] = [Math.cos(ry), Math.sin(ry), Math.cos(rx), Math.sin(rx)];

			Object.entries(FACES).forEach(([name, [x, y, z]]) => {
				const x1 = x * cy + z * sy;
				const z1 = -x * sy + z * cy;
				const y2 = y * cx - z1 * sx;
				const z2 = y * sx + z1 * cx;
				const light = clamp(x1 * LIGHT[0] + y2 * LIGHT[1] + z2 * LIGHT[2], 0, 1);
				const max = name === 'front' || name === 'back' ? 0.3 : 0.5;
				this.faces[name].style.setProperty('--shade', ((1 - light) * max).toFixed(3));
			});
		}

		/** Single rAF loop for drag, zoom, resize and spin. */
		requestFrame(relayout) {
			if (relayout) {
				this.needsLayout = true;
			}

			if (!this.raf && this.root) {
				this.raf = global.requestAnimationFrame(this.tick);
			}
		}

		frame(time) {
			this.raf = null;

			if (!this.root) {
				return;
			}

			if (this.spinning) {
				const dt = this.lastTime ? Math.min(50, time - this.lastTime) : 16;
				this.lastTime = time;
				this.view.spin += dt * 0.03;
				this.requestFrame();
			} else {
				this.lastTime = 0;
			}

			if (this.needsLayout) {
				this.needsLayout = false;
				this.layout();
			}

			this.apply();
		}

		setSpin(on) {
			this.spinning = Boolean(on);
			this.lastTime = 0;

			if (this.spinBtn) {
				this.spinBtn.setAttribute('aria-pressed', String(this.spinning));
				this.spinBtn.classList.toggle('is-on', this.spinning);
			}

			if (this.spinning) {
				this.ease(false);
				this.requestFrame();
			}
		}

		/** Smoothly animates the next transform change (presets, reset). */
		ease(on) {
			global.clearTimeout(this.easeTimer);

			if (!this.scene) {
				return;
			}

			this.scene.classList.toggle('is-easing', on);

			if (on) {
				this.easeTimer = global.setTimeout(() => this.scene && this.scene.classList.remove('is-easing'), 650);
			}
		}

		setView(name) {
			const preset = VIEWS[name];
			this.setSpin(false);
			this.ease(true);
			// take the short way round
			this.view.spin = preset.spin + 360 * Math.round((this.view.spin - preset.spin) / 360);
			this.view.tilt = preset.tilt;
			this.requestFrame();
		}

		reset() {
			this.view.zoom = 1;
			this.setView('iso');
			this.requestFrame(true);
		}

		bindPointer(stage) {
			let drag = null;

			stage.addEventListener('pointerdown', (evt) => {
				if (evt.button !== 0) {
					return;
				}

				drag = { x: evt.clientX, y: evt.clientY };
				stage.setPointerCapture(evt.pointerId);
				stage.classList.add('is-dragging');
				this.setSpin(false);
				this.ease(false);
			});
			stage.addEventListener('pointermove', (evt) => {
				if (!drag) {
					return;
				}

				this.view.spin += (evt.clientX - drag.x) * 0.45;
				this.view.tilt = clamp(this.view.tilt + (evt.clientY - drag.y) * 0.35, -25, 90);
				drag = { x: evt.clientX, y: evt.clientY };
				this.requestFrame();
			});
			const end = () => {
				drag = null;
				stage.classList.remove('is-dragging');
			};
			stage.addEventListener('pointerup', end);
			stage.addEventListener('pointercancel', end);
			stage.addEventListener('dblclick', () => this.reset());
			stage.addEventListener('wheel', (evt) => {
				evt.preventDefault();
				this.view.zoom = clamp(this.view.zoom * (evt.deltaY < 0 ? 1.12 : 1 / 1.12), 0.3, 4);
				this.requestFrame(true);
			}, { passive: false });
		}

		handleKey(evt) {
			if (!this.root) {
				return;
			}

			// keep draw.io's own shortcuts (delete, arrows, undo…) away from the diagram while open
			evt.stopPropagation();
			const inSearch = evt.target === this.search;

			if (evt.key === 'Escape') {
				evt.preventDefault();

				if (inSearch && this.search.value) {
					this.search.value = '';
					this.filter('');
				} else {
					this.close();
				}
			} else if (evt.key === 'ArrowDown' || evt.key === 'ArrowUp') {
				evt.preventDefault();
				this.step(evt.key === 'ArrowDown' ? 1 : -1);
			} else if ((evt.key === 'ArrowLeft' || evt.key === 'ArrowRight') && !inSearch) {
				evt.preventDefault();
				this.setSpin(false);
				this.view.spin += evt.key === 'ArrowLeft' ? -15 : 15;
				this.requestFrame();
			} else if (evt.key === 'Enter' && inSearch && this.visible.length) {
				evt.preventDefault();
				this.select(this.visible[0]);
			}
		}

		// -------------------------------------------------------- details

		renderDetails(item) {
			const product = item.product && item.product.entry;
			const entry = product || item.entry;
			const info = h('div', { class: 'anex-v3d-info' },
				h('div', { class: 'anex-v3d-info-head' },
					h('h3', { title: item.fullLabel }, item.label),
					h('span', { class: 'anex-v3d-pill anex-v3d-pill--' + item.group }, GROUPS[GROUP_ORDER[item.group]].pill)),
				h('div', { class: 'anex-v3d-meta' }, [item.type, this.categoryTitle(entry), 'id ' + item.id].filter(Boolean).join(' · ')));

			if (item.fullLabel.length > item.label.length || (item.group === 'note' && item.fullLabel.length > 60)) {
				info.appendChild(h('p', { class: 'anex-v3d-summary' }, shorten(item.fullLabel, 420)));
			}

			if (entry) {
				const card = h('div', { class: 'anex-v3d-product' },
					h('div', { class: 'anex-v3d-product-name' }, h('b', null, entry.name), entry.series ? h('span', null, entry.series) : null));

				if (entry.summary || entry.description) {
					card.appendChild(h('p', { class: 'anex-v3d-summary' }, shorten(entry.summary || entry.description, 260)));
				}

				const facts = (entry.highlights && entry.highlights.length ? entry.highlights : entry.specs || []).slice(0, 5);

				if (facts.length) {
					card.appendChild(h('div', { class: 'anex-v3d-facts' }, facts.map(([key, value]) => h('span', null, h('small', null, key), h('b', null, value)))));
				}

				const sheet = product && AnexDraw.catalog && AnexDraw.catalog.datasheetUrl && AnexDraw.catalog.datasheetUrl(product);

				if (sheet) {
					card.appendChild(h('a', { class: 'anex-v3d-link', href: sheet, target: '_blank', rel: 'noopener' }, 'Open datasheet ↗'));
				}

				info.appendChild(card);
			}

			const connections = item.group === 'link'
				? (item.ends || []).map((end) => ({ item: end.item, name: end.name, via: null }))
				: item.links;
			const links = h('div', { class: 'anex-v3d-links' },
				h('h4', null, item.group === 'link' ? 'Connects' : 'Connected to', h('span', null, String(connections.length))),
				connections.length === 0
					? h('p', { class: 'anex-v3d-empty' }, 'No connections')
					: h('div', { class: 'anex-v3d-chips' }, connections.map((link) => h('button', {
						type: 'button',
						class: 'anex-v3d-chip',
						disabled: link.item ? null : true,
						title: link.item ? 'Show ' + link.name + ' in 3D' : link.name + ' (not listed)',
						onclick: () => this.select(link.item),
					}, h('b', null, link.name), link.via ? h('small', null, link.via.type) : null))),
				h('button', { type: 'button', class: 'ax-btn ax-btn--sm anex-v3d-locate', onclick: () => this.locate(item.cell) }, 'Locate on canvas'));

			this.details.replaceChildren(info, links);
			this.details.scrollTop = 0;
		}

		locate(cell) {
			this.close();
			this.graph.setSelectionCell(cell);
			this.graph.scrollCellToVisible(cell, true);
		}

		close() {
			if (this.raf) {
				global.cancelAnimationFrame(this.raf);
				this.raf = null;
			}

			global.clearTimeout(this.easeTimer);
			this.spinning = false;

			if (this.observer) {
				this.observer.disconnect();
				this.observer = null;
			}

			if (this.root) {
				this.root.remove();
				this.root = null;
				global.document.removeEventListener('keydown', this.onKey, true);
				global.removeEventListener('resize', this.onResize);
			}

			this.items = [];
			this.visible = [];
			this.current = null;
			this.faces = null;
			this.obj = null;
			this.scene = null;
			this.byId = null;
		}
	}

	AnexDraw.View3D = View3D;
})(typeof window !== 'undefined' ? window : this);
