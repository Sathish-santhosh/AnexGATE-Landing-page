/**
 * AnexDraw core kernel: namespace, DOM helpers, event bus, persistent
 * preferences and the shared layout service.
 *
 * Every AnexDraw module is a plain browser script that registers itself on
 * window.AnexDraw. Modules depend on abstractions exposed here (events,
 * layout, prefs) instead of reaching into each other, which keeps them
 * independently testable and replaceable.
 */
(function (global) {
	'use strict';

	const AnexDraw = global.AnexDraw = global.AnexDraw || {};

	AnexDraw.version = '2.0.0';

	// ----------------------------------------------------------------- utils

	const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

	function escapeHtml(value) {
		return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
	}

	/**
	 * Minimal hyperscript DOM builder.
	 * h('button', { class: 'anex-btn', onclick: fn, dataset: { id: 'x' } }, 'Label')
	 */
	function h(tag, attrs, ...children) {
		const el = global.document.createElement(tag);

		Object.entries(attrs || {}).forEach(([key, value]) => {
			if (value == null || value === false) {
				return;
			}

			if (key === 'class') {
				el.className = value;
			} else if (key === 'style' && typeof value === 'object') {
				Object.assign(el.style, value);
			} else if (key === 'dataset') {
				Object.assign(el.dataset, value);
			} else if (key === 'html') {
				el.innerHTML = value;
			} else if (key.startsWith('on') && typeof value === 'function') {
				el.addEventListener(key.slice(2), value);
			} else {
				el.setAttribute(key, value === true ? '' : value);
			}
		});

		appendChildren(el, children);

		return el;
	}

	function appendChildren(el, children) {
		children.forEach((child) => {
			if (child == null || child === false) {
				return;
			}

			if (Array.isArray(child)) {
				appendChildren(el, child);
			} else {
				el.appendChild(typeof child === 'object' ? child : global.document.createTextNode(String(child)));
			}
		});
	}

	function debounce(fn, wait) {
		let timer = null;

		return function debounced(...args) {
			global.clearTimeout(timer);
			timer = global.setTimeout(() => fn.apply(this, args), wait);
		};
	}

	function clamp(value, min, max) {
		return Math.min(max, Math.max(min, value));
	}

	AnexDraw.util = { escapeHtml, h, debounce, clamp };

	// ------------------------------------------------------------ event bus

	class EventBus {
		constructor() {
			this.handlers = new Map();
		}

		on(name, handler) {
			if (!this.handlers.has(name)) {
				this.handlers.set(name, new Set());
			}

			this.handlers.get(name).add(handler);

			return () => this.off(name, handler);
		}

		off(name, handler) {
			const set = this.handlers.get(name);

			if (set) {
				set.delete(handler);
			}
		}

		emit(name, payload) {
			const set = this.handlers.get(name);

			if (set) {
				[...set].forEach((handler) => {
					try {
						handler(payload);
					} catch (err) {
						if (global.console) {
							global.console.error('[AnexDraw] handler for "' + name + '" failed', err);
						}
					}
				});
			}
		}
	}

	AnexDraw.EventBus = EventBus;
	AnexDraw.events = AnexDraw.events || new EventBus();

	// ---------------------------------------------------------- preferences

	const PREF_PREFIX = 'anexdraw.';

	AnexDraw.prefs = {
		get(key, fallback) {
			try {
				const raw = global.localStorage && global.localStorage.getItem(PREF_PREFIX + key);

				return raw == null ? fallback : JSON.parse(raw);
			} catch (err) {
				return fallback;
			}
		},

		set(key, value) {
			try {
				if (global.localStorage) {
					global.localStorage.setItem(PREF_PREFIX + key, JSON.stringify(value));
				}
			} catch (err) {
				// Storage can be unavailable (private mode / quota); preferences are best effort.
			}

			AnexDraw.events.emit('pref:change', { key, value });
		},
	};

	// ------------------------------------------------------------- settings

	/**
	 * User-facing settings registry. Modules declare the options they honour
	 * (key, label, default) and read them through settings.get(); the Tools
	 * pane renders every declared option, so new settings appear there
	 * without touching the UI code.
	 */
	class SettingsRegistry {
		constructor(prefs) {
			this.prefs = prefs;
			this.definitions = new Map();
		}

		define(definition) {
			if (!definition || !definition.key) {
				throw new Error('[AnexDraw.settings] a setting needs a key');
			}

			this.definitions.set(definition.key, { type: 'toggle', section: 'General', order: 100, ...definition });

			return this;
		}

		get(key) {
			const definition = this.definitions.get(key);

			return this.prefs.get(key, definition ? definition.default : undefined);
		}

		set(key, value) {
			this.prefs.set(key, value);
		}

		list() {
			return [...this.definitions.values()].sort((a, b) => a.order - b.order);
		}
	}

	AnexDraw.SettingsRegistry = SettingsRegistry;
	AnexDraw.settings = AnexDraw.settings || new SettingsRegistry(AnexDraw.prefs);

	// --------------------------------------------------------------- layout

	/**
	 * Tracks screen space reserved by docked AnexDraw panels (e.g. the device
	 * inspector on the right) so floating widgets such as the studio dock and
	 * minimap can avoid overlapping them.
	 */
	class LayoutService {
		constructor(events) {
			this.events = events;
			this.insets = { right: 0, bottom: 0 };
		}

		setInset(side, px) {
			const value = Math.max(0, Math.round(px || 0));

			if (this.insets[side] === value) {
				return;
			}

			this.insets[side] = value;

			if (global.document && global.document.documentElement) {
				global.document.documentElement.style.setProperty('--anex-inset-' + side, value + 'px');
			}

			this.events.emit('layout:change', { ...this.insets });
		}

		getInset(side) {
			return this.insets[side] || 0;
		}

		/** Visible canvas rectangle, minus docked panels. */
		canvasRect() {
			const doc = global.document;
			const container = doc && doc.querySelector('.geDiagramContainer');

			if (!container) {
				return null;
			}

			const r = container.getBoundingClientRect();
			const width = Math.max(0, r.width - this.insets.right);
			const height = Math.max(0, r.height - this.insets.bottom);

			return { left: r.left, top: r.top, width, height, right: r.left + width, bottom: r.top + height };
		}
	}

	AnexDraw.LayoutService = LayoutService;
	AnexDraw.layout = AnexDraw.layout || new LayoutService(AnexDraw.events);
})(typeof window !== 'undefined' ? window : this);
