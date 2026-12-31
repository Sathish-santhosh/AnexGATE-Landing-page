(function(global) {
	'use strict';

	var AUTOSAVE_KEY = 'anexdraw_autosave_current_v1';
	var RECENT_KEY = 'anexdraw_recent_diagrams_v1';
	var FLOW_PREF_KEY = 'anexdraw_flow_enabled_v1';

	function readFlowPref() {
		try {
			return localStorage.getItem(FLOW_PREF_KEY) === '1';
		} catch (e) {
			return false;
		}
	}

	function AnexStudioController(ui) {
		this.ui = ui;
		this.graph = ui.editor.graph;
		// Flow animation repaints every link each frame (~40% CPU on a mid-size diagram),
		// so it starts paused; the user's last choice is remembered.
		this.flowEnabled = readFlowPref();
		this.flowSpeed = '500';
		this.flowType = 'dash';
		this.quizState = { active: false, originals: new Map(), hiddenOrder: [], revealed: new Set() };
		this.walkState = { active: false, steps: [], index: 0, timer: null };
		this.darkStyleState = { active: false, snapshots: [] };
		this.minimapCollapsed = false;
		this.outline = null;
		this.activeTab = 'build';
		this.autosaveTimer = null;
		this.suppressAutosave = false;
		this.currentShareId = null;

		this.buildUI();
		this.bindEvents();
		this.initMinimap();
		this.handleStartupRestoreOrShare();
		this.syncPositions();
	}

	AnexStudioController.prototype.showToast = function(msg) {
		var el = this.toastEl;
		if (!el) return;
		el.textContent = msg;
		el.style.display = 'block';
		clearTimeout(this.toastTimer);
		this.toastTimer = setTimeout(function() {
			el.style.display = 'none';
		}, 2600);
	};

	AnexStudioController.prototype.getAllCells = function(filterFn) {
		var cellsObj = this.graph.getModel().cells || {};
		var result = [];
		var keys = Object.keys(cellsObj);
		for (var i = 0; i < keys.length; i++) {
			var c = cellsObj[keys[i]];
			if (!c || c.id === '0' || c.id === '1') continue;
			if (!filterFn || filterFn(c)) result.push(c);
		}
		return result;
	};

	AnexStudioController.prototype.getXmlString = function() {
		if (this.ui && typeof this.ui.getFileData === 'function' && this.ui.pages && this.ui.pages.length > 1) {
			try {
				return this.ui.getFileData(true);
			} catch (e) {}
		}
		var node = this.ui.editor.getGraphXml();
		return global.mxUtils ? global.mxUtils.getXml(node) : '';
	};

	AnexStudioController.prototype.loadXmlString = function(xmlStr) {
		this.hideAutosaveRestorePrompt();
		var doc = global.mxUtils.parseXml(xmlStr);
		this.exitAllModes();
		if (doc && doc.documentElement && doc.documentElement.nodeName === 'mxfile' && this.ui && typeof this.ui.setFileData === 'function') {
			this.ui.setFileData(xmlStr);
			if (typeof this.ui.setTabContainerVisible === 'function') this.ui.setTabContainerVisible(true, false);
			if (typeof this.ui.updateTabContainer === 'function') this.ui.updateTabContainer();
		} else {
			this.ui.editor.setGraphXml(doc.documentElement);
		}
		if (typeof this.ui.setPageVisible === 'function') this.ui.setPageVisible(false);
		this.graph.setGridEnabled(true);
		this.fitAndRecenter();
		if (this.ui.editor && typeof this.ui.editor.setModified === 'function') {
			this.ui.editor.setModified(false);
		}
		if (this.ui.__anexWorkspaceMounted && typeof this.ui.__anexWorkspaceMounted.syncCreatePagesList === 'function') {
			this.ui.__anexWorkspaceMounted.syncCreatePagesList();
		}
	};

	AnexStudioController.prototype.exitAllModes = function() {
		if (this.quizState.active) this.exitQuizMode();
		if (this.walkState.active) this.exitWalkthrough();
		this.resetDarkStyleState();
	};

	// --- 1 & 2. Flow Animation Speed / Style & Cyber Dark Theme ---
	AnexStudioController.prototype.applyFlowSettings = function() {
		var g = this.graph;
		// Edges marked anexStatic=1 (protocol messages, reference arrows) keep their solid / dashed meaning.
		var edges = this.getAllCells(function(c) { return g.getModel().isEdge(c) && String(c.style || '').indexOf('anexStatic=1') < 0; });
		var model = g.getModel();

		model.beginUpdate();
		try {
			if (edges.length > 0) {
				g.setCellStyles('flowAnimation', this.flowEnabled ? '1' : '0', edges);
				g.setCellStyles('flowAnimationDuration', this.flowSpeed, edges);
				g.setCellStyles('flowAnimationType', this.flowType, edges);
			}
			var defEdge = g.getStylesheet() && g.getStylesheet().getDefaultEdgeStyle();
			if (defEdge) {
				defEdge.flowAnimation = this.flowEnabled ? '1' : '0';
				defEdge.flowAnimationDuration = this.flowSpeed;
				defEdge.flowAnimationType = this.flowType;
			}
		} finally {
			model.endUpdate();
		}
		g.refresh();
		try {
			localStorage.setItem(FLOW_PREF_KEY, this.flowEnabled ? '1' : '0');
		} catch (e) {}
		this.updateFlowButtons();
	};

	AnexStudioController.prototype.updateDarkStyleButton = function() {
		var btn = document.getElementById('anex-dark-btn');
		if (!btn) return;
		var isStyled = Boolean(this.darkStyleState && this.darkStyleState.active);
		btn.classList.toggle('active', isStyled);
		var lbl = btn.querySelector('.anex-dock-expand-lbl');
		var ico = btn.querySelector('.anex-dock-ico');
		if (lbl && ico) {
			ico.innerHTML = isStyled
				? '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>'
				: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.2 4.8L19 10l-4.8 2.2L12 17l-2.2-4.8L5 10l4.8-2.2z" fill="currentColor" fill-opacity="0.22"/></svg>';
			lbl.textContent = isStyled ? 'Restore Style' : 'Light Glass';
		} else {
			btn.innerHTML = isStyled ? '&#8617; Restore Original' : '&#10024; Light Glass';
		}
		btn.title = isStyled
			? 'Click to return shapes back to their previous original style'
			: 'Apply AnexGATE Light Glass style to selected or all shapes';
		this.syncPositions();
	};

	AnexStudioController.prototype.resetDarkStyleState = function() {
		this.darkStyleState = { active: false, snapshots: [] };
		this.updateDarkStyleButton();
	};

	AnexStudioController.prototype.restoreOriginalStyle = function() {
		var g = this.graph;
		var model = g.getModel();
		var snapshots = (this.darkStyleState && this.darkStyleState.snapshots) || [];
		if (!snapshots.length) {
			this.resetDarkStyleState();
			return;
		}

		var restored = 0;
		model.beginUpdate();
		try {
			for (var i = 0; i < snapshots.length; i++) {
				var entry = snapshots[i];
				if (entry && entry.cell && model.contains(entry.cell)) {
					model.setStyle(entry.cell, entry.style);
					restored++;
				}
			}
		} finally {
			model.endUpdate();
		}
		g.refresh();
		this.resetDarkStyleState();
		this.showToast(restored > 0
			? ('Original style restored (' + restored + ' items)')
			: 'Original style state reset');
	};

	AnexStudioController.prototype.applyCyberDarkToSelection = function() {
		if (this.darkStyleState && this.darkStyleState.active) {
			this.restoreOriginalStyle();
			return;
		}

		var g = this.graph;
		var model = g.getModel();
		var selected = g.getSelectionCells();
		var targets = selected && selected.length > 0
			? selected
			: this.getAllCells(function(c) { return model.isVertex(c) || model.isEdge(c); });

		if (!targets.length) {
			this.showToast('Add shapes or select elements first');
			return;
		}

		var snapshots = [];
		for (var i = 0; i < targets.length; i++) {
			var cell = targets[i];
			snapshots.push({
				cell: cell,
				style: model.getStyle(cell)
			});
		}

		var vertices = targets.filter(function(c) { return model.isVertex(c); });
		var edges = targets.filter(function(c) { return model.isEdge(c); });

		model.beginUpdate();
		try {
			if (vertices.length > 0) {
				g.setCellStyles('fillColor', '#FFFFFF', vertices);
				g.setCellStyles('strokeColor', '#0284C7', vertices);
				g.setCellStyles('fontColor', '#0F172A', vertices);
				g.setCellStyles('strokeWidth', '2', vertices);
				g.setCellStyles('rounded', '1', vertices);
			}
			if (edges.length > 0) {
				g.setCellStyles('strokeColor', '#0284C7', edges);
				g.setCellStyles('fontColor', '#0284C7', edges);
				g.setCellStyles('strokeWidth', '2', edges);
				g.setCellStyles('flowAnimation', '1', edges);
				g.setCellStyles('defaultLabelBackgroundColor', 'page', edges);
				g.setCellStyles('labelBackgroundColor', 'default', edges);
				g.setCellStyles('labelPadding', '2 6', edges);
			}
		} finally {
			model.endUpdate();
		}
		g.refresh();
		this.darkStyleState = { active: true, snapshots: snapshots };
		this.updateDarkStyleButton();
		this.showToast('Light Glass style applied (' + targets.length + ' items) — click Restore Original to revert');
	};

	// --- 3. Step-by-Step Packet Walkthrough ---
	AnexStudioController.prototype.collectWalkthroughSteps = function() {
		var g = this.graph;
		var model = g.getModel();
		var edges = this.getAllCells(function(c) { return model.isEdge(c); });

		if (edges.length === 0) {
			return this.getAllCells(function(c) { return model.isVertex(c); }).map(function(v, idx) {
				return {
					label: 'Node ' + (idx + 1) + ': ' + stripHtml(v.value || v.id),
					cells: [v]
				};
			});
		}

		edges.sort(function(a, b) {
			var av = String(a.value || '');
			var bv = String(b.value || '');
			var an = av.match(/^(\d+)\s*[.):-]/);
			var bn = bv.match(/^(\d+)\s*[.):-]/);
			if (an && bn) return Number(an[1]) - Number(bn[1]);
			if (an) return -1;
			if (bn) return 1;
			var ag = a.source && a.source.geometry ? a.source.geometry : { x: 0, y: 0 };
			var bg = b.source && b.source.geometry ? b.source.geometry : { x: 0, y: 0 };
			return (ag.x - bg.x) || (ag.y - bg.y);
		});

		return edges.map(function(edge, idx) {
			var src = model.getTerminal(edge, true);
			var dst = model.getTerminal(edge, false);
			var focus = [edge];
			if (src) focus.push(src);
			if (dst) focus.push(dst);

			var edgeTxt = stripHtml(edge.value || '');
			var srcTxt = src ? stripHtml(src.value || 'Source') : 'Source';
			var dstTxt = dst ? stripHtml(dst.value || 'Target') : 'Target';
			var desc = edgeTxt ? (srcTxt + ' --[' + edgeTxt + ']--> ' + dstTxt) : (srcTxt + ' -> ' + dstTxt);
			return {
				label: 'Step ' + (idx + 1) + '/' + edges.length + ': ' + desc,
				cells: focus
			};
		});
	};

	AnexStudioController.prototype.toggleWalkthrough = function() {
		if (this.walkState.active) {
			this.exitWalkthrough();
			return;
		}
		if (this.quizState.active) this.exitQuizMode();

		var steps = this.collectWalkthroughSteps();
		if (!steps.length) {
			this.showToast('Load a template or add connected nodes first');
			return;
		}
		this.walkState.active = true;
		this.walkState.steps = steps;
		this.walkState.index = 0;
		this.renderWalkthroughStep();
		this.updateModeButtons();
	};

	AnexStudioController.prototype.exitWalkthrough = function() {
		this.walkState.active = false;
		clearInterval(this.walkState.timer);
		this.walkState.timer = null;
		this.applyWalkthroughVisuals(null);
		this.hudBanner.style.display = 'none';
		this.updateModeButtons();
	};

	AnexStudioController.prototype.renderWalkthroughStep = function() {
		if (!this.walkState.active) return;
		var step = this.walkState.steps[this.walkState.index];
		if (!step) return;
		this.applyWalkthroughVisuals(step.cells);
		if (step.cells[0]) {
			this.graph.scrollCellToVisible(step.cells[0], true);
		}
		this.showWalkthroughHud(step.label);
	};

	AnexStudioController.prototype.applyWalkthroughVisuals = function(activeCells) {
		var g = this.graph;
		var all = this.getAllCells();
		var activeSet = activeCells ? new Set(activeCells) : null;

		for (var i = 0; i < all.length; i++) {
			var st = g.view.getState(all[i]);
			if (!st) continue;
			var opacity = !activeSet ? '' : (activeSet.has(all[i]) ? '1' : '0.2');
			if (st.shape && st.shape.node) st.shape.node.style.opacity = opacity;
			if (st.text && st.text.node) st.text.node.style.opacity = opacity;
		}
	};

	// --- 4. Student Practice / Quiz Mode ---
	AnexStudioController.prototype.toggleQuizMode = function() {
		if (this.quizState.active) {
			this.exitQuizMode();
			return;
		}
		if (this.walkState.active) this.exitWalkthrough();

		var model = this.graph.getModel();
		var cells = this.getAllCells(function(c) {
			return (model.isVertex(c) || model.isEdge(c)) && String(c.value || '').trim().length > 0;
		});
		if (!cells.length) {
			this.showToast('Load a diagram with labels to practice');
			return;
		}

		this.suppressAutosave = true;
		this.quizState.active = true;
		this.quizState.originals.clear();
		this.quizState.revealed.clear();
		this.quizState.hiddenOrder = cells.map(function(c) { return c.id; });

		model.beginUpdate();
		try {
			cells.forEach(function(cell, idx) {
				this.quizState.originals.set(cell.id, cell.value);
				model.setValue(cell, '? [' + (idx + 1) + ']');
			}, this);
		} finally {
			model.endUpdate();
		}

		this.showQuizHud();
		this.updateModeButtons();
		this.showToast('Quiz Mode ON: Click any "? [n]" label to reveal');
	};

	AnexStudioController.prototype.revealQuizCell = function(cell) {
		if (!this.quizState.active || !cell || !this.quizState.originals.has(cell.id)) return;
		if (this.quizState.revealed.has(cell.id)) return;
		var model = this.graph.getModel();
		model.beginUpdate();
		try {
			model.setValue(cell, this.quizState.originals.get(cell.id));
		} finally {
			model.endUpdate();
		}
		this.quizState.revealed.add(cell.id);
		this.showQuizHud();
	};

	AnexStudioController.prototype.revealAllQuiz = function() {
		if (!this.quizState.active) return;
		var model = this.graph.getModel();
		model.beginUpdate();
		try {
			this.quizState.originals.forEach(function(val, id) {
				var c = model.getCell(id);
				if (c) model.setValue(c, val);
				this.quizState.revealed.add(id);
			}, this);
		} finally {
			model.endUpdate();
		}
		this.showQuizHud();
	};

	AnexStudioController.prototype.exitQuizMode = function() {
		if (!this.quizState.active) return;
		var model = this.graph.getModel();
		model.beginUpdate();
		try {
			this.quizState.originals.forEach(function(val, id) {
				var c = model.getCell(id);
				if (c) model.setValue(c, val);
			});
		} finally {
			model.endUpdate();
		}
		this.quizState.active = false;
		this.quizState.originals.clear();
		this.quizState.revealed.clear();
		this.quizState.hiddenOrder = [];
		this.suppressAutosave = false;
		this.hudBanner.style.display = 'none';
		this.updateModeButtons();
	};

	// --- 5. Light Blueprint Export (PNG / SVG / .anexdraw) ---
	AnexStudioController.prototype.buildDarkSvgElement = function() {
		var svg = this.graph.getSvg('#F6FAFF', 2, 28, true, null, true);
		var ns = 'http://www.w3.org/2000/svg';
		var defs = svg.querySelector('defs') || svg.insertBefore(document.createElementNS(ns, 'defs'), svg.firstChild);
		var pat = document.createElementNS(ns, 'pattern');
		pat.setAttribute('id', 'anex-cyber-grid');
		pat.setAttribute('width', '40');
		pat.setAttribute('height', '40');
		pat.setAttribute('patternUnits', 'userSpaceOnUse');
		var pPath = document.createElementNS(ns, 'path');
		pPath.setAttribute('d', 'M 40 0 L 0 0 0 40');
		pPath.setAttribute('fill', 'none');
		pPath.setAttribute('stroke', 'rgba(2,132,199,0.10)');
		pPath.setAttribute('stroke-width', '1');
		pat.appendChild(pPath);
		defs.appendChild(pat);

		var gridBg = document.createElementNS(ns, 'rect');
		gridBg.setAttribute('width', '100%');
		gridBg.setAttribute('height', '100%');
		gridBg.setAttribute('fill', 'url(#anex-cyber-grid)');

		var firstGroup = svg.querySelector('g') || null;
		if (!svg.querySelector('rect')) {
			var bg = document.createElementNS(ns, 'rect');
			bg.setAttribute('width', '100%');
			bg.setAttribute('height', '100%');
			bg.setAttribute('fill', '#F6FAFF');
			svg.insertBefore(bg, firstGroup);
		}
		svg.insertBefore(gridBg, firstGroup);
		return svg;
	};

	AnexStudioController.prototype.exportDarkDiagram = function(format) {
		var baseName = (this.ui.getBaseFilename ? this.ui.getBaseFilename(false) : 'AnexDRAW-Diagram') || 'AnexDRAW-Diagram';
		if (format === 'anexdraw') {
			var xmlBlob = new Blob([this.getXmlString()], { type: 'application/xml;charset=utf-8' });
			triggerDownload(xmlBlob, baseName + '.anexdraw');
			this.showToast('Downloaded ' + baseName + '.anexdraw');
			return;
		}

		var svg = this.buildDarkSvgElement();
		var svgMarkup = new XMLSerializer().serializeToString(svg);
		if (format === 'svg') {
			var svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
			triggerDownload(svgBlob, baseName + '-light.svg');
			this.showToast('Downloaded ' + baseName + '-light.svg');
			return;
		}

		var w = parseFloat(svg.getAttribute('width')) || 1200;
		var h = parseFloat(svg.getAttribute('height')) || 800;
		var img = new Image();
		var url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgMarkup);
		var self = this;
		img.onload = function() {
			var canvas = document.createElement('canvas');
			canvas.width = Math.max(1, Math.round(w));
			canvas.height = Math.max(1, Math.round(h));
			var ctx = canvas.getContext('2d');
			ctx.fillStyle = '#F6FAFF';
			ctx.fillRect(0, 0, canvas.width, canvas.height);
			ctx.drawImage(img, 0, 0);
			canvas.toBlob(function(blob) {
				if (blob) {
					triggerDownload(blob, baseName + '-light.png');
					self.showToast('Downloaded ' + baseName + '-light.png');
				}
			}, 'image/png');
		};
		img.src = url;
	};

	// --- 6. Auto-Save & NestJS Save / Share ---
	AnexStudioController.prototype.scheduleAutosave = function() {
		if (this.suppressAutosave || this.quizState.active) return;
		var self = this;
		clearTimeout(this.autosaveTimer);
		this.autosaveTimer = setTimeout(function() {
			self.persistAutosaveNow();
		}, 2000);
	};

	AnexStudioController.prototype.persistAutosaveNow = function() {
		try {
			var cells = this.getAllCells();
			var multiPage = Boolean(this.ui && this.ui.pages && this.ui.pages.length > 1);
			if (!cells.length && !multiPage) return;
			var title = (this.ui.getBaseFilename ? this.ui.getBaseFilename(false) : 'AnexDRAW Diagram') || 'AnexDRAW Diagram';
			var payload = { title: title, xml: this.getXmlString(), updatedAt: new Date().toISOString(), count: cells.length };
			localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(payload));
		} catch (e) {}
	};

	AnexStudioController.prototype.saveToRecentHistory = function(title, xml) {
		try {
			var list = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
			if (!Array.isArray(list)) list = [];
			list.unshift({ title: title, xml: xml, updatedAt: new Date().toISOString() });
			localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 8)));
		} catch (e) {}
	};

	AnexStudioController.prototype.handleStartupRestoreOrShare = function() {
		var params = new URLSearchParams(window.location.search);
		var sharedId = params.get('diagram');
		var blueprintId = params.get('blueprint');
		var self = this;

		if (blueprintId) {
			this.hideAutosaveRestorePrompt();
			return;
		}

		if (sharedId) {
			this.hideAutosaveRestorePrompt();
			fetch('/api/diagrams/' + encodeURIComponent(sharedId))
				.then(function(r) { return r.ok ? r.json() : null; })
				.then(function(data) {
					if (data && data.xml) {
						self.currentShareId = data.id;
						self.loadXmlString(data.xml);
						self.showToast('Loaded shared diagram: ' + data.title);
					} else if (typeof global.__anexClearStartupTarget === 'function') {
						global.__anexClearStartupTarget();
					}
					if (typeof global.__anexDismissBootCover === 'function') {
						global.requestAnimationFrame(function() { global.__anexDismissBootCover(); });
					}
				})
				.catch(function() {
					if (typeof global.__anexClearStartupTarget === 'function') {
						global.__anexClearStartupTarget();
					}
					if (typeof global.__anexDismissBootCover === 'function') {
						global.__anexDismissBootCover();
					}
				});
			return;
		}

		if (global.__anexStartupTarget) {
			this.hideAutosaveRestorePrompt();
			return;
		}

		try {
			var raw = localStorage.getItem(AUTOSAVE_KEY);
			if (!raw) return;
			var saved = JSON.parse(raw);
			if (saved && saved.xml && saved.count > 0 && this.getAllCells().length === 0) {
				this.showAutosaveRestorePrompt(saved);
			}
		} catch (e) {}
	};

	// --- 7. Topology Auto-Builder ---
	AnexStudioController.prototype.generateTopologyOnCanvas = function(text) {
		var parsed = global.AnexNetLab.parseTopologyText(text);
		if (!parsed.nodes.length) {
			this.showToast('Enter flow syntax like: Client -> Firewall -> Server');
			return;
		}

		var g = this.graph;
		var model = g.getModel();
		var parent = g.getDefaultParent();
		var insertedByName = Object.create(null);

		model.beginUpdate();
		try {
			parsed.nodes.forEach(function(n) {
				var style = 'rounded=1;whiteSpace=wrap;html=1;fillColor=#FFFFFF;strokeColor=' + n.color + ';fontColor=#0F172A;fontStyle=1;strokeWidth=2;';
				insertedByName[n.label] = g.insertVertex(parent, null, n.label, n.x, n.y, n.w, n.h, style);
			});
			parsed.edges.forEach(function(e) {
				var src = insertedByName[e.from];
				var dst = insertedByName[e.to];
				if (src && dst) {
					var edgeStyle = 'edgeStyle=orthogonalEdgeStyle;rounded=1;strokeColor=#0284C7;fontColor=#0284C7;strokeWidth=2;flowAnimation=1;defaultLabelBackgroundColor=page;labelBackgroundColor=default;labelPadding=2 6;';
					g.insertEdge(parent, null, '', src, dst, edgeStyle);
				}
			});
		} finally {
			model.endUpdate();
		}
		g.fit(100, false, 0, true, false, false);
		this.showToast('Generated ' + parsed.nodes.length + ' nodes and ' + parsed.edges.length + ' animated links');
	};

	// --- UI Construction ---
	AnexStudioController.prototype.buildUI = function() {
		var self = this;

		// Bottom Floating Dock (Minimal icons at rest, expands smoothly per hovered option)
		var dock = document.createElement('div');
		dock.id = 'anex-studio-dock';
		dock.innerHTML = [
			'<div class="anex-dock-group anex-dock-hoverable" id="anex-flow-group">',
			'  <button type="button" class="anex-pill-btn anex-dock-btn active" id="anex-flow-toggle" title="Pause or Resume line animation"><span class="anex-dock-ico">&#9654;</span><span class="anex-dock-label">Flow</span></button>',
			'  <div class="anex-dock-extra">',
			'    <select class="anex-pill-select" id="anex-flow-speed" title="Packet flow speed">',
			'      <option value="1200">Slow</option>',
			'      <option value="500" selected>Normal</option>',
			'      <option value="200">Fast</option>',
			'    </select>',
			'    <select class="anex-pill-select" id="anex-flow-type" title="Animation style">',
			'      <option value="dash" selected>Dash</option>',
			'      <option value="dot">Dot</option>',
			'      <option value="ring">Ring</option>',
			'    </select>',
			'  </div>',
			'</div>',
			'<span class="anex-dock-sep"></span>',
			'<button type="button" class="anex-pill-btn anex-dock-btn anex-dock-hover-pill accent-emerald" id="anex-walk-btn" title="Step-by-step packet walkthrough"><span class="anex-dock-ico"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 4 20 12 6 20 6 4" fill="currentColor" fill-opacity="0.24"/></svg></span><span class="anex-dock-expand-lbl">Walkthrough</span></button>',
			'<button type="button" class="anex-pill-btn anex-dock-btn anex-dock-hover-pill accent-amber" id="anex-quiz-btn" title="Hide labels to test yourself"><span class="anex-dock-ico"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z" fill="currentColor" fill-opacity="0.18"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg></span><span class="anex-dock-expand-lbl">Quiz</span></button>',
			'<button type="button" class="anex-pill-btn anex-dock-btn anex-dock-hover-pill" id="anex-dark-btn" title="Apply Light Glass style to selected or all shapes"><span class="anex-dock-ico"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.2 4.8L19 10l-4.8 2.2L12 17l-2.2-4.8L5 10l4.8-2.2z" fill="currentColor" fill-opacity="0.22"/></svg></span><span class="anex-dock-expand-lbl">Light Glass</span></button>',
			'<span class="anex-dock-sep"></span>',
			'<button type="button" class="anex-pill-btn anex-dock-btn anex-dock-hover-pill" id="anex-tools-btn" title="CIDR, Topology Builder, Export & Share"><span class="anex-dock-ico"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v5.5L5.2 17.3A2.4 2.4 0 0 0 7.3 21h9.4a2.4 2.4 0 0 0 2.1-3.7L14 8.5V3"/></svg></span><span class="anex-dock-expand-lbl">Lab Tools</span></button>',
			'<button type="button" class="anex-pill-btn anex-dock-btn anex-dock-hover-pill" id="anex-cmd-btn" title="Quick Command & Search (Ctrl+K)"><span class="anex-dock-ico"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg></span><span class="anex-dock-expand-lbl">Quick Find</span></button>'
		].join('');
		document.body.appendChild(dock);
		this.dockEl = dock;

		// HUD Banner (Walkthrough / Quiz)
		var hud = document.createElement('div');
		hud.id = 'anex-hud-banner';
		hud.innerHTML = '<span id="anex-hud-text"></span><div id="anex-hud-actions" class="anex-row"></div>';
		document.body.appendChild(hud);
		this.hudBanner = hud;
		this.hudText = document.getElementById('anex-hud-text');
		this.hudActions = document.getElementById('anex-hud-actions');

		// Minimap & Zoom Pill
		var miniWrap = document.createElement('div');
		miniWrap.id = 'anex-minimap-wrap';
		miniWrap.innerHTML = [
			'<div id="anex-minimap-canvas"><span id="anex-minimap-empty">Canvas Overview</span></div>',
			'<div class="anex-zoom-bar">',
			'  <button type="button" class="anex-pill-btn" id="anex-zoom-out" title="Zoom Out">-</button>',
			'  <button type="button" class="anex-pill-btn" id="anex-zoom-pct" title="Reset 100%">100%</button>',
			'  <button type="button" class="anex-pill-btn" id="anex-zoom-in" title="Zoom In">+</button>',
			'  <button type="button" class="anex-pill-btn" id="anex-zoom-fit" title="Fit &amp; Recenter All Elements">Fit</button>',
			'  <button type="button" class="anex-pill-btn" id="anex-minimap-toggle" title="Toggle Minimap">Map</button>',
			'</div>'
		].join('');
		document.body.appendChild(miniWrap);
		this.minimapWrap = miniWrap;
		this.minimapCanvas = document.getElementById('anex-minimap-canvas');
		this.zoomPctBtn = document.getElementById('anex-zoom-pct');

		// Tools Drawer
		var panel = document.createElement('div');
		panel.id = 'anex-studio-panel';
		panel.innerHTML = [
			'<div class="anex-panel-hdr">',
			'  <div class="anex-panel-title">&#128736; AnexDRAW Creative &amp; Study Lab</div>',
			'  <button type="button" class="anex-icon-close" id="anex-panel-close">&times;</button>',
			'</div>',
			'<div class="anex-tabs">',
			'  <button type="button" class="anex-tab-btn active" data-tab="build">Smart Build</button>',
			'  <button type="button" class="anex-tab-btn" data-tab="study">Quiz &amp; Present</button>',
			'  <button type="button" class="anex-tab-btn" data-tab="export">Export</button>',
			'  <button type="button" class="anex-tab-btn" data-tab="share">Save &amp; Share</button>',
			'</div>',
			'<div class="anex-panel-body" id="anex-panel-body"></div>'
		].join('');
		document.body.appendChild(panel);
		this.panelEl = panel;
		this.panelBody = document.getElementById('anex-panel-body');

		// Toast & Autosave Restore Prompt
		var toast = document.createElement('div');
		toast.id = 'anex-studio-toast';
		document.body.appendChild(toast);
		this.toastEl = toast;

		var autoToast = document.createElement('div');
		autoToast.id = 'anex-autosave-toast';
		document.body.appendChild(autoToast);
		this.autoToastEl = autoToast;

		if (this.graph && this.graph.getModel) {
			this.graph.getModel().addListener(global.mxEvent.CHANGE, function() {
				if (self.autoToastEl && self.autoToastEl.style.display === 'flex' && self.getAllCells().length > 0) {
					self.hideAutosaveRestorePrompt();
				}
			});
		}

		// Dock Listeners
		document.getElementById('anex-flow-toggle').onclick = function() {
			self.flowEnabled = !self.flowEnabled;
			self.applyFlowSettings();
			self.showToast(self.flowEnabled ? 'Flow Animation Enabled' : 'Flow Animation Paused');
		};
		document.getElementById('anex-flow-speed').onchange = function(e) {
			self.flowSpeed = e.target.value;
			self.flowEnabled = true;
			self.applyFlowSettings();
		};
		document.getElementById('anex-flow-type').onchange = function(e) {
			self.flowType = e.target.value;
			self.flowEnabled = true;
			self.applyFlowSettings();
		};
		document.getElementById('anex-walk-btn').onclick = function() { self.toggleWalkthrough(); };
		document.getElementById('anex-quiz-btn').onclick = function() { self.toggleQuizMode(); };
		document.getElementById('anex-dark-btn').onclick = function() { self.applyCyberDarkToSelection(); };
		document.getElementById('anex-tools-btn').onclick = function() {
			var ws = self.ui && self.ui.__anexWorkspaceMounted;
			if (ws) {
				var alreadyOpen = ws.activeTab === 'lab' && !ws.collapsed;
				ws.setCollapsed(alreadyOpen);
				if (!alreadyOpen) ws.openTab('lab', self.activeTab);
				document.getElementById('anex-tools-btn').classList.toggle('active', !alreadyOpen);
				return;
			}
			var open = panel.style.display === 'flex';
			panel.style.display = open ? 'none' : 'flex';
			document.getElementById('anex-tools-btn').classList.toggle('active', !open);
			if (!open) self.renderTabContent();
			self.syncPositions();
		};
		var cmdBtn = document.getElementById('anex-cmd-btn');
		if (cmdBtn) {
			cmdBtn.onclick = function() {
				var ws = self.ui && self.ui.__anexWorkspaceMounted;
				if (ws && typeof ws.openCommandPalette === 'function') ws.openCommandPalette();
			};
		}
		document.getElementById('anex-panel-close').onclick = function() {
			panel.style.display = 'none';
			document.getElementById('anex-tools-btn').classList.remove('active');
		};

		panel.querySelectorAll('.anex-tab-btn').forEach(function(tabBtn) {
			tabBtn.onclick = function() {
				self.activeTab = tabBtn.getAttribute('data-tab');
				panel.querySelectorAll('.anex-tab-btn').forEach(function(b) {
					b.classList.toggle('active', b === tabBtn);
				});
				self.renderTabContent();
			};
		});

		// Zoom & Minimap Listeners
		document.getElementById('anex-zoom-out').onclick = function() { self.graph.zoomOut(); };
		document.getElementById('anex-zoom-in').onclick = function() { self.graph.zoomIn(); };
		document.getElementById('anex-zoom-pct').onclick = function() { self.graph.zoomTo(1); };
		document.getElementById('anex-zoom-fit').onclick = function() { self.fitAndRecenter(); };
		document.getElementById('anex-minimap-toggle').onclick = function() {
			self.minimapCollapsed = !self.minimapCollapsed;
			self.minimapCanvas.style.display = self.minimapCollapsed ? 'none' : 'block';
			document.getElementById('anex-minimap-toggle').classList.toggle('active', !self.minimapCollapsed);
			if (!self.minimapCollapsed && self.outline) {
				setTimeout(function() { self.outline.update(true); }, 30);
			}
			self.syncPositions();
		};
		document.getElementById('anex-minimap-toggle').classList.add('active');

		dock.style.display = 'flex';
		miniWrap.style.display = 'flex';
	};

	AnexStudioController.prototype.updateFlowButtons = function() {
		var toggleBtn = document.getElementById('anex-flow-toggle');
		if (!toggleBtn) return;
		toggleBtn.classList.toggle('active', this.flowEnabled);
		var ico = toggleBtn.querySelector('.anex-dock-ico');
		// The icon shows what a click does: play when paused, pause when running.
		if (ico) ico.innerHTML = this.flowEnabled ? '&#9208;' : '&#9654;';
		else toggleBtn.innerHTML = this.flowEnabled ? '&#9208; Flow' : '&#9654; Flow';
	};

	AnexStudioController.prototype.updateModeButtons = function() {
		var walkBtn = document.getElementById('anex-walk-btn');
		var quizBtn = document.getElementById('anex-quiz-btn');
		if (walkBtn) walkBtn.classList.toggle('active', this.walkState.active);
		if (quizBtn) quizBtn.classList.toggle('active', this.quizState.active);
	};

	AnexStudioController.prototype.showWalkthroughHud = function(label) {
		var self = this;
		this.hudText.textContent = label;
		this.hudActions.innerHTML = '';

		var prevBtn = makeMiniBtn('Prev', function() {
			self.walkState.index = (self.walkState.index - 1 + self.walkState.steps.length) % self.walkState.steps.length;
			self.renderWalkthroughStep();
		});
		var playBtn = makeMiniBtn(this.walkState.timer ? 'Pause' : 'Auto', function() {
			if (self.walkState.timer) {
				clearInterval(self.walkState.timer);
				self.walkState.timer = null;
			} else {
				self.walkState.timer = setInterval(function() {
					self.walkState.index = (self.walkState.index + 1) % self.walkState.steps.length;
					self.renderWalkthroughStep();
				}, 2200);
			}
			self.showWalkthroughHud(self.walkState.steps[self.walkState.index].label);
		});
		var nextBtn = makeMiniBtn('Next', function() {
			self.walkState.index = (self.walkState.index + 1) % self.walkState.steps.length;
			self.renderWalkthroughStep();
		});
		var exitBtn = makeMiniBtn('Exit', function() { self.exitWalkthrough(); });

		this.hudActions.appendChild(prevBtn);
		this.hudActions.appendChild(playBtn);
		this.hudActions.appendChild(nextBtn);
		this.hudActions.appendChild(exitBtn);
		this.hudBanner.style.display = 'flex';
		this.syncPositions();
	};

	AnexStudioController.prototype.showQuizHud = function() {
		var self = this;
		var total = this.quizState.hiddenOrder.length;
		var rev = this.quizState.revealed.size;
		this.hudText.textContent = 'Quiz Mode: Revealed ' + rev + ' / ' + total + ' (Click ? labels)';
		this.hudActions.innerHTML = '';
		this.hudActions.appendChild(makeMiniBtn('Reveal All', function() { self.revealAllQuiz(); }));
		this.hudActions.appendChild(makeMiniBtn('Exit Quiz', function() { self.exitQuizMode(); }));
		this.hudBanner.style.display = 'flex';
		this.syncPositions();
	};

	AnexStudioController.prototype.hideAutosaveRestorePrompt = function() {
		if (this.autoToastEl) {
			this.autoToastEl.style.display = 'none';
		}
	};

	AnexStudioController.prototype.showAutosaveRestorePrompt = function(saved) {
		var self = this;
		if (!this.autoToastEl || this.getAllCells().length > 0) return;
		this.autoToastEl.innerHTML = '<span>Unsaved session found: <strong>' + escapeHtml(saved.title) + '</strong> (' + saved.count + ' items)</span>';
		this.autoToastEl.appendChild(makeMiniBtn('Restore', function() {
			self.loadXmlString(saved.xml);
			self.hideAutosaveRestorePrompt();
			self.showToast('Session restored');
		}));
		this.autoToastEl.appendChild(makeMiniBtn('Dismiss', function() {
			self.hideAutosaveRestorePrompt();
		}));
		this.autoToastEl.style.display = 'flex';
	};

	// --- Tab Panels ---
	AnexStudioController.prototype.openTab = function(tabName) {
		this.activeTab = tabName || 'build';
		if (this.ui && this.ui.__anexWorkspaceMounted) {
			this.ui.__anexWorkspaceMounted.openTab('lab', this.activeTab);
			var tb = document.getElementById('anex-tools-btn');
			if (tb) tb.classList.add('active');
			return;
		}
		if (this.panelEl) {
			this.panelEl.style.display = 'flex';
			var toolsBtn = document.getElementById('anex-tools-btn');
			if (toolsBtn) toolsBtn.classList.add('active');
			this.panelEl.querySelectorAll('.anex-tab-btn').forEach(function(b) {
				b.classList.toggle('active', b.getAttribute('data-tab') === this.activeTab);
			}, this);
			this.renderTabContent();
			this.syncPositions();
		}
	};

	AnexStudioController.prototype.renderTabContent = function() {
		if (this.activeTab === 'build' || this.activeTab === 'cidr' || this.activeTab === 'topo') return this.renderSmartBuildTab();
		if (this.activeTab === 'study') return this.renderStudyTab();
		if (this.activeTab === 'export') return this.renderExportTab();
		return this.renderShareTab();
	};

	AnexStudioController.prototype.renderSmartBuildTab = function() {
		var self = this;
		var presets = {
			study: 'Topic Concept -> Key Formulas -> Solved Examples -> Practice Quiz',
			workflow: 'Idea Brief -> Design Draft -> Team Review, QA Test -> Publish',
			decision: 'Start -> Check Criteria -> Option A, Option B -> Summary Result',
			app: 'User Browser -> API Service -> Core Logic, Worker -> Database'
		};
		this.panelBody.innerHTML = [
			'<div class="anex-card">',
			'  <div class="anex-label">1-Click Flow Templates</div>',
			'  <div class="anex-chip-grid" id="anex-universal-presets"></div>',
			'</div>',
			'<div class="anex-card">',
			'  <div class="anex-label">Text to Diagram (Stage1 -&gt; Stage2, Split -&gt; Goal)</div>',
			'  <textarea class="anex-textarea" id="anex-topo-input"></textarea>',
			'  <div class="anex-row">',
			'    <button type="button" class="anex-btn" id="anex-topo-build" style="flex:1">Build Diagram on Canvas</button>',
			'  </div>',
			'</div>',
			'<div class="anex-card">',
			'  <div class="anex-label">Quick Status &amp; Note Badges (Append to Selected)</div>',
			'  <div class="anex-chip-grid" id="anex-universal-tags"></div>',
			'</div>'
		].join('');

		var ta = document.getElementById('anex-topo-input');
		ta.value = presets.study;

		var presetsBox = document.getElementById('anex-universal-presets');
		[
			{ id: 'study', name: 'Study Plan' },
			{ id: 'workflow', name: 'Project Workflow' },
			{ id: 'decision', name: 'Decision Tree' },
			{ id: 'app', name: 'App System' }
		].forEach(function(item) {
			var b = document.createElement('button');
			b.type = 'button';
			b.className = 'anex-chip';
			b.textContent = item.name;
			b.onclick = function() { ta.value = presets[item.id]; };
			presetsBox.appendChild(b);
		});

		document.getElementById('anex-topo-build').onclick = function() {
			self.generateTopologyOnCanvas(ta.value);
		};

		var tagBox = document.getElementById('anex-universal-tags');
		['Done', 'In Progress', 'Priority: High', 'Key Concept', 'Review', 'Step 1', 'Important', 'Verified'].forEach(function(tagText) {
			var chip = document.createElement('button');
			chip.type = 'button';
			chip.className = 'anex-chip';
			chip.textContent = '+ ' + tagText;
			chip.onclick = function() {
				var sel = self.graph.getSelectionCell();
				if (!sel) {
					self.showToast('Select any shape or connector on canvas first');
					return;
				}
				var cur = String(sel.value || '').trim();
				self.graph.getModel().beginUpdate();
				try {
					self.graph.getModel().setValue(sel, cur ? (cur + ' [' + tagText + ']') : tagText);
				} finally {
					self.graph.getModel().endUpdate();
				}
				self.showToast('Added [' + tagText + '] badge');
			};
			tagBox.appendChild(chip);
		});
	};

	AnexStudioController.prototype.renderStudyTab = function() {
		var self = this;
		this.panelBody.innerHTML = [
			'<div class="anex-card">',
			'  <div class="anex-label">Self-Test Quiz Mode</div>',
			'  <div style="font-size:11px;color:#475569;line-height:1.45;">Temporarily hides labels behind question marks so you can click items to test recall &amp; study.</div>',
			'  <div class="anex-row">',
			'    <button type="button" class="anex-btn" id="anex-lab-quiz-toggle" style="flex:1">' + (this.quizState.active ? 'Exit Quiz Mode' : 'Start Quiz Mode') + '</button>',
			'    <button type="button" class="anex-btn secondary" id="anex-lab-quiz-rev">Reveal All</button>',
			'  </div>',
			'</div>',
			'<div class="anex-card">',
			'  <div class="anex-label">Step-by-Step Presentation</div>',
			'  <div style="font-size:11px;color:#475569;line-height:1.45;">Spotlights connected nodes in sequence so anyone can follow the flow effortlessly.</div>',
			'  <div class="anex-row">',
			'    <button type="button" class="anex-btn" id="anex-lab-walk-toggle" style="flex:1">' + (this.walkState.active ? 'Stop Walkthrough' : 'Start Walkthrough') + '</button>',
			'    <button type="button" class="anex-btn secondary" id="anex-lab-glass-btn">Light Glass All</button>',
			'  </div>',
			'</div>',
			'<div class="anex-card">',
			'  <div class="anex-label">Flow Line Animation</div>',
			'  <div class="anex-row">',
			'    <button type="button" class="anex-btn secondary" id="anex-lab-flow-tgl" style="flex:1">' + (this.flowEnabled ? 'Pause Motion' : 'Resume Motion') + '</button>',
			'  </div>',
			'</div>'
		].join('');

		document.getElementById('anex-lab-quiz-toggle').onclick = function() {
			self.toggleQuizMode();
			self.renderStudyTab();
		};
		document.getElementById('anex-lab-quiz-rev').onclick = function() {
			self.revealAllQuiz();
		};
		document.getElementById('anex-lab-walk-toggle').onclick = function() {
			self.toggleWalkthrough();
			self.renderStudyTab();
		};
		document.getElementById('anex-lab-glass-btn').onclick = function() {
			self.applyCyberDarkToSelection();
		};
		document.getElementById('anex-lab-flow-tgl').onclick = function() {
			self.flowEnabled = !self.flowEnabled;
			self.applyFlowSettings();
			self.renderStudyTab();
		};
	};

	AnexStudioController.prototype.renderExportTab = function() {
		var self = this;
		this.panelBody.innerHTML = [
			'<div class="anex-card">',
			'  <div class="anex-label">High-Res Light Blueprint Exports</div>',
			'  <div style="font-size:11.5px;color:#475569;line-height:1.45;">Exports your diagram with the #F6FAFF glossy blueprint grid background baked in cleanly for lab records, reports, and slides.</div>',
			'  <div class="anex-row">',
			'    <button type="button" class="anex-btn" id="anex-exp-png" style="flex:1">Export Light PNG (2x)</button>',
			'    <button type="button" class="anex-btn secondary" id="anex-exp-svg" style="flex:1">Export Light SVG</button>',
			'  </div>',
			'  <button type="button" class="anex-btn secondary" id="anex-exp-xml">Download .anexdraw Project File</button>',
			'</div>'
		].join('');
		document.getElementById('anex-exp-png').onclick = function() { self.exportDarkDiagram('png'); };
		document.getElementById('anex-exp-svg').onclick = function() { self.exportDarkDiagram('svg'); };
		document.getElementById('anex-exp-xml').onclick = function() { self.exportDarkDiagram('anexdraw'); };
	};

	AnexStudioController.prototype.renderShareTab = function() {
		var self = this;
		var defaultTitle = (this.ui.getBaseFilename ? this.ui.getBaseFilename(false) : 'Lab Topology') || 'Lab Topology';
		this.panelBody.innerHTML = [
			'<div class="anex-card">',
			'  <div class="anex-label">Save &amp; Generate Share Link (/api/diagrams)</div>',
			'  <input class="anex-input" id="anex-save-title" placeholder="Diagram Title" value="' + escapeHtml(defaultTitle) + '">',
			'  <div class="anex-row">',
			'    <input class="anex-input" id="anex-save-author" placeholder="Student / Author Name" value="Student">',
			'    <button type="button" class="anex-btn" id="anex-save-btn">Save &amp; Copy Link</button>',
			'    <button type="button" class="anex-btn secondary" id="anex-share-print-btn" title="Open Printer Setup">&#128424; Print</button>',
			'  </div>',
			'  <div id="anex-share-url-box" style="font-size:11px;color:#0284C7;word-break:break-all;"></div>',
			'</div>',
			'<div class="anex-card">',
			'  <div class="anex-label">Saved Workspace Diagrams</div>',
			'  <div id="anex-saved-list" style="display:flex;flex-direction:column;gap:6px;">Loading...</div>',
			'</div>'
		].join('');

		var shareBox = document.getElementById('anex-share-url-box');
		if (this.currentShareId) {
			shareBox.textContent = window.location.origin + '/?diagram=' + this.currentShareId;
		}

		var refreshList = function() {
			var box = document.getElementById('anex-saved-list');
			if (!box) return;
			fetch('/api/diagrams')
				.then(function(r) { return r.json(); })
				.then(function(data) {
					var items = (data && data.diagrams) || [];
					box.innerHTML = '';
					if (!items.length) {
						box.innerHTML = '<div style="font-size:11px;color:#64748B;">No diagrams saved on server yet.</div>';
						return;
					}
					items.forEach(function(item) {
						var row = document.createElement('div');
						row.className = 'anex-saved-item';
						row.innerHTML = '<div class="anex-saved-meta"><strong>' + escapeHtml(item.title) + '</strong><small>' + escapeHtml(item.author) + ' &bull; ' + item.cellCount + ' cells</small></div>';
						var acts = document.createElement('div');
						acts.className = 'anex-row';
						acts.appendChild(makeMiniBtn('Open', function() {
							fetch('/api/diagrams/' + encodeURIComponent(item.id))
								.then(function(r) { return r.json(); })
								.then(function(full) {
									if (full && full.xml) {
										self.currentShareId = full.id;
										window.history.replaceState(null, '', '/?diagram=' + encodeURIComponent(full.id));
										self.loadXmlString(full.xml);
										self.showToast('Opened ' + full.title);
									}
								});
						}));
						acts.appendChild(makeMiniBtn('Del', function() {
							fetch('/api/diagrams/' + encodeURIComponent(item.id), { method: 'DELETE' })
								.then(function() { refreshList(); });
						}));
						row.appendChild(acts);
						box.appendChild(row);
					});
				})
				.catch(function() {
					box.innerHTML = '<div style="font-size:11px;color:#DC2626;">Failed to fetch diagrams.</div>';
				});
		};
		refreshList();

		var printFromShareBtn = document.getElementById('anex-share-print-btn');
		if (printFromShareBtn) {
			printFromShareBtn.onclick = function() {
				if (global.AnexPrint && typeof global.AnexPrint.open === 'function') {
					global.AnexPrint.open();
				}
			};
		}

		document.getElementById('anex-save-btn').onclick = function() {
			var title = document.getElementById('anex-save-title').value;
			var author = document.getElementById('anex-save-author').value;
			var xml = self.getXmlString();
			fetch('/api/diagrams', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					id: self.currentShareId || undefined,
					title: title,
					author: author,
					xml: xml
				})
			})
				.then(function(r) { return r.json(); })
				.then(function(saved) {
					if (saved && saved.id) {
						self.currentShareId = saved.id;
						var shareUrl = window.location.origin + '/?diagram=' + encodeURIComponent(saved.id);
						window.history.replaceState(null, '', '/?diagram=' + encodeURIComponent(saved.id));
						shareBox.textContent = shareUrl;
						self.saveToRecentHistory(saved.title, xml);
						if (navigator.clipboard && navigator.clipboard.writeText) {
							navigator.clipboard.writeText(shareUrl).catch(function() {});
						}
						self.showToast('Saved! Share link copied');
						refreshList();
					}
				})
				.catch(function() {
					self.showToast('Failed to save diagram');
				});
		};
	};

	AnexStudioController.prototype.fitAndRecenter = function() {
		var g = this.graph;
		if (!g) return;
		var cells = g.getChildCells(g.getDefaultParent(), true, true);
		if (cells && cells.length > 0) {
			if (typeof global.__anexRecenterAndFit === 'function') {
				global.__anexRecenterAndFit(g);
			} else {
				g.fit(96, false, 0, true, false, false);
				g.view.setScale(Math.min(1.18, g.view.scale * 0.88));
				var b = g.getGraphBounds();
				var c = g.container;
				if (b && c) {
					c.scrollLeft = Math.max(0, b.x + b.width / 2 - c.clientWidth / 2);
					c.scrollTop = Math.max(0, b.y + b.height / 2 - c.clientHeight / 2);
				}
			}
		} else {
			g.zoomTo(1);
			if (g.container) {
				g.container.scrollLeft = 0;
				g.container.scrollTop = 0;
			}
			this.showToast('Canvas centered at 100%');
		}
		if (this.zoomPctBtn) {
			this.zoomPctBtn.textContent = Math.round((g.view.scale || 1) * 100) + '%';
		}
		if (this.outline && typeof this.outline.update === 'function') {
			var out = this.outline;
			setTimeout(function() { out.update(true); }, 35);
		}
	};

	AnexStudioController.prototype.syncMinimapEmptyState = function() {
		var badge = document.getElementById('anex-minimap-empty');
		if (!badge || !this.graph) return;
		var cells = this.graph.getChildCells(this.graph.getDefaultParent(), true, true);
		badge.style.display = (cells && cells.length > 0) ? 'none' : 'flex';
	};

	AnexStudioController.prototype.initMinimap = function() {
		if (global.mxOutline && this.minimapCanvas) {
			var self = this;
			this.minimapCanvas.style.colorScheme = 'light';
			var outline = new global.mxOutline(this.graph, this.minimapCanvas);
			outline.border = 10;
			outline.updateOnPan = true;

			outline.getViewBox = function() {
				var src = this.source;
				var gb = src.getGraphBounds();
				var c = src.container;
				var vw = c ? (c.clientWidth || 960) : 960;
				var vh = c ? (c.clientHeight || 640) : 640;
				var vx = this.isScrolling() ? c.scrollLeft : -src.panDx;
				var vy = this.isScrolling() ? c.scrollTop : -src.panDy;

				var minX = vx;
				var minY = vy;
				var maxX = vx + vw;
				var maxY = vy + vh;

				if (gb && gb.width > 0 && gb.height > 0) {
					minX = Math.min(minX, gb.x - 40);
					minY = Math.min(minY, gb.y - 40);
					maxX = Math.max(maxX, gb.x + gb.width + 40);
					maxY = Math.max(maxY, gb.y + gb.height + 40);
				}

				var uW = Math.max(600, maxX - minX);
				var uH = Math.max(360, maxY - minY);
				var targetRatio = 200 / 112;
				if (uW / uH < targetRatio) {
					var newW = uH * targetRatio;
					minX -= (newW - uW) / 2;
					uW = newW;
				} else {
					var newH = uW / targetRatio;
					minY -= (newH - uH) / 2;
					uH = newH;
				}
				return new global.mxRectangle(Math.round(minX), Math.round(minY), Math.round(uW), Math.round(uH));
			};

			var origCreateSvg = outline.createSvg;
			outline.createSvg = function() {
				var svg = origCreateSvg.apply(this, arguments);
				svg.style.overflow = 'hidden';
				svg.style.borderRadius = '0px';
				svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
				return svg;
			};

			var origCreateVp = outline.createViewport;
			outline.createViewport = function() {
				var vp = origCreateVp.apply(this, arguments);
				vp.setAttribute('stroke', '#0284C7');
				vp.setAttribute('fill', '#0EA5E9');
				vp.setAttribute('fill-opacity', '0.13');
				vp.setAttribute('stroke-width', '2');
				vp.setAttribute('rx', '4');
				return vp;
			};

			var origUpdate = outline.update;
			outline.update = function(revalidate) {
				self.syncMinimapEmptyState();
				return origUpdate.call(this, revalidate);
			};

			this.outline = outline;
			this.syncMinimapEmptyState();
			setTimeout(function() {
				outline.update(true);
			}, 120);
		}
	};

	AnexStudioController.prototype.bindEvents = function() {
		var self = this;
		var g = this.graph;

		var updateZoomLabel = function() {
			if (self.zoomPctBtn) {
				self.zoomPctBtn.textContent = Math.round((g.view.scale || 1) * 100) + '%';
			}
		};
		g.view.addListener(global.mxEvent.SCALE, updateZoomLabel);
		g.view.addListener(global.mxEvent.SCALE_AND_TRANSLATE, updateZoomLabel);
		g.view.addListener(global.mxEvent.AFTER_RENDER, function() {
			if (self.walkState.active) {
				var step = self.walkState.steps[self.walkState.index];
				self.applyWalkthroughVisuals(step ? step.cells : null);
			}
		});
		g.getModel().addListener(global.mxEvent.CHANGE, function() {
			self.scheduleAutosave();
			if (self.darkStyleState && self.darkStyleState.active) {
				var anyAlive = self.darkStyleState.snapshots.some(function(entry) {
					return entry && entry.cell && g.getModel().contains(entry.cell);
				});
				if (!anyAlive) {
					self.resetDarkStyleState();
				}
			}
		});
		g.addListener(global.mxEvent.CLICK, function(_sender, evt) {
			if (!self.quizState.active) return;
			var cell = evt.getProperty('cell');
			if (cell) self.revealQuizCell(cell);
		});

		window.addEventListener('resize', function() { self.syncPositions(); });
		window.addEventListener('mouseup', function() { setTimeout(function() { self.syncPositions(); }, 40); });
		setInterval(function() { self.syncPositions(); }, 700);
	};

	AnexStudioController.prototype.syncPositions = function() {
		var container = document.querySelector('.geDiagramContainer');
		if (!container) return;
		// Visible canvas area, minus panels docked over it (e.g. the network inspector).
		var layout = global.AnexDraw && global.AnexDraw.layout;
		var r = (layout && layout.canvasRect()) || container.getBoundingClientRect();
		if (r.width <= 0 || r.height <= 0) return;

		var miniW = this.minimapWrap ? (this.minimapWrap.offsetWidth || 170) : 170;
		var miniH = this.minimapWrap ? (this.minimapWrap.offsetHeight || 138) : 138;
		var dockW = this.dockEl ? (this.dockEl.offsetWidth || 560) : 560;
		var centerX = r.left + r.width / 2;

		if (this.minimapWrap) {
			this.minimapWrap.style.left = Math.max(r.left + 8, r.right - miniW - 14) + 'px';
			this.minimapWrap.style.top = Math.max(r.top + 8, r.bottom - miniH - 18) + 'px';
		}
		if (this.dockEl) {
			var availW = Math.max(220, r.width - miniW - 40);
			var maxCenterX = r.right - miniW - 24 - Math.min(dockW / 2, availW / 2);
			var desiredCenter = Math.min(centerX, maxCenterX);
			var minCenter = r.left + 14 + Math.min(dockW / 2, availW / 2);
			desiredCenter = Math.max(minCenter, desiredCenter);
			this.dockEl.style.left = Math.round(desiredCenter) + 'px';
			this.dockEl.style.top = (r.bottom - 76) + 'px';
			this.dockEl.style.transform = 'translateX(-50%)';
			this.dockEl.style.maxWidth = availW + 'px';
		}
		if (this.hudBanner && this.hudBanner.style.display === 'flex') {
			this.hudBanner.style.left = centerX + 'px';
			this.hudBanner.style.top = (r.top + 12) + 'px';
			this.hudBanner.style.transform = 'translateX(-50%)';
		}
		if (this.panelEl && this.panelEl.style.display === 'flex') {
			this.panelEl.style.left = centerX + 'px';
			this.panelEl.style.bottom = (window.innerHeight - r.bottom + 54) + 'px';
			this.panelEl.style.transform = 'translateX(-50%)';
		}
	};

	// Helpers
	function stripHtml(val) {
		var tmp = document.createElement('div');
		tmp.innerHTML = String(val || '');
		return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
	}

	function escapeHtml(str) {
		return String(str || '').replace(/[&<>"']/g, function(ch) {
			return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
		});
	}

	function kvHtml(k, v) {
		return '<div class="anex-kv"><span>' + escapeHtml(k) + '</span><strong>' + escapeHtml(v) + '</strong></div>';
	}

	function makeMiniBtn(label, onClick) {
		var b = document.createElement('button');
		b.type = 'button';
		b.className = 'anex-pill-btn';
		b.textContent = label;
		b.onclick = onClick;
		return b;
	}

	function triggerDownload(blob, filename) {
		var url = URL.createObjectURL(blob);
		var a = document.createElement('a');
		a.href = url;
		a.download = filename;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
	}

	global.AnexStudio = {
		mount: function(ui) {
			if (!ui || !ui.editor || !ui.editor.graph || ui.__anexStudioMounted) return null;
			ui.__anexStudioMounted = new AnexStudioController(ui);
			return ui.__anexStudioMounted;
		}
	};
})(window);
