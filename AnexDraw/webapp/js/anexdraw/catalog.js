/**
 * Network catalog registry.
 *
 * A single source of truth for everything AnexDraw knows about network
 * items: AnexGATE products, generic network devices, link (connector) types
 * and zones. Data modules (catalog-products.js, catalog-network.js) register
 * entries here; UI modules (sidebar, inspector, blueprints) only read from it.
 * New data can be added without changing this registry (open/closed).
 */
(function (global) {
	'use strict';

	const AnexDraw = global.AnexDraw;

	const STYLE_KEYS = { item: 'anexItem', link: 'anexLink', zone: 'anexZone' };

	function requireFields(kind, entry, fields) {
		fields.forEach((field) => {
			if (entry[field] == null || entry[field] === '') {
				throw new Error('[AnexDraw.Catalog] ' + kind + ' "' + (entry.id || '?') + '" is missing "' + field + '"');
			}
		});
	}

	function readStyleValue(style, key) {
		const match = new RegExp('(?:^|;)' + key + '=([^;]+)').exec(style || '');

		return match ? match[1] : null;
	}

	class Catalog {
		constructor() {
			this.categories = new Map();
			this.items = new Map();
			this.links = new Map();
			this.zones = new Map();
			this.matchers = [];
			this.config = { datasheetBase: 'datasheets/' };
		}

		// ------------------------------------------------------- registration

		defineCategory(category) {
			requireFields('category', category, ['id', 'title']);
			this.categories.set(category.id, { order: 100, group: 'network', expanded: false, ...category });

			return this;
		}

		addItem(item) {
			requireFields('item', item, ['id', 'name', 'category', 'kind', 'image']);

			if (!this.categories.has(item.category)) {
				throw new Error('[AnexDraw.Catalog] unknown category "' + item.category + '" for item "' + item.id + '"');
			}

			const entry = Object.freeze({
				family: item.category,
				label: item.name,
				summary: '',
				highlights: [],
				specs: [],
				features: [],
				bestPractices: [],
				useCases: [],
				tags: '',
				size: { w: 64, h: 64 },
				...item,
			});

			this.items.set(entry.id, entry);

			return entry;
		}

		addItems(items) {
			items.forEach((item) => this.addItem(item));

			return this;
		}

		addLinkType(link) {
			requireFields('link', link, ['id', 'name', 'color']);
			this.links.set(link.id, Object.freeze({ width: 2, dash: null, arrows: 'none', bestPractices: [], useCases: [], ...link }));

			return this;
		}

		addZone(zone) {
			requireFields('zone', zone, ['id', 'name', 'stroke', 'fill']);
			this.zones.set(zone.id, Object.freeze({ bestPractices: [], ...zone }));

			return this;
		}

		/**
		 * Maps third-party shapes (draw.io network/cisco/rack libraries) onto
		 * catalog items so the inspector can explain them too.
		 */
		addMatcher(pattern, itemId) {
			this.matchers.push({ pattern, itemId });

			return this;
		}

		// ------------------------------------------------------------ queries

		getItem(id) {
			return this.items.get(id) || null;
		}

		getLink(id) {
			return this.links.get(id) || null;
		}

		getZone(id) {
			return this.zones.get(id) || null;
		}

		listCategories(group) {
			return [...this.categories.values()]
				.filter((category) => group == null || category.group === group)
				.sort((a, b) => a.order - b.order);
		}

		itemsIn(categoryId) {
			return [...this.items.values()].filter((item) => item.category === categoryId);
		}

		listLinks() {
			return [...this.links.values()];
		}

		listZones() {
			return [...this.zones.values()];
		}

		/** Items that can replace the given one (same family), e.g. for "swap model". */
		alternativesFor(id) {
			const item = this.getItem(id);

			return item ? [...this.items.values()].filter((other) => other.family === item.family && other.id !== id) : [];
		}

		search(text) {
			const tokens = String(text || '').toLowerCase().split(/\s+/).filter(Boolean);

			if (tokens.length === 0) {
				return [];
			}

			return [...this.items.values()].filter((item) => {
				const haystack = [item.name, item.model, item.series, item.tags, item.summary].join(' ').toLowerCase();

				return tokens.every((token) => haystack.includes(token));
			});
		}

		/**
		 * Resolves a cell style to a catalog entry.
		 * @returns {{type: 'item'|'link'|'zone', entry: object, inferred: boolean, view?: string}|null}
		 */
		resolveStyle(style, isEdge) {
			const itemId = readStyleValue(style, STYLE_KEYS.item);

			if (itemId && this.items.has(itemId)) {
				return { type: 'item', entry: this.items.get(itemId), inferred: false, view: readStyleValue(style, 'anexView') || 'front' };
			}

			const linkId = readStyleValue(style, STYLE_KEYS.link);

			if (linkId && this.links.has(linkId)) {
				return { type: 'link', entry: this.links.get(linkId), inferred: false };
			}

			const zoneId = readStyleValue(style, STYLE_KEYS.zone);

			if (zoneId && this.zones.has(zoneId)) {
				return { type: 'zone', entry: this.zones.get(zoneId), inferred: false };
			}

			if (isEdge || !style) {
				return null;
			}

			const matcher = this.matchers.find(({ pattern }) => pattern.test(style));

			return matcher && this.items.has(matcher.itemId)
				? { type: 'item', entry: this.items.get(matcher.itemId), inferred: true, view: 'front' }
				: null;
		}

		/** True for AnexGATE products and services (the "anexgate" category group). */
		isProduct(entry) {
			const category = entry && this.categories.get(entry.category);

			return Boolean(category && category.group === 'anexgate');
		}

		/**
		 * Resolves a cell style to the AnexGATE product it shows: a product
		 * shape (front or rear view) or the spec card placed next to one.
		 * Generic network devices, links, zones and third-party shapes return null.
		 */
		productForStyle(style) {
			const resolved = this.resolveStyle(style, false);

			if (resolved && resolved.type === 'item' && !resolved.inferred && this.isProduct(resolved.entry)) {
				return resolved;
			}

			const cardId = readStyleValue(style, 'anexSpecCard');
			const item = cardId && this.items.get(cardId);

			return item && this.isProduct(item) ? { type: 'item', entry: item, inferred: false, view: 'front', specCard: true } : null;
		}

				datasheetUrl(entry) {
			return entry && entry.datasheet ? this.config.datasheetBase + encodeURIComponent(entry.datasheet) : null;
		}
	}

	Catalog.STYLE_KEYS = STYLE_KEYS;
	Catalog.readStyleValue = readStyleValue;

	AnexDraw.Catalog = Catalog;
	AnexDraw.catalog = AnexDraw.catalog || new Catalog();
})(typeof window !== 'undefined' ? window : this);
