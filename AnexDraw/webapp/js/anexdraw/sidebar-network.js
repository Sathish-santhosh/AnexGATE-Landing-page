/**
 * Network-first shape sidebar.
 *
 * Adds AnexGATE product palettes and the network essentials palettes to the
 * draw.io sidebar, enables the draw.io network libraries by default and keeps
 * the order: AnexGATE products → network → everything else (General, ...).
 */
(function (global) {
	'use strict';

	const AnexDraw = global.AnexDraw;

	/** draw.io libraries switched on for every user (once). */
	const DEFAULT_NETWORK_LIBRARIES = ['network2', 'network', 'cisco19'];

	/** draw.io palettes that belong to the "network" group. */
	const NETWORK_PALETTE = /^(network2?|cisco19.*|cisco_safe.*|rack.*|networking|telco|computer|allied_telesis.*|cumulus.*|citrix2.*)$/;
	const PINNED_TOP = ['search', '.scratchpad'];
	const PREF_MIGRATED = 'sidebar.networkLibraries.v1';

	const GROUPS = [
		{ id: 'anexgate', label: 'AnexGATE products' },
		{ id: 'network', label: 'Network & infrastructure' },
		{ id: 'other', label: 'General & diagramming' },
	];

	/** Thumbnail sizes per category (product photos are wide). */
	const THUMBS = {
		'anexgate-usg': { w: 104, h: 34, variant: 'wide' },
		'anexgate-rear': { w: 104, h: 34, variant: 'wide' },
		'anexgate-ace': { w: 66, h: 50, variant: 'mid' },
		'anexgate-edge': { w: 104, h: 34, variant: 'wide' },
		'anexgate-cloud': { w: 76, h: 46, variant: 'mid' },
		default: { w: 46, h: 38, variant: 'small' },
	};

	class NetworkSidebar {
		constructor(catalog, shapes, prefs) {
			this.catalog = catalog;
			this.shapes = shapes;
			this.prefs = prefs;
		}

		attach(ui) {
			const sidebar = ui && ui.sidebar;

			if (!sidebar || sidebar.__anexNetworkSidebar) {
				return;
			}

			sidebar.__anexNetworkSidebar = this;
			this.enableNetworkLibraries(sidebar);
			this.populate(sidebar);

			// draw.io re-runs init when libraries are reset; keep our palettes.
			const originalInit = sidebar.init;
			sidebar.init = (...args) => {
				const result = originalInit.apply(sidebar, args);
				this.populate(sidebar);

				return result;
			};
		}

		enableNetworkLibraries(sidebar) {
			if (this.prefs.get(PREF_MIGRATED, false) || typeof sidebar.showEntries !== 'function') {
				return;
			}

			const settings = global.mxSettings;
			const current = (settings && settings.settings ? settings.getLibraries() : sidebar.defaultEntries) || '';
			const libraries = current.split(';').filter(Boolean);

			DEFAULT_NETWORK_LIBRARIES.forEach((id) => {
				if (!libraries.includes(id)) {
					libraries.push(id);
				}
			});

			sidebar.showEntries(libraries.join(';'), true);
			this.prefs.set(PREF_MIGRATED, true);
		}

		populate(sidebar) {
			this.catalog.listCategories().forEach((category) => {
				const paletteId = 'anex.' + category.id;

				if (!sidebar.palettes[paletteId]) {
					sidebar.addPaletteFunctions(paletteId, category.title, Boolean(category.expanded), this.entriesFor(sidebar, category));
				}
			});

			this.order(sidebar);
		}

		entriesFor(sidebar, category) {
			if (category.id === 'anexgate-rear') {
				return this.catalog.itemsIn('anexgate-usg').filter((item) => item.rearImage)
					.map((item) => this.itemEntry(sidebar, item, 'rear', THUMBS['anexgate-rear'], item.model + ' rear'));
			}

			const thumb = THUMBS[category.id] || THUMBS.default;
			const entries = this.catalog.itemsIn(category.id).map((item) => this.itemEntry(sidebar, item, 'front', thumb, this.caption(item)));

			if (category.id === 'net-sites') {
				this.catalog.listZones().forEach((zone) => entries.push(this.zoneEntry(sidebar, zone)));
				this.catalog.listLinks().forEach((link) => entries.push(this.linkEntry(sidebar, link)));
			}

			return entries;
		}

		caption(item) {
			if (item.family === 'anexgate-usg') {
				return item.model;
			}

			return item.name.replace(/^ACE\s+/, '').replace(/^AnexGATE\s+/, '');
		}

		itemEntry(sidebar, item, view, thumb, caption) {
			const size = this.shapes.sizeFor(item, view);
			const style = this.shapes.vertexStyle(item, view);
			const value = this.shapes.vertexValue(item);
			const tags = item.tags + (view === 'rear' ? ' rear panel back' : '');

			return sidebar.addEntry(tags, () => this.decorate(
				sidebar.createVertexTemplate(style, size.w, size.h, value, item.name, false, false, null, true, null, thumb.w, thumb.h),
				caption, thumb.variant));
		}

		zoneEntry(sidebar, zone) {
			const style = this.shapes.zoneStyle(zone);
			const thumb = THUMBS.default;

			return sidebar.addEntry('zone container area group ' + zone.name, () => this.decorate(
				sidebar.createVertexTemplate(style, 360, 240, zone.name, zone.name + ' zone', false, false, null, true, null, thumb.w, thumb.h),
				zone.name, 'small'));
		}

		linkEntry(sidebar, link) {
			const style = this.shapes.edgeStyle(link);

			return sidebar.addEntry('link connector edge line ' + link.name, () => this.decorate(
				sidebar.createEdgeTemplateFromCells([this.edgeCell(style, link.label || '')], 160, 0, link.name, false, null, true, false, null, THUMBS.default.w, THUMBS.default.h),
				link.name, 'small'));
		}

		edgeCell(style, value) {
			const cell = new global.mxCell(value, new global.mxGeometry(0, 0, 160, 0), style);
			cell.geometry.setTerminalPoint(new global.mxPoint(0, 0), true);
			cell.geometry.setTerminalPoint(new global.mxPoint(160, 0), false);
			cell.geometry.relative = true;
			cell.edge = true;

			return cell;
		}

		decorate(elt, caption, variant) {
			if (!elt) {
				return elt;
			}

			const label = global.document.createElement('span');
			label.className = 'anex-sb-caption';
			label.textContent = caption;
			elt.classList.add('anex-sb-item', 'anex-sb-' + variant);
			elt.style.height = '';
			elt.appendChild(label);

			return elt;
		}

		/** Re-orders palettes into groups and adds group headings. */
		order(sidebar) {
			const wrapper = sidebar.getEntryContainer();

			if (!wrapper) {
				return;
			}

			wrapper.querySelectorAll(':scope > .anex-sb-group').forEach((node) => node.remove());

			const entries = Object.entries(sidebar.palettes)
				.filter(([, elts]) => elts && elts[0] && elts[0].parentNode === wrapper)
				.sort((a, b) => (a[1][0].compareDocumentPosition(b[1][0]) & global.Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));

			const anexOrder = this.catalog.listCategories().map((category) => ({ id: 'anex.' + category.id, group: category.group }));
			const groupOf = (id) => {
				const own = anexOrder.find((entry) => entry.id === id);

				if (own) {
					return own.group === 'anexgate' ? 'anexgate' : 'network';
				}

				return PINNED_TOP.includes(id) ? 'top' : NETWORK_PALETTE.test(id) ? 'network' : 'other';
			};
			const rank = (id) => {
				const index = anexOrder.findIndex((entry) => entry.id === id);

				return index === -1 ? Number.MAX_SAFE_INTEGER : index;
			};
			const buckets = { top: [], anexgate: [], network: [], other: [] };

			entries.forEach(([id, elts]) => buckets[groupOf(id)].push({ id, elts }));
			buckets.anexgate.sort((a, b) => rank(a.id) - rank(b.id));
			buckets.network.sort((a, b) => rank(a.id) - rank(b.id));

			buckets.top.forEach(({ elts }) => wrapper.append(elts[0], elts[1]));

			GROUPS.forEach((group) => {
				if (buckets[group.id].length === 0) {
					return;
				}

				const heading = global.document.createElement('div');
				heading.className = 'anex-sb-group';
				heading.textContent = group.label;
				wrapper.appendChild(heading);
				buckets[group.id].forEach(({ elts }) => wrapper.append(elts[0], elts[1]));
			});
		}
	}

	AnexDraw.NetworkSidebar = NetworkSidebar;
})(typeof window !== 'undefined' ? window : this);
