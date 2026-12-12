(function(global) {
	'use strict';

	var AUTOSAVE_KEY = 'anexdraw_autosave_current_v1';
	var RECENT_KEY = 'anexdraw_recent_diagrams_v1';
	var UPLOADS_KEY = 'anexdraw_uploads_v1';
	var FAV_TEMPLATES_KEY = 'anexdraw_fav_templates_v1';
	var CANVAS_THEME_KEY = 'anexdraw_canvas_theme_v1';

	function tabIco(inner, size, extraCls) {
		var s = size || 12;
		var cls = 'anex-tab-ico' + (extraCls ? (' ' + extraCls) : '');
		return '<span class="' + cls + '"><svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg></span>';
	}

	var RAIL_ITEMS = [
		{ id: 'create', label: 'Create', desc: 'Blank page, upload .md/.txt for detailed system design & related options', icon: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5" fill="currentColor" fill-opacity="0.16"/><g class="anex-ico-plus"><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></g></svg>' },
		{ id: 'elements', label: 'Elements', desc: 'Click Quick Add or drag shapes onto canvas', icon: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="2.2" fill="currentColor" fill-opacity="0.18"/><circle cx="17" cy="7" r="4" fill="currentColor" fill-opacity="0.24"/><polygon class="anex-ico-diamond" points="7.5 13 12 17.5 7.5 22 3 17.5" fill="currentColor" fill-opacity="0.28"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" fill="currentColor" fill-opacity="0.14"/></svg>' },
		{ id: 'text', label: 'Text', desc: 'Headings, sticky notes, step badges & callouts', icon: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3.5" width="18" height="4.5" rx="1.6" fill="currentColor" fill-opacity="0.2"/><path d="M5 4.5v2M19 4.5v2M12 6v14M8.5 20h7"/><line class="anex-ico-cursor" x1="18.5" y1="11.5" x2="18.5" y2="18.5" stroke-width="2.2"/></svg>' },
		{ id: 'edit', label: 'Edit', desc: 'Style presets, colors, borders, text & arrange', badge: true, icon: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/><circle class="anex-ico-knob1" cx="8.5" cy="6" r="2.6" fill="currentColor" fill-opacity="0.28"/><circle class="anex-ico-knob2" cx="15.5" cy="12" r="2.6" fill="currentColor" fill-opacity="0.32"/><circle class="anex-ico-knob3" cx="10.5" cy="18" r="2.6" fill="currentColor" fill-opacity="0.28"/></svg>' },
		{ id: 'layout', label: 'Layout', desc: 'Auto-arrange, align, page size & canvas glow', icon: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3.2" fill="currentColor" fill-opacity="0.1"/><rect class="anex-ico-card-back" x="5.5" y="5.5" width="13" height="4.5" rx="1.2" fill="currentColor" fill-opacity="0.28"/><rect x="5.5" y="12.5" width="5.5" height="6" rx="1.2" fill="currentColor" fill-opacity="0.2"/><rect x="13" y="12.5" width="5.5" height="6" rx="1.2" fill="currentColor" fill-opacity="0.2"/></svg>' },
		{ id: 'templates', label: 'Templates', desc: '190+ starter diagrams, favorites & blueprints', icon: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect class="anex-ico-card-back" x="3.5" y="5" width="12.5" height="15" rx="2.5" fill="currentColor" fill-opacity="0.16"/><rect x="7" y="3.5" width="12.5" height="15" rx="2.5" fill="currentColor" fill-opacity="0.22"/><path d="M10.5 8.5h5.5M10.5 12h4"/><path class="anex-ico-spark" d="M19.5 15l1.1 2.4 2.4 1.1-2.4 1.1-1.1 2.4-1.1-2.4-2.4-1.1 2.4-1.1z" fill="currentColor" fill-opacity="0.45"/></svg>' },
		{ id: 'recent', label: 'Recent', desc: 'Snapshots, autosave history & cloud projects', icon: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.16"/><circle cx="12" cy="12" r="5.5" stroke-dasharray="2 2.5" stroke-opacity="0.45"/><path class="anex-ico-hand" d="M12 7v5l3.5 2"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/></svg>' },
		{ id: 'upload', label: 'Upload', desc: 'Upload local images, icons, SVGs & .anexdraw files', icon: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v3a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-3" fill="currentColor" fill-opacity="0.16"/><g class="anex-ico-upload-arrow"><polyline points="17 8.5 12 3.5 7 8.5"/><line x1="12" y1="3.5" x2="12" y2="16"/></g></svg>' },
		{ id: 'lab', label: 'Lab', desc: 'Smart builder, quiz & walkthrough, export & share', icon: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v5.5L5.2 17.3A2.4 2.4 0 0 0 7.3 21h9.4a2.4 2.4 0 0 0 2.1-3.7L14 8.5V3"/><path d="M6.8 15h10.4L18.5 17.5A2 2 0 0 1 16.7 20.5H7.3A2 2 0 0 1 5.5 17.5z" fill="currentColor" fill-opacity="0.28" stroke="none"/><circle class="anex-ico-bubble1" cx="10.5" cy="17.5" r="1.1" fill="currentColor"/><circle class="anex-ico-bubble2" cx="14" cy="15.5" r="0.95" fill="currentColor"/></svg>' }
	];

	var CANVAS_THEMES = [
		{ id: 'prism-ice', name: 'Prism Ice', swatch: 'linear-gradient(135deg, #E0F2FE 0%, #EDE9FE 55%, #F6FAFF 100%)', bgColor: '#F6FAFF', bgImage: 'radial-gradient(circle at 18% 20%, rgba(10, 156, 255, 0.09) 0%, transparent 45%), radial-gradient(circle at 82% 78%, rgba(124, 58, 237, 0.07) 0%, transparent 48%), linear-gradient(to right, rgba(2, 132, 199, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(2, 132, 199, 0.08) 1px, transparent 1px), linear-gradient(to right, rgba(148, 163, 184, 0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.07) 1px, transparent 1px)' },
		{ id: 'pure-pearl', name: 'Pure Pearl', swatch: 'linear-gradient(135deg, #FFFFFF 0%, #F1F5F9 100%)', bgColor: '#FFFFFF', bgImage: 'linear-gradient(to right, rgba(148, 163, 184, 0.10) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.10) 1px, transparent 1px), linear-gradient(to right, rgba(203, 213, 225, 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(203, 213, 225, 0.12) 1px, transparent 1px)' },
		{ id: 'lavender-cloud', name: 'Lavender Glow', swatch: 'linear-gradient(135deg, #EDE9FE 0%, #E0E7FF 50%, #F8FAFC 100%)', bgColor: '#F7F6FF', bgImage: 'radial-gradient(circle at 16% 18%, rgba(124, 58, 237, 0.09) 0%, transparent 46%), radial-gradient(circle at 84% 82%, rgba(14, 165, 233, 0.07) 0%, transparent 46%), linear-gradient(to right, rgba(99, 102, 241, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(99, 102, 241, 0.08) 1px, transparent 1px), linear-gradient(to right, rgba(148, 163, 184, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.06) 1px, transparent 1px)' },
		{ id: 'aqua-mint', name: 'Aqua Mint', swatch: 'linear-gradient(135deg, #CCFBF1 0%, #E0F2FE 55%, #F0FDFA 100%)', bgColor: '#F3FCFA', bgImage: 'radial-gradient(circle at 20% 22%, rgba(20, 184, 166, 0.08) 0%, transparent 46%), radial-gradient(circle at 80% 78%, rgba(14, 165, 233, 0.08) 0%, transparent 48%), linear-gradient(to right, rgba(13, 148, 136, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(13, 148, 136, 0.08) 1px, transparent 1px), linear-gradient(to right, rgba(148, 163, 184, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.06) 1px, transparent 1px)' },
		{ id: 'warm-studio', name: 'Warm Studio', swatch: 'linear-gradient(135deg, #FEF3C7 0%, #FFF7ED 55%, #FFFBEB 100%)', bgColor: '#FFFDF8', bgImage: 'radial-gradient(circle at 18% 18%, rgba(245, 158, 11, 0.07) 0%, transparent 45%), linear-gradient(to right, rgba(217, 119, 6, 0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(217, 119, 6, 0.07) 1px, transparent 1px), linear-gradient(to right, rgba(148, 163, 184, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.06) 1px, transparent 1px)' }
	];

	var EDIT_SWATCHES = [
		{ label: 'Ice', fill: '#FFFFFF', stroke: '#0284C7', font: '#0F172A', bg: '#FFFFFF' },
		{ label: 'Sky', fill: '#E0F2FE', stroke: '#0A9CFF', font: '#0C4A6E', bg: '#E0F2FE' },
		{ label: 'Violet', fill: '#F3E8FF', stroke: '#7C3AED', font: '#4C1D95', bg: '#F3E8FF' },
		{ label: 'Mint', fill: '#ECFDF5', stroke: '#059669', font: '#064E3B', bg: '#ECFDF5' },
		{ label: 'Amber', fill: '#FEF3C7', stroke: '#D97706', font: '#78350F', bg: '#FEF3C7' },
		{ label: 'Rose', fill: '#FFE4E6', stroke: '#E11D48', font: '#881337', bg: '#FFE4E6' },
		{ label: 'Navy', fill: '#0F172A', stroke: '#38BDF8', font: '#FFFFFF', bg: '#0F172A' },
		{ label: 'Ghost', fill: 'none', stroke: '#64748B', font: '#0F172A', bg: 'transparent', dashed: '1' }
	];

	var BRAND_BADGES = [
		{ name: 'AnexGATE Emblem', url: 'images/anexgate-icon.png', w: 96, h: 96 },
		{ name: 'AnexGATE Logo', url: 'images/anexgate-logo.png', w: 180, h: 64 },
		{ name: 'Firewall Shield', w: 88, h: 88, svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="6" y="6" width="52" height="52" rx="14" fill="#EFF6FF" stroke="#2563EB" stroke-width="3"/><path d="M32 14L17 20v12c0 10.2 6.4 17.5 15 20 8.6-2.5 15-9.8 15-20V20L32 14z" fill="#0A9CFF" opacity="0.2" stroke="#0284C7" stroke-width="2.6"/><path d="M26 32l4 4 9-9" fill="none" stroke="#1D4ED8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
		{ name: 'Cloud Cluster', w: 100, h: 76, svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 60"><path d="M22 48h38a12 12 0 0 0 2-23.8A16 16 0 0 0 30.8 18 14 14 0 0 0 22 48z" fill="#F0F9FF" stroke="#0A9CFF" stroke-width="3"/></svg>' },
		{ name: 'Server Rack', w: 84, h: 92, svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 72"><rect x="10" y="6" width="44" height="18" rx="4" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.5"/><rect x="10" y="27" width="44" height="18" rx="4" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.5"/><rect x="10" y="48" width="44" height="18" rx="4" fill="#FFFFFF" stroke="#0284C7" stroke-width="2.5"/><circle cx="19" cy="15" r="2.5" fill="#10B981"/><circle cx="19" cy="36" r="2.5" fill="#0A9CFF"/><circle cx="19" cy="57" r="2.5" fill="#6366F1"/></svg>' },
		{ name: 'Core Router', w: 92, h: 92, svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="25" fill="#FFFFFF" stroke="#0284C7" stroke-width="3"/><path d="M32 14v36M14 32h36" stroke="#0A9CFF" stroke-width="2.6" stroke-linecap="round"/><circle cx="32" cy="32" r="5" fill="#2563EB"/></svg>' }
	];

	function escapeHtml(str) {
		return String(str || '').replace(/[&<>"']/g, function(ch) {
			return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
		});
	}

	function formatTimeAgo(iso) {
		if (!iso) return 'Just now';
		var diffSec = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
		if (isNaN(diffSec) || diffSec < 60) return 'Just now';
		if (diffSec < 3600) return Math.floor(diffSec / 60) + 'm ago';
		if (diffSec < 86400) return Math.floor(diffSec / 3600) + 'h ago';
		return Math.floor(diffSec / 86400) + 'd ago';
	}

	function toSafeJsonList(key) {
		try {
			var parsed = JSON.parse(localStorage.getItem(key) || '[]');
			return Array.isArray(parsed) ? parsed : [];
		} catch (e) {
			return [];
		}
	}

	function AnexWorkspaceController(ui, hooks) {
		this.ui = ui;
		this.graph = ui.editor.graph;
		this.hooks = hooks || {};
		this.activeTab = 'create';
		this.collapsed = false;
		this.projectDocs = [];
		this.sysDesignPlan = null;
		this.recentFilter = 'all';
		this.recentSearch = '';
		this.uploadFilter = 'all';
		this.uploadFramed = false;
		this.templateCategory = 'all';
		this.templateTagQuery = '';
		this.templateQuery = '';
		this.templateGroups = [];
		this.allExpandedTemplates = false;
		this.layoutSpacing = 'balanced';
		this.canvasThemeId = 'prism-ice';
		this.copiedStyle = null;
		this.studioImg = null;
		this.studioRenderRaf = null;
		this.uploads = toSafeJsonList(UPLOADS_KEY);
		this.favTemplates = new Set(toSafeJsonList(FAV_TEMPLATES_KEY));

		try {
			var savedTheme = localStorage.getItem(CANVAS_THEME_KEY);
			if (savedTheme) this.canvasThemeId = savedTheme;
		} catch (e) {}

		this.buildWorkspaceShell();
		this.buildCommandPalette();
		this.adoptNativeSidebars();
		this.hookEditorUi();
		this.bindEvents();
		this.initTemplatesData();
		this.applyCanvasTheme(this.canvasThemeId, true);
		this.selectTab('create', true);
		this.syncEditSelectionBanner();
	}

	AnexWorkspaceController.prototype.showToast = function(msg) {
		if (this.ui && this.ui.__anexStudioMounted && typeof this.ui.__anexStudioMounted.showToast === 'function') {
			this.ui.__anexStudioMounted.showToast(msg);
		}
	};

	AnexWorkspaceController.prototype.getViewportCenter = function(w, h) {
		var g = this.graph;
		var c = g.container;
		var s = g.view.scale || 1;
		var tr = g.view.translate || { x: 0, y: 0 };
		var x = c ? ((c.scrollLeft + c.clientWidth / 2) / s - tr.x - w / 2) : 180;
		var y = c ? ((c.scrollTop + c.clientHeight / 2) / s - tr.y - h / 2) : 140;
		var jitter = Math.round((Math.random() - 0.5) * 28);
		return { x: Math.round(x + jitter), y: Math.round(y + jitter) };
	};

	AnexWorkspaceController.prototype.insertStyledNode = function(label, w, h, style) {
		var g = this.graph;
		var pt = this.getViewportCenter(w, h);
		var cell = null;
		g.getModel().beginUpdate();
		try {
			cell = g.insertVertex(g.getDefaultParent(), null, label, pt.x, pt.y, w, h, style);
		} finally {
			g.getModel().endUpdate();
		}
		if (cell) {
			g.setSelectionCell(cell);
			g.scrollCellToVisible(cell, true);
		}
		return cell;
	};

	AnexWorkspaceController.prototype.createRailButton = function(item) {
		var self = this;
		var btn = document.createElement('button');
		btn.type = 'button';
		btn.className = 'anex-rail-item';
		btn.setAttribute('data-rail-tab', item.id);
		btn.title = item.label + ' — ' + item.desc;
		btn.innerHTML = [
			item.badge ? '<span class="anex-rail-badge" aria-hidden="true"></span>' : '',
			'<span class="anex-rail-icon">' + item.icon + '</span>',
			'<span class="anex-rail-label">' + item.label + '</span>'
		].join('');
		btn.onclick = function() {
			if (self.activeTab === item.id && !self.collapsed) {
				self.setCollapsed(true);
			} else {
				self.setCollapsed(false);
				self.selectTab(item.id);
			}
		};
		self.railButtons[item.id] = btn;
		return btn;
	};

	AnexWorkspaceController.prototype.createPane = function(item) {
		var self = this;
		var pane = document.createElement('section');
		pane.className = 'anex-drawer-pane';
		pane.setAttribute('data-pane', item.id);

		var hdr = document.createElement('div');
		hdr.className = 'anex-pane-hdr';
		hdr.innerHTML = '<div class="anex-pane-hdr-left"><span class="anex-pane-hdr-icon">' + item.icon + '</span><div class="anex-pane-title-wrap"><div class="anex-pane-title">' + item.label + '</div><div class="anex-pane-sub">' + item.desc + '</div></div></div>';
		pane.appendChild(hdr);

		self.panes[item.id] = pane;
		return pane;
	};

	/**
	 * Adds a rail button and drawer pane at runtime, for AnexDraw modules such
	 * as Tools. item: { id, label, desc, icon, after, onShow }. Returns the pane.
	 */
	AnexWorkspaceController.prototype.registerPane = function(item) {
		if (!item || !item.id) return null;
		if (this.panes[item.id]) return this.panes[item.id];
		var btn = this.createRailButton(item);
		var anchor = item.after && this.railButtons[item.after];
		if (anchor && anchor.parentNode === this.railEl) this.railEl.insertBefore(btn, anchor.nextSibling);
		else this.railEl.insertBefore(btn, this.railEl.querySelector('.anex-rail-spacer'));
		var pane = this.createPane(item);
		this.drawerEl.appendChild(pane);
		this.paneHooks = this.paneHooks || {};
		if (typeof item.onShow === 'function') this.paneHooks[item.id] = item.onShow;
		return pane;
	};

	/** Extra command palette entries: [{ title, badge, run }]. */
	AnexWorkspaceController.prototype.registerCommands = function(list) {
		this.extraCommands = (this.extraCommands || []).concat(list || []);
	};

	AnexWorkspaceController.prototype.buildWorkspaceShell = function() {
		var self = this;
		var root = document.createElement('div');
		root.id = 'anex-left-workspace';

		var rail = document.createElement('nav');
		rail.className = 'anex-left-rail';
		rail.setAttribute('aria-label', 'Workspace Panels');

		this.railButtons = {};
		this.railEl = rail;
		RAIL_ITEMS.forEach(function(item) {
			rail.appendChild(self.createRailButton(item));
		});

		var spacer = document.createElement('div');
		spacer.className = 'anex-rail-spacer';
		rail.appendChild(spacer);

		var bottomRow = document.createElement('div');
		bottomRow.className = 'anex-rail-bottom-row';

		var helpBtn = document.createElement('button');
		helpBtn.type = 'button';
		helpBtn.className = 'anex-rail-util';
		helpBtn.id = 'anex-rail-help-btn';
		helpBtn.title = 'Guide: how to use AnexDraw & keyboard shortcuts (F1)';
		helpBtn.innerHTML = tabIco('<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.16"/><path d="M9.5 9.2a2.5 2.5 0 0 1 4.9.8c0 1.6-2.4 2.1-2.4 3.5"/><circle cx="12" cy="17" r="1" fill="currentColor"/>', 12) + '<span>Guide</span>';
		helpBtn.onclick = function() { self.openGuideModal(); };
		bottomRow.appendChild(helpBtn);

		var collapseBtn = document.createElement('button');
		collapseBtn.type = 'button';
		collapseBtn.className = 'anex-rail-util';
		collapseBtn.title = 'Collapse or expand left panel';
		collapseBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/><polyline points="19 18 13 12 19 6" stroke-opacity="0.45"/></svg>';
		collapseBtn.onclick = function() { self.setCollapsed(!self.collapsed); };
		bottomRow.appendChild(collapseBtn);
		this.collapseBtn = collapseBtn;

		rail.appendChild(bottomRow);

		var drawer = document.createElement('div');
		drawer.className = 'anex-left-drawer';
		this.drawerEl = drawer;
		this.panes = {};

		RAIL_ITEMS.forEach(function(item) {
			drawer.appendChild(self.createPane(item));
		});

		root.appendChild(rail);
		root.appendChild(drawer);
		this.rootEl = root;

		var container = this.ui.container || document.body;
		container.classList.add('anex-left-active');
		container.insertBefore(root, container.firstChild);

		this.buildCreatePane();
		this.buildElementsQuickBar();
		this.buildTextPane();
		this.buildEditControls();
		this.buildLayoutPane();
		this.buildTemplatesPane();
		this.buildRecentPane();
		this.buildUploadPane();
		this.buildLabPane();
	};

	AnexWorkspaceController.prototype.adoptNativeSidebars = function() {
		var elementsPane = this.panes.elements;
		var editPane = this.panes.edit;

		if (this.ui.sidebarContainer && elementsPane) {
			elementsPane.appendChild(this.ui.sidebarContainer);
			this.ui.sidebarContainer.style.display = 'flex';
			this.ui.sidebarContainer.style.width = '100%';
			var oldHdr = elementsPane.querySelector('.anex-pane-hdr');
			if (oldHdr) oldHdr.style.display = 'none';
		}

		if (this.ui.formatContainer && editPane) {
			var editScroll = this.editScrollEl || editPane;
			editScroll.appendChild(this.ui.formatContainer);
			this.ui.formatContainer.style.display = 'block';
			this.ui.formatContainer.style.width = '100%';
			this.ui.formatContainer.style.visibility = 'visible';
		}
	};

	AnexWorkspaceController.prototype.hookEditorUi = function() {
		var self = this;
		var ui = this.ui;
		ui.formatWidth = 240;

		if (!ui.__anexWorkspaceHooked) {
			ui.__anexWorkspaceHooked = true;

			var origRefresh = ui.refresh;
			ui.refresh = function(sizeDidChange) {
				if (ui.sidebarContainer) ui.sidebarContainer.style.width = '100%';
				if (ui.formatContainer) ui.formatContainer.style.width = '100%';
				if (ui.editor && ui.editor.graph && sizeDidChange) {
					ui.editor.graph.sizeDidChange();
				} else if (typeof origRefresh === 'function') {
					var sw = ui.hsplitPosition;
					ui.formatWidth = 240;
					origRefresh.call(this, sizeDidChange);
					if (ui.sidebarContainer) ui.sidebarContainer.style.width = '100%';
					if (ui.formatContainer) ui.formatContainer.style.width = '100%';
					ui.hsplitPosition = sw;
				}
				self.syncDiagramOffsets();
			};

			ui.toggleFormatPanel = function(visible) {
				if (visible === false) {
					if (self.activeTab === 'edit') self.setCollapsed(true);
					return;
				}
				if (self.activeTab === 'edit' && !self.collapsed && visible == null) {
					self.setCollapsed(true);
				} else {
					self.setCollapsed(false);
					self.selectTab('edit');
				}
				ui.formatWidth = 240;
				ui.fireEvent(new global.mxEventObject('formatWidthChanged'));
			};

			if (ui.actions && typeof ui.actions.get === 'function') {
				['formatPanel', 'format'].forEach(function(name) {
					var act = ui.actions.get(name);
					if (act) act.funct = function() { ui.toggleFormatPanel(); };
				});
				// Keep native ui.actions.get('shapes') untouched so "+ More Shapes" opens MoreShapesDialog cleanly.
			}
			ui.toggleShapesPanel = function(visible) {
				var show = visible != null ? Boolean(visible) : (self.collapsed || self.activeTab !== 'elements');
				if (show) {
					self.setCollapsed(false);
					self.selectTab('elements');
				} else {
					self.setCollapsed(true);
				}
			};
		}

		var tplBtn = document.getElementById('anexdraw-practice-btn');
		if (tplBtn && !tplBtn.__anexWorkspaceBound) {
			tplBtn.__anexWorkspaceBound = true;
			tplBtn.onclick = function(e) {
				if (e) e.stopPropagation();
				self.setCollapsed(false);
				self.selectTab('templates');
			};
		}

		var legacyMenu = document.getElementById('anexdraw-practice-menu');
		if (legacyMenu) legacyMenu.style.display = 'none';
	};

	AnexWorkspaceController.prototype.setCollapsed = function(isCollapsed) {
		this.collapsed = Boolean(isCollapsed);
		this.rootEl.classList.toggle('collapsed', this.collapsed);
		if (this.collapseBtn) {
			this.collapseBtn.style.transform = this.collapsed ? 'rotate(180deg)' : 'rotate(0deg)';
		}
		var self = this;
		setTimeout(function() {
			if (self.graph) self.graph.sizeDidChange();
			self.syncDiagramOffsets();
		}, 200);
	};

	AnexWorkspaceController.prototype.selectTab = function(tabId, silent) {
		if (!this.panes[tabId]) return;
		this.activeTab = tabId;

		var self = this;
		Object.keys(this.railButtons).forEach(function(id) {
			self.railButtons[id].classList.toggle('active', id === tabId);
		});
		Object.keys(this.panes).forEach(function(id) {
			self.panes[id].classList.toggle('active', id === tabId);
		});

		if (tabId === 'create') {
			this.syncCreatePagesList();
		} else if (tabId === 'edit' && this.ui.format) {
			this.ui.formatWidth = 240;
			if (typeof this.ui.format.immediateRefresh === 'function') this.ui.format.immediateRefresh();
			else if (typeof this.ui.format.refresh === 'function') this.ui.format.refresh();
			this.syncEditSelectionBanner();
		} else if (tabId === 'recent') {
			this.refreshRecentList();
		} else if (tabId === 'layout') {
			this.syncLayoutPaneState();
		} else if (tabId === 'lab') {
			this.syncLabPaneContent();
		}
		if (this.paneHooks && this.paneHooks[tabId]) this.paneHooks[tabId]();

		if (!silent) {
			setTimeout(function() {
				if (self.graph) self.graph.sizeDidChange();
				self.syncDiagramOffsets();
			}, 45);
		}
	};

	AnexWorkspaceController.prototype.openTab = function(tabId, subTab) {
		this.setCollapsed(false);
		this.selectTab(tabId);
		if (tabId === 'lab' && subTab && this.ui.__anexStudioMounted) {
			this.ui.__anexStudioMounted.activeTab = subTab;
			this.syncLabPaneContent();
		}
	};

	AnexWorkspaceController.prototype.syncDiagramOffsets = function() {
		if (this.ui && this.ui.__anexStudioMounted && typeof this.ui.__anexStudioMounted.syncPositions === 'function') {
			this.ui.__anexStudioMounted.syncPositions();
		}
		var anex = global.AnexDraw;
		var recBtn = document.getElementById('anexdraw-recenter-btn');
		if (recBtn) recBtn.style.right = (18 + (anex && anex.layout ? anex.layout.getInset('right') : 0)) + 'px';
		if (anex && anex.events) anex.events.emit('layout:refresh');
	};

	// --- 0a. Network Design card (top of Create): start center, datasheet blueprints, blank network canvas ---
	var FEATURED_BLUEPRINTS = 4;

	AnexWorkspaceController.prototype.mountNetworkDesignCard = function(body) {
		var self = this;
		var anex = global.AnexDraw;
		if (!anex || !anex.blueprints) return;

		var featured = anex.blueprints.list().slice(0, FEATURED_BLUEPRINTS);
		var card = document.createElement('div');
		card.className = 'anex-net-card';
		card.innerHTML = [
			'<div class="anex-net-card-head">',
			'  <span class="anex-net-card-icon">' + tabIco('<rect x="9" y="3" width="6" height="5" rx="1.2" fill="currentColor" fill-opacity="0.3"/><rect x="3" y="16" width="6" height="5" rx="1.2" fill="currentColor" fill-opacity="0.3"/><rect x="15" y="16" width="6" height="5" rx="1.2" fill="currentColor" fill-opacity="0.3"/><path d="M12 8v4M6 16v-4h12v4"/>', 18) + '</span>',
			'  <span><b>Network design</b><small>AnexGATE products first, with datasheet reference designs.</small></span>',
			'</div>',
			'<div class="anex-net-card-actions">',
			'  <button type="button" class="ax-btn ax-btn--primary ax-btn--sm" data-net-action="start">Open Start Center</button>',
			'  <button type="button" class="ax-btn ax-btn--sm" data-net-action="blank">Blank network</button>',
			'  <button type="button" class="ax-btn ax-btn--sm" data-net-action="all">All blueprints</button>',
			'</div>',
			'<ul class="anex-net-bp-list">',
			featured.map(function(bp) {
				return '<li><button type="button" data-net-bp="' + escapeHtml(bp.id) + '" title="' + escapeHtml(bp.subtitle || bp.title) + '"><span>' + escapeHtml(bp.title) + '</span><small>' + escapeHtml(bp.category) + '</small></button></li>';
			}).join(''),
			'</ul>'
		].join('');

		var tip = body.querySelector('.anex-helper-tip');
		body.insertBefore(card, tip ? tip.nextSibling : body.firstChild);

		var app = function() { return anex.app && anex.app.ui ? anex.app : null; };
		card.querySelector('[data-net-action="start"]').onclick = function() {
			if (app()) app().openStartCenter();
		};
		card.querySelector('[data-net-action="blank"]').onclick = function() {
			self.createBlankDiagramCanvas();
			self.openTab('elements');
			self.showToast('Blank canvas ready - add AnexGATE products from Quick Add or the library');
		};
		card.querySelector('[data-net-action="all"]').onclick = function() {
			self.openTab('templates');
			if (self.tplBody) {
				var search = self.tplBody.querySelector('#anex-tpl-search');
				if (search) search.value = '';
			}
			self.templateQuery = '';
			self.renderTemplatesList();
		};
		card.querySelectorAll('[data-net-bp]').forEach(function(btn) {
			btn.onclick = function() {
				if (app()) app().loadBlueprint(btn.getAttribute('data-net-bp'));
			};
		});
	};

	// --- 0. Create Pane (+ Blank Page, Upload .md/.txt -> System Design & Related Options) ---
	AnexWorkspaceController.prototype.buildCreatePane = function() {
		var self = this;
		var pane = this.panes.create;
		if (!pane) return;
		var body = document.createElement('div');
		body.className = 'anex-pane-scroll';

		body.innerHTML = [
			'<div class="anex-helper-tip">' + tabIco('<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.18"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>', 14) + '<span>Start with a <b>Blank Page</b>, upload project <b>.md / .txt</b> files for a detailed multi-page system design, or use related builders.</span></div>',
			'<div class="anex-glass-card">',
			'  <div class="anex-sec-title"><span>1. Blank Page</span><span class="anex-recent-badge" id="anex-create-page-count">1 Page</span></div>',
			'  <div class="anex-filter-row">',
			'    <button type="button" class="anex-action-btn primary" style="flex:1" id="anex-create-blank-canvas">' + tabIco('<rect x="4" y="3" width="16" height="18" rx="2" fill="currentColor" fill-opacity="0.2"/><line x1="12" y1="9" x2="12" y2="15"/><line x1="9" y1="12" x2="15" y2="12"/>', 12) + '<span>Blank Page</span></button>',
			'    <button type="button" class="anex-action-btn" style="flex:1" id="anex-create-add-page">' + tabIco('<rect x="3" y="5" width="13" height="15" rx="2"/><path d="M8 3h10a2 2 0 0 1 2 2v12"/>', 12) + '<span>+ Add Page Tab</span></button>',
			'  </div>',
			'  <div id="anex-create-pages-nav" class="anex-filter-row" style="margin-top:2px;"></div>',
			'</div>',
			'<div class="anex-glass-card">',
			'  <div class="anex-sec-title"><span>2. Upload .md / .txt &rarr; System Design</span><span style="font-size:9.5px;color:#0284C7;text-transform:none;font-weight:700;">Multi-Page Flow</span></div>',
			'  <div class="anex-process-steps">',
			'    <div class="anex-proc-step active" data-pstep="1"><strong>1</strong><span>Upload Docs</span></div>',
			'    <div class="anex-proc-step" data-pstep="2"><strong>2</strong><span>Page Plan</span></div>',
			'    <div class="anex-proc-step" data-pstep="3"><strong>3</strong><span>Full Flow</span></div>',
			'  </div>',
			'  <div class="anex-upload-drop" id="anex-create-drop" style="padding:11px 10px;">',
			'    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" fill="#0EA5E9" fill-opacity="0.14"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><polyline points="9.5 14.5 12 12 14.5 14.5"/></svg>',
			'    <div style="font-size:11.5px;font-weight:700;">Upload Project .md &amp; .txt Files</div>',
			'    <div style="font-size:10px;color:#64748B;">Select 1 or multiple .md, .markdown, .txt files to auto-map flows per page</div>',
			'    <div class="anex-filter-row" style="justify-content:center;margin-top:2px;">',
			'      <button type="button" class="anex-action-btn primary" id="anex-create-choose-docs">' + tabIco('<path d="M12 4v12M7 9l5-5 5 5"/>', 11) + '<span>Choose .md / .txt</span></button>',
			'      <button type="button" class="anex-action-btn" id="anex-create-sample-spec" title="Test with sample architecture + API + DB markdown">Sample Spec</button>',
			'    </div>',
			'    <input type="file" id="anex-create-docs-input" multiple accept=".md,.markdown,.txt,.log,.anexdraw,.drawio,.xml,text/markdown,text/plain" style="display:none;">',
			'  </div>',
			'  <div id="anex-create-docs-list" style="display:none;flex-direction:column;gap:5px;"></div>',
			'  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">',
			'    <button type="button" class="anex-filter-pill" id="anex-create-toggle-paste">' + tabIco('<path d="M4 6h16M4 12h16M4 18h10"/>', 11) + '<span>Paste .md / .txt Notes</span></button>',
			'    <button type="button" class="anex-filter-pill" id="anex-create-clear-docs" style="display:none;">Clear</button>',
			'  </div>',
			'  <div id="anex-create-paste-wrap" style="display:none;flex-direction:column;gap:5px;">',
			'    <textarea class="anex-search-box" id="anex-create-paste-ta" style="height:88px;padding:7px 9px;resize:vertical;line-height:1.35;" placeholder="# My Project&#10;Client -> API Gateway -> Auth Service -> Postgres DB&#10;POST /api/login - Authenticate user"></textarea>',
			'    <button type="button" class="anex-action-btn" id="anex-create-add-paste">Add Pasted Spec to Plan</button>',
			'  </div>',
			'  <div id="anex-create-plan-box" style="display:none;flex-direction:column;gap:7px;border-top:1px solid rgba(148,163,184,0.22);padding-top:8px;"></div>',
			'</div>',
			'<div class="anex-glass-card">',
			'  <div class="anex-sec-title"><span>3. Related Options &amp; Importers</span></div>',
			'  <div class="anex-common-grid">',
			'    <button type="button" class="anex-action-btn" id="anex-rel-upload-img" title="Upload PNG, JPG, SVG or Logos">' + tabIco('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/>', 11) + '<span>Images</span></button>',
			'    <button type="button" class="anex-action-btn" id="anex-rel-templates" title="Browse System Design & Starter Templates">' + tabIco('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h5"/>', 11) + '<span>Templates</span></button>',
			'    <button type="button" class="anex-action-btn" id="anex-rel-lab-build" title="Smart Flow Text Builder">' + tabIco('<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>', 11) + '<span>Smart Lab</span></button>',
			'  </div>',
			'  <div class="anex-filter-row">',
			'    <button type="button" class="anex-filter-pill" data-rel-action="fromText">From Text</button>',
			'    <button type="button" class="anex-filter-pill" data-rel-action="mermaid">Mermaid</button>',
			'    <button type="button" class="anex-filter-pill" data-rel-action="plantUml">PlantUML</button>',
			'    <button type="button" class="anex-filter-pill" data-rel-action="formatSql">SQL &rarr; ERD</button>',
			'    <button type="button" class="anex-filter-pill" data-rel-action="csv">CSV Import</button>',
			'    <button type="button" class="anex-filter-pill" data-rel-action="open">Open File...</button>',
			'  </div>',
			'</div>'
		].join('');

		pane.appendChild(body);
		this.createBody = body;
		this.mountNetworkDesignCard(body);

		body.querySelector('#anex-create-blank-canvas').onclick = function() {
			self.createBlankDiagramCanvas();
		};
		body.querySelector('#anex-create-add-page').onclick = function() {
			self.addBlankPageTab();
		};

		var dropEl = body.querySelector('#anex-create-drop');
		var docIn = body.querySelector('#anex-create-docs-input');
		body.querySelector('#anex-create-choose-docs').onclick = function(e) {
			e.stopPropagation();
			docIn.click();
		};
		dropEl.onclick = function() { docIn.click(); };
		docIn.onchange = function(e) {
			if (e.target.files && e.target.files.length) {
				self.handleCreateProjectFiles(e.target.files);
				docIn.value = '';
			}
		};
		dropEl.ondragover = function(e) { e.preventDefault(); dropEl.classList.add('dragover'); };
		dropEl.ondragleave = function() { dropEl.classList.remove('dragover'); };
		dropEl.ondrop = function(e) {
			e.preventDefault();
			dropEl.classList.remove('dragover');
			if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
				self.handleCreateProjectFiles(e.dataTransfer.files);
			}
		};

		body.querySelector('#anex-create-sample-spec').onclick = function(e) {
			e.stopPropagation();
			self.ingestProjectDocEntries([
				{
					name: 'ARCHITECTURE.md',
					content: [
						'# Cloud Commerce Platform',
						'## 1. System Overview & Edge Flow',
						'Web / Mobile Users -> CDN & WAF -> API Gateway -> Auth Service -> Order Service, Catalog Service -> Postgres Primary',
						'Order Service -> Kafka Queue -> Notification Worker',
						'## 2. Core Services & Modules',
						'- **Web Client**: Next.js storefront & checkout UI',
						'- **API Gateway**: Rate limiting, TLS termination & request routing',
						'- **Auth Service**: OAuth2 + JWT verification & session guard',
						'- **Order Service**: Cart validation, payment orchestration & saga',
						'- **Redis Cache**: Hot catalog & session cache (TTL 300s)',
						'- **Postgres Primary**: ACID transactional store with read replicas',
						'## 3. Checkout Flow',
						'1. Validate Cart & Stock check?',
						'2. Authorize Payment via Gateway',
						'3. Persist Order & Emit Kafka Event',
						'4. Send Confirmation Notification'
					].join('\n')
				},
				{
					name: 'API_AND_DB.txt',
					content: [
						'API ENDPOINTS:',
						'POST /api/auth/login - Authenticate user and issue JWT',
						'GET /api/catalog/items - Fetch cached product list',
						'POST /api/orders - Create order and publish event',
						'GET /api/orders/:id - Track order status',
						'',
						'DATABASE SCHEMA:',
						'```sql',
						'CREATE TABLE users (id UUID PRIMARY KEY, email VARCHAR, role VARCHAR);',
						'CREATE TABLE orders (id UUID PRIMARY KEY, user_id UUID REFERENCES users, total DECIMAL, status VARCHAR);',
						'```',
						'',
						'SECURITY & DEPLOY:',
						'- **SSRF & CSRF Guard**: Strict origin & schema validation',
						'- **Docker & Kubernetes**: Multi-AZ rolling deployment',
						'- **CI/CD & Vitest**: Automated integration tests before deploy'
					].join('\n')
				}
			]);
		};

		var pasteWrap = body.querySelector('#anex-create-paste-wrap');
		body.querySelector('#anex-create-toggle-paste').onclick = function() {
			var open = pasteWrap.style.display !== 'none';
			pasteWrap.style.display = open ? 'none' : 'flex';
		};
		body.querySelector('#anex-create-add-paste').onclick = function() {
			var ta = body.querySelector('#anex-create-paste-ta');
			var txt = ta ? String(ta.value || '').trim() : '';
			if (!txt) {
				self.showToast('Paste .md or .txt project notes first');
				return;
			}
			self.ingestProjectDocEntries([{ name: 'pasted-notes-' + (self.projectDocs.length + 1) + '.md', content: txt }]);
			if (ta) ta.value = '';
		};
		body.querySelector('#anex-create-clear-docs').onclick = function() {
			self.projectDocs = [];
			self.sysDesignPlan = null;
			self.renderCreateDocsAndPlan();
		};

		body.querySelector('#anex-rel-upload-img').onclick = function() { self.openTab('upload'); };
		body.querySelector('#anex-rel-templates').onclick = function() {
			self.openTab('templates');
			self.templateTagQuery = 'system design';
			self.renderTemplatesList();
		};
		body.querySelector('#anex-rel-lab-build').onclick = function() { self.openTab('lab', 'build'); };

		body.querySelectorAll('[data-rel-action]').forEach(function(btn) {
			btn.onclick = function() {
				var name = btn.getAttribute('data-rel-action');
				var act = self.ui.actions && self.ui.actions.get ? self.ui.actions.get(name) : null;
				if (act && typeof act.funct === 'function') act.funct();
			};
		});

		this.syncCreatePagesList();
	};

	AnexWorkspaceController.prototype.createBlankDiagramCanvas = function() {
		var blankXml = '<mxfile host="AnexDRAW" type="device"><diagram id="anex_page_1" name="Page-1"><mxGraphModel dx="1400" dy="900" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="0" pageScale="1" pageWidth="1400" pageHeight="900" adaptiveColors="none"><root><mxCell id="0"/><mxCell id="1" parent="0"/></root></mxGraphModel></diagram></mxfile>';
		this.loadMultiPageXml(blankXml, 'AnexDRAW Diagram');
		this.showToast('Created fresh Blank Page');
	};

	AnexWorkspaceController.prototype.addBlankPageTab = function() {
		if (!this.ui || typeof this.ui.insertPage !== 'function') {
			this.createBlankDiagramCanvas();
			return;
		}
		var page = this.ui.insertPage();
		if (page) {
			if (typeof this.ui.selectPage === 'function') this.ui.selectPage(page);
			if (typeof this.ui.setTabContainerVisible === 'function') this.ui.setTabContainerVisible(true, false);
			if (typeof this.ui.updateTabContainer === 'function') this.ui.updateTabContainer();
			if (typeof this.ui.setPageVisible === 'function') this.ui.setPageVisible(false);
			this.graph.setGridEnabled(true);
			this.applyCanvasTheme(this.canvasThemeId, true);
			this.syncCreatePagesList();
			this.showToast('Added ' + (page.getName() || 'New Blank Page'));
		}
	};

	AnexWorkspaceController.prototype.syncCreatePagesList = function() {
		if (!this.createBody) return;
		var self = this;
		var nav = this.createBody.querySelector('#anex-create-pages-nav');
		var badge = this.createBody.querySelector('#anex-create-page-count');
		var pages = (this.ui && Array.isArray(this.ui.pages)) ? this.ui.pages : [];
		if (badge) badge.textContent = pages.length + (pages.length === 1 ? ' Page' : ' Pages');
		if (!nav) return;
		nav.innerHTML = '';
		if (!pages.length) return;
		pages.forEach(function(pg, idx) {
			var pill = document.createElement('button');
			pill.type = 'button';
			pill.className = 'anex-filter-pill anex-page-pill' + (self.ui.currentPage === pg ? ' active' : '');
			pill.textContent = pg.getName ? (pg.getName() || ('Page ' + (idx + 1))) : ('Page ' + (idx + 1));
			pill.title = 'Switch to ' + pill.textContent;
			pill.onclick = function() {
				if (typeof self.ui.selectPage === 'function') {
					self.ui.selectPage(pg);
					setTimeout(function() {
						if (self.ui.__anexStudioMounted && typeof self.ui.__anexStudioMounted.fitAndRecenter === 'function') {
							self.ui.__anexStudioMounted.fitAndRecenter();
						}
						self.syncCreatePagesList();
					}, 30);
				}
			};
			nav.appendChild(pill);
		});
	};

	AnexWorkspaceController.prototype.handleCreateProjectFiles = function(fileList) {
		var self = this;
		var files = Array.from(fileList || []);
		if (!files.length) return;

		var docPromises = [];
		var otherFiles = [];
		files.forEach(function(file) {
			var lower = (file.name || '').toLowerCase();
			var isDoc = /\.(md|markdown|txt|log)$/i.test(lower) || /^text\//i.test(file.type);
			if (isDoc) {
				docPromises.push(new Promise(function(resolve) {
					var r = new FileReader();
					r.onload = function() { resolve({ name: file.name, content: String(r.result || ''), size: file.size || 0 }); };
					r.onerror = function() { resolve(null); };
					r.readAsText(file);
				}));
			} else {
				otherFiles.push(file);
			}
		});

		if (otherFiles.length) {
			this.handleUploadedFiles(otherFiles);
		}
		if (docPromises.length) {
			Promise.all(docPromises).then(function(entries) {
				var valid = entries.filter(function(e) { return e && e.content.trim().length > 0; });
				if (valid.length) {
					self.ingestProjectDocEntries(valid);
				} else {
					self.showToast('Uploaded .md / .txt file is empty');
				}
			});
		}
	};

	AnexWorkspaceController.prototype.ingestProjectDocEntries = function(entries) {
		var self = this;
		(entries || []).forEach(function(entry) {
			if (!entry || !entry.content) return;
			var existingIdx = self.projectDocs.findIndex(function(d) { return d.name === entry.name; });
			if (existingIdx >= 0) self.projectDocs[existingIdx] = entry;
			else self.projectDocs.push(entry);
		});
		if (global.AnexSysDesign && typeof global.AnexSysDesign.analyzeProjectDocs === 'function') {
			this.sysDesignPlan = global.AnexSysDesign.analyzeProjectDocs(this.projectDocs);
		}
		this.renderCreateDocsAndPlan();
		this.showToast('Analyzed ' + this.projectDocs.length + ' doc(s) -> ' + (this.sysDesignPlan ? this.sysDesignPlan.pages.length : 0) + ' page flow ready');
	};

	AnexWorkspaceController.prototype.renderCreateDocsAndPlan = function() {
		if (!this.createBody) return;
		var self = this;
		var docsBox = this.createBody.querySelector('#anex-create-docs-list');
		var planBox = this.createBody.querySelector('#anex-create-plan-box');
		var clearBtn = this.createBody.querySelector('#anex-create-clear-docs');

		var hasDocs = this.projectDocs.length > 0;
		this.createBody.querySelectorAll('[data-pstep]').forEach(function(el) {
			var step = el.getAttribute('data-pstep');
			el.classList.toggle('active', step === '1' || (hasDocs && step === '2'));
		});

		if (clearBtn) clearBtn.style.display = hasDocs ? 'inline-flex' : 'none';
		if (!hasDocs) {
			docsBox.style.display = 'none';
			docsBox.innerHTML = '';
			planBox.style.display = 'none';
			planBox.innerHTML = '';
			return;
		}

		docsBox.style.display = 'flex';
		docsBox.innerHTML = '';
		this.projectDocs.forEach(function(doc, idx) {
			var info = (self.sysDesignPlan && self.sysDesignPlan.files && self.sysDesignPlan.files[idx]) || {};
			var row = document.createElement('div');
			row.className = 'anex-doc-chip';
			row.innerHTML = [
				'<div class="anex-doc-meta">',
				'  <strong>' + escapeHtml(doc.name) + '</strong>',
				'  <span>' + (info.sectionsCount || 1) + ' sections' + (info.mermaidCount ? (' • ' + info.mermaidCount + ' mermaid') : '') + (info.sqlCount ? (' • ' + info.sqlCount + ' SQL') : '') + '</span>',
				'</div>'
			].join('');
			var rm = document.createElement('button');
			rm.type = 'button';
			rm.className = 'anex-icon-close';
			rm.innerHTML = '&times;';
			rm.title = 'Remove file';
			rm.onclick = function() {
				self.projectDocs.splice(idx, 1);
				self.sysDesignPlan = (self.projectDocs.length && global.AnexSysDesign) ? global.AnexSysDesign.analyzeProjectDocs(self.projectDocs) : null;
				self.renderCreateDocsAndPlan();
			};
			row.appendChild(rm);
			docsBox.appendChild(row);
		});

		var plan = this.sysDesignPlan;
		if (!plan || !plan.pages.length) {
			planBox.style.display = 'none';
			return;
		}

		planBox.style.display = 'flex';
		var stats = plan.stats || {};
		planBox.innerHTML = [
			'<div class="anex-sec-title"><span>Allocated Pages (' + plan.pages.length + ')</span><span style="font-size:9.5px;color:#059669;text-transform:none;font-weight:700;">' + (stats.components || 0) + ' modules &bull; ' + (stats.workflows || 0) + ' flows</span></div>',
			'<div id="anex-plan-pages-list" style="display:flex;flex-direction:column;gap:5px;"></div>',
			'<div class="anex-filter-row" style="padding-top:2px;">',
			'  <button type="button" class="anex-action-btn primary" style="flex:1" id="anex-create-generate-btn">' + tabIco('<path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z" fill="currentColor" fill-opacity="0.28"/>', 12) + '<span>Generate Full Multi-Page Flow</span></button>',
			'  <button type="button" class="anex-action-btn" id="anex-create-append-btn" title="Append generated pages after existing pages">+ Append</button>',
			'</div>'
		].join('');

		var pagesListEl = planBox.querySelector('#anex-plan-pages-list');
		plan.pages.forEach(function(p) {
			var card = document.createElement('label');
			card.className = 'anex-plan-row';
			card.innerHTML = [
				'<input type="checkbox" class="anex-plan-chk" data-pid="' + escapeHtml(p.id) + '" checked>',
				'<div class="anex-plan-info">',
				'  <div class="anex-plan-top"><strong>' + escapeHtml(p.name) + '</strong><span>' + p.nodes.length + ' nodes</span></div>',
				'  <div class="anex-plan-sub">' + escapeHtml(p.summary) + '</div>',
				'  <div class="anex-plan-src">From: ' + escapeHtml((p.sourceFiles || []).join(', ')) + '</div>',
				'</div>'
			].join('');
			pagesListEl.appendChild(card);
		});

		var getSelectedPageIds = function() {
			return Array.from(planBox.querySelectorAll('.anex-plan-chk:checked')).map(function(c) { return c.getAttribute('data-pid'); });
		};

		planBox.querySelector('#anex-create-generate-btn').onclick = function() {
			self.generateSystemDesignDiagram(false, getSelectedPageIds());
		};
		planBox.querySelector('#anex-create-append-btn').onclick = function() {
			self.generateSystemDesignDiagram(true, getSelectedPageIds());
		};
	};

	AnexWorkspaceController.prototype.loadMultiPageXml = function(mxfileXml, title) {
		var ui = this.ui;
		var g = this.graph;
		var studio = ui && ui.__anexStudioMounted;
		if (g && g.isEditing && g.isEditing()) g.stopEditing(false);
		if (studio) {
			studio.exitAllModes();
			studio.currentShareId = null;
		}
		if (ui && typeof ui.setFileData === 'function' && /^\s*<mxfile\b/i.test(mxfileXml)) {
			ui.setFileData(mxfileXml);
			if (typeof ui.setTabContainerVisible === 'function') ui.setTabContainerVisible(true, false);
			if (typeof ui.updateTabContainer === 'function') ui.updateTabContainer();
		} else {
			this.openXmlDiagram(mxfileXml, title);
		}
		if (title && ui.editor && typeof ui.editor.setFilename === 'function') {
			ui.editor.setFilename(title.replace(/\.(anexdraw|drawio)$/i, '') + '.anexdraw');
		}
		if (typeof ui.setPageVisible === 'function') ui.setPageVisible(false);
		g.setGridEnabled(true);
		this.applyCanvasTheme(this.canvasThemeId, true);
		if (studio && typeof studio.applyFlowSettings === 'function') studio.applyFlowSettings();
		if (studio && typeof studio.fitAndRecenter === 'function') {
			studio.fitAndRecenter();
		} else if (typeof global.__anexRecenterAndFit === 'function') {
			global.__anexRecenterAndFit(g);
		}
		if (studio && typeof studio.saveToRecentHistory === 'function') {
			studio.saveToRecentHistory(title || 'System Design', mxfileXml);
		}
		this.syncCreatePagesList();
	};

	AnexWorkspaceController.prototype.generateSystemDesignDiagram = function(appendMode, selectedIds) {
		if (!this.sysDesignPlan || !global.AnexSysDesign) return;
		var ids = Array.isArray(selectedIds) && selectedIds.length ? selectedIds : this.sysDesignPlan.pages.map(function(p) { return p.id; });
		if (!ids.length) {
			this.showToast('Select at least one page in the plan');
			return;
		}
		var newXml = global.AnexSysDesign.buildMxFileXml(this.sysDesignPlan, ids);
		var finalXml = newXml;
		var targetIndex = 0;

		if (appendMode && this.ui && typeof this.ui.getFileData === 'function' && this.ui.pages && this.ui.pages.length > 0) {
			try {
				var existingXml = this.ui.getFileData(true);
				var existingDoc = global.mxUtils.parseXml(existingXml);
				var newDoc = global.mxUtils.parseXml(newXml);
				var existingRoot = existingDoc && existingDoc.documentElement;
				var newDiagrams = newDoc && newDoc.documentElement ? Array.from(newDoc.documentElement.getElementsByTagName('diagram')) : [];
				if (existingRoot && existingRoot.nodeName === 'mxfile' && newDiagrams.length) {
					targetIndex = this.ui.pages.length;
					var suffix = '_' + Date.now().toString(36);
					newDiagrams.forEach(function(dNode) {
						var imported = existingDoc.importNode(dNode, true);
						imported.setAttribute('id', (imported.getAttribute('id') || 'pg') + suffix);
						existingRoot.appendChild(imported);
					});
					finalXml = global.mxUtils.getXml(existingRoot);
				}
			} catch (e) {}
		}

		this.loadMultiPageXml(finalXml, this.sysDesignPlan.projectTitle || 'System Design');
		if (appendMode && this.ui && this.ui.pages && this.ui.pages[targetIndex] && typeof this.ui.selectPage === 'function') {
			this.ui.selectPage(this.ui.pages[targetIndex]);
			var studio = this.ui.__anexStudioMounted;
			if (studio && typeof studio.fitAndRecenter === 'function') studio.fitAndRecenter();
			this.syncCreatePagesList();
		}
		if (this.createBody) {
			this.createBody.querySelectorAll('[data-pstep]').forEach(function(el) { el.classList.add('active'); });
		}
		this.showToast('Generated ' + ids.length + '-page detailed System Design flow!');
	};

	// --- 1. Elements Quick-Add Strip (network first, diagram basics second) ---
	var NETWORK_QUICK_ITEMS = [
		{ item: 'ag100', label: 'USG Firewall' },
		{ item: 'ace-classic-pro', label: 'ACE Router' },
		{ item: 'anex-nms', label: 'AnexNMS' },
		{ item: 'net-internet', label: 'Internet' },
		{ item: 'net-switch', label: 'Switch' },
		{ item: 'net-ap', label: 'Wi-Fi AP' },
		{ item: 'net-server', label: 'Server' },
		{ item: 'net-cctv', label: 'CCTV' }
	];
	var NETWORK_QUICK_LINKS = ['ssl-vpn', 'ethernet', 'internet', 'cellular'];

	var BASIC_QUICK_ITEMS = [
		{ key: 'process', label: 'Process', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0284C7" stroke-width="2"><rect x="3" y="6" width="18" height="12" rx="3"/></svg>', preset: { label: 'Process Step', w: 150, h: 64, style: 'rounded=1;whiteSpace=wrap;html=1;fillColor=#FFFFFF;strokeColor=#0284C7;fontColor=#0F172A;fontSize=12;fontStyle=1;strokeWidth=2;shadow=1;' } },
		{ key: 'decision', label: 'Decision', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" stroke-width="2"><polygon points="12 2 22 12 12 22 2 12"/></svg>', preset: { label: 'Condition?', w: 128, h: 86, style: 'rhombus;whiteSpace=wrap;html=1;fillColor=#F5F3FF;strokeColor=#7C3AED;fontColor=#0F172A;fontSize=12;fontStyle=1;strokeWidth=2;' } },
		{ key: 'server', label: 'Box', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2"><rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="13" width="16" height="7" rx="2"/></svg>', preset: { label: 'Component', w: 146, h: 72, style: 'rounded=1;whiteSpace=wrap;html=1;fillColor=#EFF6FF;strokeColor=#2563EB;fontColor=#0F172A;fontSize=12;fontStyle=1;strokeWidth=2;shadow=1;' } },
		{ key: 'note', label: 'Note', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="#FEF3C7" stroke="#D97706" stroke-width="2"><path d="M4 4h16v11l-5 5H4z"/></svg>', preset: { label: 'Quick Note:\nExplain this step here', w: 170, h: 90, style: 'shape=note;whiteSpace=wrap;html=1;backgroundOutline=1;size=14;fillColor=#FEF3C7;strokeColor=#D97706;fontColor=#78350F;fontSize=11;align=left;spacingLeft=10;' } },
		{ key: 'pill', label: 'Stage Pill', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="#E0F2FE" stroke="#0A9CFF" stroke-width="2"><rect x="2" y="7" width="20" height="10" rx="5"/></svg>', preset: { label: 'Stage 01', w: 124, h: 40, style: 'rounded=1;arcSize=50;whiteSpace=wrap;html=1;fillColor=#E0F2FE;strokeColor=#0A9CFF;fontColor=#0369A1;fontSize=12;fontStyle=1;strokeWidth=1.5;' } },
		{ key: 'arrow', label: 'Flow Link', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2.2"><line x1="4" y1="12" x2="18" y2="12"/><polyline points="13 7 19 12 13 17"/></svg>', edge: { label: 'Flow', style: 'edgeStyle=orthogonalEdgeStyle;rounded=1;strokeColor=#0284C7;fontColor=#0284C7;strokeWidth=2;flowAnimation=1;' } }
	];

	function linkSwatch(link) {
		return '<svg width="26" height="10" viewBox="0 0 26 10" aria-hidden="true"><line x1="2" y1="5" x2="24" y2="5" stroke="' + link.color + '" stroke-width="2.6" stroke-linecap="round"' + (link.dash ? ' stroke-dasharray="' + link.dash + '"' : '') + '/></svg>';
	}

	/**
	 * Inserts an edge and selects it. When one shape is selected the edge starts
	 * from it (ready to drag its loose end onto the next device); otherwise it is
	 * dropped at the viewport center.
	 */
	AnexWorkspaceController.prototype.insertFreeEdge = function(value, style) {
		var g = this.graph;
		var selected = g.getSelectionCount() === 1 ? g.getSelectionCell() : null;
		var sourceState = selected && g.getModel().isVertex(selected) ? g.view.getState(selected) : null;
		var edge = null;
		var start;
		if (sourceState) {
			var scale = g.view.scale || 1;
			var tr = g.view.translate;
			start = new global.mxPoint((sourceState.x + sourceState.width) / scale - tr.x, (sourceState.y + sourceState.height / 2) / scale - tr.y);
		} else {
			var pt = this.getViewportCenter(150, 40);
			start = new global.mxPoint(pt.x, pt.y + 20);
		}
		g.getModel().beginUpdate();
		try {
			edge = g.insertEdge(g.getDefaultParent(), null, value, sourceState ? selected : null, null, style);
			if (!sourceState) edge.geometry.setTerminalPoint(start, true);
			edge.geometry.setTerminalPoint(new global.mxPoint(start.x + 160, start.y), false);
		} finally {
			g.getModel().endUpdate();
		}
		if (edge) g.setSelectionCell(edge);
		return edge;
	};

	/** Inserts an AnexGATE / network catalog item (image shape with anexItem metadata). */
	AnexWorkspaceController.prototype.insertCatalogItem = function(itemId) {
		var anex = global.AnexDraw;
		var item = anex && anex.catalog.getItem(itemId);
		if (!item) return null;
		var size = anex.shapes.sizeFor(item);
		return this.insertStyledNode(anex.shapes.vertexValue(item), size.w, size.h, anex.shapes.vertexStyle(item));
	};

	AnexWorkspaceController.prototype.buildElementsQuickBar = function() {
		var self = this;
		var anex = global.AnexDraw;
		var prefs = anex && anex.prefs;
		var mode = anex ? prefs.get('elements.quickMode', 'network') : 'basics';
		var bar = document.createElement('div');
		bar.className = 'anex-quick-bar';

		var networkBlocks = !anex ? '' : NETWORK_QUICK_ITEMS.map(function(q) {
			var item = anex.catalog.getItem(q.item);
			if (!item) return '';
			return '<button type="button" class="anex-quick-block anex-quick-net" data-qitem="' + escapeHtml(item.id) + '" title="' + escapeHtml(item.name + ' - ' + (item.summary || '')) + '"><img src="' + escapeHtml(item.image) + '" alt="" loading="lazy"><span>' + escapeHtml(q.label) + '</span></button>';
		}).join('');
		var linkBlocks = !anex ? '' : NETWORK_QUICK_LINKS.map(function(id) {
			var link = anex.catalog.getLink(id);
			if (!link) return '';
			return '<button type="button" class="anex-quick-link" data-qlink="' + escapeHtml(link.id) + '" title="' + escapeHtml(link.description || link.name) + '">' + linkSwatch(link) + '<span>' + escapeHtml(link.name) + '</span></button>';
		}).join('');
		var basicBlocks = BASIC_QUICK_ITEMS.map(function(q) {
			return '<button type="button" class="anex-quick-block" data-qshape="' + q.key + '">' + q.icon + '<span>' + q.label + '</span></button>';
		}).join('');

		bar.innerHTML = [
			'<div class="anex-sec-title"><span>Quick Add</span><span class="anex-quick-seg" role="tablist">',
			anex ? '<button type="button" role="tab" data-qmode="network">Network</button>' : '',
			'<button type="button" role="tab" data-qmode="basics">Basics</button></span></div>',
			'<div class="anex-quick-panel" data-qpanel="network"><div class="anex-quick-grid anex-quick-grid--net">' + networkBlocks + '</div><div class="anex-quick-links">' + linkBlocks + '</div></div>',
			'<div class="anex-quick-panel" data-qpanel="basics"><div class="anex-quick-grid">' + basicBlocks + '</div></div>'
		].join('');
		this.panes.elements.appendChild(bar);

		var applyMode = function(next) {
			mode = next;
			bar.querySelectorAll('[data-qmode]').forEach(function(btn) {
				var on = btn.getAttribute('data-qmode') === mode;
				btn.classList.toggle('active', on);
				btn.setAttribute('aria-selected', on ? 'true' : 'false');
			});
			bar.querySelectorAll('[data-qpanel]').forEach(function(panel) {
				panel.hidden = panel.getAttribute('data-qpanel') !== mode;
			});
			if (prefs) prefs.set('elements.quickMode', mode);
		};
		bar.querySelectorAll('[data-qmode]').forEach(function(btn) {
			btn.onclick = function() { applyMode(btn.getAttribute('data-qmode')); };
		});
		applyMode(mode === 'network' && anex ? 'network' : 'basics');

		bar.querySelectorAll('[data-qitem]').forEach(function(btn) {
			btn.onclick = function() { self.insertCatalogItem(btn.getAttribute('data-qitem')); };
		});
		bar.querySelectorAll('[data-qlink]').forEach(function(btn) {
			btn.onclick = function() {
				var link = anex.catalog.getLink(btn.getAttribute('data-qlink'));
				if (link) self.insertFreeEdge(link.label || '', anex.shapes.edgeStyle(link));
			};
		});
		bar.querySelectorAll('[data-qshape]').forEach(function(btn) {
			btn.onclick = function() {
				var key = btn.getAttribute('data-qshape');
				var q = BASIC_QUICK_ITEMS.filter(function(entry) { return entry.key === key; })[0];
				if (!q) return;
				if (q.edge) {
					self.insertFreeEdge(q.edge.label, q.edge.style);
				} else {
					self.insertStyledNode(q.preset.label, q.preset.w, q.preset.h, q.preset.style);
				}
			};
		});
	};

	// --- 2. Canva-Style Text & Annotate Pane ---
	AnexWorkspaceController.prototype.buildTextPane = function() {
		var self = this;
		var pane = this.panes.text;
		var body = document.createElement('div');
		body.className = 'anex-pane-scroll';

		body.innerHTML = [
			'<div class="anex-helper-tip">' + tabIco('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1.2 1.8 1.2 2.5h5.6c0-.7.4-1.7 1.2-2.5A6 6 0 0 0 12 3z" fill="currentColor" fill-opacity="0.18"/>', 14) + '<span>Click any card below to drop styled text onto the canvas, then double-click to edit.</span></div>',
			'<div class="anex-glass-card">',
			'  <div class="anex-sec-title"><span>Typography Presets</span></div>',
			'  <button type="button" class="anex-text-card" data-tpreset="heading"><span style="font-size:16px;font-weight:800;color:#0F172A;">Add a Heading</span><span class="anex-tpl-tag">24px Bold</span></button>',
			'  <button type="button" class="anex-text-card" data-tpreset="subhead"><span style="font-size:13.5px;font-weight:700;color:#1E293B;">Add a Subheading</span><span class="anex-tpl-tag">16px</span></button>',
			'  <button type="button" class="anex-text-card" data-tpreset="body"><span style="font-size:11.5px;color:#475569;">Add clean body paragraph text...</span><span class="anex-tpl-tag">12px</span></button>',
			'  <button type="button" class="anex-text-card" data-tpreset="banner"><span style="font-size:11.5px;font-weight:700;color:#1D4ED8;">Zone / Layer Banner</span><span class="anex-tpl-tag">Glass Pill</span></button>',
			'  <button type="button" class="anex-text-card" data-tpreset="sticky"><span style="font-size:11.5px;font-weight:600;color:#92400E;">Sticky Note Reminder</span><span class="anex-tpl-tag">Note</span></button>',
			'  <button type="button" class="anex-text-card" data-tpreset="code"><span style="font-family:monospace;font-size:11px;color:#0F172A;">$ ping 10.0.1.1 / CLI</span><span class="anex-tpl-tag">Mono</span></button>',
			'</div>',
			'<div class="anex-glass-card">',
			'  <div class="anex-sec-title"><span>Step Number Badges</span></div>',
			'  <div class="anex-step-badge-row">',
			'    <button type="button" class="anex-step-badge-btn" data-step="1">1</button>',
			'    <button type="button" class="anex-step-badge-btn" data-step="2">2</button>',
			'    <button type="button" class="anex-step-badge-btn" data-step="3">3</button>',
			'    <button type="button" class="anex-step-badge-btn" data-step="4">4</button>',
			'    <button type="button" class="anex-step-badge-btn" data-step="5">5</button>',
			'  </div>',
			'</div>',
			'<div class="anex-glass-card">',
			'  <div class="anex-sec-title"><span>Quick Status / Network Tags</span></div>',
			'  <div class="anex-filter-row">',
			'    <button type="button" class="anex-filter-pill" data-ntag="10.0.0.0/24">' + tabIco('<circle cx="12" cy="12" r="8" fill="currentColor" fill-opacity="0.16"/><path d="M4 12h16M12 4a12 12 0 0 1 0 16"/>', 11) + '<span>10.0.0.0/24</span></button>',
			'    <button type="button" class="anex-filter-pill" data-ntag="HTTPS :443">' + tabIco('<rect x="5" y="11" width="14" height="9" rx="2" fill="currentColor" fill-opacity="0.16"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', 11) + '<span>HTTPS :443</span></button>',
			'    <button type="button" class="anex-filter-pill" data-ntag="TLS 1.3 Secure">' + tabIco('<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z" fill="currentColor" fill-opacity="0.2"/>', 11) + '<span>TLS 1.3</span></button>',
			'    <button type="button" class="anex-filter-pill" data-ntag="ALLOW RULE">' + tabIco('<polyline points="20 6 9 17 4 12"/>', 11) + '<span>ALLOW</span></button>',
			'    <button type="button" class="anex-filter-pill" data-ntag="BLOCKED">' + tabIco('<circle cx="12" cy="12" r="8"/><line x1="8" y1="8" x2="16" y2="16"/>', 11) + '<span>BLOCK</span></button>',
			'  </div>',
			'</div>',
			'<div class="anex-glass-card">',
			'  <div class="anex-sec-title"><span>Format Selected Text</span></div>',
			'  <div class="anex-filter-row">',
			'    <button type="button" class="anex-action-btn" data-fsize="11">11px</button>',
			'    <button type="button" class="anex-action-btn" data-fsize="14">14px</button>',
			'    <button type="button" class="anex-action-btn" data-fsize="18">18px</button>',
			'    <button type="button" class="anex-action-btn" data-fsize="24">24px</button>',
			'  </div>',
			'  <div class="anex-filter-row">',
			'    <button type="button" class="anex-action-btn" style="flex:1" id="anex-txt-bold"><b>Bold</b></button>',
			'    <button type="button" class="anex-action-btn" style="flex:1" id="anex-txt-italic"><i>Italic</i></button>',
			'    <button type="button" class="anex-action-btn" data-talign="left">L</button>',
			'    <button type="button" class="anex-action-btn" data-talign="center">C</button>',
			'    <button type="button" class="anex-action-btn" data-talign="right">R</button>',
			'  </div>',
			'</div>'
		].join('');

		pane.appendChild(body);

		var textPresets = {
			heading: { label: 'Architecture Title', w: 260, h: 46, style: 'text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;whiteSpace=wrap;fontSize=24;fontStyle=1;fontColor=#0F172A;' },
			subhead: { label: 'Section Subheading', w: 220, h: 36, style: 'text;html=1;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;whiteSpace=wrap;fontSize=16;fontStyle=1;fontColor=#1E293B;' },
			body: { label: 'Write your explanation or summary note here.', w: 240, h: 54, style: 'text;html=1;strokeColor=none;fillColor=none;align=left;verticalAlign=top;whiteSpace=wrap;fontSize=12;fontColor=#475569;' },
			banner: { label: 'DMZ / SECURITY ZONE', w: 230, h: 38, style: 'rounded=1;arcSize=50;whiteSpace=wrap;html=1;fillColor=#E0F2FE;strokeColor=#2563EB;fontColor=#1D4ED8;fontSize=12;fontStyle=1;strokeWidth=1.5;' },
			sticky: { label: 'Key Takeaway:\nExplain step or rule here', w: 190, h: 96, style: 'shape=note;whiteSpace=wrap;html=1;backgroundOutline=1;size=16;fillColor=#FEF3C7;strokeColor=#F59E0B;fontColor=#78350F;fontSize=12;align=left;spacingLeft=10;' },
			code: { label: '$ show ip route\n10.0.1.0/24 via 10.0.0.1', w: 230, h: 66, style: 'rounded=1;whiteSpace=wrap;html=1;fillColor=#F8FAFC;strokeColor=#64748B;fontColor=#0F172A;fontFamily=Courier New;fontSize=11;align=left;spacingLeft=10;strokeWidth=1.5;' }
		};

		body.querySelectorAll('[data-tpreset]').forEach(function(btn) {
			btn.onclick = function() {
				var p = textPresets[btn.getAttribute('data-tpreset')];
				if (p) self.insertStyledNode(p.label, p.w, p.h, p.style);
			};
		});

		body.querySelectorAll('[data-step]').forEach(function(btn) {
			btn.onclick = function() {
				var num = btn.getAttribute('data-step');
				self.insertStyledNode(num, 36, 36, 'ellipse;whiteSpace=wrap;html=1;aspect=fixed;fillColor=#2563EB;strokeColor=#FFFFFF;fontColor=#FFFFFF;fontSize=14;fontStyle=1;strokeWidth=2;shadow=1;');
			};
		});

		body.querySelectorAll('[data-ntag]').forEach(function(btn) {
			btn.onclick = function() {
				var txt = btn.getAttribute('data-ntag');
				var isWarn = /BLOCK/i.test(txt);
				var isOk = /ALLOW|TLS/i.test(txt);
				var fill = isWarn ? '#FFE4E6' : (isOk ? '#ECFDF5' : '#EEF2FF');
				var stroke = isWarn ? '#E11D48' : (isOk ? '#059669' : '#6366F1');
				var font = isWarn ? '#9F1239' : (isOk ? '#065F46' : '#3730A3');
				self.insertStyledNode(txt, 118, 30, 'rounded=1;arcSize=50;whiteSpace=wrap;html=1;fillColor=' + fill + ';strokeColor=' + stroke + ';fontColor=' + font + ';fontSize=10.5;fontStyle=1;strokeWidth=1.5;');
			};
		});

		body.querySelectorAll('[data-fsize]').forEach(function(btn) {
			btn.onclick = function() {
				if (self.graph.isSelectionEmpty()) { self.showToast('Select text or shape first'); return; }
				self.graph.setCellStyles('fontSize', btn.getAttribute('data-fsize'), self.graph.getSelectionCells());
			};
		});

		body.querySelectorAll('[data-talign]').forEach(function(btn) {
			btn.onclick = function() {
				if (self.graph.isSelectionEmpty()) { self.showToast('Select text or shape first'); return; }
				self.graph.setCellStyles('align', btn.getAttribute('data-talign'), self.graph.getSelectionCells());
			};
		});

		body.querySelector('#anex-txt-bold').onclick = function() {
			var act = self.ui.actions && self.ui.actions.get('bold');
			if (act && act.funct) act.funct();
		};
		body.querySelector('#anex-txt-italic').onclick = function() {
			var act = self.ui.actions && self.ui.actions.get('italic');
			if (act && act.funct) act.funct();
		};
	};

	// --- 3. Edit Pane Enhancements (Context-Aware: Elements, Text, Image Studio, Tables) ---
	AnexWorkspaceController.prototype.buildEditControls = function() {
		var self = this;
		var pane = this.panes.edit;
		var hdr = pane.querySelector('.anex-pane-hdr');
		if (hdr) {
			var glassBtn = document.createElement('button');
			glassBtn.type = 'button';
			glassBtn.className = 'anex-action-btn primary';
			glassBtn.style.cssText = 'height:26px;padding:0 9px;font-size:10px;flex-shrink:0;';
			glassBtn.innerHTML = tabIco('<path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z" fill="currentColor" fill-opacity="0.35"/>', 11) + '<span>Light Glass</span>';
			glassBtn.title = 'Apply Light Liquid Glass styling to selection or diagram';
			glassBtn.onclick = function() {
				if (self.ui.__anexStudioMounted && typeof self.ui.__anexStudioMounted.applyCyberDarkToSelection === 'function') {
					self.ui.__anexStudioMounted.applyCyberDarkToSelection();
				}
			};
			hdr.appendChild(glassBtn);
		}

		var editScroll = document.createElement('div');
		editScroll.className = 'anex-pane-scroll anex-edit-scroll';
		this.editScrollEl = editScroll;

		var quickWrap = document.createElement('div');
		quickWrap.className = 'anex-edit-quick-wrap';
		quickWrap.innerHTML = [
			'<div class="anex-selection-banner" id="anex-edit-sel-banner"><span id="anex-edit-sel-txt">Click an element, text, image, or table to edit</span></div>',

			// Context 0: Empty Selection Helper Card
			'<div class="anex-glass-card" id="anex-edit-empty-card">',
			'  <div class="anex-sec-title"><span>Nothing Selected</span></div>',
			'  <div style="font-size:11px;color:#475569;line-height:1.45;">Click any item on the canvas to unlock its dedicated editor here: <b>Shapes</b>, <b>Text</b>, <b>Images (Remove BG &amp; Rotate)</b>, or <b>Tables</b>.</div>',
			'  <div class="anex-filter-row">',
			'    <button type="button" class="anex-action-btn" style="flex:1;height:26px;" id="anex-edit-sel-all">Select All</button>',
			'    <button type="button" class="anex-action-btn primary" style="flex:1;height:26px;" id="anex-edit-paste-fallback">Paste Clipboard</button>',
			'  </div>',
			'</div>',

			// Context 1: Image Studio Card (Clean Background Remover, Rotate, Flip, Masks, Filters, Palette)
			'<div class="anex-glass-card anex-img-studio" id="anex-img-studio" style="display:none;">',
			'  <div class="anex-sec-title">',
			'    <span id="anex-img-title">Image Studio</span>',
			'    <span id="anex-img-dims" style="font-size:9.5px;color:#0284C7;font-weight:700;"></span>',
			'  </div>',
			'  <div class="anex-img-stage" id="anex-img-stage" title="Click anywhere on preview to pick exact background color (Eyedropper)">',
			'    <canvas id="anex-img-preview-canvas"></canvas>',
			'    <div class="anex-img-stage-hud"><span id="anex-img-pick-swatch"></span><span id="anex-img-pick-label">Auto Edge BG (Click to Pick)</span></div>',
			'  </div>',
			'  <div class="anex-filter-row">',
			'    <button type="button" class="anex-action-btn primary" id="anex-img-bg-btn" style="flex:1;height:28px;white-space:nowrap;">' + tabIco('<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="currentColor" fill-opacity="0.24"/>', 12) + '<span>Remove BG</span></button>',
			'    <button type="button" class="anex-filter-pill active" data-bgpreset="auto" title="Auto Corner Sample">Auto</button>',
			'    <button type="button" class="anex-filter-pill" data-bgpreset="white" title="Pure White Background">White</button>',
			'    <button type="button" class="anex-filter-pill" data-bgpreset="dark" title="Dark Backdrop">Dark</button>',
			'  </div>',
			'  <div class="anex-img-subbox" id="anex-img-bg-opts">',
			'    <div class="anex-filter-row" style="justify-content:space-between;">',
			'      <span style="font-size:10px;font-weight:700;color:#475569;">Cutout Mode</span>',
			'      <div class="anex-filter-row">',
			'        <button type="button" class="anex-filter-pill active" data-bgmode="flood" style="height:21px;font-size:9.5px;">Edge Flood</button>',
			'        <button type="button" class="anex-filter-pill" data-bgmode="global" style="height:21px;font-size:9.5px;">Color Key</button>',
			'      </div>',
			'    </div>',
			'    <div class="anex-slider-row"><span>Tolerance</span><input type="range" id="anex-img-tol" min="6" max="95" value="34"><strong id="anex-img-tol-v">34</strong></div>',
			'    <div class="anex-slider-row"><span>Feather</span><input type="range" id="anex-img-soft" min="0" max="32" value="14"><strong id="anex-img-soft-v">14</strong></div>',
			'    <div class="anex-filter-row" style="gap:6px;">',
			'      <label class="anex-chk-chip"><input type="checkbox" id="anex-img-holes" checked>Inner Holes</label>',
			'      <label class="anex-chk-chip"><input type="checkbox" id="anex-img-halo" checked>Anti-Halo</label>',
			'      <label class="anex-chk-chip"><input type="checkbox" id="anex-img-trim" checked>Auto-Trim</label>',
			'    </div>',
			'  </div>',
			'  <div class="anex-sec-title" style="margin-top:2px;"><span>Rotate, Flip &amp; Frame</span><span id="anex-img-rot-v" style="font-size:9.5px;color:#0284C7;">0&deg;</span></div>',
			'  <div class="anex-filter-row">',
			'    <button type="button" class="anex-action-btn" id="anex-img-rotl" style="flex:1;height:25px;font-size:10px;">-90&deg;</button>',
			'    <button type="button" class="anex-action-btn" id="anex-img-rotr" style="flex:1;height:25px;font-size:10px;">+90&deg;</button>',
			'    <button type="button" class="anex-action-btn" id="anex-img-rot180" style="height:25px;font-size:10px;">180&deg;</button>',
			'    <button type="button" class="anex-action-btn" id="anex-img-fliph" style="height:25px;font-size:10px;" title="Flip Horizontal">&harr;</button>',
			'    <button type="button" class="anex-action-btn" id="anex-img-flipv" style="height:25px;font-size:10px;" title="Flip Vertical">&varr;</button>',
			'  </div>',
			'  <div class="anex-slider-row"><span>Angle</span><input type="range" id="anex-img-rot" min="-180" max="180" value="0"><button type="button" class="anex-filter-pill" id="anex-img-rot-reset" style="height:20px;font-size:9.5px;padding:0 6px;">0&deg;</button></div>',
			'  <div class="anex-filter-row" id="anex-img-masks">',
			'    <button type="button" class="anex-filter-pill active" data-mask="rect" style="height:21px;font-size:9.5px;">Rect</button>',
			'    <button type="button" class="anex-filter-pill" data-mask="rounded" style="height:21px;font-size:9.5px;">Rounded</button>',
			'    <button type="button" class="anex-filter-pill" data-mask="circle" style="height:21px;font-size:9.5px;">Circle</button>',
			'    <button type="button" class="anex-filter-pill" data-mask="diamond" style="height:21px;font-size:9.5px;">Diamond</button>',
			'  </div>',
			'  <div class="anex-sec-title" style="margin-top:2px;"><span>Enhance, Filters &amp; Palette</span><button type="button" class="anex-filter-pill" id="anex-img-reset" style="height:20px;font-size:9.5px;padding:0 6px;">Reset All</button></div>',
			'  <div class="anex-filter-row" id="anex-img-presets">',
			'    <button type="button" class="anex-filter-pill active" data-ipreset="none" style="height:21px;font-size:9.5px;">Natural</button>',
			'    <button type="button" class="anex-filter-pill" data-ipreset="crisp" style="height:21px;font-size:9.5px;">Crisp Logo</button>',
			'    <button type="button" class="anex-filter-pill" data-ipreset="vibrant" style="height:21px;font-size:9.5px;">Vibrant</button>',
			'    <button type="button" class="anex-filter-pill" data-ipreset="bw" style="height:21px;font-size:9.5px;">B&amp;W</button>',
			'    <button type="button" class="anex-filter-pill" data-ipreset="blueprint" style="height:21px;font-size:9.5px;">Blueprint</button>',
			'  </div>',
			'  <div class="anex-slider-row"><span>Bright</span><input type="range" id="anex-img-bri" min="-50" max="50" value="0"><strong id="anex-img-bri-v">0</strong></div>',
			'  <div class="anex-slider-row"><span>Contrast</span><input type="range" id="anex-img-con" min="-50" max="50" value="0"><strong id="anex-img-con-v">0</strong></div>',
			'  <div class="anex-slider-row"><span>Color</span><input type="range" id="anex-img-sat" min="-100" max="100" value="0"><strong id="anex-img-sat-v">0</strong></div>',
			'  <div class="anex-slider-row"><span>Opacity</span><input type="range" id="anex-img-opa" min="15" max="100" value="100"><strong id="anex-img-opa-v">100%</strong></div>',
			'  <div class="anex-img-palette-row"><span>Colors:</span><div id="anex-img-palette" class="anex-filter-row"></div></div>',
			'  <div class="anex-filter-row" style="margin-top:2px;">',
			'    <button type="button" class="anex-action-btn primary" id="anex-img-apply-canvas" style="flex:1;height:28px;">Apply to Canvas</button>',
			'    <button type="button" class="anex-action-btn" id="anex-img-save-lib" style="height:28px;" title="Save PNG to gallery">Save PNG</button>',
			'    <button type="button" class="anex-action-btn" id="anex-img-dl-png" style="height:28px;padding:0 9px;" title="Download PNG to Downloads/AnexDraw" aria-label="Download PNG"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg></button>',
			'  </div>',
			'</div>',

			// Context 2: Text Editing Card
			'<div class="anex-glass-card" id="anex-edit-text-card" style="display:none;">',
			'  <div class="anex-sec-title"><span>Text &amp; Typography Tools</span><button type="button" class="anex-filter-pill active" id="anex-etxt-inline" style="height:20px;font-size:9.5px;padding:0 7px;">Edit Label</button></div>',
			'  <div class="anex-filter-row">',
			'    <button type="button" class="anex-action-btn" data-efont="Segoe UI, sans-serif" style="flex:1;height:25px;font-size:10px;">Sans</button>',
			'    <button type="button" class="anex-action-btn" data-efont="Georgia, serif" style="flex:1;height:25px;font-size:10px;font-family:Georgia,serif;">Serif</button>',
			'    <button type="button" class="anex-action-btn" data-efont="Consolas, monospace" style="flex:1;height:25px;font-size:10px;font-family:monospace;">Mono</button>',
			'  </div>',
			'  <div class="anex-filter-row">',
			'    <button type="button" class="anex-action-btn" id="anex-efsize-dn" style="height:25px;font-size:11px;">A-</button>',
			'    <button type="button" class="anex-action-btn" data-efsize="12" style="flex:1;height:25px;font-size:10px;">12</button>',
			'    <button type="button" class="anex-action-btn" data-efsize="16" style="flex:1;height:25px;font-size:10px;">16</button>',
			'    <button type="button" class="anex-action-btn" data-efsize="22" style="flex:1;height:25px;font-size:10px;">22</button>',
			'    <button type="button" class="anex-action-btn" data-efsize="28" style="flex:1;height:25px;font-size:10px;">28</button>',
			'    <button type="button" class="anex-action-btn" id="anex-efsize-up" style="height:25px;font-size:11px;">A+</button>',
			'  </div>',
			'  <div class="anex-filter-row">',
			'    <button type="button" class="anex-action-btn" id="anex-etxt-bold" style="flex:1;height:25px;"><b>B</b></button>',
			'    <button type="button" class="anex-action-btn" id="anex-etxt-italic" style="flex:1;height:25px;"><i>I</i></button>',
			'    <button type="button" class="anex-action-btn" id="anex-etxt-under" style="flex:1;height:25px;"><u>U</u></button>',
			'    <button type="button" class="anex-action-btn" data-etalign="left" style="height:25px;font-size:10px;">Left</button>',
			'    <button type="button" class="anex-action-btn" data-etalign="center" style="height:25px;font-size:10px;">Mid</button>',
			'    <button type="button" class="anex-action-btn" data-etalign="right" style="height:25px;font-size:10px;">Right</button>',
			'  </div>',
			'  <div class="anex-filter-row" id="anex-etxt-colors">',
			'    <button type="button" class="anex-img-pal-dot" data-fcol="#0F172A" style="background:#0F172A;" title="Dark Slate Ink"></button>',
			'    <button type="button" class="anex-img-pal-dot" data-fcol="#0284C7" style="background:#0284C7;" title="Sky Blue"></button>',
			'    <button type="button" class="anex-img-pal-dot" data-fcol="#7C3AED" style="background:#7C3AED;" title="Royal Violet"></button>',
			'    <button type="button" class="anex-img-pal-dot" data-fcol="#059669" style="background:#059669;" title="Emerald"></button>',
			'    <button type="button" class="anex-img-pal-dot" data-fcol="#D97706" style="background:#D97706;" title="Amber"></button>',
			'    <button type="button" class="anex-img-pal-dot" data-fcol="#E11D48" style="background:#E11D48;" title="Rose"></button>',
			'    <button type="button" class="anex-img-pal-dot" data-fcol="#FFFFFF" style="background:#FFFFFF;" title="White Ink"></button>',
			'  </div>',
			'</div>',

			// Context 3: Table Editing Card
			'<div class="anex-glass-card" id="anex-edit-table-card" style="display:none;">',
			'  <div class="anex-sec-title"><span>Table Structure &amp; Style</span></div>',
			'  <div class="anex-filter-row">',
			'    <button type="button" class="anex-action-btn" id="anex-tbl-row-above" style="flex:1;height:25px;font-size:10px;">+ Row Top</button>',
			'    <button type="button" class="anex-action-btn" id="anex-tbl-row-below" style="flex:1;height:25px;font-size:10px;">+ Row Bot</button>',
			'    <button type="button" class="anex-action-btn" id="anex-tbl-row-del" style="height:25px;font-size:10px;">- Row</button>',
			'  </div>',
			'  <div class="anex-filter-row">',
			'    <button type="button" class="anex-action-btn" id="anex-tbl-col-left" style="flex:1;height:25px;font-size:10px;">+ Col Left</button>',
			'    <button type="button" class="anex-action-btn" id="anex-tbl-col-right" style="flex:1;height:25px;font-size:10px;">+ Col Right</button>',
			'    <button type="button" class="anex-action-btn" id="anex-tbl-col-del" style="height:25px;font-size:10px;">- Col</button>',
			'  </div>',
			'  <div class="anex-filter-row">',
			'    <button type="button" class="anex-action-btn" id="anex-tbl-merge" style="flex:1;height:24px;font-size:10px;">Merge Cells</button>',
			'    <button type="button" class="anex-action-btn" id="anex-tbl-unmerge" style="flex:1;height:24px;font-size:10px;">Unmerge</button>',
			'  </div>',
			'  <div class="anex-filter-row">',
			'    <button type="button" class="anex-filter-pill" data-tbltheme="sky" style="height:22px;font-size:9.5px;">Sky Header</button>',
			'    <button type="button" class="anex-filter-pill" data-tbltheme="violet" style="height:22px;font-size:9.5px;">Violet</button>',
			'    <button type="button" class="anex-filter-pill" data-tbltheme="mint" style="height:22px;font-size:9.5px;">Mint</button>',
			'    <button type="button" class="anex-filter-pill" data-tbltheme="clean" style="height:22px;font-size:9.5px;">Clean White</button>',
			'  </div>',
			'</div>',

			// Context 4: Element / Shape / Connector Style Card
			'<div class="anex-glass-card" id="anex-edit-element-card" style="display:none;gap:7px;">',
			'  <div class="anex-sec-title"><span>Element Style &amp; Borders</span><div class="anex-filter-row"><button type="button" class="anex-filter-pill" id="anex-el-rotl" style="height:20px;font-size:9.5px;padding:0 6px;">-90&deg;</button><button type="button" class="anex-filter-pill" id="anex-el-rotr" style="height:20px;font-size:9.5px;padding:0 6px;">+90&deg;</button></div></div>',
			'  <div class="anex-swatch-grid" id="anex-edit-swatches"></div>',
			'  <div class="anex-filter-row" id="anex-edit-strokes">',
			'    <span style="font-size:10px;font-weight:600;color:#475569;margin-right:2px;">Line</span>',
			'    <button type="button" class="anex-filter-pill" data-sw="1" style="height:21px;font-size:9.5px;">1px</button>',
			'    <button type="button" class="anex-filter-pill" data-sw="2" style="height:21px;font-size:9.5px;">2px</button>',
			'    <button type="button" class="anex-filter-pill" data-sw="3" style="height:21px;font-size:9.5px;">3px</button>',
			'    <button type="button" class="anex-filter-pill" data-sw="4" style="height:21px;font-size:9.5px;">4px</button>',
			'    <button type="button" class="anex-filter-pill" id="anex-el-lock" style="height:21px;font-size:9.5px;margin-left:auto;">Lock</button>',
			'  </div>',
			'  <div class="anex-filter-row">',
			'    <button type="button" class="anex-filter-pill" id="anex-tgl-round">' + tabIco('<rect x="4" y="5" width="16" height="14" rx="5" fill="currentColor" fill-opacity="0.16"/>', 10) + '<span>Rounded</span></button>',
			'    <button type="button" class="anex-filter-pill" id="anex-tgl-shadow">' + tabIco('<rect x="4" y="4" width="13" height="13" rx="2"/><path d="M9 17v3h10V10h-3" stroke-opacity="0.55"/>', 10) + '<span>Shadow</span></button>',
			'    <button type="button" class="anex-filter-pill" id="anex-tgl-dash">' + tabIco('<line x1="4" y1="12" x2="8" y2="12"/><line x1="10.5" y1="12" x2="14" y2="12"/><line x1="16.5" y1="12" x2="20" y2="12"/>', 10) + '<span>Dashed</span></button>',
			'  </div>',
			'</div>',

			// Shared Common Arrange/Clipboard Actions Bar (3x2 grid, zero horizontal clip)
			'<div class="anex-common-grid" id="anex-edit-common-row" style="display:none;">',
			'  <button type="button" class="anex-action-btn" style="height:25px;font-size:10px;" id="anex-copy-style" title="Copy style">' + tabIco('<rect x="9" y="9" width="11" height="11" rx="2" fill="currentColor" fill-opacity="0.16"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', 11) + '<span>Copy</span></button>',
			'  <button type="button" class="anex-action-btn" style="height:25px;font-size:10px;" id="anex-paste-style" title="Paste style">' + tabIco('<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" fill="currentColor" fill-opacity="0.2"/>', 11) + '<span>Paste</span></button>',
			'  <button type="button" class="anex-action-btn" style="height:25px;font-size:10px;" id="anex-dup-sel" title="Duplicate">' + tabIco('<rect x="8" y="8" width="12" height="12" rx="2" fill="currentColor" fill-opacity="0.18"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>', 11) + '<span>Dup</span></button>',
			'  <button type="button" class="anex-action-btn" style="height:25px;font-size:10px;" id="anex-front-sel" title="Bring Front">Front</button>',
			'  <button type="button" class="anex-action-btn" style="height:25px;font-size:10px;" id="anex-back-sel" title="Send Back">Back</button>',
			'  <button type="button" class="anex-action-btn" style="height:25px;font-size:10px;" id="anex-del-sel" title="Delete">' + tabIco('<polyline points="3 6 5 6 21 6"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>', 11) + '<span>Del</span></button>',
			'</div>'
		].join('');
		editScroll.appendChild(quickWrap);
		pane.appendChild(editScroll);
		this.bindImageStudioControls(quickWrap);

		var swBox = quickWrap.querySelector('#anex-edit-swatches');
		EDIT_SWATCHES.forEach(function(sw) {
			var chip = document.createElement('button');
			chip.type = 'button';
			chip.className = 'anex-style-chip';
			chip.textContent = sw.label;
			chip.style.background = sw.bg;
			chip.style.borderColor = sw.stroke;
			chip.style.color = sw.font;
			if (sw.dashed) chip.style.borderStyle = 'dashed';
			chip.onclick = function() {
				var g = self.graph;
				var cells = g.isSelectionEmpty() ? null : g.getSelectionCells();
				if (!cells) {
					self.showToast('Select a shape or connector on canvas first');
					return;
				}
				var m = g.getModel();
				m.beginUpdate();
				try {
					g.setCellStyles('fillColor', sw.fill, cells);
					g.setCellStyles('strokeColor', sw.stroke, cells);
					g.setCellStyles('fontColor', sw.font, cells);
					g.setCellStyles('dashed', sw.dashed || '0', cells);
					g.setCellStyles('strokeWidth', '2', cells);
				} finally {
					m.endUpdate();
				}
				g.refresh();
			};
			swBox.appendChild(chip);
		});

		var toggleStyleFlag = function(key) {
			var g = self.graph;
			if (g.isSelectionEmpty()) { self.showToast('Select shape or connector first'); return; }
			var cells = g.getSelectionCells();
			var st = g.getCellStyle(cells[0]) || {};
			var nextVal = String(st[key]) === '1' ? '0' : '1';
			g.setCellStyles(key, nextVal, cells);
		};

		quickWrap.querySelector('#anex-copy-style').onclick = function() {
			var cell = self.graph.getSelectionCell();
			if (!cell) { self.showToast('Select a shape to copy style from'); return; }
			self.copiedStyle = self.graph.getModel().getStyle(cell);
			self.showToast('Style copied — select target & click Paste Style');
		};
		quickWrap.querySelector('#anex-paste-style').onclick = function() {
			if (!self.copiedStyle) { self.showToast('Copy a style first'); return; }
			var cells = self.graph.getSelectionCells();
			if (!cells || !cells.length) { self.showToast('Select target shapes first'); return; }
			var m = self.graph.getModel();
			m.beginUpdate();
			try {
				cells.forEach(function(c) { m.setStyle(c, self.copiedStyle); });
			} finally {
				m.endUpdate();
			}
			self.showToast('Applied copied style to ' + cells.length + ' item(s)');
		};
		quickWrap.querySelector('#anex-dup-sel').onclick = function() {
			var act = self.ui.actions && self.ui.actions.get('duplicate');
			if (act && act.funct) act.funct();
		};
		quickWrap.querySelector('#anex-del-sel').onclick = function() {
			var act = self.ui.actions && self.ui.actions.get('delete');
			if (act && act.funct) act.funct();
		};
		quickWrap.querySelector('#anex-tgl-round').onclick = function() { toggleStyleFlag('rounded'); };
		quickWrap.querySelector('#anex-tgl-shadow').onclick = function() { toggleStyleFlag('shadow'); };
		quickWrap.querySelector('#anex-tgl-dash').onclick = function() { toggleStyleFlag('dashed'); };
		quickWrap.querySelector('#anex-front-sel').onclick = function() {
			var act = self.ui.actions && self.ui.actions.get('toFront');
			if (act && act.funct) act.funct();
		};
		quickWrap.querySelector('#anex-back-sel').onclick = function() {
			var act = self.ui.actions && self.ui.actions.get('toBack');
			if (act && act.funct) act.funct();
		};

		this.editSelBanner = quickWrap.querySelector('#anex-edit-sel-banner');
		this.editSelTxt = quickWrap.querySelector('#anex-edit-sel-txt');
		this.editQuickWrap = quickWrap;
		this.editEmptyCard = quickWrap.querySelector('#anex-edit-empty-card');
		this.editImgStudioCard = quickWrap.querySelector('#anex-img-studio');
		this.editTextCard = quickWrap.querySelector('#anex-edit-text-card');
		this.editTableCard = quickWrap.querySelector('#anex-edit-table-card');
		this.editElementCard = quickWrap.querySelector('#anex-edit-element-card');
		this.editCommonRow = quickWrap.querySelector('#anex-edit-common-row');

		// Empty card buttons
		quickWrap.querySelector('#anex-edit-sel-all').onclick = function() {
			var act = self.ui.actions && self.ui.actions.get('selectAll');
			if (act && act.funct) act.funct();
		};
		quickWrap.querySelector('#anex-edit-paste-fallback').onclick = function() {
			var act = self.ui.actions && self.ui.actions.get('paste');
			if (act && act.funct) act.funct();
		};

		// Text Toolkit handlers
		quickWrap.querySelector('#anex-etxt-inline').onclick = function() {
			var cell = self.graph.getSelectionCell();
			if (cell) self.graph.startEditingAtCell(cell);
		};
		quickWrap.querySelectorAll('[data-efont]').forEach(function(btn) {
			btn.onclick = function() {
				var cells = self.graph.getSelectionCells();
				if (cells.length) self.graph.setCellStyles('fontFamily', btn.getAttribute('data-efont'), cells);
			};
		});
		quickWrap.querySelectorAll('[data-efsize]').forEach(function(btn) {
			btn.onclick = function() {
				var cells = self.graph.getSelectionCells();
				if (cells.length) self.graph.setCellStyles('fontSize', btn.getAttribute('data-efsize'), cells);
			};
		});
		var stepFontSize = function(delta) {
			var cells = self.graph.getSelectionCells();
			if (!cells.length) return;
			var st = self.graph.getCellStyle(cells[0]) || {};
			var cur = parseInt(st.fontSize || 13, 10) || 13;
			self.graph.setCellStyles('fontSize', String(Math.max(8, Math.min(72, cur + delta))), cells);
		};
		quickWrap.querySelector('#anex-efsize-dn').onclick = function() { stepFontSize(-2); };
		quickWrap.querySelector('#anex-efsize-up').onclick = function() { stepFontSize(2); };
		var toggleFontBit = function(bit) {
			var cells = self.graph.getSelectionCells();
			if (!cells.length) return;
			var st = self.graph.getCellStyle(cells[0]) || {};
			var fs = parseInt(st.fontStyle || 0, 10) || 0;
			self.graph.setCellStyles('fontStyle', String(fs ^ bit), cells);
		};
		quickWrap.querySelector('#anex-etxt-bold').onclick = function() { toggleFontBit(1); };
		quickWrap.querySelector('#anex-etxt-italic').onclick = function() { toggleFontBit(2); };
		quickWrap.querySelector('#anex-etxt-under').onclick = function() { toggleFontBit(4); };
		quickWrap.querySelectorAll('[data-etalign]').forEach(function(btn) {
			btn.onclick = function() {
				var cells = self.graph.getSelectionCells();
				if (cells.length) self.graph.setCellStyles('align', btn.getAttribute('data-etalign'), cells);
			};
		});
		quickWrap.querySelectorAll('#anex-etxt-colors [data-fcol]').forEach(function(dot) {
			dot.onclick = function() {
				var cells = self.graph.getSelectionCells();
				if (cells.length) self.graph.setCellStyles('fontColor', dot.getAttribute('data-fcol'), cells);
			};
		});

		// Table Toolkit handlers
		var resolveTableRoot = function() {
			var g = self.graph;
			var c = g.getSelectionCell();
			if (!c) return null;
			var m = g.getModel();
			if (typeof g.isTableCell === 'function' && g.isTableCell(c)) c = m.getParent(c);
			if (typeof g.isTableRow === 'function' && g.isTableRow(c)) c = m.getParent(c);
			return c;
		};
		var runTableOp = function(op, arg) {
			var g = self.graph;
			var tbl = resolveTableRoot();
			if (!tbl) { self.showToast('Select a table cell or row first'); return; }
			try {
				if (typeof g.isStack === 'function' && g.isStack(tbl) && op === 'row') g.insertLane(tbl, arg);
				else if (typeof g.isStack === 'function' && g.isStack(tbl) && op === 'delRow') g.deleteLane(tbl);
				else if (op === 'row' && typeof g.insertTableRow === 'function') g.insertTableRow(tbl, arg);
				else if (op === 'delRow' && typeof g.deleteTableRow === 'function') g.deleteTableRow(tbl);
				else if (op === 'col' && typeof g.insertTableColumn === 'function') g.insertTableColumn(tbl, arg);
				else if (op === 'delCol' && typeof g.deleteTableColumn === 'function') g.deleteTableColumn(tbl);
			} catch (e) {
				self.showToast('Select a cell inside the table');
			}
		};
		quickWrap.querySelector('#anex-tbl-row-above').onclick = function() { runTableOp('row', true); };
		quickWrap.querySelector('#anex-tbl-row-below').onclick = function() { runTableOp('row', false); };
		quickWrap.querySelector('#anex-tbl-row-del').onclick = function() { runTableOp('delRow'); };
		quickWrap.querySelector('#anex-tbl-col-left').onclick = function() { runTableOp('col', true); };
		quickWrap.querySelector('#anex-tbl-col-right').onclick = function() { runTableOp('col', false); };
		quickWrap.querySelector('#anex-tbl-col-del').onclick = function() { runTableOp('delCol'); };
		quickWrap.querySelector('#anex-tbl-merge').onclick = function() {
			var act = self.ui.actions && self.ui.actions.get('mergeCells');
			if (act && act.funct) act.funct();
		};
		quickWrap.querySelector('#anex-tbl-unmerge').onclick = function() {
			var act = self.ui.actions && self.ui.actions.get('unmergeCells');
			if (act && act.funct) act.funct();
		};
		quickWrap.querySelectorAll('[data-tbltheme]').forEach(function(btn) {
			btn.onclick = function() {
				var tbl = resolveTableRoot();
				if (!tbl) return;
				var g = self.graph;
				var m = g.getModel();
				var t = btn.getAttribute('data-tbltheme');
				var map = {
					sky: { fill: '#E0F2FE', stroke: '#0284C7', font: '#0C4A6E' },
					violet: { fill: '#F3E8FF', stroke: '#7C3AED', font: '#4C1D95' },
					mint: { fill: '#ECFDF5', stroke: '#059669', font: '#064E3B' },
					clean: { fill: '#FFFFFF', stroke: '#94A3B8', font: '#0F172A' }
				}[t];
				if (!map) return;
				m.beginUpdate();
				try {
					g.setCellStyles('strokeColor', map.stroke, [tbl]);
					var kids = m.getChildCells(tbl, true, false) || [];
					if (kids[0]) {
						g.setCellStyles('fillColor', map.fill, [kids[0]]);
						g.setCellStyles('fontColor', map.font, [kids[0]]);
					}
				} finally {
					m.endUpdate();
				}
				self.showToast('Updated table style');
			};
		});

		// Element Extra Toolkit handlers (stroke width, rotate shapes, lock)
		quickWrap.querySelectorAll('#anex-edit-strokes [data-sw]').forEach(function(btn) {
			btn.onclick = function() {
				var cells = self.graph.getSelectionCells();
				if (cells.length) self.graph.setCellStyles('strokeWidth', btn.getAttribute('data-sw'), cells);
			};
		});
		var rotateShapeBy = function(deg) {
			var cells = self.graph.getSelectionCells();
			if (!cells.length) return;
			cells.forEach(function(c) {
				var st = self.graph.getCellStyle(c) || {};
				var cur = parseInt(st.rotation || 0, 10) || 0;
				self.graph.setCellStyles('rotation', String((cur + deg + 360) % 360), [c]);
			});
		};
		quickWrap.querySelector('#anex-el-rotl').onclick = function() { rotateShapeBy(-90); };
		quickWrap.querySelector('#anex-el-rotr').onclick = function() { rotateShapeBy(90); };
		quickWrap.querySelector('#anex-el-lock').onclick = function() {
			var act = self.ui.actions && self.ui.actions.get('lockUnlock');
			if (act && act.funct) act.funct();
		};
	};

	AnexWorkspaceController.prototype.getSelectedImageCell = function() {
		var cells = this.graph.getSelectionCells() || [];
		for (var i = 0; i < cells.length; i++) {
			var st = this.graph.getCellStyle(cells[i]) || {};
			if (st.image) return cells[i];
		}
		return null;
	};

	AnexWorkspaceController.prototype.getSelectionKind = function() {
		var g = this.graph;
		if (g.isSelectionEmpty()) return 'empty';
		var cells = g.getSelectionCells() || [];
		var primary = cells[0];
		var m = g.getModel();
		var st = g.getCellStyle(primary) || {};
		if (this.getSelectedImageCell()) return 'image';

		// Check Table (native Draw.io table/row/cell or stack or HTML <table>)
		var isTbl = (typeof g.isTable === 'function' && g.isTable(primary))
			|| (typeof g.isTableRow === 'function' && g.isTableRow(primary))
			|| (typeof g.isTableCell === 'function' && g.isTableCell(primary))
			|| st.shape === 'table'
			|| /<table\b/i.test(String(primary.value || ''));
		if (!isTbl && this.ui && typeof this.ui.getSelectionState === 'function') {
			var ss = this.ui.getSelectionState();
			if (ss && (ss.table || ss.row || ss.cell)) isTbl = true;
		}
		if (isTbl) return 'table';

		// Check Text element (explicit text flag, note, or unbordered label without shape fill)
		var isEdge = m.isEdge(primary);
		var isPureText = st.text === '1'
			|| st.shape === 'note'
			|| (!isEdge && (!st.strokeColor || st.strokeColor === 'none') && (!st.fillColor || st.fillColor === 'none'));
		if (isPureText) return 'text';

		return 'element';
	};

	AnexWorkspaceController.prototype.syncEditSelectionBanner = function() {
		if (!this.editSelBanner || !this.editSelTxt) return;
		var count = this.graph.getSelectionCount();
		var kind = this.getSelectionKind();
		var imgCell = kind === 'image' ? this.getSelectedImageCell() : null;

		if (this.editEmptyCard) this.editEmptyCard.style.display = kind === 'empty' ? 'flex' : 'none';
		if (this.editImgStudioCard) this.editImgStudioCard.style.display = kind === 'image' ? 'flex' : 'none';
		if (this.editTextCard) this.editTextCard.style.display = kind === 'text' ? 'flex' : 'none';
		if (this.editTableCard) this.editTableCard.style.display = kind === 'table' ? 'flex' : 'none';
		if (this.editElementCard) this.editElementCard.style.display = kind === 'element' ? 'flex' : 'none';
		if (this.editCommonRow) this.editCommonRow.style.display = kind !== 'empty' ? 'grid' : 'none';

		if (kind === 'empty') {
			this.editSelBanner.classList.remove('active');
			this.editSelTxt.textContent = 'Select an Element, Text, Image, or Table to edit';
		} else if (kind === 'image') {
			this.editSelBanner.classList.add('active');
			this.editSelTxt.textContent = 'Image Selected • Clean BG, Rotate, Crop & Enhance';
			// Image Studio decoding is heavy (canvas + colour scan): only while the Edit tab is
			// visible, and only once the selection settles (selectTab('edit') re-syncs).
			if (imgCell && this.activeTab === 'edit' && !this.collapsed && (!this.studioImg || this.studioImg.targetCell !== imgCell)) {
				var wsSelf = this;
				clearTimeout(this.studioLoadTimer);
				this.studioLoadTimer = setTimeout(function() {
					if (wsSelf.getSelectedImageCell() === imgCell && wsSelf.activeTab === 'edit' && (!wsSelf.studioImg || wsSelf.studioImg.targetCell !== imgCell)) {
						wsSelf.loadCanvasImageIntoStudio(imgCell, { stayInTab: true });
					}
				}, 120);
			}
		} else if (kind === 'table') {
			this.editSelBanner.classList.add('active');
			this.editSelTxt.textContent = 'Table Selected • Rows, Columns, Merge & Theme';
		} else if (kind === 'text') {
			this.editSelBanner.classList.add('active');
			this.editSelTxt.textContent = 'Text Selected • Font, Size, Style & Alignment';
		} else {
			this.editSelBanner.classList.add('active');
			this.editSelTxt.textContent = count + (count === 1 ? ' Element Selected • Swatches, Borders & Rotate' : ' Elements Selected • Batch Style & Arrange');
		}
	};

	// --- 4. Layout Pane (Auto-Arrange + Spacing + Geometry + Align + Page Size + Themes + Zoom) ---
	AnexWorkspaceController.prototype.buildLayoutPane = function() {
		var self = this;
		var pane = this.panes.layout;
		var body = document.createElement('div');
		body.className = 'anex-pane-scroll';

		body.innerHTML = [
			'<div class="anex-helper-tip">' + tabIco('<path d="M12 2l2 5.5L19.5 9.5 14 11.5 12 17l-2-5.5L4.5 9.5 10 7.5z" fill="currentColor" fill-opacity="0.24"/>', 14) + '<span>Organize messy diagrams automatically or customize your canvas backdrop.</span></div>',
			'<div class="anex-glass-card">',
			'  <div class="anex-sec-title"><span>Auto Arrange</span><div class="anex-filter-row" id="anex-spacing-pills"><button type="button" class="anex-filter-pill" data-space="compact" style="height:20px;font-size:9.5px;padding:0 7px;">Tight</button><button type="button" class="anex-filter-pill active" data-space="balanced" style="height:20px;font-size:9.5px;padding:0 7px;">Normal</button><button type="button" class="anex-filter-pill" data-space="airy" style="height:20px;font-size:9.5px;padding:0 7px;">Airy</button></div></div>',
			'  <div class="anex-layout-grid">',
			'    <button type="button" class="anex-layout-tile" data-layout="flow-h"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="9" width="5" height="6" rx="1.2" fill="currentColor" fill-opacity="0.2"/><rect x="10" y="4" width="5" height="6" rx="1.2" fill="currentColor" fill-opacity="0.16"/><rect x="10" y="14" width="5" height="6" rx="1.2" fill="currentColor" fill-opacity="0.16"/><path d="M7 12h3M15 7h4M15 17h4"/></svg><span>Flow L -&gt; R</span></button>',
			'    <button type="button" class="anex-layout-tile" data-layout="tree-v"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="2" width="6" height="5" rx="1.2" fill="currentColor" fill-opacity="0.22"/><rect x="3" y="14" width="6" height="5" rx="1.2" fill="currentColor" fill-opacity="0.16"/><rect x="15" y="14" width="6" height="5" rx="1.2" fill="currentColor" fill-opacity="0.16"/><path d="M12 7v4M6 14v-3h12v3"/></svg><span>Vertical Tree</span></button>',
			'    <button type="button" class="anex-layout-tile" data-layout="compact-tree"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="6" height="4" rx="1" fill="currentColor" fill-opacity="0.22"/><rect x="12" y="4" width="8" height="4" rx="1" fill="currentColor" fill-opacity="0.14"/><rect x="12" y="11" width="8" height="4" rx="1" fill="currentColor" fill-opacity="0.14"/><rect x="12" y="18" width="8" height="4" rx="1" fill="currentColor" fill-opacity="0.14"/><path d="M8 6h4M10 6v14h2M10 13h2"/></svg><span>Compact Tree</span></button>',
			'    <button type="button" class="anex-layout-tile" data-layout="circle"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8" stroke-dasharray="3 3"/><circle cx="12" cy="4" r="2" fill="currentColor"/><circle cx="19" cy="15" r="2" fill="currentColor"/><circle cx="5" cy="15" r="2" fill="currentColor"/></svg><span>Circle Ring</span></button>',
			'    <button type="button" class="anex-layout-tile" data-layout="organic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="7" r="2.5" fill="currentColor" fill-opacity="0.22"/><circle cx="17" cy="6" r="2.5" fill="currentColor" fill-opacity="0.22"/><circle cx="12" cy="13" r="2.5" fill="currentColor" fill-opacity="0.28"/><circle cx="7" cy="19" r="2" fill="currentColor" fill-opacity="0.18"/><circle cx="18" cy="18" r="2" fill="currentColor" fill-opacity="0.18"/><path d="M8 8.5l2.5 3M15 7.5l-2 3.5M10.5 14.5l-2 3M13.8 14.5l2.5 2"/></svg><span>Organic Web</span></button>',
			'    <button type="button" class="anex-layout-tile" data-layout="fit-center"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg><span>Fit &amp; Center</span></button>',
			'  </div>',
			'</div>',
			'<div class="anex-glass-card">',
			'  <div class="anex-sec-title"><span>Align, Match &amp; Flip</span></div>',
			'  <div class="anex-mini-btn-row">',
			'    <button type="button" class="anex-action-btn" data-align="left">Left</button>',
			'    <button type="button" class="anex-action-btn" data-align="center">Center</button>',
			'    <button type="button" class="anex-action-btn" data-align="right">Right</button>',
			'    <button type="button" class="anex-action-btn" data-align="top">Top</button>',
			'    <button type="button" class="anex-action-btn" data-align="middle">Middle</button>',
			'    <button type="button" class="anex-action-btn" data-align="bottom">Bottom</button>',
			'  </div>',
			'  <div class="anex-filter-row">',
			'    <button type="button" class="anex-action-btn" style="flex:1" data-action="distributeHorizontally">Distribute H</button>',
			'    <button type="button" class="anex-action-btn" style="flex:1" data-action="distributeVertically">Distribute V</button>',
			'  </div>',
			'  <div class="anex-mini-btn-row">',
			'    <button type="button" class="anex-action-btn" id="anex-match-size" title="Resize selected boxes to match first">Same Size</button>',
			'    <button type="button" class="anex-action-btn" id="anex-flip-h" title="Mirror layout horizontally">Flip H</button>',
			'    <button type="button" class="anex-action-btn" id="anex-flip-v" title="Mirror layout vertically">Flip V</button>',
			'  </div>',
			'</div>',
			'<div class="anex-glass-card">',
			'  <div class="anex-sec-title"><span>Page Frame &amp; Zoom</span></div>',
			'  <div class="anex-filter-row">',
			'    <button type="button" class="anex-filter-pill" data-pframe="infinite">' + tabIco('<path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z"/>', 11) + '<span>Infinite</span></button>',
			'    <button type="button" class="anex-filter-pill" data-pframe="16-9">' + tabIco('<rect x="3" y="6" width="18" height="12" rx="2" fill="currentColor" fill-opacity="0.16"/>', 11) + '<span>16:9 Slide</span></button>',
			'    <button type="button" class="anex-filter-pill" data-pframe="a4">' + tabIco('<rect x="6" y="3" width="12" height="18" rx="2" fill="currentColor" fill-opacity="0.16"/>', 11) + '<span>A4 Print</span></button>',
			'    <button type="button" class="anex-filter-pill" data-pframe="square">' + tabIco('<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor" fill-opacity="0.16"/>', 11) + '<span>1:1 Card</span></button>',
			'  </div>',
			'  <div class="anex-filter-row">',
			'    <button type="button" class="anex-action-btn" style="flex:1" data-zoom="0.5">50%</button>',
			'    <button type="button" class="anex-action-btn" style="flex:1" data-zoom="0.75">75%</button>',
			'    <button type="button" class="anex-action-btn" style="flex:1" data-zoom="1">100%</button>',
			'    <button type="button" class="anex-action-btn" style="flex:1" data-zoom="1.5">150%</button>',
			'  </div>',
			'</div>',
			'<div class="anex-glass-card">',
			'  <div class="anex-sec-title"><span>Canvas Theme Glow</span></div>',
			'  <div class="anex-theme-swatches" id="anex-theme-swatches"></div>',
			'  <div class="anex-pane-sub" id="anex-theme-active-name">Prism Ice</div>',
			'</div>',
			'<div class="anex-glass-card">',
			'  <div class="anex-sec-title"><span>Canvas View</span></div>',
			'  <label class="anex-toggle-row"><span>Show Blueprint Grid</span><input type="checkbox" id="anex-opt-grid"></label>',
			'  <label class="anex-toggle-row"><span>Page Sheet Bounds</span><input type="checkbox" id="anex-opt-page"></label>',
			'  <label class="anex-toggle-row"><span>Alignment Guides</span><input type="checkbox" id="anex-opt-guides"></label>',
			'  <label class="anex-toggle-row"><span>Connection Arrows</span><input type="checkbox" id="anex-opt-arrows"></label>',
			'  <div class="anex-toggle-row"><span>Grid Step</span><div class="anex-filter-row" id="anex-grid-sizes"><button type="button" class="anex-filter-pill" data-grid="10">10pt</button><button type="button" class="anex-filter-pill" data-grid="20">20pt</button><button type="button" class="anex-filter-pill" data-grid="40">40pt</button></div></div>',
			'</div>'
		].join('');

		pane.appendChild(body);

		var swatchBox = body.querySelector('#anex-theme-swatches');
		CANVAS_THEMES.forEach(function(theme) {
			var sw = document.createElement('button');
			sw.type = 'button';
			sw.className = 'anex-swatch-btn';
			sw.title = theme.name;
			sw.style.background = theme.swatch;
			sw.setAttribute('data-canvas-theme', theme.id);
			sw.onclick = function() { self.applyCanvasTheme(theme.id); };
			swatchBox.appendChild(sw);
		});

		body.querySelectorAll('[data-space]').forEach(function(btn) {
			btn.onclick = function() {
				self.layoutSpacing = btn.getAttribute('data-space');
				body.querySelectorAll('[data-space]').forEach(function(b) { b.classList.toggle('active', b === btn); });
			};
		});

		body.querySelectorAll('[data-layout]').forEach(function(btn) {
			btn.onclick = function() { self.runAutoLayout(btn.getAttribute('data-layout')); };
		});

		body.querySelectorAll('[data-align]').forEach(function(btn) {
			btn.onclick = function() {
				if (!self.graph.isSelectionEmpty()) self.graph.alignCells(btn.getAttribute('data-align'));
				else self.showToast('Select 2+ shapes to align');
			};
		});

		body.querySelectorAll('[data-action]').forEach(function(btn) {
			btn.onclick = function() {
				var act = self.ui.actions && self.ui.actions.get(btn.getAttribute('data-action'));
				if (act && typeof act.funct === 'function') act.funct();
			};
		});

		body.querySelector('#anex-match-size').onclick = function() { self.matchSelectedSizes(); };
		body.querySelector('#anex-flip-h').onclick = function() { self.mirrorSelection('h'); };
		body.querySelector('#anex-flip-v').onclick = function() { self.mirrorSelection('v'); };

		body.querySelectorAll('[data-pframe]').forEach(function(btn) {
			btn.onclick = function() {
				var f = btn.getAttribute('data-pframe');
				if (f === 'infinite') {
					if (typeof self.ui.setPageVisible === 'function') self.ui.setPageVisible(false);
					else self.graph.setPageVisible(false);
					self.showToast('Switched to Infinite Canvas');
				} else {
					var sizes = { '16-9': [1280, 720], a4: [1169, 827], square: [900, 900] }[f];
					if (sizes && typeof self.ui.setPageFormat === 'function') {
						self.ui.setPageFormat(new global.mxRectangle(0, 0, sizes[0], sizes[1]));
					}
					if (typeof self.ui.setPageVisible === 'function') self.ui.setPageVisible(true);
					else self.graph.setPageVisible(true);
					self.showToast('Applied ' + btn.textContent + ' frame');
				}
				self.syncLayoutPaneState();
			};
		});

		body.querySelectorAll('[data-zoom]').forEach(function(btn) {
			btn.onclick = function() {
				self.graph.zoomTo(parseFloat(btn.getAttribute('data-zoom')) || 1);
			};
		});

		var bindToggle = function(id, getter, setter) {
			var el = body.querySelector('#' + id);
			if (!el) return;
			el.checked = Boolean(getter());
			el.onchange = function() { setter(el.checked); };
		};
		bindToggle('anex-opt-grid', function() { return self.graph.isGridEnabled(); }, function(v) {
			self.graph.setGridEnabled(v);
			self.applyCanvasTheme(self.canvasThemeId, true);
		});
		bindToggle('anex-opt-page', function() { return self.graph.pageVisible; }, function(v) {
			if (typeof self.ui.setPageVisible === 'function') self.ui.setPageVisible(v);
			else self.graph.setPageVisible(v);
		});
		bindToggle('anex-opt-guides', function() { return self.graph.graphHandler.guidesEnabled; }, function(v) {
			self.graph.graphHandler.setGuidesEnabled(v);
		});
		bindToggle('anex-opt-arrows', function() { return self.graph.connectionArrowsEnabled; }, function(v) {
			self.graph.setConnectionArrowsEnabled(v);
		});

		body.querySelectorAll('[data-grid]').forEach(function(btn) {
			btn.onclick = function() {
				var sz = parseInt(btn.getAttribute('data-grid'), 10);
				if (sz > 0) {
					self.graph.setGridSize(sz);
					self.syncLayoutPaneState();
				}
			};
		});

		this.layoutBody = body;
	};

	AnexWorkspaceController.prototype.matchSelectedSizes = function() {
		var g = this.graph;
		var verts = (g.getSelectionCells() || []).filter(function(c) { return g.getModel().isVertex(c); });
		if (verts.length < 2) { this.showToast('Select 2+ shapes to match sizes'); return; }
		var refGeo = g.getCellGeometry(verts[0]);
		if (!refGeo) return;
		g.getModel().beginUpdate();
		try {
			for (var i = 1; i < verts.length; i++) {
				var cur = g.getCellGeometry(verts[i]);
				if (cur) {
					g.resizeCell(verts[i], new global.mxRectangle(cur.x, cur.y, refGeo.width, refGeo.height));
				}
			}
		} finally {
			g.getModel().endUpdate();
		}
		this.showToast('Matched sizes across ' + verts.length + ' shapes');
	};

	AnexWorkspaceController.prototype.mirrorSelection = function(axis) {
		var g = this.graph;
		var verts = (g.getSelectionCells() || []).filter(function(c) { return g.getModel().isVertex(c); });
		if (verts.length < 2) { this.showToast('Select 2+ shapes to mirror layout'); return; }
		var min = Infinity, max = -Infinity;
		verts.forEach(function(v) {
			var geo = g.getCellGeometry(v);
			if (!geo) return;
			var start = axis === 'h' ? geo.x : geo.y;
			var end = start + (axis === 'h' ? geo.width : geo.height);
			if (start < min) min = start;
			if (end > max) max = end;
		});
		if (!isFinite(min) || !isFinite(max)) return;
		var m = g.getModel();
		m.beginUpdate();
		try {
			verts.forEach(function(v) {
				var geo = g.getCellGeometry(v);
				if (!geo) return;
				var nextGeo = geo.clone();
				if (axis === 'h') nextGeo.x = min + max - geo.x - geo.width;
				else nextGeo.y = min + max - geo.y - geo.height;
				m.setGeometry(v, nextGeo);
			});
		} finally {
			m.endUpdate();
		}
		this.showToast(axis === 'h' ? 'Flipped horizontally' : 'Flipped vertically');
	};

	AnexWorkspaceController.prototype.syncLayoutPaneState = function() {
		if (!this.layoutBody) return;
		var g = this.graph;
		var q = function(sel) { return this.layoutBody.querySelector(sel); }.bind(this);
		if (q('#anex-opt-grid')) q('#anex-opt-grid').checked = Boolean(g.isGridEnabled());
		if (q('#anex-opt-page')) q('#anex-opt-page').checked = Boolean(g.pageVisible);
		if (q('#anex-opt-guides')) q('#anex-opt-guides').checked = Boolean(g.graphHandler && g.graphHandler.guidesEnabled);
		if (q('#anex-opt-arrows')) q('#anex-opt-arrows').checked = Boolean(g.connectionArrowsEnabled);
		this.layoutBody.querySelectorAll('[data-grid]').forEach(function(btn) {
			btn.classList.toggle('active', parseInt(btn.getAttribute('data-grid'), 10) === g.gridSize);
		});
		var self = this;
		this.layoutBody.querySelectorAll('[data-canvas-theme]').forEach(function(btn) {
			btn.classList.toggle('active', btn.getAttribute('data-canvas-theme') === self.canvasThemeId);
		});
	};

	AnexWorkspaceController.prototype.applyCanvasTheme = function(themeId, skipSave) {
		var theme = CANVAS_THEMES[0];
		for (var i = 0; i < CANVAS_THEMES.length; i++) {
			if (CANVAS_THEMES[i].id === themeId) { theme = CANVAS_THEMES[i]; break; }
		}
		this.canvasThemeId = theme.id;
		if (!skipSave) {
			try { localStorage.setItem(CANVAS_THEME_KEY, theme.id); } catch (e) {}
		}

		var cont = this.graph && this.graph.container;
		if (cont) {
			cont.dataset.anexBgColor = theme.bgColor;
			cont.style.setProperty('background-color', theme.bgColor, 'important');
			if (this.graph.isGridEnabled()) {
				cont.style.setProperty('background-image', theme.bgImage, 'important');
			} else {
				cont.style.setProperty('background-image', 'none', 'important');
			}
		}
		var lbl = this.layoutBody && this.layoutBody.querySelector('#anex-theme-active-name');
		if (lbl) lbl.textContent = theme.name;
		this.syncLayoutPaneState();
	};

	AnexWorkspaceController.prototype.runAutoLayout = function(mode) {
		var g = this.graph;
		var ui = this.ui;
		var parent = g.getSelectionCell();
		if (!parent || g.getModel().getChildCount(parent) === 0) parent = g.getDefaultParent();
		if (g.getModel().getChildCount(parent) === 0) {
			this.showToast('Add shapes or load a template first');
			return;
		}
		if (mode === 'fit-center') {
			if (ui && ui.__anexStudioMounted && typeof ui.__anexStudioMounted.fitAndRecenter === 'function') {
				ui.__anexStudioMounted.fitAndRecenter();
			} else {
				g.fit(96, false, 0, true, false, false);
				g.view.setScale(Math.min(1.18, g.view.scale * 0.88));
			}
			return;
		}

		var spMult = this.layoutSpacing === 'compact' ? 0.65 : (this.layoutSpacing === 'airy' ? 1.5 : 1);
		var layout = null;
		if (mode === 'flow-h' && global.mxHierarchicalLayout) {
			layout = new global.mxHierarchicalLayout(g, global.mxConstants.DIRECTION_WEST);
			layout.intraCellSpacing = Math.round(44 * spMult);
			layout.interRankCellSpacing = Math.round(68 * spMult);
		} else if (mode === 'tree-v' && global.mxHierarchicalLayout) {
			layout = new global.mxHierarchicalLayout(g, global.mxConstants.DIRECTION_NORTH);
			layout.intraCellSpacing = Math.round(44 * spMult);
			layout.interRankCellSpacing = Math.round(64 * spMult);
		} else if (mode === 'compact-tree' && global.mxCompactTreeLayout) {
			layout = new global.mxCompactTreeLayout(g, false);
			layout.levelDistance = Math.round(42 * spMult);
			layout.nodeDistance = Math.round(26 * spMult);
		} else if (mode === 'circle' && global.mxCircleLayout) {
			layout = new global.mxCircleLayout(g);
		} else if (mode === 'organic' && global.mxFastOrganicLayout) {
			layout = new global.mxFastOrganicLayout(g);
			layout.forceConstant = Math.round(110 * spMult);
		}

		if (!layout) { this.showToast('Layout engine unavailable'); return; }

		var exec = function() {
			layout.execute(parent);
			if (g.getModel().isVertex(parent)) g.updateGroupBounds([parent], g.gridSize * 2, true);
		};
		if (typeof ui.executeLayout === 'function') ui.executeLayout(exec, true);
		else {
			g.getModel().beginUpdate();
			try { exec(); } finally { g.getModel().endUpdate(); }
		}
		g.fit(90, false, 0, true, false, false);
		this.showToast('Applied layout cleanly');
	};

	// --- 5. Templates Pane (Quick Starters + Favorites + All Templates) ---
	/** AnexGATE datasheet network diagrams, always listed first in Templates. */
	AnexWorkspaceController.prototype.networkBlueprintGroup = function() {
		var library = global.AnexDraw && global.AnexDraw.blueprints;
		if (!library) return null;
		return {
			id: 'anexgate-network-blueprints',
			title: 'AnexGATE Network Blueprints',
			department: 'Network',
			expanded: true,
			items: library.list().map(function(bp) {
				return {
					label: bp.title,
					tag: bp.category,
					keywords: 'network anexgate blueprint ' + bp.tags + ' ' + (bp.industries || []).join(' '),
					kind: 'blueprint',
					blueprint: bp.id,
					file: 'blueprint:' + bp.id
				};
			})
		};
	};

	AnexWorkspaceController.prototype.initTemplatesData = function() {
		var self = this;
		if (global.AnexTemplatesCatalog) {
			this.templateGroups = global.AnexTemplatesCatalog.getCuratedGroups().map(function(g) {
				return { id: g.id, title: g.title, department: g.department, expanded: Boolean(g.expanded), items: g.items.slice() };
			});
		}
		var blueprintGroup = this.networkBlueprintGroup();
		if (blueprintGroup) this.templateGroups.unshift(blueprintGroup);
		this.renderTemplatesList();

		fetch('templates/index.xml?t=' + Date.now(), { cache: 'no-store' })
			.then(function(r) { return r.ok ? r.text() : ''; })
			.then(function(xmlText) {
				if (!xmlText || !global.AnexTemplatesCatalog) return;
				var builtinGroups = global.AnexTemplatesCatalog.parseTemplatesIndexXml(xmlText);
				if (builtinGroups && builtinGroups.length) {
					self.templateGroups = self.templateGroups.concat(builtinGroups);
					self.renderTemplatesList();
				}
			})
			.catch(function() {});
	};

	AnexWorkspaceController.prototype.buildTemplatesPane = function() {
		var self = this;
		var pane = this.panes.templates;
		var body = document.createElement('div');
		body.className = 'anex-pane-scroll';

		body.innerHTML = [
			'<div class="anex-helper-tip">' + tabIco('<polygon points="12 2 15 8.5 22 9.3 17 14 18.5 21 12 17.5 5.5 21 7 14 2 9.3 9 8.5" fill="currentColor" fill-opacity="0.22"/>', 14) + '<span>Hover to preview, click to load, or filter Student Study &amp; Most Used Tags.</span></div>',
			'<input type="text" class="anex-search-box" id="anex-tpl-search" placeholder="Search Study, DSA, OS, DBMS, Network, Cloud...">',
			'<div class="anex-filter-row" id="anex-tpl-cats">',
			'  <button type="button" class="anex-filter-pill active" data-tcat="all">' + tabIco('<rect x="3" y="3" width="7" height="7" rx="1.5" fill="currentColor" fill-opacity="0.2"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>', 11) + '<span>All</span></button>',
			'  <button type="button" class="anex-filter-pill" data-tcat="starred">' + tabIco('<polygon points="12 2 15 8.5 22 9.3 17 14 18.5 21 12 17.5 5.5 21 7 14 2 9.3 9 8.5" fill="currentColor" fill-opacity="0.28"/>', 11) + '<span>Starred</span></button>',
			'  <button type="button" class="anex-filter-pill" data-tcat="prompt">' + tabIco('<path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8z" fill="currentColor" fill-opacity="0.25"/>', 11) + '<span>From Text</span></button>',
			'  <button type="button" class="anex-filter-pill" data-tcat="study">' + tabIco('<path d="M22 10v6M2 10l10-5 10 5-10 5z" fill="currentColor" fill-opacity="0.2"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>', 11) + '<span>Student Study</span></button>',
			'  <button type="button" class="anex-filter-pill" data-tcat="net">' + tabIco('<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 11l7-4M8.5 13l7 4"/>', 11) + '<span>Network</span></button>',
			'  <button type="button" class="anex-filter-pill" data-tcat="cloud">' + tabIco('<path d="M17.5 19H7a4.5 4.5 0 0 1-.8-8.9A5.5 5.5 0 0 1 17 9.5a4 4 0 0 1 .5 9.5z" fill="currentColor" fill-opacity="0.18"/>', 11) + '<span>Cloud</span></button>',
			'  <button type="button" class="anex-filter-pill" data-tcat="biz">' + tabIco('<rect x="3" y="7" width="18" height="13" rx="2" fill="currentColor" fill-opacity="0.16"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>', 11) + '<span>Business</span></button>',
			'</div>',
			'<div class="anex-glass-card" id="anex-tpl-tags-card" style="padding:8px 9px;gap:6px;">',
			'  <div class="anex-sec-title"><span>Most Used Tags</span><span id="anex-tpl-study-badge" style="font-size:9.5px;color:#0284C7;text-transform:none;font-weight:700;">50+ Study Charts</span></div>',
			'  <div class="anex-filter-row" id="anex-tpl-popular-tags"></div>',
			'</div>',
			'<div style="display:flex;align-items:center;justify-content:space-between;font-size:10.5px;color:#64748B;">',
			'  <span id="anex-tpl-count">Loading templates...</span>',
			'  <button type="button" class="anex-filter-pill" id="anex-tpl-expand-all">' + tabIco('<polyline points="7 8 12 3 17 8"/><polyline points="7 16 12 21 17 16"/>', 11) + '<span>Expand All</span></button>',
			'</div>',
			'<div id="anex-tpl-list" style="display:flex;flex-direction:column;gap:8px;"></div>'
		].join('');

		pane.appendChild(body);
		this.tplBody = body;

		var popWrap = body.querySelector('#anex-tpl-popular-tags');
		var popTags = (global.AnexTemplatesCatalog && typeof global.AnexTemplatesCatalog.getPopularTags === 'function')
			? global.AnexTemplatesCatalog.getPopularTags()
			: [{ id: '', label: 'All Tags', query: '' }, { id: 'study', label: 'Study', query: 'study' }, { id: 'flowchart', label: 'Flowchart', query: 'flowchart' }, { id: 'network', label: 'Network', query: 'network' }, { id: 'cloud', label: 'Cloud', query: 'cloud' }, { id: 'dsa', label: 'DSA', query: 'dsa' }, { id: 'os', label: 'OS', query: 'os' }, { id: 'dbms', label: 'DBMS / SQL', query: 'dbms' }];
		popTags.forEach(function(tg, idx) {
			var btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'anex-filter-pill' + (idx === 0 ? ' active' : '');
			btn.setAttribute('data-poptag', tg.query);
			btn.style.height = '22px';
			btn.style.fontSize = '9.5px';
			btn.style.padding = '0 7px';
			btn.textContent = tg.label;
			btn.onclick = function() {
				self.templateTagQuery = tg.query;
				popWrap.querySelectorAll('[data-poptag]').forEach(function(b) { b.classList.toggle('active', b === btn); });
				self.renderTemplatesList();
			};
			popWrap.appendChild(btn);
		});

		body.querySelector('#anex-tpl-search').oninput = function(e) {
			self.templateQuery = e.target.value;
			self.renderTemplatesList();
		};
		body.querySelectorAll('[data-tcat]').forEach(function(btn) {
			btn.onclick = function() {
				self.templateCategory = btn.getAttribute('data-tcat');
				body.querySelectorAll('[data-tcat]').forEach(function(b) { b.classList.toggle('active', b === btn); });
				self.renderTemplatesList();
			};
		});
		body.querySelector('#anex-tpl-expand-all').onclick = function() {
			self.allExpandedTemplates = !self.allExpandedTemplates;
			self.templateGroups.forEach(function(g) { g.expanded = self.allExpandedTemplates; });
			var lblSpan = body.querySelector('#anex-tpl-expand-all span:last-child');
			if (lblSpan) lblSpan.textContent = self.allExpandedTemplates ? 'Collapse All' : 'Expand All';
			self.renderTemplatesList();
		};
	};

	AnexWorkspaceController.prototype.toggleFavoriteTemplate = function(key) {
		if (this.favTemplates.has(key)) this.favTemplates.delete(key);
		else this.favTemplates.add(key);
		try { localStorage.setItem(FAV_TEMPLATES_KEY, JSON.stringify(Array.from(this.favTemplates))); } catch (e) {}
		this.renderTemplatesList();
	};

	AnexWorkspaceController.prototype.renderTemplatesList = function() {
		if (!this.tplBody) return;
		var self = this;
		var listEl = this.tplBody.querySelector('#anex-tpl-list');
		var countEl = this.tplBody.querySelector('#anex-tpl-count');
		var studyBadge = this.tplBody.querySelector('#anex-tpl-study-badge');
		var q = String(this.templateQuery || '').trim().toLowerCase();
		var tagQ = String(this.templateTagQuery || '').trim().toLowerCase();
		var cat = this.templateCategory;

		listEl.innerHTML = '';
		var shown = 0;
		var studyCount = 0;

		var matchesCat = function(grp) {
			if (cat === 'all' || cat === 'starred') return true;
			var t = (grp.title + ' ' + grp.id + ' ' + grp.department).toLowerCase();
			if (cat === 'prompt') return /from text|prompt/.test(t);
			if (cat === 'study') return /student-study|academic|mind map|venn|uml|flowchart|software|engineering|educational|net-security/.test(t);
			if (cat === 'net') return /net|sec|soc|vlan|campus|cisco|topology/.test(t);
			if (cat === 'cloud') return /cloud|aws|azure|gcp|micro|dev|sys/.test(t);
			if (cat === 'biz') return /biz|business|org|dept|flow|chart|uml|er/.test(t);
			return true;
		};

		this.templateGroups.forEach(function(grp) {
			grp.items.forEach(function(it) {
				var hayAll = (it.label + ' ' + it.tag + ' ' + (it.keywords || '') + ' ' + grp.title).toLowerCase();
				if (hayAll.indexOf('study') !== -1 || /builtin-(maps|venn|uml|software|flowcharts|other|engineering)/.test(grp.id)) studyCount++;
			});
			if (!matchesCat(grp)) return;
			var items = grp.items.filter(function(it) {
				var fKey = it.file || it.label;
				if (cat === 'starred' && !self.favTemplates.has(fKey)) return false;
				var hay = (it.label + ' ' + it.tag + ' ' + (it.keywords || '') + ' ' + grp.title).toLowerCase();
				if (tagQ && hay.indexOf(tagQ) === -1) return false;
				if (q && hay.indexOf(q) === -1) return false;
				return true;
			});
			if (!items.length) return;
			shown += items.length;

			var box = document.createElement('div');
			box.className = 'anex-tpl-group';

			var isOpen = q.length > 0 || tagQ.length > 0 || grp.expanded || cat !== 'all';
			var hdr = document.createElement('button');
			hdr.type = 'button';
			hdr.className = 'anex-tpl-grp-hdr';
			hdr.innerHTML = '<span>' + escapeHtml(grp.title) + '</span><span style="font-size:10px;color:#64748B;">' + items.length + ' ' + (isOpen ? '&#9662;' : '&#9656;') + '</span>';
			hdr.onclick = function() { grp.expanded = !grp.expanded; self.renderTemplatesList(); };
			box.appendChild(hdr);

			if (isOpen) {
				items.forEach(function(it) {
					var wrap = document.createElement('div');
					wrap.className = 'anex-tpl-row-wrap';
					var fKey = it.file || it.label;
					var isStarred = self.favTemplates.has(fKey);

					var row = document.createElement('button');
					row.type = 'button';
					row.className = 'anex-tpl-row';
					row.innerHTML = '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + escapeHtml(it.label) + '</span><span class="anex-tpl-tag">' + escapeHtml(it.tag) + '</span>';
					row.onclick = function() { self.loadTemplateItem(it); };
					row.onmouseenter = function() {
						if (typeof self.hooks.showPreviewForItem === 'function') self.hooks.showPreviewForItem(it, wrap, grp.title);
					};

					var star = document.createElement('button');
					star.type = 'button';
					star.className = 'anex-tpl-star' + (isStarred ? ' starred' : '');
					star.innerHTML = isStarred ? '&#9733;' : '&#9734;';
					star.title = isStarred ? 'Remove favorite' : 'Favorite template';
					star.onclick = function(e) { e.stopPropagation(); self.toggleFavoriteTemplate(fKey); };

					wrap.appendChild(row);
					wrap.appendChild(star);
					box.appendChild(wrap);
				});
			}

			listEl.appendChild(box);
		});

		listEl.onmouseleave = function() {
			if (typeof self.hooks.hidePreviewCard === 'function') self.hooks.hidePreviewCard(false);
		};

		if (shown === 0) {
			listEl.innerHTML = '<div style="padding:18px 8px;text-align:center;font-size:11px;color:#64748B;">' + (cat === 'starred' ? 'No starred templates yet. Click ☆ next to any template.' : 'No matching templates found.') + '</div>';
		}
		if (studyBadge && studyCount > 0) studyBadge.textContent = studyCount + ' Study Ready';
		if (countEl) countEl.textContent = shown + ' templates ready';
	};

	AnexWorkspaceController.prototype.loadTemplateItem = function(it) {
		var self = this;
		if (typeof this.hooks.hidePreviewCard === 'function') this.hooks.hidePreviewCard(true);
		if (typeof this.hooks.handleTemplateSelect === 'function') {
			this.hooks.handleTemplateSelect(it);
			if (this.ui.__anexStudioMounted && typeof this.ui.__anexStudioMounted.saveToRecentHistory === 'function' && it && it.kind !== 'action' && it.kind !== 'studio-topo') {
				setTimeout(function() {
					try {
						var xml = global.mxUtils.getXml(self.ui.editor.getGraphXml());
						self.ui.__anexStudioMounted.saveToRecentHistory(it.label || 'Template', xml);
					} catch (e) {}
				}, 450);
			}
			return;
		}
		if (!it || !it.file) return;
		fetch(it.file + '?t=' + Date.now(), { cache: 'no-store' })
			.then(function(r) { return r.text(); })
			.then(function(xml) { self.openXmlDiagram(xml, it.label); })
			.catch(function() { self.showToast('Failed to load template: ' + it.label); });
	};

	AnexWorkspaceController.prototype.openXmlDiagram = function(xml, label) {
		if (!xml) return;
		if (this.ui.__anexStudioMounted && typeof this.ui.__anexStudioMounted.loadXmlString === 'function') {
			this.ui.__anexStudioMounted.loadXmlString(xml);
		} else {
			var doc = global.mxUtils.parseXml(xml);
			this.ui.editor.setGraphXml(doc.documentElement);
		}
		if (label && this.ui.editor && typeof this.ui.editor.setFilename === 'function') {
			this.ui.editor.setFilename(label + '.anexdraw');
		}
		if (this.ui.__anexStudioMounted && typeof this.ui.__anexStudioMounted.saveToRecentHistory === 'function') {
			this.ui.__anexStudioMounted.saveToRecentHistory(label || 'AnexDRAW Diagram', xml);
		}
		this.showToast('Loaded ' + (label || 'diagram'));
	};

	// --- 6. Recent Pane (Custom Named Snapshot + Local History + Cloud Projects) ---
	AnexWorkspaceController.prototype.buildRecentPane = function() {
		var self = this;
		var pane = this.panes.recent;
		var body = document.createElement('div');
		body.className = 'anex-pane-scroll';

		body.innerHTML = [
			'<div class="anex-helper-tip">' + tabIco('<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" fill="currentColor" fill-opacity="0.18"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>', 14) + '<span>Save named snapshots locally or manage cloud-shared diagrams.</span></div>',
			'<div class="anex-glass-card">',
			'  <div class="anex-sec-title"><span>Save Current Snapshot</span></div>',
			'  <div style="display:flex;gap:5px;">',
			'    <input type="text" class="anex-search-box" id="anex-recent-snap-name" placeholder="Diagram name..." style="flex:1;">',
			'    <button type="button" class="anex-action-btn primary" id="anex-recent-save-now">' + tabIco('<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>', 11) + '<span>Save</span></button>',
			'  </div>',
			'</div>',
			'<div style="display:flex;gap:6px;align-items:center;">',
			'  <input type="text" class="anex-search-box" id="anex-recent-search" placeholder="Search recent or cloud..." style="flex:1;">',
			'</div>',
			'<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">',
			'  <div class="anex-filter-row" id="anex-recent-filters">',
			'    <button type="button" class="anex-filter-pill active" data-rfilt="all">' + tabIco('<circle cx="12" cy="12" r="8"/><polyline points="12 8 12 12 15 14"/>', 11) + '<span>All</span></button>',
			'    <button type="button" class="anex-filter-pill" data-rfilt="local">' + tabIco('<rect x="3" y="4" width="18" height="12" rx="2" fill="currentColor" fill-opacity="0.16"/><line x1="8" y1="20" x2="16" y2="20"/>', 11) + '<span>Local</span></button>',
			'    <button type="button" class="anex-filter-pill" data-rfilt="cloud">' + tabIco('<path d="M17.5 19H7a4.5 4.5 0 0 1-.8-8.9A5.5 5.5 0 0 1 17 9.5a4 4 0 0 1 .5 9.5z" fill="currentColor" fill-opacity="0.18"/>', 11) + '<span>Cloud</span></button>',
			'  </div>',
			'  <button type="button" class="anex-filter-pill" id="anex-recent-clear-local" title="Clear local recent history">' + tabIco('<polyline points="3 6 5 6 21 6"/><path d="M8 6V4h8v2M19 6l-1 14H6L5 6"/>', 11) + '<span>Clear</span></button>',
			'</div>',
			'<div id="anex-recent-list" style="display:flex;flex-direction:column;gap:8px;"></div>'
		].join('');

		pane.appendChild(body);
		this.recentBody = body;

		body.querySelector('#anex-recent-search').oninput = function(e) {
			self.recentSearch = e.target.value;
			self.refreshRecentList();
		};
		body.querySelectorAll('[data-rfilt]').forEach(function(btn) {
			btn.onclick = function() {
				self.recentFilter = btn.getAttribute('data-rfilt');
				body.querySelectorAll('[data-rfilt]').forEach(function(b) { b.classList.toggle('active', b === btn); });
				self.refreshRecentList();
			};
		});
		body.querySelector('#anex-recent-save-now').onclick = function() {
			var xml = (self.ui.__anexStudioMounted && typeof self.ui.__anexStudioMounted.getXmlString === 'function')
				? self.ui.__anexStudioMounted.getXmlString()
				: global.mxUtils.getXml(self.ui.editor.getGraphXml());
			var nameInput = body.querySelector('#anex-recent-snap-name');
			var customTitle = nameInput && nameInput.value ? nameInput.value.trim() : '';
			var title = customTitle || (self.ui.getBaseFilename ? self.ui.getBaseFilename(false) : 'AnexDRAW Diagram') || 'AnexDRAW Diagram';
			if (self.ui.__anexStudioMounted) {
				self.ui.__anexStudioMounted.persistAutosaveNow();
				self.ui.__anexStudioMounted.saveToRecentHistory(title, xml);
			}
			if (nameInput) nameInput.value = '';
			self.refreshRecentList();
			self.showToast('Saved "' + title + '" to Recent');
		};
		body.querySelector('#anex-recent-clear-local').onclick = function() {
			try { localStorage.removeItem(RECENT_KEY); } catch (e) {}
			self.refreshRecentList();
			self.showToast('Cleared local history');
		};
	};

	AnexWorkspaceController.prototype.refreshRecentList = function() {
		if (!this.recentBody) return;
		var self = this;
		var listEl = this.recentBody.querySelector('#anex-recent-list');
		var q = String(this.recentSearch || '').trim().toLowerCase();
		var filt = this.recentFilter;

		var localCards = [];
		try {
			var autoRaw = localStorage.getItem(AUTOSAVE_KEY);
			if (autoRaw) {
				var autoObj = JSON.parse(autoRaw);
				if (autoObj && autoObj.xml) {
					localCards.push({ source: 'Autosave', title: autoObj.title || 'Autosave Recovery', sub: (autoObj.count || 0) + ' items • ' + formatTimeAgo(autoObj.updatedAt), xml: autoObj.xml });
				}
			}
			var recRaw = toSafeJsonList(RECENT_KEY);
			recRaw.forEach(function(r, idx) {
				if (r && r.xml) {
					localCards.push({ source: 'Local', idx: idx, title: r.title || 'Diagram', sub: formatTimeAgo(r.updatedAt), xml: r.xml });
				}
			});
		} catch (e) {}

		var renderAll = function(cloudItems) {
			listEl.innerHTML = '';
			var items = [];
			if (filt === 'all' || filt === 'local') items = items.concat(localCards);
			if (filt === 'all' || filt === 'cloud') {
				(cloudItems || []).forEach(function(c) {
					items.push({ source: 'Cloud', id: c.id, title: c.title || 'Cloud Diagram', sub: (c.author || 'Author') + ' • ' + (c.cellCount || 0) + ' cells', cloud: true });
				});
			}

			items = items.filter(function(it) {
				if (!q) return true;
				return (it.title + ' ' + it.sub + ' ' + it.source).toLowerCase().indexOf(q) !== -1;
			});

			if (!items.length) {
				listEl.innerHTML = '<div style="padding:18px 8px;text-align:center;font-size:11px;color:#64748B;">No saved or recent diagrams yet. Name your diagram above and click Save.</div>';
				return;
			}

			items.forEach(function(it) {
				var card = document.createElement('div');
				card.className = 'anex-recent-card';
				card.innerHTML = [
					'<div class="anex-recent-top">',
					'  <div class="anex-recent-title">' + escapeHtml(it.title) + '</div>',
					'  <span class="anex-recent-badge' + (it.cloud ? ' cloud' : '') + '">' + escapeHtml(it.source) + '</span>',
					'</div>',
					'<div class="anex-recent-sub">' + escapeHtml(it.sub) + '</div>'
				].join('');

				var acts = document.createElement('div');
				acts.className = 'anex-filter-row';

				var openBtn = document.createElement('button');
				openBtn.type = 'button';
				openBtn.className = 'anex-action-btn primary';
				openBtn.style.flex = '1';
				openBtn.textContent = 'Open';
				openBtn.onclick = function() {
					if (it.cloud) {
						fetch('/api/diagrams/' + encodeURIComponent(it.id))
							.then(function(r) { return r.json(); })
							.then(function(full) {
								if (full && full.xml) {
									if (self.ui.__anexStudioMounted) self.ui.__anexStudioMounted.currentShareId = full.id;
									window.history.replaceState(null, '', '/?diagram=' + encodeURIComponent(full.id));
									self.openXmlDiagram(full.xml, full.title);
								}
							})
							.catch(function() { self.showToast('Failed to open cloud diagram'); });
					} else {
						self.openXmlDiagram(it.xml, it.title);
					}
				};
				acts.appendChild(openBtn);

				if (!it.cloud && it.xml) {
					var dlBtn = document.createElement('button');
					dlBtn.type = 'button';
					dlBtn.className = 'anex-action-btn';
					dlBtn.textContent = 'Download';
					dlBtn.onclick = function() {
						var blob = new Blob([it.xml], { type: 'application/xml;charset=utf-8' });
						var u = URL.createObjectURL(blob);
						var a = document.createElement('a');
						a.href = u;
						a.download = (it.title || 'diagram').replace(/[^a-z0-9-_]+/gi, '_') + '.anexdraw';
						document.body.appendChild(a);
						a.click();
						document.body.removeChild(a);
						setTimeout(function() { URL.revokeObjectURL(u); }, 800);
					};
					acts.appendChild(dlBtn);
				}

				if (it.cloud) {
					var copyBtn = document.createElement('button');
					copyBtn.type = 'button';
					copyBtn.className = 'anex-action-btn';
					copyBtn.textContent = 'Copy Link';
					copyBtn.onclick = function() {
						var url = window.location.origin + '/?diagram=' + encodeURIComponent(it.id);
						if (navigator.clipboard && navigator.clipboard.writeText) {
							navigator.clipboard.writeText(url).then(function() { self.showToast('Copied share URL'); });
						}
					};
					acts.appendChild(copyBtn);

					var delBtn = document.createElement('button');
					delBtn.type = 'button';
					delBtn.className = 'anex-action-btn';
					delBtn.textContent = 'Del';
					delBtn.onclick = function() {
						fetch('/api/diagrams/' + encodeURIComponent(it.id), { method: 'DELETE' })
							.then(function() { self.refreshRecentList(); });
					};
					acts.appendChild(delBtn);
				}

				card.appendChild(acts);
				listEl.appendChild(card);
			});
		};

		if (filt === 'local') renderAll([]);
		else {
			fetch('/api/diagrams')
				.then(function(r) { return r.ok ? r.json() : { diagrams: [] }; })
				.then(function(data) { renderAll((data && data.diagrams) || []); })
				.catch(function() { renderAll([]); });
		}
	};

	// --- 7. Upload Pane (Dropzone + URL/SVG Import + Brand Badges + Gallery) ---
	AnexWorkspaceController.prototype.saveUploads = function() {
		try {
			localStorage.setItem(UPLOADS_KEY, JSON.stringify(this.uploads.slice(0, 12)));
		} catch (e) {
			for (var trim = Math.min(4, this.uploads.length); trim >= 1; trim--) {
				try {
					localStorage.setItem(UPLOADS_KEY, JSON.stringify(this.uploads.slice(0, trim)));
					return;
				} catch (err) {}
			}
		}
	};

	AnexWorkspaceController.prototype.buildUploadPane = function() {
		var self = this;
		var pane = this.panes.upload;
		var body = document.createElement('div');
		body.className = 'anex-pane-scroll';

		body.innerHTML = [
			'<div class="anex-upload-drop" id="anex-upload-drop">',
			'  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v3a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-3" fill="#0EA5E9" fill-opacity="0.16"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
			'  <div style="font-size:12px;font-weight:700;">Upload from Computer</div>',
			'  <div style="font-size:10px;color:#64748B;">PNG, JPG, SVG, WebP, .anexdraw (or .md / .txt for System Design)</div>',
			'  <button type="button" class="anex-action-btn primary" id="anex-upload-choose">' + tabIco('<path d="M12 4v12M7 9l5-5 5 5"/>', 11) + '<span>Choose Local Files</span></button>',
			'  <input type="file" id="anex-upload-input" multiple accept="image/*,.svg,.anexdraw,.drawio,.xml,.md,.markdown,.txt" style="display:none;">',
			'</div>',
			'<div class="anex-glass-card">',
			'  <div class="anex-sec-title"><span>Default Icons &amp; Badges</span><label style="font-size:9.5px;color:#475569;text-transform:none;font-weight:600;display:flex;align-items:center;gap:4px;"><input type="checkbox" id="anex-upload-framed">Framed</label></div>',
			'  <div class="anex-upload-grid" id="anex-brand-assets"></div>',
			'</div>',
			'<div class="anex-glass-card">',
			'  <div class="anex-sec-title"><span>Paste Image URL or &lt;svg&gt;</span></div>',
			'  <div style="display:flex;gap:5px;">',
			'    <input type="text" class="anex-search-box" id="anex-upload-url-in" placeholder="https://... or <svg>..." style="flex:1;">',
			'    <button type="button" class="anex-action-btn primary" id="anex-upload-url-add">Add</button>',
			'  </div>',
			'</div>',
			'<div class="anex-filter-row" id="anex-upload-filters">',
			'  <button type="button" class="anex-filter-pill active" data-ufilt="all">' + tabIco('<rect x="3" y="3" width="7" height="7" rx="1.5" fill="currentColor" fill-opacity="0.2"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>', 11) + '<span>All</span></button>',
			'  <button type="button" class="anex-filter-pill" data-ufilt="image">' + tabIco('<rect x="3" y="4" width="18" height="16" rx="2" fill="currentColor" fill-opacity="0.16"/><circle cx="8.5" cy="9.5" r="1.5" fill="currentColor"/><path d="M21 15l-5-5-11 10"/>', 11) + '<span>Images</span></button>',
			'  <button type="button" class="anex-filter-pill" data-ufilt="diagram">' + tabIco('<rect x="3" y="5" width="7" height="5" rx="1.2" fill="currentColor" fill-opacity="0.18"/><rect x="14" y="14" width="7" height="5" rx="1.2" fill="currentColor" fill-opacity="0.18"/><path d="M10 7.5h4v9h-4"/>', 11) + '<span>Diagrams</span></button>',
			'  <button type="button" class="anex-filter-pill" id="anex-upload-open-dlg" title="Open Draw.io Device picker">' + tabIco('<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="currentColor" fill-opacity="0.18"/>', 11) + '<span>Open File...</span></button>',
			'</div>',
			'<div id="anex-upload-list" class="anex-upload-grid"></div>'
		].join('');

		pane.appendChild(body);
		this.uploadBody = body;

		var brandBox = body.querySelector('#anex-brand-assets');
		BRAND_BADGES.forEach(function(b) {
			var card = document.createElement('div');
			card.className = 'anex-upload-thumb';
			var src = b.url || ('data:image/svg+xml,' + encodeURIComponent(b.svg));
			card.innerHTML = '<img src="' + src + '" alt="' + escapeHtml(b.name) + '" style="height:46px;"><div class="anex-upload-meta"><span class="anex-upload-name">' + escapeHtml(b.name) + '</span><span>Add</span></div>';
			card.onclick = function() {
				self.insertUploadedImage({
					kind: 'image',
					name: b.name,
					mime: b.svg ? 'image/svg+xml' : 'image/png',
					dataUrl: b.svg ? ('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(b.svg)) : src,
					width: b.w,
					height: b.h
				});
			};
			brandBox.appendChild(card);
		});

		body.querySelector('#anex-upload-framed').onchange = function(e) {
			self.uploadFramed = Boolean(e.target.checked);
		};

		body.querySelector('#anex-upload-url-add').onclick = function() {
			var inp = body.querySelector('#anex-upload-url-in');
			var val = (inp.value || '').trim();
			if (!val) return;
			if (/^<svg/i.test(val)) {
				var dataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(val);
				var entry = { kind: 'image', name: 'Custom SVG', mime: 'image/svg+xml', dataUrl: dataUrl, origDataUrl: dataUrl, width: 140, height: 140, addedAt: new Date().toISOString() };
				self.uploads.unshift(entry);
				self.saveUploads();
				self.renderUploadsGrid();
				var insertedSvgCell = self.insertUploadedImage(entry);
				self.openImageInStudio(entry, 0, { targetCell: insertedSvgCell });
				inp.value = '';
			} else {
				var entryUrl = { kind: 'image', name: 'Web Image', mime: 'image/png', dataUrl: val, origDataUrl: val, width: 180, height: 140, addedAt: new Date().toISOString() };
				var insertedUrlCell = self.insertUploadedImage(entryUrl);
				self.openImageInStudio(entryUrl, -1, { targetCell: insertedUrlCell });
				inp.value = '';
			}
		};

		var dropEl = body.querySelector('#anex-upload-drop');
		var fileIn = body.querySelector('#anex-upload-input');
		body.querySelector('#anex-upload-choose').onclick = function(e) { e.stopPropagation(); fileIn.click(); };
		dropEl.onclick = function() { fileIn.click(); };
		fileIn.onchange = function(e) {
			if (e.target.files && e.target.files.length) {
				self.handleUploadedFiles(e.target.files);
				fileIn.value = '';
			}
		};

		dropEl.ondragover = function(e) { e.preventDefault(); dropEl.classList.add('dragover'); };
		dropEl.ondragleave = function() { dropEl.classList.remove('dragover'); };
		dropEl.ondrop = function(e) {
			e.preventDefault();
			dropEl.classList.remove('dragover');
			if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
				self.handleUploadedFiles(e.dataTransfer.files);
			}
		};

		body.querySelectorAll('[data-ufilt]').forEach(function(btn) {
			btn.onclick = function() {
				self.uploadFilter = btn.getAttribute('data-ufilt');
				body.querySelectorAll('[data-ufilt]').forEach(function(b) { b.classList.toggle('active', b === btn); });
				self.renderUploadsGrid();
			};
		});

		body.querySelector('#anex-upload-open-dlg').onclick = function() {
			var openAct = self.ui.actions && self.ui.actions.get('open');
			if (openAct && typeof openAct.funct === 'function') openAct.funct();
		};

		this.renderUploadsGrid();
	};

	AnexWorkspaceController.prototype.handleUploadedFiles = function(fileList) {
		var self = this;
		var docFiles = [];
		Array.from(fileList).forEach(function(file) {
			var name = file.name || 'asset';
			var lower = name.toLowerCase();
			var isDoc = /\.(md|markdown|txt|log)$/i.test(lower);
			var isDiagram = /\.(anexdraw|drawio|xml)$/i.test(lower);
			var isImage = /^image\//i.test(file.type) || /\.(png|jpe?g|gif|webp|svg)$/i.test(lower);

			if (isDoc) {
				docFiles.push(file);
			} else if (isDiagram) {
				var readerTxt = new FileReader();
				readerTxt.onload = function() {
					var xml = String(readerTxt.result || '');
					self.uploads.unshift({ kind: 'diagram', name: name, xml: xml, addedAt: new Date().toISOString() });
					self.saveUploads();
					self.renderUploadsGrid();
					self.openXmlDiagram(xml, name.replace(/\.(anexdraw|drawio|xml)$/i, ''));
				};
				readerTxt.readAsText(file);
			} else if (isImage) {
				var readerUrl = new FileReader();
				readerUrl.onload = function() {
					var dataUrl = String(readerUrl.result || '');
					var mime = file.type || (lower.endsWith('.svg') ? 'image/svg+xml' : 'image/png');
					var img = new Image();
					img.onload = function() {
						var w = img.naturalWidth || 200;
						var h = img.naturalHeight || 140;
						var maxDim = 220;
						if (w > maxDim || h > maxDim) {
							var ratio = maxDim / Math.max(w, h);
							w = Math.round(w * ratio);
							h = Math.round(h * ratio);
						}
						var entry = { kind: 'image', name: name, mime: mime, dataUrl: dataUrl, origDataUrl: dataUrl, width: w, height: h, addedAt: new Date().toISOString() };
						self.uploads.unshift(entry);
						self.saveUploads();
						self.renderUploadsGrid();
						var insertedCell = self.insertUploadedImage(entry);
						self.openImageInStudio(entry, 0, { targetCell: insertedCell });
					};
					img.src = dataUrl;
				};
				readerUrl.readAsDataURL(file);
			} else {
				self.showToast('Unsupported file: ' + name);
			}
		});
		if (docFiles.length) {
			this.openTab('create');
			this.handleCreateProjectFiles(docFiles);
		}
	};

	AnexWorkspaceController.prototype.insertUploadedImage = function(entry) {
		var g = this.graph;
		var pt = this.getViewportCenter(entry.width, entry.height);
		var src = entry.dataUrl;
		var semi = src.indexOf(';');
		if (semi > 0 && src.indexOf(',') > semi) {
			src = src.substring(0, semi) + src.substring(src.indexOf(',', semi + 1));
		}

		var insertedCell = null;
		if (!this.uploadFramed && typeof this.ui.importFile === 'function' && /^data:/i.test(entry.dataUrl)) {
			var cells = this.ui.importFile(entry.dataUrl, entry.mime || 'image/png', pt.x, pt.y, entry.width, entry.height, entry.name, null, null, true);
			if (cells && cells.length) {
				g.setSelectionCells(cells);
				insertedCell = cells[0];
			}
		} else {
			var frameExtra = this.uploadFramed ? 'fillColor=#FFFFFF;strokeColor=#0284C7;strokeWidth=2;rounded=1;shadow=1;' : '';
			var cell = g.insertVertex(g.getDefaultParent(), null, '', pt.x, pt.y, entry.width, entry.height, 'shape=image;verticalLabelPosition=bottom;labelBackgroundColor=default;verticalAlign=top;aspect=fixed;imageAspect=0;' + frameExtra + 'image=' + src + ';');
			if (cell) {
				g.setSelectionCell(cell);
				insertedCell = cell;
			}
		}
		this.showToast('Inserted ' + entry.name);
		return insertedCell;
	};

	AnexWorkspaceController.prototype.renderUploadsGrid = function() {
		if (!this.uploadBody) return;
		var self = this;
		var grid = this.uploadBody.querySelector('#anex-upload-list');
		var items = this.uploads
			.map(function(u, idx) { return { u: u, idx: idx }; })
			.filter(function(pair) { return self.uploadFilter === 'all' || pair.u.kind === self.uploadFilter; });

		grid.innerHTML = '';
		if (!items.length) {
			grid.innerHTML = '<div style="grid-column:span 2;padding:12px 8px;text-align:center;font-size:11px;color:#64748B;">Uploaded images &amp; .anexdraw files appear here for instant 1-click reuse.</div>';
			return;
		}

		items.forEach(function(pair) {
			var item = pair.u;
			var card = document.createElement('div');
			card.className = 'anex-upload-thumb';
			card.title = item.kind === 'image' ? ('Click to insert ' + item.name) : ('Click to open ' + item.name);
			if (item.kind === 'image') {
				card.innerHTML = '<img src="' + item.dataUrl + '" alt="' + escapeHtml(item.name) + '"><div class="anex-upload-meta"><span class="anex-upload-name">' + escapeHtml(item.name) + '</span><span>Edit</span></div>';
				card.onclick = function() {
					var c = self.insertUploadedImage(item);
					self.openImageInStudio(item, pair.idx, { targetCell: c });
				};
				var insBtn = document.createElement('button');
				insBtn.type = 'button';
				insBtn.className = 'anex-thumb-ins';
				insBtn.textContent = '+ Canvas';
				insBtn.title = 'Insert directly onto canvas';
				insBtn.onclick = function(e) {
					e.stopPropagation();
					self.insertUploadedImage(item);
				};
				card.appendChild(insBtn);
			} else {
				card.innerHTML = '<div style="height:62px;display:flex;align-items:center;justify-content:center;border-radius:7px;background:linear-gradient(135deg,#EFF6FF,#EDE9FE);color:#2563EB;font-weight:700;font-size:11px;">.anexdraw</div><div class="anex-upload-meta"><span class="anex-upload-name">' + escapeHtml(item.name) + '</span><span>XML</span></div>';
				card.onclick = function() { self.openXmlDiagram(item.xml, item.name); };
			}
			var del = document.createElement('button');
			del.type = 'button';
			del.className = 'anex-thumb-del';
			del.innerHTML = '&times;';
			del.title = 'Remove';
			del.onclick = function(e) {
				e.stopPropagation();
				self.uploads.splice(pair.idx, 1);
				self.saveUploads();
				self.renderUploadsGrid();
			};
			card.appendChild(del);
			grid.appendChild(card);
		});
	};

	// --- Left Image Studio & Client-Side Smart Background Removal Engine ---
	function detectDominantBorderColor(data, w, h) {
		var buckets = Object.create(null);
		var samples = 0;
		var sampleAt = function(x, y) {
			var i = (y * w + x) * 4;
			if (data[i + 3] < 40) return;
			var key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
			var b = buckets[key];
			if (!b) buckets[key] = b = { count: 0, r: 0, g: 0, b: 0 };
			b.count++;
			b.r += data[i];
			b.g += data[i + 1];
			b.b += data[i + 2];
			samples++;
		};
		var stepX = Math.max(1, Math.floor(w / 32));
		var stepY = Math.max(1, Math.floor(h / 32));
		for (var x = 0; x < w; x += stepX) { sampleAt(x, 0); sampleAt(x, h - 1); }
		for (var y = 0; y < h; y += stepY) { sampleAt(0, y); sampleAt(w - 1, y); }
		if (!samples) return { r: 255, g: 255, b: 255 };
		var best = null;
		Object.keys(buckets).forEach(function(k) {
			if (!best || buckets[k].count > best.count) best = buckets[k];
		});
		return {
			r: Math.round(best.r / best.count),
			g: Math.round(best.g / best.count),
			b: Math.round(best.b / best.count)
		};
	}

	function rgbDistPerceptual(data, idx4, bg) {
		var dr = data[idx4] - bg.r;
		var dg = data[idx4 + 1] - bg.g;
		var db = data[idx4 + 2] - bg.b;
		return Math.sqrt(0.30 * dr * dr + 0.59 * dg * dg + 0.11 * db * db);
	}

	function applyCleanBackgroundRemoval(imgData, w, h, opts) {
		var data = imgData.data;
		var bg = opts.pickedRgb || detectDominantBorderColor(data, w, h);
		var tol = Math.max(4, Number(opts.tolerance) || 34);
		var soft = Math.max(1, Number(opts.softness) || 14);
		var maxDist = tol + soft;
		var total = w * h;
		var maskRemoved = new Uint8Array(total);

		var applyAlphaAndDefringe = function(pIdx, dist, forceHard) {
			var idx4 = pIdx * 4;
			var origA = data[idx4 + 3];
			if (origA === 0) {
				maskRemoved[pIdx] = 1;
				return;
			}
			if (dist <= tol || forceHard) {
				data[idx4 + 3] = 0;
				maskRemoved[pIdx] = 1;
				return;
			}
			if (dist < maxDist) {
				var t = (dist - tol) / soft;
				var smooth = t * t * (3 - 2 * t);
				var nextA = Math.round(origA * smooth);
				data[idx4 + 3] = nextA;
				if (nextA < 16) maskRemoved[pIdx] = 1;
				// Foreground edge color decontamination so no white/dark fringe remains
				var aNorm = Math.max(0.22, smooth);
				for (var c = 0; c < 3; c++) {
					var bgCh = c === 0 ? bg.r : (c === 1 ? bg.g : bg.b);
					var fgVal = (data[idx4 + c] - (1 - smooth) * bgCh) / aNorm;
					data[idx4 + c] = Math.max(0, Math.min(255, Math.round(fgVal)));
				}
			}
		};

		if (opts.bgMode === 'global') {
			for (var p = 0; p < total; p++) {
				var d = rgbDistPerceptual(data, p * 4, bg);
				if (d <= maxDist) applyAlphaAndDefringe(p, d, false);
			}
		} else {
			var visited = new Uint8Array(total);
			var queue = new Int32Array(total);
			var head = 0, tail = 0;
			var trySeed = function(x, y) {
				var pIdx = y * w + x;
				if (visited[pIdx]) return;
				var idx4 = pIdx * 4;
				var a = data[idx4 + 3];
				if (a < 28 || rgbDistPerceptual(data, idx4, bg) <= maxDist) {
					visited[pIdx] = 1;
					queue[tail++] = pIdx;
				}
			};
			for (var bx = 0; bx < w; bx++) { trySeed(bx, 0); trySeed(bx, h - 1); }
			for (var by = 0; by < h; by++) { trySeed(0, by); trySeed(w - 1, by); }

			while (head < tail) {
				var cur = queue[head++];
				var idx4 = cur * 4;
				var aCur = data[idx4 + 3];
				var dCur = aCur < 28 ? 0 : rgbDistPerceptual(data, idx4, bg);
				applyAlphaAndDefringe(cur, dCur, aCur < 28);
				if (dCur > tol + soft * 0.45 && aCur >= 28) continue;

				var cx = cur % w;
				var cy = (cur - cx) / w;
				if (cx > 0) { var l = cur - 1; if (!visited[l] && (data[l * 4 + 3] < 28 || rgbDistPerceptual(data, l * 4, bg) <= maxDist)) { visited[l] = 1; queue[tail++] = l; } }
				if (cx < w - 1) { var r = cur + 1; if (!visited[r] && (data[r * 4 + 3] < 28 || rgbDistPerceptual(data, r * 4, bg) <= maxDist)) { visited[r] = 1; queue[tail++] = r; } }
				if (cy > 0) { var u = cur - w; if (!visited[u] && (data[u * 4 + 3] < 28 || rgbDistPerceptual(data, u * 4, bg) <= maxDist)) { visited[u] = 1; queue[tail++] = u; } }
				if (cy < h - 1) { var dn = cur + w; if (!visited[dn] && (data[dn * 4 + 3] < 28 || rgbDistPerceptual(data, dn * 4, bg) <= maxDist)) { visited[dn] = 1; queue[tail++] = dn; } }
			}

			if (opts.innerHoles) {
				var holeMax = tol * 0.78 + soft * 0.5;
				for (var ip = 0; ip < total; ip++) {
					if (visited[ip]) continue;
					var dHole = rgbDistPerceptual(data, ip * 4, bg);
					if (dHole <= holeMax) applyAlphaAndDefringe(ip, dHole, dHole <= tol * 0.72);
				}
			}
		}

		if (opts.antiHalo) {
			var haloCut = tol + soft * 1.45;
			for (var y = 1; y < h - 1; y++) {
				for (var x = 1; x < w - 1; x++) {
					var pos = y * w + x;
					var p4 = pos * 4;
					if (data[p4 + 3] < 40) continue;
					var touchesCleared = maskRemoved[pos - 1] || maskRemoved[pos + 1] || maskRemoved[pos - w] || maskRemoved[pos + w];
					if (touchesCleared) {
						var edgeDist = rgbDistPerceptual(data, p4, bg);
						if (edgeDist < haloCut) {
							var keepRatio = Math.max(0.28, (edgeDist - tol * 0.5) / Math.max(1, haloCut));
							data[p4 + 3] = Math.round(data[p4 + 3] * keepRatio);
							for (var ch = 0; ch < 3; ch++) {
								var bCh = ch === 0 ? bg.r : (ch === 1 ? bg.g : bg.b);
								data[p4 + ch] = Math.max(0, Math.min(255, Math.round((data[p4 + ch] - (1 - keepRatio) * bCh) / Math.max(0.35, keepRatio))));
							}
						}
					}
				}
			}
		}
		return bg;
	}

	function trimTransparentCanvas(canvas) {
		var w = canvas.width;
		var h = canvas.height;
		if (w <= 2 || h <= 2) return canvas;
		var ctx = canvas.getContext('2d');
		var d = ctx.getImageData(0, 0, w, h).data;
		var minX = w, minY = h, maxX = -1, maxY = -1;
		for (var y = 0; y < h; y++) {
			for (var x = 0; x < w; x++) {
				if (d[(y * w + x) * 4 + 3] > 8) {
					if (x < minX) minX = x;
					if (x > maxX) maxX = x;
					if (y < minY) minY = y;
					if (y > maxY) maxY = y;
				}
			}
		}
		if (maxX < minX || maxY < minY) return canvas;
		var pad = 4;
		minX = Math.max(0, minX - pad);
		minY = Math.max(0, minY - pad);
		maxX = Math.min(w - 1, maxX + pad);
		maxY = Math.min(h - 1, maxY + pad);
		var tw = maxX - minX + 1;
		var th = maxY - minY + 1;
		if (tw >= w - 2 && th >= h - 2) return canvas;
		var out = document.createElement('canvas');
		out.width = tw;
		out.height = th;
		out.getContext('2d').drawImage(canvas, minX, minY, tw, th, 0, 0, tw, th);
		return out;
	}

	function extractDominantColors(canvas, maxColors) {
		var w = canvas.width, h = canvas.height;
		var ctx = canvas.getContext('2d');
		var data = ctx.getImageData(0, 0, w, h).data;
		var stride = Math.max(1, Math.floor((w * h) / 2200));
		var buckets = Object.create(null);
		for (var i = 0; i < w * h; i += stride) {
			var idx = i * 4;
			if (data[idx + 3] < 160) continue;
			var r = data[idx], g = data[idx + 1], b = data[idx + 2];
			var key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
			var entry = buckets[key];
			if (!entry) buckets[key] = entry = { c: 0, r: 0, g: 0, b: 0 };
			entry.c++;
			entry.r += r;
			entry.g += g;
			entry.b += b;
		}
		var list = Object.keys(buckets).map(function(k) {
			var b = buckets[k];
			return { c: b.c, r: Math.round(b.r / b.c), g: Math.round(b.g / b.c), b: Math.round(b.b / b.c) };
		}).sort(function(a, b) { return b.c - a.c; });

		var picked = [];
		for (var j = 0; j < list.length && picked.length < (maxColors || 5); j++) {
			var cur = list[j];
			var far = picked.every(function(p) {
				return Math.abs(p.r - cur.r) + Math.abs(p.g - cur.g) + Math.abs(p.b - cur.b) > 72;
			});
			if (far) {
				var toHex = function(n) { return ('0' + Math.max(0, Math.min(255, n)).toString(16)).slice(-2); };
				picked.push({ r: cur.r, g: cur.g, b: cur.b, hex: ('#' + toHex(cur.r) + toHex(cur.g) + toHex(cur.b)).toUpperCase() });
			}
		}
		return picked;
	}

	AnexWorkspaceController.prototype.bindImageStudioControls = function(body) {
		var self = this;
		var schedule = function() {
			if (!self.studioImg) return;
			if (self.studioRenderRaf) cancelAnimationFrame(self.studioRenderRaf);
			self.studioRenderRaf = requestAnimationFrame(function() {
				self.renderImageStudioPreview();
			});
		};

		var studioUi = this.editQuickWrap;
		if (studioUi) {
			var closeEl = studioUi.querySelector('#anex-img-studio-close');
			if (closeEl) closeEl.onclick = function() {
				var box = studioUi.querySelector('#anex-img-studio');
				if (box) box.style.display = 'none';
			};
		}

		var stage = body.querySelector('#anex-img-stage');
		var previewCanvas = body.querySelector('#anex-img-preview-canvas');
		stage.onclick = function(e) {
			if (!self.studioImg || !previewCanvas.width || !previewCanvas.height) return;
			var rect = previewCanvas.getBoundingClientRect();
			if (!rect.width || !rect.height) return;
			var px = Math.max(0, Math.min(previewCanvas.width - 1, Math.round((e.clientX - rect.left) * previewCanvas.width / rect.width)));
			var py = Math.max(0, Math.min(previewCanvas.height - 1, Math.round((e.clientY - rect.top) * previewCanvas.height / rect.height)));
			var sample = self.renderSourceRotatedCanvas(previewCanvas.width, previewCanvas.height);
			if (!sample) return;
			var p = sample.getContext('2d').getImageData(px, py, 1, 1).data;
			if (p[3] < 20) return;
			self.studioImg.pickedRgb = { r: p[0], g: p[1], b: p[2] };
			self.studioImg.removeBg = true;
			body.querySelectorAll('[data-bgpreset]').forEach(function(b) { b.classList.remove('active'); });
			self.syncImageStudioUI();
			schedule();
			self.showToast('Picked background color RGB(' + p[0] + ',' + p[1] + ',' + p[2] + ')');
		};

		body.querySelector('#anex-img-bg-btn').onclick = function() {
			if (!self.studioImg) return;
			self.studioImg.removeBg = !self.studioImg.removeBg;
			self.syncImageStudioUI();
			schedule();
		};
		body.querySelectorAll('[data-bgpreset]').forEach(function(btn) {
			btn.onclick = function() {
				if (!self.studioImg) return;
				var p = btn.getAttribute('data-bgpreset');
				self.studioImg.removeBg = true;
				if (p === 'white') { self.studioImg.pickedRgb = { r: 255, g: 255, b: 255 }; self.studioImg.tolerance = 36; }
				else if (p === 'dark') { self.studioImg.pickedRgb = { r: 12, g: 16, b: 24 }; self.studioImg.tolerance = 42; }
				else { self.studioImg.pickedRgb = null; self.studioImg.tolerance = 34; }
				body.querySelectorAll('[data-bgpreset]').forEach(function(b) { b.classList.toggle('active', b === btn); });
				self.syncImageStudioUI();
				schedule();
			};
		});
		body.querySelectorAll('[data-bgmode]').forEach(function(btn) {
			btn.onclick = function() {
				if (!self.studioImg) return;
				self.studioImg.bgMode = btn.getAttribute('data-bgmode');
				self.studioImg.removeBg = true;
				self.syncImageStudioUI();
				schedule();
			};
		});

		var bindRange = function(id, key, lblId, suffix, enablesBg) {
			var el = body.querySelector(id);
			if (!el) return;
			el.oninput = function() {
				if (!self.studioImg) return;
				self.studioImg[key] = parseInt(el.value, 10) || 0;
				if (enablesBg) self.studioImg.removeBg = true;
				var lbl = body.querySelector(lblId);
				if (lbl) lbl.textContent = self.studioImg[key] + (suffix || '');
				schedule();
			};
		};
		bindRange('#anex-img-tol', 'tolerance', '#anex-img-tol-v', '', true);
		bindRange('#anex-img-soft', 'softness', '#anex-img-soft-v', '', true);
		bindRange('#anex-img-rot', 'rotateDeg', '#anex-img-rot-v', '°', false);
		bindRange('#anex-img-bri', 'brightness', '#anex-img-bri-v', '', false);
		bindRange('#anex-img-con', 'contrast', '#anex-img-con-v', '', false);
		bindRange('#anex-img-sat', 'saturation', '#anex-img-sat-v', '', false);
		bindRange('#anex-img-opa', 'opacity', '#anex-img-opa-v', '%', false);

		[['#anex-img-holes', 'innerHoles'], ['#anex-img-halo', 'antiHalo'], ['#anex-img-trim', 'autoTrim']].forEach(function(pair) {
			var chk = body.querySelector(pair[0]);
			if (chk) chk.onchange = function() {
				if (!self.studioImg) return;
				self.studioImg[pair[1]] = Boolean(chk.checked);
				schedule();
			};
		});

		var addRot = function(delta) {
			if (!self.studioImg) return;
			var next = ((self.studioImg.rotateDeg + delta + 180) % 360) - 180;
			if (next < -180) next += 360;
			self.studioImg.rotateDeg = next;
			self.syncImageStudioUI();
			schedule();
		};
		body.querySelector('#anex-img-rotl').onclick = function() { addRot(-90); };
		body.querySelector('#anex-img-rotr').onclick = function() { addRot(90); };
		body.querySelector('#anex-img-rot180').onclick = function() { addRot(180); };
		body.querySelector('#anex-img-rot-reset').onclick = function() {
			if (!self.studioImg) return;
			self.studioImg.rotateDeg = 0;
			self.syncImageStudioUI();
			schedule();
		};
		body.querySelector('#anex-img-fliph').onclick = function() {
			if (!self.studioImg) return;
			self.studioImg.flipH = !self.studioImg.flipH;
			self.syncImageStudioUI();
			schedule();
		};
		body.querySelector('#anex-img-flipv').onclick = function() {
			if (!self.studioImg) return;
			self.studioImg.flipV = !self.studioImg.flipV;
			self.syncImageStudioUI();
			schedule();
		};

		body.querySelectorAll('[data-mask]').forEach(function(btn) {
			btn.onclick = function() {
				if (!self.studioImg) return;
				self.studioImg.shapeMask = btn.getAttribute('data-mask');
				self.syncImageStudioUI();
				schedule();
			};
		});
		body.querySelectorAll('[data-ipreset]').forEach(function(btn) {
			btn.onclick = function() {
				if (!self.studioImg) return;
				var p = btn.getAttribute('data-ipreset');
				self.studioImg.filterPreset = p;
				if (p === 'none') { self.studioImg.brightness = 0; self.studioImg.contrast = 0; self.studioImg.saturation = 0; }
				else if (p === 'crisp') { self.studioImg.brightness = 8; self.studioImg.contrast = 26; self.studioImg.saturation = 10; }
				else if (p === 'vibrant') { self.studioImg.brightness = 4; self.studioImg.contrast = 14; self.studioImg.saturation = 45; }
				else if (p === 'bw') { self.studioImg.brightness = 6; self.studioImg.contrast = 32; self.studioImg.saturation = -100; }
				else if (p === 'blueprint') { self.studioImg.brightness = 5; self.studioImg.contrast = 20; self.studioImg.saturation = -35; }
				self.syncImageStudioUI();
				schedule();
			};
		});

		body.querySelector('#anex-img-reset').onclick = function() {
			if (!self.studioImg) return;
			self.studioImg.removeBg = false;
			self.studioImg.pickedRgb = null;
			self.studioImg.rotateDeg = 0;
			self.studioImg.flipH = false;
			self.studioImg.flipV = false;
			self.studioImg.brightness = 0;
			self.studioImg.contrast = 0;
			self.studioImg.saturation = 0;
			self.studioImg.opacity = 100;
			self.studioImg.shapeMask = 'rect';
			self.studioImg.filterPreset = 'none';
			self.syncImageStudioUI();
			schedule();
			self.showToast('Restored original image');
		};

		body.querySelector('#anex-img-apply-canvas').onclick = function() {
			self.applyStudioImageToCanvas(true);
		};
		body.querySelector('#anex-img-save-lib').onclick = function() {
			var res = self.processStudioImage(1200);
			if (!res) return;
			var cleanName = (self.studioImg.name || 'image').replace(/\.(png|jpe?g|webp|svg)$/i, '') + (self.studioImg.removeBg ? '-nobg.png' : '-edited.png');
			var scaleRatio = 210 / Math.max(res.width, res.height, 1);
			var entry = {
				kind: 'image',
				name: cleanName,
				mime: 'image/png',
				dataUrl: res.dataUrl,
				origDataUrl: self.studioImg.origDataUrl,
				width: Math.max(48, Math.round(res.width * Math.min(1, scaleRatio))),
				height: Math.max(48, Math.round(res.height * Math.min(1, scaleRatio))),
				addedAt: new Date().toISOString()
			};
			self.uploads.unshift(entry);
			self.saveUploads();
			self.renderUploadsGrid();
			self.showToast('Saved "' + cleanName + '" to Uploads');
		};
		body.querySelector('#anex-img-dl-png').onclick = function() {
			var res = self.processStudioImage(1400);
			if (!res) return;
			var pngName = (self.studioImg.name || 'anexdraw-image').replace(/\.[a-z0-9]+$/i, '') + '-clean.png';
			if (global.AnexDraw && global.AnexDraw.localSave) {
				global.AnexDraw.localSave.saveFile(pngName, fetch(res.dataUrl).then(function(r) { return r.blob(); }), 'image/png');
				return;
			}
			var a = document.createElement('a');
			a.href = res.dataUrl;
			a.download = pngName;
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			self.showToast('Downloaded clean PNG');
		};
	};

	AnexWorkspaceController.prototype.openImageInStudio = function(entry, uploadIdx, opts) {
		if (!entry || !entry.dataUrl) return;
		var self = this;
		var host = this.editQuickWrap || this.uploadBody;
		var src = entry.origDataUrl || entry.dataUrl;
		var img = new Image();
		if (/^https?:/i.test(src)) img.crossOrigin = 'anonymous';
		img.onload = function() {
			self.studioImg = {
				imgEl: img,
				name: entry.name || 'Uploaded Image',
				origDataUrl: src,
				uploadIdx: typeof uploadIdx === 'number' ? uploadIdx : -1,
				targetCell: (opts && opts.targetCell) || null,
				removeBg: Boolean(opts && opts.autoRemoveBg),
				bgMode: 'flood',
				tolerance: 34,
				softness: 14,
				innerHoles: true,
				antiHalo: true,
				autoTrim: true,
				pickedRgb: null,
				rotateDeg: 0,
				flipH: false,
				flipV: false,
				brightness: 0,
				contrast: 0,
				saturation: 0,
				opacity: 100,
				shapeMask: 'rect',
				filterPreset: 'none'
			};
			if (!opts || !opts.stayInTab) {
				self.setCollapsed(false);
				self.selectTab('edit');
			}
			var box = host && host.querySelector('#anex-img-studio');
			if (box) box.style.display = 'flex';
			self.syncImageStudioUI();
			self.renderImageStudioPreview();
			if (opts && opts.autoApply) {
				self.applyStudioImageToCanvas(false);
			}
			if (self.editScrollEl && (!opts || !opts.stayInTab)) self.editScrollEl.scrollTop = 0;
		};
		img.onerror = function() {
			self.showToast('Cannot edit cross-origin image directly; upload a local file or SVG');
		};
		img.src = src;
	};

	AnexWorkspaceController.prototype.loadCanvasImageIntoStudio = function(cell, opts) {
		var st = this.graph.getCellStyle(cell) || {};
		var rawImg = st.image || '';
		if (!rawImg) return;
		var dataUrl = rawImg;
		var semiBase = rawImg.match(/^(data:image\/[^,;]+);([a-z0-9+/=]+)$/i);
		if (semiBase) {
			dataUrl = semiBase[1] + ';base64,' + semiBase[2];
		}
		var o = Object.assign({ targetCell: cell }, opts || {});
		this.openImageInStudio({ name: 'Canvas Image', dataUrl: dataUrl }, -1, o);
	};

	AnexWorkspaceController.prototype.quickTransformCanvasImage = function(cell, deltaRot, toggleFlipH) {
		var self = this;
		this.loadCanvasImageIntoStudio(cell, { stayInTab: true });
		setTimeout(function() {
			if (!self.studioImg || self.studioImg.targetCell !== cell) return;
			if (deltaRot) self.studioImg.rotateDeg = ((self.studioImg.rotateDeg + deltaRot + 180) % 360) - 180;
			if (toggleFlipH) self.studioImg.flipH = !self.studioImg.flipH;
			self.syncImageStudioUI();
			self.renderImageStudioPreview();
			self.applyStudioImageToCanvas(true);
		}, 90);
	};

	AnexWorkspaceController.prototype.syncImageStudioUI = function() {
		var host = this.editQuickWrap || this.uploadBody;
		if (!host || !this.studioImg) return;
		var s = this.studioImg;
		var q = function(sel) { return host.querySelector(sel); };
		if (q('#anex-img-title')) q('#anex-img-title').textContent = (s.name || 'Image Studio').slice(0, 22);
		var bgBtn = q('#anex-img-bg-btn');
		if (bgBtn) {
			bgBtn.classList.toggle('active', s.removeBg);
			var lbl = bgBtn.querySelector('span:last-child');
			if (lbl) lbl.textContent = s.removeBg ? 'BG Removed' : 'Remove BG';
		}
		var swEl = q('#anex-img-pick-swatch');
		var pickLbl = q('#anex-img-pick-label');
		if (swEl && pickLbl) {
			if (s.pickedRgb) {
				var rgbTxt = 'rgb(' + s.pickedRgb.r + ',' + s.pickedRgb.g + ',' + s.pickedRgb.b + ')';
				swEl.style.background = rgbTxt;
				pickLbl.textContent = 'Target ' + rgbTxt + ' (Click preview to change)';
			} else {
				swEl.style.background = 'linear-gradient(135deg,#FFFFFF,#CBD5E1)';
				pickLbl.textContent = 'Auto Edge BG (Click preview to pick color)';
			}
		}
		host.querySelectorAll('[data-bgmode]').forEach(function(b) { b.classList.toggle('active', b.getAttribute('data-bgmode') === s.bgMode); });
		host.querySelectorAll('[data-mask]').forEach(function(b) { b.classList.toggle('active', b.getAttribute('data-mask') === s.shapeMask); });
		host.querySelectorAll('[data-ipreset]').forEach(function(b) { b.classList.toggle('active', b.getAttribute('data-ipreset') === s.filterPreset); });
		[['#anex-img-tol', '#anex-img-tol-v', s.tolerance, ''], ['#anex-img-soft', '#anex-img-soft-v', s.softness, ''], ['#anex-img-rot', '#anex-img-rot-v', s.rotateDeg, '°'], ['#anex-img-bri', '#anex-img-bri-v', s.brightness, ''], ['#anex-img-con', '#anex-img-con-v', s.contrast, ''], ['#anex-img-sat', '#anex-img-sat-v', s.saturation, ''], ['#anex-img-opa', '#anex-img-opa-v', s.opacity, '%']].forEach(function(r) {
			var inp = q(r[0]); if (inp) inp.value = String(r[2]);
			var v = q(r[1]); if (v) v.textContent = String(r[2]) + r[3];
		});
		if (q('#anex-img-fliph')) q('#anex-img-fliph').classList.toggle('active', s.flipH);
		if (q('#anex-img-flipv')) q('#anex-img-flipv').classList.toggle('active', s.flipV);
	};

	AnexWorkspaceController.prototype.renderSourceRotatedCanvas = function(maxDim) {
		var s = this.studioImg;
		if (!s || !s.imgEl) return null;
		var nw = s.imgEl.naturalWidth || s.imgEl.width || 240;
		var nh = s.imgEl.naturalHeight || s.imgEl.height || 180;
		var rad = (s.rotateDeg || 0) * Math.PI / 180;
		var absCos = Math.abs(Math.cos(rad));
		var absSin = Math.abs(Math.sin(rad));
		var rw = Math.max(1, Math.round(nw * absCos + nh * absSin));
		var rh = Math.max(1, Math.round(nw * absSin + nh * absCos));
		var scale = maxDim ? Math.min(1, maxDim / Math.max(rw, rh)) : 1;
		var cw = Math.max(1, Math.round(rw * scale));
		var ch = Math.max(1, Math.round(rh * scale));

		var c = document.createElement('canvas');
		c.width = cw;
		c.height = ch;
		var ctx = c.getContext('2d');
		ctx.imageSmoothingEnabled = true;
		ctx.imageSmoothingQuality = 'high';
		ctx.save();
		ctx.translate(cw / 2, ch / 2);
		ctx.rotate(rad);
		ctx.scale(s.flipH ? -1 : 1, s.flipV ? -1 : 1);
		ctx.drawImage(s.imgEl, -nw * scale / 2, -nh * scale / 2, nw * scale, nh * scale);
		ctx.restore();
		return c;
	};

	AnexWorkspaceController.prototype.processStudioImage = function(maxDim) {
		var s = this.studioImg;
		if (!s || !s.imgEl) return null;
		try {
			var work = this.renderSourceRotatedCanvas(maxDim || 680);
			if (!work) return null;
			var ctx = work.getContext('2d');

			// Apply brightness/contrast/saturation filter cleanly
			if (s.brightness !== 0 || s.contrast !== 0 || s.saturation !== 0 || s.filterPreset === 'blueprint') {
				var bri = 100 + s.brightness;
				var con = 100 + s.contrast;
				var sat = 100 + s.saturation;
				var filt = 'brightness(' + bri + '%) contrast(' + con + '%) saturate(' + sat + '%)';
				if (s.filterPreset === 'blueprint') filt += ' hue-rotate(190deg) saturate(140%)';
				var fCan = document.createElement('canvas');
				fCan.width = work.width;
				fCan.height = work.height;
				var fCtx = fCan.getContext('2d');
				fCtx.filter = filt;
				fCtx.drawImage(work, 0, 0);
				work = fCan;
				ctx = fCtx;
			}

			if (s.removeBg) {
				var imgData = ctx.getImageData(0, 0, work.width, work.height);
				var detected = applyCleanBackgroundRemoval(imgData, work.width, work.height, s);
				ctx.putImageData(imgData, 0, 0);
				if (s.autoTrim) work = trimTransparentCanvas(work);
				var host = this.editQuickWrap || this.uploadBody;
				if (host && !s.pickedRgb && detected) {
					var swEl = host.querySelector('#anex-img-pick-swatch');
					if (swEl) swEl.style.background = 'rgb(' + detected.r + ',' + detected.g + ',' + detected.b + ')';
				}
			}

			// Optional shape mask or opacity output
			if (s.shapeMask !== 'rect' || s.opacity < 100) {
				var mCan = document.createElement('canvas');
				mCan.width = work.width;
				mCan.height = work.height;
				var mCtx = mCan.getContext('2d');
				mCtx.globalAlpha = Math.max(0.1, (s.opacity || 100) / 100);
				if (s.shapeMask !== 'rect') {
					mCtx.beginPath();
					var w = work.width, h = work.height;
					if (s.shapeMask === 'circle') {
						var r = Math.min(w, h) / 2;
						mCtx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
					} else if (s.shapeMask === 'rounded') {
						var cr = Math.round(Math.min(w, h) * 0.16);
						mCtx.moveTo(cr, 0);
						mCtx.lineTo(w - cr, 0); mCtx.quadraticCurveTo(w, 0, w, cr);
						mCtx.lineTo(w, h - cr); mCtx.quadraticCurveTo(w, h, w - cr, h);
						mCtx.lineTo(cr, h); mCtx.quadraticCurveTo(0, h, 0, h - cr);
						mCtx.lineTo(0, cr); mCtx.quadraticCurveTo(0, 0, cr, 0);
					} else if (s.shapeMask === 'diamond') {
						mCtx.moveTo(w / 2, 0);
						mCtx.lineTo(w, h / 2);
						mCtx.lineTo(w / 2, h);
						mCtx.lineTo(0, h / 2);
					}
					mCtx.closePath();
					mCtx.clip();
				}
				mCtx.drawImage(work, 0, 0);
				work = mCan;
			}

			return { canvas: work, width: work.width, height: work.height, dataUrl: work.toDataURL('image/png') };
		} catch (err) {
			this.showToast('Image processing blocked (CORS); upload local PNG/JPG');
			return null;
		}
	};

	AnexWorkspaceController.prototype.renderImageStudioPreview = function() {
		var host = this.editQuickWrap || this.uploadBody;
		if (!host || !this.studioImg) return;
		var out = this.processStudioImage(560);
		if (!out) return;
		var pCan = host.querySelector('#anex-img-preview-canvas');
		if (pCan) {
			pCan.width = out.width;
			pCan.height = out.height;
			pCan.getContext('2d').drawImage(out.canvas, 0, 0);
		}
		var dimsEl = host.querySelector('#anex-img-dims');
		if (dimsEl) dimsEl.textContent = out.width + '×' + out.height + (this.studioImg.removeBg ? ' PNG' : ' px');

		var palWrap = host.querySelector('#anex-img-palette');
		if (palWrap) {
			var colors = extractDominantColors(out.canvas, 5);
			var self = this;
			palWrap.innerHTML = '';
			colors.forEach(function(col) {
				var dot = document.createElement('button');
				dot.type = 'button';
				dot.className = 'anex-img-pal-dot';
				dot.style.background = col.hex;
				dot.title = 'Click to apply ' + col.hex + ' to selected shape';
				dot.onclick = function() {
					var g = self.graph;
					if (g.isSelectionEmpty()) { self.showToast('Color ' + col.hex + ' — select shape to apply'); return; }
					g.setCellStyles('strokeColor', col.hex, g.getSelectionCells());
					self.showToast('Applied border ' + col.hex);
				};
				palWrap.appendChild(dot);
			});
		}
	};

	AnexWorkspaceController.prototype.applyStudioImageToCanvas = function(showNotice) {
		var res = this.processStudioImage(1400);
		if (!res || !this.studioImg) return;
		var src = res.dataUrl;
		var semi = src.indexOf(';');
		if (semi > 0 && src.indexOf(',') > semi) {
			src = src.substring(0, semi) + src.substring(src.indexOf(',', semi + 1));
		}
		var g = this.graph;
		var target = (this.studioImg.targetCell && g.getModel().contains(this.studioImg.targetCell))
			? this.studioImg.targetCell
			: this.getSelectedImageCell();

		if (target) {
			var m = g.getModel();
			var geo = g.getCellGeometry(target);
			var curArea = geo ? Math.sqrt(geo.width * geo.height) : 160;
			var ratio = res.width / Math.max(1, res.height);
			var newW = Math.max(36, Math.round(curArea * Math.sqrt(ratio)));
			var newH = Math.max(36, Math.round(newW / ratio));
			m.beginUpdate();
			try {
				g.setCellStyles('image', src, [target]);
				if (geo) {
					var cx = geo.x + geo.width / 2;
					var cy = geo.y + geo.height / 2;
					m.setGeometry(target, new global.mxGeometry(Math.round(cx - newW / 2), Math.round(cy - newH / 2), newW, newH));
				}
			} finally {
				m.endUpdate();
			}
			g.refresh(target);
			if (showNotice) this.showToast('Updated selected image on canvas');
		} else {
			var scale = Math.min(1, 220 / Math.max(res.width, res.height, 1));
			var entry = {
				kind: 'image',
				name: (this.studioImg.name || 'Edited Image').replace(/\.[^.]+$/, '') + '.png',
				mime: 'image/png',
				dataUrl: res.dataUrl,
				width: Math.max(48, Math.round(res.width * scale)),
				height: Math.max(48, Math.round(res.height * scale))
			};
			this.insertUploadedImage(entry);
		}
	};

	// --- Quick Command & Spotlight Search (Ctrl+K) ---
	AnexWorkspaceController.prototype.buildCommandPalette = function() {
		var self = this;
		var backdrop = document.createElement('div');
		backdrop.id = 'anex-cmd-backdrop';
		backdrop.innerHTML = [
			'<div id="anex-cmd-modal" role="dialog" aria-label="Quick Command Search">',
			'  <div class="anex-cmd-input-wrap">',
			'    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0284C7" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>',
			'    <input type="text" id="anex-cmd-input" placeholder="Type command, Study template, DSA, Remove BG, Print, Fit...">',
			'    <span class="anex-kbd">ESC</span>',
			'  </div>',
			'  <div id="anex-cmd-results"></div>',
			'</div>'
		].join('');
		document.body.appendChild(backdrop);
		this.cmdBackdrop = backdrop;
		this.cmdInput = backdrop.querySelector('#anex-cmd-input');
		this.cmdResults = backdrop.querySelector('#anex-cmd-results');
		this.cmdActiveIdx = 0;

		backdrop.onclick = function(e) { if (e.target === backdrop) self.closeCommandPalette(); };
		this.cmdInput.oninput = function() {
			self.cmdActiveIdx = 0;
			self.renderCommandResults();
		};
		this.cmdInput.onkeydown = function(e) {
			var rows = self.cmdResults.querySelectorAll('.anex-cmd-row');
			if (!rows.length) return;
			if (e.key === 'ArrowDown') {
				e.preventDefault();
				self.cmdActiveIdx = (self.cmdActiveIdx + 1) % rows.length;
				rows.forEach(function(r, idx) { r.classList.toggle('active', idx === self.cmdActiveIdx); });
				rows[self.cmdActiveIdx].scrollIntoView({ block: 'nearest' });
			} else if (e.key === 'ArrowUp') {
				e.preventDefault();
				self.cmdActiveIdx = (self.cmdActiveIdx - 1 + rows.length) % rows.length;
				rows.forEach(function(r, idx) { r.classList.toggle('active', idx === self.cmdActiveIdx); });
				rows[self.cmdActiveIdx].scrollIntoView({ block: 'nearest' });
			} else if (e.key === 'Enter') {
				e.preventDefault();
				if (rows[self.cmdActiveIdx]) rows[self.cmdActiveIdx].click();
			}
		};
	};

	AnexWorkspaceController.prototype.openCommandPalette = function() {
		if (!this.cmdBackdrop) return;
		this.cmdBackdrop.style.display = 'flex';
		this.cmdInput.value = '';
		this.cmdActiveIdx = 0;
		this.renderCommandResults();
		var inp = this.cmdInput;
		setTimeout(function() { inp.focus(); }, 20);
	};

	AnexWorkspaceController.prototype.closeCommandPalette = function() {
		if (this.cmdBackdrop) this.cmdBackdrop.style.display = 'none';
	};

	AnexWorkspaceController.prototype.renderCommandResults = function() {
		if (!this.cmdResults) return;
		var self = this;
		var q = String(this.cmdInput.value || '').trim().toLowerCase();
		var actions = [
			{ title: 'Edit Selected / Open Image Studio (Remove BG & Rotate)', badge: 'Edit Tools', run: function() { self.openTab('edit'); } },
			{ title: 'Fit & Recenter Diagram', badge: 'View', run: function() { self.runAutoLayout('fit-center'); } },
			{ title: 'Auto Arrange: Flow Left to Right', badge: 'Layout', run: function() { self.runAutoLayout('flow-h'); } },
			{ title: 'Auto Arrange: Vertical Hierarchy Tree', badge: 'Layout', run: function() { self.runAutoLayout('tree-v'); } },
			{ title: 'Browse Student Study Templates', badge: 'Study Pack', run: function() { self.openTab('templates'); self.templateCategory = 'study'; self.renderTemplatesList(); } },
			{ title: 'Smart Text-to-Diagram Builder', badge: 'Lab', run: function() { self.openTab('lab', 'build'); } },
			{ title: 'Apply Light Glass Theme to Shapes', badge: 'Style', run: function() { if (self.ui.__anexStudioMounted) self.ui.__anexStudioMounted.applyCyberDarkToSelection(); } },
			{ title: 'Print & Export with Watermark', badge: 'Print', run: function() { if (global.AnexPrint) global.AnexPrint.open(); } },
			{ title: 'Open Guide: how to use AnexDraw & all shortcuts', badge: 'Help', run: function() { self.openGuideModal(); } }
		];
		actions = actions.concat(this.extraCommands || []);

		var candidates = [];
		actions.forEach(function(a) {
			if (!q || (a.title + ' ' + a.badge).toLowerCase().indexOf(q) !== -1) candidates.push(a);
		});
		this.templateGroups.forEach(function(grp) {
			grp.items.forEach(function(it) {
				var hay = (it.label + ' ' + it.tag + ' ' + (it.keywords || '') + ' ' + grp.title).toLowerCase();
				if (!q || hay.indexOf(q) !== -1) {
					candidates.push({
						title: it.label,
						badge: it.tag,
						run: function() { self.loadTemplateItem(it); }
					});
				}
			});
		});

		this.cmdResults.innerHTML = '';
		candidates.slice(0, 14).forEach(function(item, idx) {
			var row = document.createElement('button');
			row.type = 'button';
			row.className = 'anex-cmd-row' + (idx === self.cmdActiveIdx ? ' active' : '');
			row.innerHTML = '<span>' + escapeHtml(item.title) + '</span><span class="anex-tpl-tag">' + escapeHtml(item.badge) + '</span>';
			row.onclick = function() {
				self.closeCommandPalette();
				item.run();
			};
			self.cmdResults.appendChild(row);
		});
		if (!candidates.length) {
			this.cmdResults.innerHTML = '<div style="padding:18px;text-align:center;font-size:11.5px;color:#64748B;">No matching commands or templates.</div>';
		}
	};

	// --- 8. Lab Pane (Universal Creative, Study Quiz, Export & Collaboration Tools) ---
	AnexWorkspaceController.prototype.buildLabPane = function() {
		var self = this;
		var pane = this.panes.lab;
		var body = document.createElement('div');
		body.className = 'anex-pane-scroll';
		body.innerHTML = [
			'<div class="anex-helper-tip">' + tabIco('<path d="M9 3h6M10 3v6l-4.5 7.5A2 2 0 0 0 7.2 20h9.6a2 2 0 0 0 1.7-3.5L14 9V3" fill="currentColor" fill-opacity="0.18"/>', 14) + '<span>Generate flows from text, test yourself in Quiz mode, or export &amp; print cleanly.</span></div>',
			'<div class="anex-lab-subtabs" id="anex-lab-subtabs">',
			'  <button type="button" class="anex-filter-pill active" data-ltab="build">' + tabIco('<path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z" fill="currentColor" fill-opacity="0.22"/>', 11) + '<span>Smart Build</span></button>',
			'  <button type="button" class="anex-filter-pill" data-ltab="study">' + tabIco('<path d="M22 10v6M2 10l10-5 10 5-10 5z" fill="currentColor" fill-opacity="0.2"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>', 11) + '<span>Quiz &amp; Present</span></button>',
			'  <button type="button" class="anex-filter-pill" data-ltab="export">' + tabIco('<circle cx="12" cy="12" r="4" fill="currentColor" fill-opacity="0.24"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2"/>', 11) + '<span>Export</span></button>',
			'  <button type="button" class="anex-filter-pill" data-ltab="share">' + tabIco('<circle cx="18" cy="5" r="3" fill="currentColor" fill-opacity="0.22"/><circle cx="6" cy="12" r="3" fill="currentColor" fill-opacity="0.22"/><circle cx="18" cy="19" r="3" fill="currentColor" fill-opacity="0.22"/><line x1="8.6" y1="10.5" x2="15.4" y2="6.5"/><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"/>', 11) + '<span>Save &amp; Share</span></button>',
			'</div>',
			'<div id="anex-lab-mount" style="display:flex;flex-direction:column;gap:8px;"></div>',
			'<div class="anex-glass-card">',
			'  <div class="anex-sec-title"><span>Quick Print &amp; Presentation</span></div>',
			'  <div class="anex-filter-row">',
			'    <button type="button" class="anex-action-btn primary" style="flex:1" id="anex-lab-print-btn">' + tabIco('<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8" fill="currentColor" fill-opacity="0.2"/>', 12) + '<span>Printer Setup</span></button>',
			'    <button type="button" class="anex-action-btn" style="flex:1" id="anex-lab-walk-btn">' + tabIco('<polygon points="6 4 20 12 6 20" fill="currentColor" fill-opacity="0.22"/>', 11) + '<span>Walkthrough</span></button>',
			'  </div>',
			'</div>'
		].join('');
		pane.appendChild(body);
		this.labBody = body;

		body.querySelectorAll('[data-ltab]').forEach(function(btn) {
			btn.onclick = function() {
				if (self.ui.__anexStudioMounted) self.ui.__anexStudioMounted.activeTab = btn.getAttribute('data-ltab');
				self.syncLabPaneContent();
			};
		});
		body.querySelector('#anex-lab-print-btn').onclick = function() {
			if (global.AnexPrint && typeof global.AnexPrint.open === 'function') global.AnexPrint.open();
		};
		body.querySelector('#anex-lab-walk-btn').onclick = function() {
			if (self.ui.__anexStudioMounted) self.ui.__anexStudioMounted.toggleWalkthrough();
		};
	};

	AnexWorkspaceController.prototype.syncLabPaneContent = function() {
		var studio = this.ui && this.ui.__anexStudioMounted;
		if (!studio || !this.labBody) return;
		var mount = this.labBody.querySelector('#anex-lab-mount');
		if (!mount) return;
		if (studio.panelEl) studio.panelEl.style.display = 'none';
		if (studio.panelBody) {
			studio.panelBody.style.padding = '0';
			studio.panelBody.style.overflow = 'visible';
			mount.appendChild(studio.panelBody);
		}
		this.labBody.querySelectorAll('[data-ltab]').forEach(function(btn) {
			btn.classList.toggle('active', btn.getAttribute('data-ltab') === studio.activeTab);
		});
		studio.renderTabContent();
	};

	// --- Guide: the AnexDraw help center lives in js/anexdraw/guide.js ---
	AnexWorkspaceController.prototype.openGuideModal = function(sectionId) {
		var guide = global.AnexDraw && global.AnexDraw.guide;
		if (guide) guide.open(sectionId);
	};

	/**
	 * Clicking a shape keeps the active pane by default; switching to Edit on
	 * every click is opt-in (Tools > Settings > "Open Edit pane on click").
	 */
	AnexWorkspaceController.prototype.shouldAutoOpenEdit = function() {
		var settings = global.AnexDraw && global.AnexDraw.settings;
		if (!settings || !settings.get('workspace.autoOpenEdit')) return false;
		var studio = this.ui && this.ui.__anexStudioMounted;
		if (studio && studio.quizState && studio.quizState.active) return false;
		return !!(this.graph && !this.graph.isSelectionEmpty());
	};

	AnexWorkspaceController.prototype.activateEditTabFromCanvas = function() {
		if (!this.shouldAutoOpenEdit()) {
			this.syncEditSelectionBanner();
			return;
		}
		if (this.collapsed) this.setCollapsed(false);
		if (this.activeTab !== 'edit') {
			this.selectTab('edit');
		} else {
			this.syncEditSelectionBanner();
		}
	};

	AnexWorkspaceController.prototype.bindEvents = function() {
		var self = this;
		var g = this.graph;
		this._canvasPointerDown = false;
		this._canvasPointerAt = 0;

		if (g && g.container) {
			var markCanvasDown = function(e) {
				if (e && typeof e.button === 'number' && e.button !== 0) return;
				self._canvasPointerDown = true;
				self._canvasPointerAt = Date.now();
			};
			var markCanvasUp = function() {
				if (!self._canvasPointerDown) return;
				self._canvasPointerDown = false;
				self._canvasPointerAt = Date.now();
			};
			g.container.addEventListener('pointerdown', markCanvasDown, true);
			g.container.addEventListener('mousedown', markCanvasDown, true);
			window.addEventListener('pointerup', markCanvasUp, true);
			window.addEventListener('mouseup', markCanvasUp, true);
		}

		g.getSelectionModel().addListener(global.mxEvent.CHANGE, function() {
			var hasSel = !g.isSelectionEmpty();
			if (self.railButtons.edit) self.railButtons.edit.classList.toggle('has-selection', hasSel);
			var fromCanvas = self._canvasPointerDown || (Date.now() - (self._canvasPointerAt || 0) < 600);
			if (hasSel && fromCanvas) {
				self.activateEditTabFromCanvas();
			} else {
				self.syncEditSelectionBanner();
			}
		});

		g.addListener(global.mxEvent.CLICK, function(_sender, evt) {
			var cell = evt && evt.getProperty ? evt.getProperty('cell') : null;
			var mouseEvt = evt && evt.getProperty ? evt.getProperty('event') : null;
			if (!cell || (mouseEvt && global.mxEvent && global.mxEvent.isPopupTrigger && global.mxEvent.isPopupTrigger(mouseEvt))) {
				return;
			}
			self._canvasPointerAt = Date.now();
			global.setTimeout(function() {
				if (!g.isSelectionEmpty()) {
					self.activateEditTabFromCanvas();
				}
			}, 0);
		});

		g.getModel().addListener(global.mxEvent.CHANGE, function() {
			self.syncCreatePagesList();
		});
		if (this.ui && this.ui.editor && typeof this.ui.editor.addListener === 'function') {
			this.ui.editor.addListener('pageSelected', function() {
				setTimeout(function() { self.syncCreatePagesList(); }, 15);
			});
			this.ui.editor.addListener('resetGraphView', function() {
				setTimeout(function() { self.syncCreatePagesList(); }, 15);
			});
		}

		window.addEventListener('keydown', function(e) {
			if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
				e.preventDefault();
				if (self.cmdBackdrop && self.cmdBackdrop.style.display === 'flex') self.closeCommandPalette();
				else self.openCommandPalette();
				return;
			}
			if (e.key === 'Escape') {
				if (self.cmdBackdrop && self.cmdBackdrop.style.display === 'flex') self.closeCommandPalette();
			}
		});

		window.addEventListener('resize', function() { self.syncDiagramOffsets(); });
	};

	global.AnexWorkspace = {
		mount: function(ui, hooks) {
			if (!ui || !ui.editor || !ui.editor.graph || ui.__anexWorkspaceMounted) return null;
			ui.__anexWorkspaceMounted = new AnexWorkspaceController(ui, hooks);
			return ui.__anexWorkspaceMounted;
		}
	};
})(window);
