/**
 * 3D view: shows the current page as a layered 3D scene (zones, links and
 * devices on separate planes) that can be rotated, zoomed and exploded.
 * It clones the live SVG nodes of draw.io's view, so it looks exactly like
 * the diagram; the diagram itself is never changed.
 */
(function (global) {
	'use strict';

	const AnexDraw = global.AnexDraw;
	const { h, clamp } = AnexDraw.util;
	const SVG_NS = 'http://www.w3.org/2000/svg';

	AnexDraw.settings
		.define({ key: 'view3d.animateLinks', label: 'Animate traffic on links in 3D view', section: '3D view', default: true, order: 41 })
		.define({ key: 'view3d.autoRotate', label: 'Rotate slowly when the 3D view opens', section: '3D view', default: false, order: 42 });

	const ZONE_RE = /swimlane|container=1|anexZone|group/;
	const DECAL_RE = /(^|;)text;|anexLegend|anexTitleBlock/;

	class View3D {
		constructor(options) {
			this.ui = options.ui;
			this.graph = options.ui.editor.graph;
			this.state = { spin: -28, tilt: 56, zoom: 1, explode: 45 };
			this.onKey = (evt) => {
				if (evt.key === 'Escape' && this.root) {
					evt.preventDefault();
					evt.stopPropagation();
					this.close();
				}
			};
		}

		classify() {
			const graph = this.graph;
			const model = graph.getModel();
			const layers = { zones: [], decals: [], edges: [], devices: [] };
			const visit = (cell) => {
				const state = graph.view.getState(cell);

				if (state && state.shape && graph.isCellVisible(cell)) {
					const style = cell.style || '';
					const geo = cell.geometry;
					const area = geo ? geo.width * geo.height : 0;

					if (cell.edge) {
						layers.edges.push(state);
					} else if (DECAL_RE.test(style) || /^(notes|practices|legend|title)/.test(String(cell.id))) {
						layers.decals.push(state);
					} else if (model.getChildCount(cell) > 0 || ZONE_RE.test(style) || area > 90000) {
						layers.zones.push(state);
					} else {
						layers.devices.push(state);
					}
				}

				for (let i = 0; i < model.getChildCount(cell); i += 1) {
					visit(model.getChildAt(cell, i));
				}
			};

			visit(model.getRoot());

			return layers;
		}

		/** Union of the cloned nodes' boxes, in the same coordinates as the nodes. */
		bounds(layers) {
			let box = null;

			Object.values(layers).forEach((states) => states.forEach((state) => {
				[state, state.text && state.text.boundingBox].forEach((rect) => {
					if (!rect || !(rect.width >= 0)) {
						return;
					}

					if (!box) {
						box = new global.mxRectangle(rect.x, rect.y, rect.width, rect.height);
					} else {
						box.add(rect);
					}
				});
			}));

			if (box) {
				box.grow(8);
			}

			return box;
		}

		plane(states, bounds, scale, className) {
			const svg = global.document.createElementNS(SVG_NS, 'svg');
			svg.setAttribute('viewBox', [bounds.x, bounds.y, bounds.width, bounds.height].join(' '));
			svg.setAttribute('width', bounds.width / scale);
			svg.setAttribute('height', bounds.height / scale);
			// draw.io may zoom with a transform on its panes; reuse it so clones line up
			const wrap = global.document.createElementNS(SVG_NS, 'g');
			const pane = this.graph.view.getDrawPane();

			[pane && pane.parentNode, pane].forEach((node) => {
				const transform = node && node.getAttribute && node.getAttribute('transform');

				if (transform) {
					const inner = global.document.createElementNS(SVG_NS, 'g');
					inner.setAttribute('transform', transform);
					(wrap.lastInner || wrap).appendChild(inner);
					wrap.lastInner = inner;
				}
			});
			const target = wrap.lastInner || wrap;
			svg.appendChild(wrap);
			states.forEach((state) => {
				target.appendChild(state.shape.node.cloneNode(true));

				if (state.text && state.text.node) {
					target.appendChild(state.text.node.cloneNode(true));
				}
			});

			return h('div', { class: 'anex-3d-plane ' + className }, svg);
		}

		open() {
			const graph = this.graph;
			const layers = this.classify();
			const bounds = this.bounds(layers);

			if (!bounds || bounds.width < 1) {
				AnexDraw.app && AnexDraw.app.toast('Add something to the canvas to see it in 3D');
				return;
			}

			this.close();

			const scale = graph.view.scale;
			const w = bounds.width / scale;
			const hgt = bounds.height / scale;

			this.planes = [
				['floor', h('div', { class: 'anex-3d-plane anex-3d-floor' })],
				['decals', this.plane(layers.decals, bounds, scale, 'decals')],
				['zones', this.plane(layers.zones, bounds, scale, 'zones')],
				['edges', this.plane(layers.edges, bounds, scale, 'edges' + (AnexDraw.settings.get('view3d.animateLinks') ? ' flow' : ''))],
				['devices', this.plane(layers.devices, bounds, scale, 'devices')],
			];
			this.world = h('div', { class: 'anex-3d-world', style: { width: w + 'px', height: hgt + 'px', marginLeft: (-w / 2) + 'px', marginTop: (-hgt / 2) + 'px' } });
			this.planes.forEach(([, el]) => this.world.appendChild(el));

			const explode = h('input', { type: 'range', min: '0', max: '100', value: String(this.state.explode), 'aria-label': 'Explode layers' });
			explode.addEventListener('input', () => {
				this.state.explode = Number(explode.value);
				this.apply();
			});
			const btn = (label, run, title) => h('button', { type: 'button', class: 'ax-btn ax-btn--sm', title: title || label, onclick: run }, label);
			const stage = h('div', { class: 'anex-3d-stage' }, this.world);

			this.root = h('div', { class: 'anex-3d-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': '3D view' },
				h('div', { class: 'anex-3d-bar' },
					h('b', null, '3D view'),
					h('span', { class: 'anex-3d-hint' }, 'Drag to rotate · wheel to zoom · Esc to close'),
					h('label', { class: 'anex-3d-explode' }, 'Explode', explode),
					btn('Top', () => this.set({ tilt: 0, spin: 0 }), 'Top view'),
					btn('Reset', () => this.set({ spin: -28, tilt: 56, zoom: this.fitZoom, explode: 45 }, explode)),
					btn('Spin', () => this.toggleSpin(), 'Auto-rotate'),
					h('button', { type: 'button', class: 'ax-btn ax-btn--sm ax-btn--primary', onclick: () => this.close() }, 'Close')),
				stage);

			global.document.body.appendChild(this.root);
			this.fitZoom = clamp(Math.min(stage.clientWidth / (w * 1.25), stage.clientHeight / (hgt * 1.5)), 0.15, 2.5);
			this.state.zoom = this.fitZoom;
			this.bindPointer(stage);
			global.document.addEventListener('keydown', this.onKey, true);
			this.apply();

			if (AnexDraw.settings.get('view3d.autoRotate')) {
				this.toggleSpin();
			}
		}

		set(values, explodeInput) {
			Object.assign(this.state, values);

			if (explodeInput && values.explode != null) {
				explodeInput.value = String(values.explode);
			}

			this.apply();
		}

		apply() {
			const { spin, tilt, zoom, explode } = this.state;
			const z = { floor: -2, decals: 0, zones: explode * 0.5, edges: explode * 1.4, devices: explode * 1.4 + 2 };

			this.world.style.transform = 'scale(' + zoom + ') rotateX(' + tilt + 'deg) rotateZ(' + spin + 'deg)';
			this.planes.forEach(([name, el]) => {
				el.style.transform = 'translateZ(' + z[name] + 'px)';
			});
		}

		bindPointer(stage) {
			let last = null;

			stage.addEventListener('pointerdown', (evt) => {
				last = { x: evt.clientX, y: evt.clientY };
				stage.setPointerCapture(evt.pointerId);
			});
			stage.addEventListener('pointermove', (evt) => {
				if (!last) {
					return;
				}

				this.state.spin += (evt.clientX - last.x) * 0.4;
				this.state.tilt = clamp(this.state.tilt - (evt.clientY - last.y) * 0.3, 0, 80);
				last = { x: evt.clientX, y: evt.clientY };
				this.apply();
			});
			stage.addEventListener('pointerup', () => {
				last = null;
			});
			stage.addEventListener('wheel', (evt) => {
				evt.preventDefault();
				this.state.zoom = clamp(this.state.zoom * (evt.deltaY < 0 ? 1.1 : 0.9), 0.1, 4);
				this.apply();
			}, { passive: false });
		}

		toggleSpin() {
			if (this.spinTimer) {
				global.cancelAnimationFrame(this.spinTimer);
				this.spinTimer = null;
				return;
			}

			const step = () => {
				this.state.spin += 0.25;
				this.apply();
				this.spinTimer = global.requestAnimationFrame(step);
			};

			step();
		}

		close() {
			if (this.spinTimer) {
				global.cancelAnimationFrame(this.spinTimer);
				this.spinTimer = null;
			}

			if (this.root) {
				this.root.remove();
				this.root = null;
				global.document.removeEventListener('keydown', this.onKey, true);
			}
		}
	}

	AnexDraw.View3D = View3D;
})(typeof window !== 'undefined' ? window : this);
