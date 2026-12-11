/**
 * AnexDraw Guide: the in-app help center. One large modal with a section
 * navigation (getting started, network design, templates, flowcharts,
 * keyboard shortcuts, mouse gestures, tools & 3D, files, FAQ) and a search
 * across all of it.
 *
 * Keyboard shortcuts are read live from draw.io's action registry, so the
 * list always matches the real key bindings. The template catalogue is read
 * from the blueprint library, so new templates appear without edits here.
 *
 * Open with F1, "?" (outside text fields), the rail's help button, the
 * command palette, or AnexDraw.guide.open(sectionId).
 */
(function (global) {
	'use strict';

	const AnexDraw = global.AnexDraw;
	const { escapeHtml: esc, h, debounce } = AnexDraw.util;

	const svg = (body, size) => '<svg viewBox="0 0 24 24" width="' + (size || 18) + '" height="' + (size || 18) +
		'" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';

	const ICONS = {
		start: svg('<path d="M5 19 19 5M9 5h10v10" /><circle cx="6" cy="18" r="2.4" fill="currentColor" fill-opacity="0.18"/>'),
		network: svg('<rect x="9" y="3" width="6" height="5" rx="1.2" fill="currentColor" fill-opacity="0.16"/><rect x="3" y="16" width="6" height="5" rx="1.2"/><rect x="15" y="16" width="6" height="5" rx="1.2"/><path d="M12 8v4M6 16v-2h12v2"/>'),
		templates: svg('<rect x="3" y="3" width="8" height="8" rx="1.6" fill="currentColor" fill-opacity="0.16"/><rect x="13" y="3" width="8" height="8" rx="1.6"/><rect x="3" y="13" width="8" height="8" rx="1.6"/><rect x="13" y="13" width="8" height="8" rx="1.6" fill="currentColor" fill-opacity="0.16"/>'),
		flow: svg('<rect x="7" y="2.5" width="10" height="5" rx="2.5"/><path d="M12 7.5v3"/><path d="m12 10.5 5 3.5-5 3.5-5-3.5z" fill="currentColor" fill-opacity="0.16"/><path d="M12 17.5v4"/>'),
		shortcuts: svg('<rect x="2.5" y="6" width="19" height="12" rx="2.2" fill="currentColor" fill-opacity="0.12"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M7.5 14h9"/>'),
		mouse: svg('<rect x="6" y="2.5" width="12" height="19" rx="6" fill="currentColor" fill-opacity="0.12"/><path d="M12 6.5v4"/>'),
		tools: svg('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5a2 2 0 0 0 2.8 2.8l5.8-5.8a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.4-.4-2.4z" fill="currentColor" fill-opacity="0.14"/>'),
		files: svg('<path d="M5 3h11l4 4v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill="currentColor" fill-opacity="0.12"/><path d="M8 3v5h7V3M8 21v-6h8v6"/>'),
		faq: svg('<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.12"/><path d="M9.5 9.2a2.5 2.5 0 0 1 4.9.8c0 1.6-2.4 2.1-2.4 3.5"/><path d="M12 17h.01"/>'),
		search: svg('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>', 16),
		close: svg('<path d="M6 6l12 12M18 6 6 18"/>', 18),
		arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 14),
	};

	/** Platform modifier as draw.io prints it (Ctrl, or Cmd on macOS). */
	function modKey() {
		return (global.Editor && global.Editor.ctrlKey) || 'Ctrl';
	}

	function stripTags(html) {
		return String(html || '').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ');
	}

	// ------------------------------------------------------------ shortcuts

	/**
	 * Collects keyboard shortcuts: AnexDraw's own keys, draw.io's canvas keys
	 * that are not menu actions, then every draw.io action that has a key
	 * (grouped like draw.io's own shortcut sheet).
	 */
	class ShortcutCatalog {
		constructor(ui) {
			this.ui = ui;
		}

		groups() {
			const mod = modKey();
			const own = this.ownGroups(mod);
			const taken = new Set();

			own.forEach((group) => group.rows.forEach((row) => taken.add(normalizeKeys(row.keys))));

			const drawio = this.drawioGroups().map((group) => ({
				title: group.title,
				rows: group.rows.filter((row) => !taken.has(normalizeKeys(row.keys))),
			})).filter((group) => group.rows.length);

			return own.concat(drawio);
		}

		ownGroups(mod) {
			return [
				{
					title: 'AnexDraw',
					rows: [
						{ label: 'Command palette: search commands and templates', keys: mod + '+K' },
						{ label: 'Open this guide', keys: 'F1 / ?' },
						{ label: 'Close a dialog, guide, 3D view or palette', keys: 'Esc' },
						{ label: 'Open the Edit (format) pane', keys: mod + '+Shift+P' },
						{ label: 'Save the diagram', keys: mod + '+S' },
					],
				},
				{
					title: 'Canvas & selection',
					rows: [
						{ label: 'Move the selection one step', keys: 'Arrow keys' },
						{ label: 'Move the selection by the grid size', keys: 'Shift+Arrow' },
						{ label: 'Select the nearest shape in a direction', keys: 'Alt+Arrow' },
						{ label: 'Resize the selection', keys: mod + '+Arrow' },
						{ label: 'Clone the shape and connect it in a direction', keys: 'Alt+Shift+Arrow' },
						{ label: 'Edit the label of the selected shape', keys: 'F2 / Enter' },
						{ label: 'Delete the selection', keys: 'Delete / Backspace' },
						{ label: 'Find a shape on the page', keys: '/' },
						{ label: 'Open the context menu', keys: 'Shift+F10' },
					],
				},
			];
		}

		drawioGroups() {
			const ui = this.ui;
			const sheet = global.ShortcutsSheet;

			try {
				if (ui && typeof ui.getShortcutGroups === 'function' && sheet && sheet.skins && sheet.skins.classic &&
					typeof ui.getOmnibox === 'function' && ui.getOmnibox()) {
					const groups = ui.getShortcutGroups(sheet.skins.classic);

					if (groups && groups.length) {
						return groups.map((group) => ({
							title: group.title === 'General' ? 'Editing labels' : group.title,
							rows: group.rows.map((row) => ({ label: sentence(row.label), keys: row.keys })),
						}));
					}
				}
			} catch (e) {
				// falls back to the action registry below
			}

			return this.registryGroup();
		}

		/** Fallback without draw.io's omnibox: every action with a shortcut. */
		registryGroup() {
			const actions = (this.ui && this.ui.actions && this.ui.actions.actions) || {};
			const rows = Object.keys(actions)
				.map((name) => actions[name])
				.filter((action) => action && action.visible !== false && typeof action.shortcut === 'string' && action.shortcut)
				.map((action) => ({ label: sentence(String(action.label || '').replace(/(\.\.\.|…)$/, '')), keys: action.shortcut }))
				.filter((row) => row.label)
				.sort((a, b) => a.label.localeCompare(b.label));

			return rows.length ? [{ title: 'Editor', rows }] : [];
		}
	}

	function sentence(label) {
		const text = String(label || '').trim();

		return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
	}

	function normalizeKeys(keys) {
		return String(keys || '').replace(/\s+/g, '').replace(/^(Cmd|⌘)/, 'Ctrl').toLowerCase();
	}

	/** "F2/Enter" or "Ctrl + / Ctrl+Mousewheel" -> one key chip per alternative. */
	function keyChips(keys) {
		return String(keys || '')
			.split(/\s+\/\s+|(?<=[A-Za-z0-9])\/(?=[A-Za-z])/)
			.map((part) => part.trim())
			.filter(Boolean)
			.map((part) => '<kbd>' + esc(part) + '</kbd>')
			.join('<span class="anex-help-or">or</span>');
	}

	// -------------------------------------------------------------- content

	/**
	 * The guide's sections. Cards are plain data (title, html, steps, actions)
	 * so search, rendering and future sections share one shape.
	 */
	function buildSections(ctx) {
		const mod = ctx.mod;

		return [
			{
				id: 'start',
				title: 'Getting started',
				icon: ICONS.start,
				lead: 'AnexDraw is a diagram studio for network designs, flowcharts and protocol diagrams. It is built on the draw.io engine and adds AnexGATE products, ready reference designs and learning templates.',
				cards: [
					{
						title: 'Your first diagram in four steps',
						steps: [
							'<b>Start</b> from the Start Center, a template, or a blank page (Create pane on the left).',
							'<b>Add</b> AnexGATE products and network elements from <b>Elements</b> - drag them onto the canvas or click to drop them in the middle.',
							'<b>Connect</b> shapes: hover a shape and drag one of its blue arrows to another shape, or click an arrow to clone and connect.',
							'<b>Save</b> with ' + mod + '+S, then export, print or share from the top bar.',
						],
						actions: [{ label: 'Open Start Center', action: 'openStartCenter' }, { label: 'Browse templates', action: 'openTemplates' }],
					},
					{
						title: 'Tour of the screen',
						html: '<ul>' +
							'<li><b>Top bar</b> - file menus, undo/redo, zoom, Print and Share.</li>' +
							'<li><b>Left rail</b> - panes: Create, Elements, Text, Edit, Layout, Templates, Recent, Upload, Lab and Tools. Click the active icon again to collapse the pane.</li>' +
							'<li><b>Canvas</b> - your diagram. Scroll to move, ' + mod + '+wheel to zoom.</li>' +
							'<li><b>Product details</b> (right) - opens when you click an AnexGATE product and shows specs, ports and best practices.</li>' +
							'<li><b>Studio dock & minimap</b> - quick view controls in the lower corners.</li>' +
							'</ul>',
					},
					{
						title: 'Clicking keeps your pane',
						html: 'Selecting a shape no longer jumps to the Edit pane - the pane you are working in stays open. Open <b>Edit</b> from the rail (or ' + mod + '+Shift+P) when you want to style the selection. Prefer the old behaviour? Turn on <i>Open Edit pane on click</i> in Tools &rsaquo; Settings.',
						actions: [{ label: 'Open Settings', action: 'openSettings' }],
					},
					{
						title: 'Find anything fast',
						html: 'Press <kbd>' + esc(mod) + '+K</kbd> for the command palette: type a template name, a layout or a command and press Enter. Press <kbd>/</kbd> on the canvas to find a shape by its label.',
						actions: [{ label: 'Open command palette', action: 'openPalette' }],
					},
				],
			},
			{
				id: 'network',
				title: 'Network design',
				icon: ICONS.network,
				lead: 'Design networks with real AnexGATE products (' + ctx.productCount + ' models) and ' + ctx.networkCount + ' generic network elements - ISP links, firewalls, switches, servers, cloud, wireless, CCTV and IoT.',
				cards: [
					{
						title: 'AnexGATE products first',
						html: 'The <b>Elements</b> pane lists AnexGATE product families (UTM/NGFW, SD-WAN, Wi-Fi, switches, accessories) above the general network shapes. Search by model, port count or role - for example <i>"10G"</i>, <i>"PoE"</i> or <i>"branch"</i>.',
						actions: [{ label: 'Open Elements', action: 'openElements' }],
					},
					{
						title: 'Product details & best practices',
						html: 'Click an AnexGATE product on the canvas to open its details on the right: key specs, ports, recommended users, deployment roles, alternatives and best practices from the datasheet. Generic shapes, text and arrows do not open the panel, so it never gets in the way.',
					},
					{
						title: 'A clean network diagram',
						steps: [
							'Put the internet / ISP links at the top, the AnexGATE gateway in the middle and the LAN below.',
							'Group devices into zones - WAN, DMZ, LAN, Guest, Servers - using containers or swimlanes.',
							'Label links with the medium and speed (for example <i>1G fibre</i>, <i>LTE backup</i>).',
							'Use one colour per traffic type and add a legend (Tools &rsaquo; Insert legend).',
							'Run Tools &rsaquo; Design check before you share the diagram.',
						],
					},
					{
						title: 'Size the right model',
						html: 'Use the <b>Product selector</b> in the Tools pane: enter users, bandwidth and features, and AnexDraw suggests a matching AnexGATE model that you can drop straight onto the canvas.',
						actions: [{ label: 'Open Product selector', action: 'openTools' }],
					},
				],
			},
			{
				id: 'templates',
				title: 'Templates & learning',
				icon: ICONS.templates,
				lead: ctx.blueprintCount + ' ready-made blueprints in ' + ctx.collections.length + ' collections, plus the classic template library. Templates marked NEW were added in this release.',
				cards: [
					{
						title: 'How templates work',
						html: 'Open the <b>Templates</b> pane or the Start Center, preview a template and click it to load it. Every blueprint includes <b>How it works</b> notes and <b>Best practices</b> on the canvas, so it doubles as a lesson. If your current diagram has unsaved changes, AnexDraw asks whether to save it first.',
						actions: [{ label: 'Open Templates', action: 'openTemplates' }],
					},
				],
				catalogue: true,
			},
			{
				id: 'flow',
				title: 'Flowcharts & diagrams',
				icon: ICONS.flow,
				lead: 'Flowcharts, swimlanes, sequence diagrams and layer models - the shapes mean the same thing everywhere, so anyone can read your diagram.',
				cards: [
					{
						title: 'Flowchart shapes',
						html: '<table class="anex-help-table">' +
							'<tr><td><span class="anex-help-shape pill"></span></td><td><b>Start / End</b></td><td>Where the process begins or stops.</td></tr>' +
							'<tr><td><span class="anex-help-shape rect"></span></td><td><b>Process</b></td><td>An action or step.</td></tr>' +
							'<tr><td><span class="anex-help-shape diamond"></span></td><td><b>Decision</b></td><td>A yes/no question - label each exit.</td></tr>' +
							'<tr><td><span class="anex-help-shape para"></span></td><td><b>Input / Output</b></td><td>Data that enters or leaves the process.</td></tr>' +
							'<tr><td><span class="anex-help-shape doc"></span></td><td><b>Document</b></td><td>A report, ticket or record.</td></tr>' +
							'<tr><td><span class="anex-help-shape cyl"></span></td><td><b>Data store</b></td><td>A database, log or archive.</td></tr>' +
							'</table>',
					},
					{
						title: 'Readable flows',
						steps: [
							'Flow top-to-bottom or left-to-right - never both in one diagram.',
							'One verb per process box: <i>Verify identity</i>, <i>Apply policy</i>.',
							'Every decision has labelled exits (Yes / No, Allow / Deny).',
							'Use swimlanes to show who does each step (user, gateway, server).',
							'Keep arrows from crossing; use Layout &rsaquo; Auto-arrange to tidy up.',
						],
						actions: [{ label: 'Open Layout', action: 'openLayout' }],
					},
					{
						title: 'Sequence & layer diagrams',
						html: 'Protocol flows show messages between actors over time (DHCP, DNS, TLS, VPN, 802.1X and more). Layer diagrams explain stacks such as OSI and TCP/IP. Find them in the Templates pane under <b>Protocol flows</b> and <b>Network learning</b>.',
					},
					{
						title: 'Draw from text',
						html: 'Describe a flow in plain text and let AnexDraw draw it: Lab &rsaquo; Smart builder, or Arrange &rsaquo; Insert &rsaquo; From text. Upload a .md or .txt system design in the Create pane to generate a full diagram.',
						actions: [{ label: 'Open Lab', action: 'openLab' }],
					},
				],
			},
			{
				id: 'shortcuts',
				title: 'Keyboard shortcuts',
				icon: ICONS.shortcuts,
				lead: 'Every shortcut available in AnexDraw. On macOS use Cmd for Ctrl. Shortcuts do not fire while you are typing in a label or a field.',
				shortcuts: true,
				cards: [],
			},
			{
				id: 'mouse',
				title: 'Mouse & touch',
				icon: ICONS.mouse,
				lead: 'Gestures for moving around the canvas and working with shapes.',
				cards: [
					{
						title: 'Move around',
						rows: [
							['Pan the canvas', 'Space+Drag / Right-drag'],
							['Scroll', 'Wheel'],
							['Scroll sideways', 'Shift+Wheel'],
							['Zoom', mod + '+Wheel / Pinch'],
							['Fit the whole diagram', mod + '+Shift+H'],
						],
					},
					{
						title: 'Select',
						rows: [
							['Select a shape', 'Click'],
							['Add or remove from the selection', 'Shift+Click'],
							['Select an area', 'Drag on empty canvas'],
							['Start an area selection on a shape', 'Alt+Drag'],
							['Select the shape behind', 'Alt+Click'],
						],
					},
					{
						title: 'Shapes & connectors',
						rows: [
							['Edit a label', 'Double-click'],
							['Insert a shape on empty canvas', 'Double-click'],
							['Copy while dragging', mod + '+Drag'],
							['Move in a straight line', 'Shift+Drag'],
							['Keep proportions while resizing', 'Shift+Resize'],
							['Connect two shapes', 'Drag a blue arrow'],
							['Clone and connect', 'Click a blue arrow'],
							['Add a waypoint', 'Drag a connector'],
						],
					},
				],
			},
			{
				id: 'tools',
				title: 'Tools, settings & 3D',
				icon: ICONS.tools,
				lead: 'The Tools pane on the left rail collects calculators, diagram utilities and every AnexDraw setting.',
				cards: [
					{
						title: 'Network calculators',
						html: '<ul>' +
							'<li><b>Product selector</b> - users, throughput and features to the right AnexGATE model.</li>' +
							'<li><b>Subnet calculator</b> - network, broadcast, usable range and host count for any CIDR.</li>' +
							'<li><b>CCTV bandwidth & storage</b> - cameras, bitrate and retention to uplink Mbps and storage TB.</li>' +
							'<li><b>Port reference</b> - common TCP/UDP ports and protocols, searchable.</li>' +
							'</ul>',
						actions: [{ label: 'Open Tools', action: 'openTools' }],
					},
					{
						title: 'Diagram tools',
						html: '<ul>' +
							'<li><b>Design check</b> - finds unconnected devices, missing labels and single points of failure.</li>' +
							'<li><b>Insert legend</b> - adds a legend of the link types used in the diagram.</li>' +
							'<li><b>Bill of materials</b> - exports every AnexGATE product on the page to CSV.</li>' +
							'<li><b>Fit & tidy</b> - recenters and auto-arranges the page.</li>' +
							'</ul>',
					},
					{
						title: '3D view',
						html: 'Present a diagram in 3D: zones, devices and links float on separate layers that you can rotate (drag), zoom (wheel) and pull apart with the <b>Explode</b> slider. Great for walkthroughs and screenshots - your diagram is not changed.',
						actions: [{ label: 'Open 3D view', action: 'open3d' }],
					},
					{
						title: 'Settings',
						html: 'Tools &rsaquo; Settings lists every option: show product details on click, open the Edit pane on click, ask to save before opening another diagram, where the save prompt saves to, Start Center on launch, and more. Settings are stored in this browser.',
						actions: [{ label: 'Open Settings', action: 'openSettings' }],
					},
				],
			},
			{
				id: 'files',
				title: 'Save, share & export',
				icon: ICONS.files,
				lead: 'Your work stays in this browser until you save or export it.',
				cards: [
					{
						title: 'Saving',
						html: '<ul>' +
							'<li><b>' + esc(mod) + '+S</b> saves the diagram. Saved diagrams and autosave snapshots are listed in the <b>Recent</b> pane.</li>' +
							'<li>Download a <b>.anexdraw</b> file to keep a copy or send it to a colleague; open it again with File &rsaquo; Open or the Upload pane.</li>' +
							'<li>When you open another diagram or a template with unsaved changes, AnexDraw asks <i>Save / Don\'t save / Cancel</i>. Closing the browser tab warns you too.</li>' +
							'</ul>',
						actions: [{ label: 'Open Recent', action: 'openRecent' }],
					},
					{
						title: 'Export & print',
						html: 'Export to PNG, JPEG, SVG, PDF, HTML or XML from File &rsaquo; Export as. <b>Print</b> in the top bar prints with page setup and an optional watermark; <b>Share</b> creates a link or an embeddable image.',
					},
					{
						title: 'Copy into documents',
						html: 'Select shapes and press <kbd>' + esc(mod) + '+Alt+X</kbd> to copy them as an image, or <kbd>' + esc(mod) + '+Alt+Shift+X</kbd> as SVG - then paste into Word, PowerPoint or an email.',
					},
				],
			},
			{
				id: 'faq',
				title: 'Tips & FAQ',
				icon: ICONS.faq,
				lead: 'Quick answers to common questions.',
				cards: [
					{ title: 'The product details panel does not open', html: 'It opens only for AnexGATE products. Check that <i>Show details when I click an AnexGATE product</i> is on in Tools &rsaquo; Settings.' },
					{ title: 'My arrows cross or overlap', html: 'Select the connectors and use Arrange &rsaquo; Waypoints &rsaquo; Clear (Alt+Shift+R), or run an auto layout from the Layout pane.' },
					{ title: 'How do I make all boxes the same size?', html: 'Select a shape, press Alt+Shift+F to copy its size, select the others and press Alt+Shift+V.' },
					{ title: 'How do I reuse a style?', html: 'Alt+C copies the style of the selection, Alt+V pastes it onto other shapes.' },
					{ title: 'Where did my diagram go?', html: 'Open the <b>Recent</b> pane - autosave snapshots are kept there. Downloaded .anexdraw files can be opened from the Upload pane.' },
					{ title: 'Can I work offline?', html: 'Yes. AnexDraw runs in the browser; saving to Recent and downloading files do not need an internet connection.' },
				],
			},
		];
	}

	// ----------------------------------------------------------------- view

	class Guide {
		/**
		 * @param options { ui, blueprints, catalog, actions: { name: fn } }
		 */
		constructor(options) {
			this.ui = options.ui;
			this.blueprints = options.blueprints || AnexDraw.blueprints;
			this.catalog = options.catalog || AnexDraw.catalog;
			this.actions = options.actions || {};
			this.shortcuts = new ShortcutCatalog(options.ui);
			this.backdrop = null;
			this.activeId = 'start';
			this.query = '';
			this.lastFocus = null;
			this.onKeyDown = this.onKeyDown.bind(this);
		}

		mount() {
			global.document.addEventListener('keydown', this.onKeyDown, true);
			this.redirectDrawioHelp();

			return this;
		}

		/** Help menu entries of draw.io open this guide instead. */
		redirectDrawioHelp() {
			const actions = this.ui && this.ui.actions;

			if (!actions || typeof actions.get !== 'function') {
				return;
			}

			[['keyboardShortcuts', 'shortcuts'], ['help', 'start'], ['quickStart', 'start']].forEach(([name, section]) => {
				const action = actions.get(name);

				if (action) {
					action.funct = () => this.open(section);
				}
			});
		}

		isOpen() {
			return Boolean(this.backdrop && this.backdrop.classList.contains('open'));
		}

		open(sectionId) {
			this.ensureDom();
			this.sections = buildSections(this.context());
			this.lastFocus = global.document.activeElement;
			this.query = '';
			this.searchInput.value = '';
			this.select(sectionId && this.sections.some((s) => s.id === sectionId) ? sectionId : this.activeId);
			this.backdrop.classList.add('open');
			this.backdrop.setAttribute('aria-hidden', 'false');
			global.setTimeout(() => this.searchInput.focus({ preventScroll: true }), 30);
		}

		close() {
			if (!this.isOpen()) {
				return;
			}

			this.backdrop.classList.remove('open');
			this.backdrop.setAttribute('aria-hidden', 'true');

			if (this.lastFocus && typeof this.lastFocus.focus === 'function') {
				this.lastFocus.focus({ preventScroll: true });
			}
		}

		context() {
			const items = this.catalog && this.catalog.items ? [...this.catalog.items.values()] : [];
			const products = items.filter((item) => this.catalog.isProduct(item));
			const collections = this.blueprints ? this.blueprints.listCollections().filter((c) => c.count) : [];

			return {
				mod: modKey(),
				productCount: products.length,
				networkCount: items.length - products.length,
				collections,
				blueprintCount: collections.reduce((sum, c) => sum + c.count, 0),
			};
		}

		ensureDom() {
			if (this.backdrop) {
				return;
			}

			this.searchInput = h('input', {
				type: 'search',
				class: 'anex-help-search-input',
				placeholder: 'Search the guide, shortcuts and templates',
				'aria-label': 'Search the guide',
				autocomplete: 'off',
				spellcheck: 'false',
			});
			this.searchInput.addEventListener('input', debounce(() => this.search(this.searchInput.value), 120));

			this.nav = h('nav', { class: 'anex-help-nav', 'aria-label': 'Guide sections' });
			this.main = h('main', { class: 'anex-help-main', tabindex: '-1' });

			const dialog = h('div', { class: 'anex-help', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'anex-help-title' },
				h('header', { class: 'anex-help-head' },
					h('div', { class: 'anex-help-brand' },
						h('span', { class: 'anex-help-logo', html: ICONS.faq }),
						h('div', null,
							h('div', { class: 'anex-help-title', id: 'anex-help-title' }, 'AnexDraw Guide'),
							h('div', { class: 'anex-help-sub' }, 'How to use AnexDraw - workflows, shortcuts, templates and tools'))),
					h('label', { class: 'anex-help-search', html: ICONS.search }, this.searchInput),
					h('button', { type: 'button', class: 'anex-help-close', title: 'Close (Esc)', 'aria-label': 'Close guide', html: ICONS.close, onclick: () => this.close() })),
				h('div', { class: 'anex-help-body' }, this.nav, this.main));

			this.backdrop = h('div', { class: 'anex-help-backdrop', 'aria-hidden': 'true' }, dialog);
			this.backdrop.addEventListener('mousedown', (evt) => {
				if (evt.target === this.backdrop) {
					this.close();
				}
			});
			this.main.addEventListener('click', (evt) => this.onMainClick(evt));
			global.document.body.appendChild(this.backdrop);
		}

		renderNav() {
			this.nav.innerHTML = '';
			this.sections.forEach((section) => {
				this.nav.appendChild(h('button', {
					type: 'button',
					class: 'anex-help-nav-item' + (!this.query && section.id === this.activeId ? ' active' : ''),
					'aria-current': !this.query && section.id === this.activeId ? 'page' : null,
					onclick: () => this.select(section.id),
					html: '<span class="anex-help-nav-icon">' + section.icon + '</span><span>' + esc(section.title) + '</span>',
				}));
			});
			this.nav.appendChild(h('div', { class: 'anex-help-nav-foot', html: 'Press <kbd>F1</kbd> or <kbd>?</kbd> anytime to open this guide.' }));
		}

		select(sectionId) {
			this.activeId = sectionId;
			this.query = '';

			if (this.searchInput) {
				this.searchInput.value = '';
			}

			const section = this.sections.find((s) => s.id === sectionId) || this.sections[0];

			this.renderNav();
			this.main.innerHTML = '';
			this.main.appendChild(this.renderSection(section));
			this.main.scrollTop = 0;
		}

		renderSection(section) {
			const wrap = h('section', { class: 'anex-help-section' },
				h('h2', { class: 'anex-help-h2', html: '<span class="anex-help-h2-icon">' + section.icon + '</span>' + esc(section.title) }),
				h('p', { class: 'anex-help-lead' }, section.lead));

			if (section.cards.length) {
				const grid = h('div', { class: 'anex-help-cards' });
				section.cards.forEach((card) => grid.appendChild(this.renderCard(card)));
				wrap.appendChild(grid);
			}

			if (section.shortcuts) {
				wrap.appendChild(this.renderShortcutGroups(this.shortcuts.groups()));
			}

			if (section.catalogue) {
				wrap.appendChild(this.renderCatalogue(this.context().collections, null));
			}

			return wrap;
		}

		renderCard(card, sectionTitle) {
			const parts = [];

			if (sectionTitle) {
				parts.push('<div class="anex-help-card-from">' + esc(sectionTitle) + '</div>');
			}

			parts.push('<h3>' + esc(card.title) + '</h3>');

			if (card.html) {
				parts.push('<div class="anex-help-card-body">' + card.html + '</div>');
			}

			if (card.steps) {
				parts.push('<ol class="anex-help-steps">' + card.steps.map((step) => '<li>' + step + '</li>').join('') + '</ol>');
			}

			if (card.rows) {
				parts.push('<div class="anex-help-keys">' + card.rows.map(([label, keys]) => this.keyRow(label, keys)).join('') + '</div>');
			}

			if (card.actions && card.actions.length) {
				parts.push('<div class="anex-help-card-actions">' + card.actions.map((a) =>
					'<button type="button" class="anex-help-action" data-help-action="' + esc(a.action) + '">' + esc(a.label) + ICONS.arrow + '</button>').join('') + '</div>');
			}

			return h('article', { class: 'anex-help-card', html: parts.join('') });
		}

		keyRow(label, keys) {
			return '<div class="anex-help-key-row"><span>' + esc(label) + '</span><span class="anex-help-kbds">' + keyChips(keys) + '</span></div>';
		}

		renderShortcutGroups(groups) {
			const wrap = h('div', { class: 'anex-help-key-groups' });

			groups.forEach((group) => {
				wrap.appendChild(h('div', {
					class: 'anex-help-key-group',
					html: '<h3>' + esc(group.title) + '<span class="anex-help-count">' + group.rows.length + '</span></h3>' +
						'<div class="anex-help-keys">' + group.rows.map((row) => this.keyRow(row.label, row.keys)).join('') + '</div>',
				}));
			});

			return wrap;
		}

		/** Every blueprint by collection; clicking one loads it (through the save prompt). */
		renderCatalogue(collections, query) {
			const wrap = h('div', { class: 'anex-help-catalogue' });

			collections.forEach((collection) => {
				const items = this.blueprints.list({ collection: collection.id }).filter((bp) => !query ||
					(bp.title + ' ' + (bp.subtitle || '') + ' ' + (bp.category || '') + ' ' + collection.title).toLowerCase().includes(query));

				if (!items.length) {
					return;
				}

				const newCount = items.filter((bp) => bp.isNew).length;

				wrap.appendChild(h('div', {
					class: 'anex-help-collection',
					html: '<div class="anex-help-collection-head"><h3>' + esc(collection.title) + '</h3>' +
						'<span class="anex-help-count">' + items.length + '</span>' +
						(newCount ? '<span class="anex-new-pill">' + newCount + ' new</span>' : '') + '</div>' +
						(collection.description ? '<p>' + esc(collection.description) + '</p>' : '') +
						'<div class="anex-help-bp-list">' + items.map((bp) =>
							'<button type="button" class="anex-help-bp" data-help-blueprint="' + esc(bp.id) + '" title="' + esc(bp.subtitle || bp.title) + '">' +
							'<span class="anex-help-bp-title">' + esc(bp.title) + '</span>' +
							(bp.isNew ? '<span class="anex-new-pill">NEW</span>' : '') + '</button>').join('') + '</div>',
				}));
			});

			return wrap;
		}

		search(text) {
			const query = String(text || '').trim().toLowerCase();

			this.query = query;

			if (!query) {
				this.select(this.activeId);
				return;
			}

			this.renderNav();
			this.main.innerHTML = '';

			const wrap = h('section', { class: 'anex-help-section' },
				h('h2', { class: 'anex-help-h2', html: '<span class="anex-help-h2-icon">' + ICONS.search + '</span>Results for "' + esc(text.trim()) + '"' }));
			const grid = h('div', { class: 'anex-help-cards' });
			let hits = 0;

			this.sections.forEach((section) => {
				section.cards.forEach((card) => {
					const hay = (section.title + ' ' + card.title + ' ' + stripTags(card.html) + ' ' + stripTags((card.steps || []).join(' ')) + ' ' +
						(card.rows || []).map((row) => row.join(' ')).join(' ')).toLowerCase();

					if (hay.includes(query)) {
						grid.appendChild(this.renderCard(card, section.title));
						hits += 1;
					}
				});
			});

			if (grid.children.length) {
				wrap.appendChild(grid);
			}

			const groups = this.shortcuts.groups()
				.map((group) => ({ title: group.title, rows: group.rows.filter((row) => (group.title + ' ' + row.label + ' ' + row.keys).toLowerCase().includes(query)) }))
				.filter((group) => group.rows.length);

			if (groups.length) {
				wrap.appendChild(h('h3', { class: 'anex-help-h3' }, 'Keyboard shortcuts'));
				wrap.appendChild(this.renderShortcutGroups(groups));
				hits += groups.length;
			}

			const catalogue = this.renderCatalogue(this.context().collections, query);

			if (catalogue.children.length) {
				wrap.appendChild(h('h3', { class: 'anex-help-h3' }, 'Templates'));
				wrap.appendChild(catalogue);
				hits += catalogue.children.length;
			}

			if (!hits) {
				wrap.appendChild(h('div', { class: 'anex-help-empty' }, 'Nothing found. Try another word, for example "save", "zoom", "VPN" or "subnet".'));
			}

			this.main.appendChild(wrap);
			this.main.scrollTop = 0;
		}

		onMainClick(evt) {
			const actionBtn = evt.target.closest('[data-help-action]');
			const blueprintBtn = evt.target.closest('[data-help-blueprint]');

			if (actionBtn) {
				const run = this.actions[actionBtn.getAttribute('data-help-action')];

				this.close();

				if (typeof run === 'function') {
					run();
				}
			} else if (blueprintBtn && typeof this.actions.loadBlueprint === 'function') {
				this.close();
				this.actions.loadBlueprint(blueprintBtn.getAttribute('data-help-blueprint'));
			}
		}

		onKeyDown(evt) {
			if (this.isOpen()) {
				if (evt.key === 'Escape') {
					evt.preventDefault();
					evt.stopPropagation();

					if (this.searchInput.value) {
						this.searchInput.value = '';
						this.search('');
					} else {
						this.close();
					}
				}

				return;
			}

			const wantsGuide = evt.key === 'F1' || (evt.key === '?' && !evt.ctrlKey && !evt.metaKey && !evt.altKey && !isTyping(evt, this.ui));

			if (wantsGuide && !hasOpenDialog(this.ui)) {
				evt.preventDefault();
				evt.stopPropagation();
				this.open(evt.key === '?' ? 'shortcuts' : null);
			}
		}
	}

	function isTyping(evt, ui) {
		const target = evt.target;
		const graph = ui && ui.editor && ui.editor.graph;

		if (graph && graph.isEditing()) {
			return true;
		}

		return Boolean(target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)));
	}

	function hasOpenDialog(ui) {
		return Boolean(ui && ui.dialog);
	}

	AnexDraw.Guide = Guide;
	AnexDraw.ShortcutCatalog = ShortcutCatalog;
	AnexDraw.guideSections = buildSections;
})(typeof window !== 'undefined' ? window : this);
