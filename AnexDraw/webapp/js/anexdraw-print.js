(function(global) {
	'use strict';

	var PAPER_DIMS_MM = {
		A4: { w: 210, h: 297 },
		A3: { w: 297, h: 420 },
		Letter: { w: 215.9, h: 279.4 },
		Legal: { w: 215.9, h: 355.6 },
		Tabloid: { w: 279.4, h: 431.8 }
	};

	var BROWSER_PRINTER_OPTION = {
		name: 'System / Browser Print Dialog (Local & Wi-Fi Printers)',
		isDefault: false,
		isBrowserOnly: true,
		supportsColor: true,
		canDuplex: true,
		maximumCopies: 50,
		isValid: true,
		isVirtual: false,
		isOnline: true,
		status: 'Browser Print',
		portName: 'OS Print Dialog',
		driverName: 'Choose any connected USB / Wi-Fi / PDF printer',
		paperSizes: ['A4', 'A3', 'Letter', 'Legal', 'Tabloid'],
		resolutions: ['High', 'Medium']
	};

	var PrintManager = {
		ui: null,
		modalEl: null,
		printers: [],
		selectedPrinter: null,
		environment: null,
		searchQuery: '',
		previewZoom: 'fit',
		options: {
			copies: 1,
			landscape: true,
			paperSize: 'A4',
			color: true,
			duplex: 'Simplex',
			fitToPage: true,
			appearance: 'light',
			marginMm: 12,
			gridStyle: 'none',
			watermarkMode: 'center',
			watermarkOpacity: '0.065',
			showHeader: false,
			showFooter: false,
			showFrame: false
		},
		offscreenHost: null,
		offscreenGraph: null,
		logoDataUrl: null,
		logoLoadPromise: null,
		bakedLogoCache: {},
		overlayHideTimer: null
	};

	function ensureBakedWatermarkUrl(appearance, opacityStr, grayscale) {
		var src = PrintManager.logoDataUrl;
		if (!src) return Promise.resolve(null);
		var key = appearance + '|' + String(opacityStr || '0.065') + '|' + (grayscale ? '1' : '0');
		if (PrintManager.bakedLogoCache[key]) return Promise.resolve(PrintManager.bakedLogoCache[key]);
		if (typeof document === 'undefined' || typeof document.createElement !== 'function' || typeof Image === 'undefined') {
			return Promise.resolve(src);
		}
		return new Promise(function(resolve) {
			try {
				var img = new Image();
				img.onload = function() {
					try {
						var size = 256;
						var canvas = document.createElement('canvas');
						canvas.width = size;
						canvas.height = size;
						var ctx = canvas && canvas.getContext ? (canvas.getContext('2d', { alpha: false }) || canvas.getContext('2d')) : null;
						if (!ctx) { resolve(src); return; }
						ctx.fillStyle = appearance === 'dark' ? '#05070B' : '#FFFFFF';
						ctx.fillRect(0, 0, size, size);
						var op = Math.max(0.02, Math.min(0.4, parseFloat(opacityStr || '0.065') || 0.065));
						if (appearance === 'dark') op = Math.min(0.24, op + 0.02);
						ctx.globalAlpha = op;
						ctx.drawImage(img, 0, 0, size, size);
						ctx.globalAlpha = 1;
						if (grayscale) applyDeterministicGrayscale(ctx, size, size);
						var baked = canvas.toDataURL('image/png');
						PrintManager.bakedLogoCache[key] = baked;
						resolve(baked);
					} catch (err) {
						resolve(src);
					}
				};
				img.onerror = function() { resolve(src); };
				img.src = src;
			} catch (e) {
				resolve(src);
			}
		});
	}

	function ensureWatermarkLogoDataUrl() {
		if (PrintManager.logoDataUrl) return Promise.resolve(PrintManager.logoDataUrl);
		if (PrintManager.logoLoadPromise) return PrintManager.logoLoadPromise;
		PrintManager.logoLoadPromise = fetch('images/anexgate-icon.png')
			.then(function(res) {
				if (!res.ok) throw new Error('Logo fetch failed');
				return res.blob();
			})
			.then(function(blob) {
				return new Promise(function(resolve) {
					var reader = new FileReader();
					reader.onloadend = function() {
						PrintManager.logoDataUrl = typeof reader.result === 'string' ? reader.result : null;
						resolve(PrintManager.logoDataUrl);
					};
					reader.onerror = function() { resolve(null); };
					reader.readAsDataURL(blob);
				});
			})
			.catch(function() { return null; });
		return PrintManager.logoLoadPromise;
	}

	function parseSvgViewBox(svgEl) {
		var vb = (svgEl.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
		if (vb.length === 4 && vb.every(function(n) { return !isNaN(n); }) && vb[2] > 0 && vb[3] > 0) {
			return { x: vb[0], y: vb[1], w: vb[2], h: vb[3] };
		}
		var w = parseFloat(svgEl.getAttribute('width')) || 1200;
		var h = parseFloat(svgEl.getAttribute('height')) || 800;
		return { x: 0, y: 0, w: w, h: h };
	}

	function injectBackgroundLogoWatermark(svgEl, appearance, opts) {
		if (!svgEl) return;
		var mode = PrintManager.options.watermarkMode || 'center';
		if (mode === 'off') return;

		var opaqueBake = Boolean(opts && opts.opaqueBake);
		var grayscale = Boolean(opts && opts.grayscale);
		var ns = 'http://www.w3.org/2000/svg';
		var xlinkNs = 'http://www.w3.org/1999/xlink';
		var existing = svgEl.querySelector('#anex-print-watermark');
		if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

		var box = parseSvgViewBox(svgEl);
		var wmGroup = document.createElementNS(ns, 'g');
		wmGroup.setAttribute('id', 'anex-print-watermark');
		wmGroup.setAttribute('pointer-events', 'none');
		var baseOp = parseFloat(PrintManager.options.watermarkOpacity || '0.065') || 0.065;
		var effectiveOp = appearance === 'dark' ? Math.min(0.2, baseOp + 0.015) : baseOp;
		var cacheKey = appearance + '|' + String(PrintManager.options.watermarkOpacity || '0.065') + '|' + (grayscale ? '1' : '0');
		var bakedUrl = opaqueBake ? PrintManager.bakedLogoCache[cacheKey] : null;
		if (!bakedUrl) {
			wmGroup.setAttribute('opacity', String(effectiveOp));
		}
		var activeLogoUrl = bakedUrl || PrintManager.logoDataUrl;

		var appendStampAt = function(cx, cy, logoSize, includeLabel) {
			if (activeLogoUrl) {
				var imgEl = document.createElementNS(ns, 'image');
				imgEl.setAttribute('x', String(Math.round(cx - logoSize / 2)));
				imgEl.setAttribute('y', String(Math.round(cy - logoSize / 2 - (includeLabel ? logoSize * 0.06 : 0))));
				imgEl.setAttribute('width', String(logoSize));
				imgEl.setAttribute('height', String(logoSize));
				imgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet');
				imgEl.setAttribute('href', activeLogoUrl);
				imgEl.setAttributeNS(xlinkNs, 'xlink:href', activeLogoUrl);
				wmGroup.appendChild(imgEl);
			} else {
				var ring = document.createElementNS(ns, 'circle');
				ring.setAttribute('cx', String(Math.round(cx)));
				ring.setAttribute('cy', String(Math.round(cy - (includeLabel ? logoSize * 0.06 : 0))));
				ring.setAttribute('r', String(Math.round(logoSize * 0.42)));
				ring.setAttribute('fill', 'none');
				ring.setAttribute('stroke', appearance === 'dark' ? '#38BDF8' : (opaqueBake ? '#CBD5E1' : '#0284C7'));
				ring.setAttribute('stroke-width', String(Math.max(4, Math.round(logoSize * 0.06))));
				wmGroup.appendChild(ring);
			}
			if (includeLabel) {
				var brandText = document.createElementNS(ns, 'text');
				brandText.setAttribute('x', String(Math.round(cx)));
				brandText.setAttribute('y', String(Math.round(cy + logoSize * 0.54)));
				brandText.setAttribute('text-anchor', 'middle');
				brandText.setAttribute('font-family', 'system-ui, -apple-system, Segoe UI, sans-serif');
				brandText.setAttribute('font-size', String(Math.max(12, Math.round(logoSize * 0.14))));
				brandText.setAttribute('font-weight', '700');
				brandText.setAttribute('letter-spacing', '2.5');
				var labelFill = appearance === 'dark'
					? (bakedUrl ? '#1E3A5F' : '#93C5FD')
					: (bakedUrl ? (grayscale ? '#E2E8F0' : '#DCE8F5') : '#0369A1');
				brandText.setAttribute('fill', labelFill);
				brandText.textContent = 'AnexDRAW';
				wmGroup.appendChild(brandText);
			}
		};

		var minSide = Math.max(120, Math.min(box.w, box.h));
		if (mode === 'tiled') {
			var stepX = Math.max(220, Math.round(box.w / 3));
			var stepY = Math.max(180, Math.round(box.h / 2.5));
			var tileSize = Math.round(Math.min(130, Math.max(64, minSide * 0.22)));
			for (var ty = box.y + stepY * 0.45; ty < box.y + box.h; ty += stepY) {
				for (var tx = box.x + stepX * 0.45; tx < box.x + box.w; tx += stepX) {
					var wrapG = document.createElementNS(ns, 'g');
					wrapG.setAttribute('transform', 'rotate(-18 ' + Math.round(tx) + ' ' + Math.round(ty) + ')');
					var prevAppend = wmGroup;
					wmGroup = wrapG;
					appendStampAt(tx, ty, tileSize, true);
					wmGroup = prevAppend;
					wmGroup.appendChild(wrapG);
				}
			}
		} else if (mode === 'corner') {
			var cornerSize = Math.round(Math.min(120, Math.max(54, minSide * 0.16)));
			appendStampAt(box.x + box.w - cornerSize * 0.72, box.y + box.h - cornerSize * 0.8, cornerSize, true);
		} else {
			var logoSize = Math.round(Math.min(340, Math.max(110, minSide * 0.38)));
			appendStampAt(box.x + box.w / 2, box.y + box.h / 2, logoSize, true);
		}

		var insertBeforeTarget = svgEl.querySelector('g') || null;
		svgEl.insertBefore(wmGroup, insertBeforeTarget);
	}

	function injectSheetChromeAndGrid(svgEl, appearance, grayscale) {
		if (!svgEl) return;
		var ns = 'http://www.w3.org/2000/svg';
		var opts = PrintManager.options;
		var box = parseSvgViewBox(svgEl);
		var minSide = Math.max(400, Math.min(box.w, box.h));
		var u = Math.max(1, minSide / 800);
		var defs = svgEl.querySelector('defs') || svgEl.insertBefore(document.createElementNS(ns, 'defs'), svgEl.firstChild);
		var firstGroup = svgEl.querySelector('g') || null;

		var gridChoice = appearance === 'dark' && opts.gridStyle === 'none' ? 'lines' : opts.gridStyle;
		if (gridChoice === 'lines' || gridChoice === 'dots') {
			var step = Math.round((gridChoice === 'dots' ? 20 : 40) * u);
			var pat = document.createElementNS(ns, 'pattern');
			pat.setAttribute('id', 'anex-print-grid');
			pat.setAttribute('width', String(step));
			pat.setAttribute('height', String(step));
			pat.setAttribute('patternUnits', 'userSpaceOnUse');
			if (gridChoice === 'dots') {
				var dot = document.createElementNS(ns, 'circle');
				dot.setAttribute('cx', String(Math.round(step / 2)));
				dot.setAttribute('cy', String(Math.round(step / 2)));
				dot.setAttribute('r', String(Math.max(1.2, Math.round(1.3 * u * 10) / 10)));
				dot.setAttribute('fill', appearance === 'dark' ? '#1E3A5F' : (grayscale ? '#CBD5E1' : '#BAE6FD'));
				pat.appendChild(dot);
			} else {
				var path = document.createElementNS(ns, 'path');
				path.setAttribute('d', 'M ' + step + ' 0 L 0 0 0 ' + step);
				path.setAttribute('fill', 'none');
				path.setAttribute('stroke', appearance === 'dark' ? '#172554' : (grayscale ? '#E2E8F0' : '#E0F2FE'));
				path.setAttribute('stroke-width', String(Math.max(1, Math.round(u))));
				pat.appendChild(path);
			}
			defs.appendChild(pat);

			var gridRect = document.createElementNS(ns, 'rect');
			gridRect.setAttribute('x', String(box.x));
			gridRect.setAttribute('y', String(box.y));
			gridRect.setAttribute('width', String(box.w));
			gridRect.setAttribute('height', String(box.h));
			gridRect.setAttribute('fill', 'url(#anex-print-grid)');
			svgEl.insertBefore(gridRect, firstGroup);
		}

		if (opts.showFrame) {
			var inset = Math.round(6 * u);
			var frame = document.createElementNS(ns, 'rect');
			frame.setAttribute('x', String(box.x + inset));
			frame.setAttribute('y', String(box.y + inset));
			frame.setAttribute('width', String(Math.max(10, box.w - 2 * inset)));
			frame.setAttribute('height', String(Math.max(10, box.h - 2 * inset)));
			frame.setAttribute('rx', String(Math.round(6 * u)));
			frame.setAttribute('fill', 'none');
			frame.setAttribute('stroke', appearance === 'dark' ? '#475569' : (grayscale ? '#334155' : '#94A3B8'));
			frame.setAttribute('stroke-width', String(Math.max(2, Math.round(2.2 * u))));
			svgEl.appendChild(frame);
		}

		if (opts.showHeader) {
			var rawName = (PrintManager.ui && PrintManager.ui.getBaseFilename ? PrintManager.ui.getBaseFilename(false) : 'AnexDRAW Diagram') || 'AnexDRAW Diagram';
			var hdrTxt = document.createElementNS(ns, 'text');
			hdrTxt.setAttribute('x', String(Math.round(box.x + 18 * u)));
			hdrTxt.setAttribute('y', String(Math.round(box.y + 30 * u)));
			hdrTxt.setAttribute('font-family', 'system-ui, -apple-system, Segoe UI, sans-serif');
			hdrTxt.setAttribute('font-size', String(Math.round(18 * u)));
			hdrTxt.setAttribute('font-weight', '700');
			hdrTxt.setAttribute('fill', appearance === 'dark' ? '#E2E8F0' : (grayscale ? '#000000' : '#0F172A'));
			hdrTxt.textContent = rawName.replace(/\.(anexdraw|drawio)$/i, '');
			svgEl.appendChild(hdrTxt);
		}

		if (opts.showFooter) {
			var ftrTxt = document.createElementNS(ns, 'text');
			ftrTxt.setAttribute('x', String(Math.round(box.x + box.w - 18 * u)));
			ftrTxt.setAttribute('y', String(Math.round(box.y + box.h - 14 * u)));
			ftrTxt.setAttribute('text-anchor', 'end');
			ftrTxt.setAttribute('font-family', 'system-ui, -apple-system, Segoe UI, sans-serif');
			ftrTxt.setAttribute('font-size', String(Math.round(14 * u)));
			ftrTxt.setAttribute('font-weight', '600');
			ftrTxt.setAttribute('fill', grayscale && appearance === 'light' ? '#334155' : '#64748B');
			ftrTxt.textContent = 'AnexDRAW Studio • ' + (opts.paperSize || 'A4') + ' • ' + new Date().toLocaleDateString();
			svgEl.appendChild(ftrTxt);
		}
	}

	function escapeHtml(str) {
		return String(str || '').replace(/[&<>"']/g, function(ch) {
			return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
		});
	}

	function getOffscreenPrintGraph() {
		if (PrintManager.offscreenGraph) return PrintManager.offscreenGraph;
		if (!global.Graph || !global.mxCodec || !global.mxUtils) return null;
		var host = document.createElement('div');
		host.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:1400px;height:950px;visibility:hidden;pointer-events:none;overflow:hidden;color-scheme:light;';
		document.body.appendChild(host);
		var pg = new global.Graph(host);
		pg.defaultPageBackgroundColor = '#FFFFFF';
		pg.shapeForegroundColor = '#0F172A';
		pg.shapeBackgroundColor = '#FFFFFF';
		var ss = pg.getStylesheet && pg.getStylesheet();
		if (ss && ss.getDefaultEdgeStyle) {
			var defEdge = ss.getDefaultEdgeStyle();
			if (defEdge) {
				defEdge.strokeColor = '#0284C7';
				defEdge.fontColor = '#0F172A';
				defEdge.defaultLabelBackgroundColor = 'page';
				defEdge.labelBackgroundColor = 'default';
				defEdge.labelPadding = '2 6';
			}
		}
		pg.setEnabled(false);
		pg.setTooltips(false);
		PrintManager.offscreenHost = host;
		PrintManager.offscreenGraph = pg;
		return pg;
	}

	function frameSvgForPaperSheet(svgEl, appearance) {
		if (!svgEl) return;
		var opts = PrintManager.options;
		var box = parseSvgViewBox(svgEl);
		var rawW = Math.max(10, box.w);
		var rawH = Math.max(10, box.h);

		var pr = getPaperRatio(opts.paperSize, opts.landscape);
		var rawMargin = parseInt(opts.marginMm, 10);
		var marginMm = isNaN(rawMargin) ? 12 : Math.max(0, rawMargin);
		var printableWmm = Math.max(40, pr.w - 2 * marginMm);
		var printableHmm = Math.max(40, pr.h - 2 * marginMm);
		var paperAspect = printableWmm / printableHmm;

		// Fill the printable sheet cleanly with ~8% breathing space (>= 8% margin)
		var contentFillRatio = opts.fitToPage !== false ? 0.835 : 0.86;
		var minPadW = rawW / contentFillRatio;
		var minPadH = rawH / contentFillRatio;

		if (opts.showHeader || opts.showFooter) {
			var hdrClearance = Math.max(56, Math.round(rawH * 0.08));
			var estFrameH = Math.max(minPadH, minPadW / paperAspect);
			if ((estFrameH - rawH) < hdrClearance) {
				minPadH = rawH + hdrClearance;
			}
		}

		if (opts.fitToPage === false) {
			var paperPxW = (printableWmm / 25.4) * 192;
			var paperPxH = (printableHmm / 25.4) * 192;
			minPadW = Math.max(minPadW, paperPxW);
			minPadH = Math.max(minPadH, paperPxH);
		}

		var frameW = minPadW;
		var frameH = minPadH;
		if (frameW / frameH < paperAspect) {
			frameW = frameH * paperAspect;
		} else {
			frameH = frameW / paperAspect;
		}

		var dx = (frameW - rawW) / 2;
		var dy = (frameH - rawH) / 2;
		var vbX = Math.round((box.x - dx) * 100) / 100;
		var vbY = Math.round((box.y - dy) * 100) / 100;
		var outW = Math.round(frameW * 100) / 100;
		var outH = Math.round(frameH * 100) / 100;

		svgEl.setAttribute('viewBox', vbX + ' ' + vbY + ' ' + outW + ' ' + outH);
		svgEl.setAttribute('width', Math.round(outW) + 'px');
		svgEl.setAttribute('height', Math.round(outH) + 'px');
		svgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet');

		var bgFill = appearance === 'light' ? '#FFFFFF' : '#05070B';
		var updatedBg = false;
		var children = svgEl.children || [];
		for (var i = 0; i < children.length; i++) {
			var ch = children[i];
			if (ch && ch.tagName && ch.tagName.toLowerCase() === 'rect' && ch.getAttribute('width') === '100%') {
				ch.setAttribute('x', String(vbX));
				ch.setAttribute('y', String(vbY));
				ch.setAttribute('width', String(outW));
				ch.setAttribute('height', String(outH));
				updatedBg = true;
				break;
			}
		}
		if (!updatedBg) {
			var ns = 'http://www.w3.org/2000/svg';
			var bgRect = document.createElementNS(ns, 'rect');
			bgRect.setAttribute('x', String(vbX));
			bgRect.setAttribute('y', String(vbY));
			bgRect.setAttribute('width', String(outW));
			bgRect.setAttribute('height', String(outH));
			bgRect.setAttribute('fill', bgFill);
			svgEl.insertBefore(bgRect, svgEl.querySelector('g') || null);
		}
	}

	function isMediumOrDarkHex(hex) {
		if (!hex) return false;
		var m = String(hex).trim().match(/^#([0-9a-f]{6})$/i);
		if (!m) return false;
		var n = parseInt(m[1], 16);
		var r = (n >> 16) & 255;
		var g = (n >> 8) & 255;
		var b = n & 255;
		var luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
		return luminance < 140;
	}

	function isLightHex(hex) {
		if (!hex) return false;
		var m = String(hex).trim().match(/^#([0-9a-f]{6})$/i);
		if (!m) return false;
		var n = parseInt(m[1], 16);
		var r = (n >> 16) & 255;
		var g = (n >> 8) & 255;
		var b = n & 255;
		var luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
		return luminance > 135;
	}

	function convertColorForPaper(hex, role, keepLightText, isMono) {
		if (!hex) return hex;
		var low = String(hex).trim().toLowerCase();
		if (low === '#05070b' || low === '#090d16' || low === '#060a13') {
			return (role === 'font' || role === 'stroke') ? (isMono ? '#000000' : '#0F172A') : '#F8FAFC';
		}
		if (low === '#0f172a') {
			if (role === 'font') return keepLightText ? '#FFFFFF' : (isMono ? '#000000' : '#0F172A');
			if (role === 'stroke') return '#0F172A';
			return '#F8FAFC';
		}
		if (low === '#0f3a8a') {
			if (role === 'font') return keepLightText ? '#FFFFFF' : (isMono ? '#000000' : '#1E3A8A');
			if (role === 'stroke') return isMono ? '#0F172A' : '#1D4ED8';
			return isMono ? '#F1F5F9' : '#DBEAFE';
		}
		if (low === '#ffffff' || low === '#e2e8f0' || low === '#f1f5f9' || low === '#cbd5e1') {
			if (role === 'fill') return '#FFFFFF';
			if (role === 'stroke') return isMono ? '#1E293B' : '#334155';
			return keepLightText ? '#FFFFFF' : (isMono ? '#000000' : '#0F172A');
		}
		if (low === '#00f0ff') {
			return isMono ? '#0F172A' : '#0284C7';
		}
		if (isMono) {
			if (role === 'font') return keepLightText ? '#FFFFFF' : '#000000';
			if (role === 'stroke' && isLightHex(low)) return '#1E293B';
			if (role === 'fill' && !isLightHex(low)) return '#E2E8F0';
		}
		return hex;
	}

	function buildSvgForPrint(graph, appearance, grayscale, opts) {
		if (!graph) return null;
		var svgEl = null;
		var applyCssFilter = !(opts && opts.stripFilter);

		if (appearance === 'light' && PrintManager.ui && PrintManager.ui.editor) {
			var pg = getOffscreenPrintGraph();
			if (pg) {
				var xmlNode = PrintManager.ui.editor.getGraphXml();
				var model = pg.getModel();
				model.beginUpdate();
				try {
					model.clear();
					var dec = new global.mxCodec(xmlNode.ownerDocument);
					dec.decode(xmlNode, model);
					var cells = model.cells || {};
					Object.keys(cells).forEach(function(id) {
						if (id === '0' || id === '1') return;
						var c = cells[id];
						if (!c) return;
						var st = pg.getCellStyle(c) || {};
						var fill = convertColorForPaper(st.fillColor, 'fill', false, grayscale);
						var grad = (st.gradientColor && st.gradientColor !== 'none') ? convertColorForPaper(st.gradientColor, 'fill', false, grayscale) : null;
						var stroke = convertColorForPaper(st.strokeColor, 'stroke', false, grayscale);
						var keepLightFont = model.isVertex(c) && fill && fill !== 'none' && isMediumOrDarkHex(fill);
						var font = convertColorForPaper(st.fontColor || (keepLightFont ? '#FFFFFF' : '#0F172A'), 'font', keepLightFont, grayscale);
						if (model.isVertex(c)) {
							if (fill && st.fillColor) pg.setCellStyles('fillColor', fill, [c]);
							if (grad && st.gradientColor) pg.setCellStyles('gradientColor', grad, [c]);
							if (stroke && st.strokeColor) pg.setCellStyles('strokeColor', stroke, [c]);
							pg.setCellStyles('fontColor', font || (grayscale ? '#000000' : '#0F172A'), [c]);
						} else if (model.isEdge(c)) {
							pg.setCellStyles('strokeColor', stroke || (grayscale ? '#0F172A' : '#0284C7'), [c]);
							pg.setCellStyles('fontColor', font || (grayscale ? '#000000' : '#0F172A'), [c]);
							pg.setCellStyles('flowAnimation', '0', [c]);
							pg.setCellStyles('labelBackgroundColor', '#FFFFFF', [c]);
						}
					});
				} finally {
					model.endUpdate();
				}
				pg.view.validate();
				svgEl = pg.getSvg('#FFFFFF', 2, 4, true, null, true);
			}
		}

		if (!svgEl) {
			var bg = appearance === 'light' ? '#FFFFFF' : '#05070B';
			svgEl = graph.getSvg(bg, 2, 4, true, null, true);
		}

		if (svgEl && svgEl.setAttribute) {
			svgEl.setAttribute('text-rendering', 'geometricPrecision');
			svgEl.setAttribute('shape-rendering', 'geometricPrecision');
		}
		// Never leave CSS filter on rasterized/vector print SVGs (causes Skia tile striping on monochrome printers)
		if (svgEl.style) {
			svgEl.style.filter = (grayscale && applyCssFilter) ? 'grayscale(100%) contrast(1.1)' : '';
		}
		frameSvgForPaperSheet(svgEl, appearance);
		injectSheetChromeAndGrid(svgEl, appearance, grayscale);
		injectBackgroundLogoWatermark(svgEl, appearance, {
			opaqueBake: Boolean(opts && opts.stripFilter),
			grayscale: grayscale
		});
		return svgEl;
	}

	function inlineRelativeSvgImages(svgEl, opts) {
		if (!svgEl || !svgEl.querySelectorAll) return Promise.resolve();
		var imgs = Array.prototype.slice.call(svgEl.querySelectorAll('image'));
		var opaqueBg = opts && opts.opaqueBg ? opts.opaqueBg : '';
		var grayscale = Boolean(opts && opts.grayscale);
		var flattenDataUrl = function(dataUrl) {
			if (!opaqueBg && !grayscale) return Promise.resolve(dataUrl);
			if (typeof document === 'undefined' || typeof document.createElement !== 'function' || typeof Image === 'undefined') {
				return Promise.resolve(dataUrl);
			}
			return new Promise(function(resolve) {
				var img = new Image();
				img.onload = function() {
					try {
						var w = Math.max(1, Math.min(1024, img.naturalWidth || img.width || 128));
						var h = Math.max(1, Math.min(1024, img.naturalHeight || img.height || 128));
						var canvas = document.createElement('canvas');
						canvas.width = w;
						canvas.height = h;
						var ctx = canvas && canvas.getContext ? (canvas.getContext('2d', { alpha: false }) || canvas.getContext('2d')) : null;
						if (!ctx) { resolve(dataUrl); return; }
						ctx.fillStyle = opaqueBg || '#FFFFFF';
						ctx.fillRect(0, 0, w, h);
						ctx.drawImage(img, 0, 0, w, h);
						if (grayscale) applyDeterministicGrayscale(ctx, w, h);
						resolve(canvas.toDataURL('image/png'));
					} catch (e) {
						resolve(dataUrl);
					}
				};
				img.onerror = function() { resolve(dataUrl); };
				img.src = dataUrl;
			});
		};

		var pending = imgs.map(function(imgNode) {
			var href = imgNode.getAttribute('href') || imgNode.getAttributeNS('http://www.w3.org/1999/xlink', 'href') || '';
			if (!href) return Promise.resolve();
			if (href.indexOf('data:') === 0) {
				if (!opaqueBg && !grayscale) return Promise.resolve();
				return flattenDataUrl(href).then(function(outUrl) {
					if (outUrl && outUrl !== href) {
						imgNode.setAttribute('href', outUrl);
						imgNode.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', outUrl);
					}
				});
			}
			if (href.indexOf('blob:') === 0) return Promise.resolve();
			return fetch(href)
				.then(function(r) { return r.ok ? r.blob() : null; })
				.then(function(blob) {
					if (!blob) return;
					return new Promise(function(resolve) {
						var reader = new FileReader();
						reader.onloadend = function() {
							if (typeof reader.result === 'string') {
								flattenDataUrl(reader.result).then(function(outUrl) {
									imgNode.setAttribute('href', outUrl);
									imgNode.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', outUrl);
									resolve();
								});
							} else {
								resolve();
							}
						};
						reader.onerror = function() { resolve(); };
						reader.readAsDataURL(blob);
					});
				})
				.catch(function() {});
		});
		return Promise.all(pending);
	}

	function applyDeterministicGrayscale(ctx, width, height) {
		try {
			var imgData = ctx.getImageData(0, 0, width, height);
			var d = imgData.data;
			for (var i = 0; i < d.length; i += 4) {
				var luma = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
				// Preserve clean white sheet and sharpen text/lines to crisp solid black on mono lasers
				if (luma >= 249) {
					luma = 255;
				} else if (luma < 90) {
					luma = Math.max(0, Math.round(luma * 0.72));
				} else {
					luma = Math.max(0, Math.min(254, Math.round((luma - 128) * 1.12 + 128)));
				}
				d[i] = luma;
				d[i + 1] = luma;
				d[i + 2] = luma;
				d[i + 3] = 255;
			}
			ctx.putImageData(imgData, 0, 0);
		} catch (e) {
			// Ignore if tainted or unsupported
		}
	}

	function renderSvgToPngDataUrl(svgEl, appearance, grayscale) {
		if (!svgEl) return Promise.reject(new Error('No SVG available for print'));
		if (svgEl.style) svgEl.style.filter = '';

		return inlineRelativeSvgImages(svgEl).then(function() {
			return new Promise(function(resolve, reject) {
				var markup = new XMLSerializer().serializeToString(svgEl);
				var w = parseFloat(svgEl.getAttribute('width')) || 1400;
				var h = parseFloat(svgEl.getAttribute('height')) || 900;
				var maxDim = 2480;
				var scale = Math.min(3.0, maxDim / Math.max(w, h));
				var outW = Math.max(1, Math.round(w * scale));
				var outH = Math.max(1, Math.round(h * scale));
				if (outW * outH > 9500000) {
					var cap = Math.sqrt(9500000 / (outW * outH));
					outW = Math.max(1, Math.round(outW * cap));
					outH = Math.max(1, Math.round(outH * cap));
				}

				var img = new Image();
				img.onload = function() {
					try {
						var canvas = document.createElement('canvas');
						canvas.width = outW;
						canvas.height = outH;
						var ctx = canvas.getContext('2d', { alpha: false }) || canvas.getContext('2d');
						ctx.fillStyle = appearance === 'light' ? '#FFFFFF' : '#05070B';
						ctx.fillRect(0, 0, outW, outH);
						ctx.imageSmoothingEnabled = true;
						ctx.imageSmoothingQuality = 'high';
						ctx.drawImage(img, 0, 0, outW, outH);
						if (grayscale) {
							applyDeterministicGrayscale(ctx, outW, outH);
						}
						resolve(canvas.toDataURL('image/png'));
					} catch (err) {
						reject(err);
					}
				};
				img.onerror = function() {
					reject(new Error('Failed to rasterize SVG diagram for print'));
				};
				img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup);
			});
		});
	}

	function setPrintStatus(text, isError) {
		var el = document.getElementById('anex-print-status');
		if (!el) return;
		el.textContent = text || '';
		el.style.color = isError ? '#DC2626' : '#0284C7';
	}

	function updatePrintingOverlay(state) {
		var overlay = document.getElementById('anex-printing-overlay');
		if (!overlay) return;
		if (PrintManager.overlayHideTimer) {
			clearTimeout(PrintManager.overlayHideTimer);
			PrintManager.overlayHideTimer = null;
		}
		if (!state || state.visible === false) {
			overlay.style.display = 'none';
			overlay.className = '';
			return;
		}
		overlay.style.display = 'flex';
		overlay.className = state.mode === 'done'
			? 'is-done'
			: (state.mode === 'error' ? 'is-error' : 'is-printing');

		var titleEl = document.getElementById('anex-printing-title');
		var subEl = document.getElementById('anex-printing-sub');
		var stepsEl = document.getElementById('anex-printing-steps');
		var actionsEl = document.getElementById('anex-printing-actions');
		var barEl = document.getElementById('anex-printing-bar');

		if (titleEl) titleEl.textContent = state.title || 'Printing Diagram...';
		if (subEl) subEl.textContent = state.subtitle || '';
		if (barEl && typeof state.progress === 'number') {
			barEl.style.width = Math.max(8, Math.min(100, state.progress)) + '%';
		}

		if (stepsEl && Array.isArray(state.steps)) {
			stepsEl.innerHTML = state.steps.map(function(step) {
				var cls = 'anex-pstep' + (step.state ? (' ' + step.state) : '');
				return '<div class="' + cls + '"><span class="anex-pstep-dot"></span><span>' + escapeHtml(step.label) + '</span></div>';
			}).join('');
		}

		if (actionsEl) {
			actionsEl.style.display = (state.mode === 'done' || state.mode === 'error') ? 'flex' : 'none';
			var retryBtn = document.getElementById('anex-printing-browser-fallback');
			if (retryBtn) {
				retryBtn.style.display = state.mode === 'error' ? 'inline-flex' : 'none';
			}
		}

		if (state.autoHideMs && state.autoHideMs > 0) {
			PrintManager.overlayHideTimer = setTimeout(function() {
				updatePrintingOverlay({ visible: false });
			}, state.autoHideMs);
		}
	}

	function getPaperRatio(paperSize, landscape) {
		var d = PAPER_DIMS_MM[paperSize] || PAPER_DIMS_MM.A4;
		var pw = landscape ? d.h : d.w;
		var ph = landscape ? d.w : d.h;
		return { w: pw, h: ph, aspect: pw + ' / ' + ph };
	}

	function refreshPreviewSheet() {
		var sheet = document.getElementById('anex-print-sheet');
		var stage = document.getElementById('anex-print-stage');
		var meta = document.getElementById('anex-print-sheet-meta');
		var zoomBadge = document.getElementById('anex-print-pzoom-lbl');
		if (!sheet || !PrintManager.ui || !PrintManager.ui.editor) return;

		var graph = PrintManager.ui.editor.graph;
		var opts = PrintManager.options;
		var isLight = opts.appearance === 'light';
		var grayscale = !opts.color;
		var isLandscape = opts.landscape;
		var pr = getPaperRatio(opts.paperSize, isLandscape);

		// Size paper generously to fill available preview stage cleanly
		var stageW = (stage && stage.clientWidth) ? (stage.clientWidth - 36) : 580;
		var stageH = (stage && stage.clientHeight) ? (stage.clientHeight - 36) : 460;
		var fitW = stageW;
		var fitH = fitW * (pr.h / pr.w);
		if (fitH > stageH) {
			fitH = stageH;
			fitW = fitH * (pr.w / pr.h);
		}
		var mult = PrintManager.previewZoom === 'fit' ? 1 : (parseFloat(PrintManager.previewZoom) || 1);
		var targetW = Math.max(260, Math.round(fitW * mult));
		var targetH = Math.max(200, Math.round(fitH * mult));

		var rawMargin = parseInt(opts.marginMm, 10);
		var marginMm = isNaN(rawMargin) ? 12 : Math.max(0, rawMargin);
		var padX = Math.round((marginMm / pr.w) * targetW);
		var padY = Math.round((marginMm / pr.h) * targetH);

		sheet.style.width = targetW + 'px';
		sheet.style.height = targetH + 'px';
		sheet.style.padding = padY + 'px ' + padX + 'px';
		sheet.style.background = isLight ? '#FFFFFF' : '#05070B';
		if (zoomBadge) {
			zoomBadge.textContent = PrintManager.previewZoom === 'fit' ? 'Fit' : Math.round(mult * 100) + '%';
		}

		try {
			var cells = graph.getChildCells(graph.getDefaultParent(), true, true);
			var svgEl = buildSvgForPrint(graph, opts.appearance, grayscale, { stripFilter: false });
			if (svgEl && cells && cells.length > 0) {
				svgEl.style.width = '100%';
				svgEl.style.height = '100%';
				svgEl.style.display = 'block';
				svgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet');
				sheet.innerHTML = '';
				sheet.appendChild(svgEl);
				if (marginMm > 0) {
					var guide = document.createElement('div');
					guide.className = 'anex-print-margin-guide' + (isLight ? '' : ' dark');
					guide.style.top = padY + 'px';
					guide.style.right = padX + 'px';
					guide.style.bottom = padY + 'px';
					guide.style.left = padX + 'px';
					sheet.appendChild(guide);
				}
				var pill = document.createElement('div');
				pill.className = 'anex-print-sheet-pill' + (isLight ? '' : ' dark');
				pill.textContent = opts.paperSize + ' ' + (isLandscape ? 'Landscape' : 'Portrait') + ' (' + pr.w + '×' + pr.h + 'mm) • ' + (grayscale ? 'Mono B&W' : 'Color');
				sheet.appendChild(pill);
			} else {
				sheet.innerHTML = '<div style="display:flex;flex-direction:column;align-items:center;gap:6px;color:#64748B;text-align:center;"><img src="images/anexgate-icon.png" alt="" style="width:42px;height:42px;opacity:0.24;"><div style="font-size:12px;font-weight:700;color:#475569;">Blank Print Sheet Ready</div><div style="font-size:11px;">Add shapes or load a template on the canvas to preview it here.</div></div>';
			}
		} catch (e) {
			sheet.innerHTML = '<span style="color:#94A3B8;font-size:11px;">Preview unavailable</span>';
		}

		if (meta) {
			var pName = PrintManager.selectedPrinter ? PrintManager.selectedPrinter.name : 'Browser Default';
			var wmTxt = opts.watermarkMode === 'off' ? 'No Watermark' : ('Watermark (' + opts.watermarkMode + ')');
			var pageLabel = (PrintManager.ui.pages && PrintManager.ui.pages.length > 1 && PrintManager.ui.currentPage && PrintManager.ui.currentPage.getName)
				? ('Page: ' + PrintManager.ui.currentPage.getName() + ' • ')
				: '';
			var colorTxt = grayscale ? 'Grayscale / B&W' : 'Color';
			meta.textContent = pageLabel + pName + ' • ' + opts.paperSize + ' (' + pr.w + '×' + pr.h + 'mm) • ' + (isLandscape ? 'Landscape' : 'Portrait') + ' • ' + colorTxt + ' • Margin ' + marginMm + 'mm • ' + wmTxt + ' • ' + opts.copies + ' copy';
		}
	}

	function renderPrintersList() {
		var listEl = document.getElementById('anex-printer-list');
		if (!listEl) return;
		var q = (PrintManager.searchQuery || '').toLowerCase().trim();
		var filtered = PrintManager.printers.filter(function(p) {
			if (!q) return true;
			return p.name.toLowerCase().indexOf(q) !== -1
				|| (p.driverName && p.driverName.toLowerCase().indexOf(q) !== -1)
				|| (p.paperSizes && p.paperSizes.join(' ').toLowerCase().indexOf(q) !== -1)
				|| (p.supportsColor ? 'color' : 'mono black white laser').indexOf(q) !== -1;
		});

		listEl.innerHTML = '';
		if (!filtered.length) {
			listEl.innerHTML = '<div style="padding:14px;text-align:center;color:#94A3B8;font-size:11.5px;">No matching printers found. Try clearing search or use Browser Print.</div>';
			return;
		}

		filtered.forEach(function(p) {
			var isSelected = PrintManager.selectedPrinter && PrintManager.selectedPrinter.name === p.name;
			var card = document.createElement('button');
			card.type = 'button';
			card.className = 'anex-printer-item'
				+ (isSelected ? ' active' : '')
				+ (p.isOnline === false ? ' offline' : '');

			var badges = [];
			if (p.isBrowserOnly) {
				badges.push('<span class="anex-pbadge browser">Browser / Wi-Fi / USB</span>');
			} else {
				if (p.isDefault) badges.push('<span class="anex-pbadge default">Default</span>');
				badges.push(p.isOnline !== false
					? '<span class="anex-pbadge online">' + escapeHtml(p.status || 'Online') + '</span>'
					: '<span class="anex-pbadge offline">' + escapeHtml(p.status || 'Offline') + '</span>');
				badges.push(p.supportsColor ? '<span class="anex-pbadge color">Color</span>' : '<span class="anex-pbadge">Mono</span>');
				if (p.canDuplex) badges.push('<span class="anex-pbadge">Duplex</span>');
				if (p.isVirtual) badges.push('<span class="anex-pbadge">Virtual</span>');
			}

			var subText = p.isBrowserOnly
				? escapeHtml(p.driverName)
				: (p.isOnline === false && p.statusReason
					? '<span style="color:#B91C1C;">' + escapeHtml(p.statusReason) + '</span>'
					: ('Paper: ' + escapeHtml((p.paperSizes || []).slice(0, 5).join(', ')) + (p.portName ? (' • ' + escapeHtml(p.portName)) : '')));

			card.innerHTML = [
				'<div class="anex-printer-name">' + escapeHtml(p.name) + '</div>',
				'<div class="anex-printer-meta">' + badges.join('') + '</div>',
				'<div class="anex-printer-papers">' + subText + '</div>'
			].join('');
			card.onclick = function() {
				selectPrinter(p);
			};
			listEl.appendChild(card);
		});
	}

	function selectPrinter(printer) {
		PrintManager.selectedPrinter = printer;
		if (!printer) return;

		var paperSelect = document.getElementById('anex-print-paper');
		if (paperSelect) {
			paperSelect.innerHTML = '';
			var mergedSizes = Array.from(new Set((printer.paperSizes || []).concat(['A4', 'A3', 'Letter', 'Legal', 'Tabloid'])));
			mergedSizes.forEach(function(sz) {
				var opt = document.createElement('option');
				opt.value = sz;
				opt.textContent = sz === 'A3' ? 'A3 Poster' : sz;
				paperSelect.appendChild(opt);
			});
			var preferred = mergedSizes.indexOf('A4') !== -1 ? 'A4' : mergedSizes[0];
			paperSelect.value = preferred;
			PrintManager.options.paperSize = preferred;
		}

		// Adapt Color Mode to the selected printer: unlock Color + Grayscale if printer accepts color,
		// otherwise lock strictly to Grayscale / B&W.
		var supportsColor = Boolean(printer.supportsColor);
		var colorSelect = document.getElementById('anex-print-color');
		var colorLockTag = document.getElementById('anex-print-color-lock');
		if (colorSelect) {
			colorSelect.innerHTML = '';
			if (supportsColor) {
				var optColor = document.createElement('option');
				optColor.value = 'color';
				optColor.textContent = 'Color';
				var optMono = document.createElement('option');
				optMono.value = 'mono';
				optMono.textContent = 'Grayscale / B&W';
				colorSelect.appendChild(optColor);
				colorSelect.appendChild(optMono);
				colorSelect.disabled = false;
				colorSelect.value = 'color';
				colorSelect.title = 'Printer accepts Color and Grayscale output';
				PrintManager.options.color = true;
				if (colorLockTag) colorLockTag.style.display = 'none';
			} else {
				var optLockedMono = document.createElement('option');
				optLockedMono.value = 'mono';
				optLockedMono.textContent = 'Grayscale / B&W (Locked)';
				colorSelect.appendChild(optLockedMono);
				colorSelect.value = 'mono';
				colorSelect.disabled = true;
				colorSelect.title = 'This printer does not accept color — locked to Grayscale / B&W';
				PrintManager.options.color = false;
				if (colorLockTag) colorLockTag.style.display = 'inline-block';
			}
		}

		var duplexSelect = document.getElementById('anex-print-duplex');
		if (duplexSelect) {
			duplexSelect.disabled = !printer.canDuplex && !printer.isBrowserOnly;
			if (duplexSelect.disabled) {
				duplexSelect.value = 'Simplex';
				PrintManager.options.duplex = 'Simplex';
			}
		}

		var copiesInput = document.getElementById('anex-print-copies');
		if (copiesInput) {
			copiesInput.max = String(Math.min(50, printer.maximumCopies || 50));
		}

		var directBtn = document.getElementById('anex-print-direct-btn');
		if (directBtn) {
			directBtn.innerHTML = printer.isBrowserOnly
				? '&#128424; Print Using System Dialog'
				: '&#128424; Print to Selected Printer';
		}

		renderPrintersList();
		refreshPreviewSheet();
	}

	function fetchPrinters(forceCheck) {
		setPrintStatus('Scanning installed & network printers...', false);
		// Scan button: re-check which printers are really connected right now.
		fetch(forceCheck === true ? '/api/printers?refresh=1' : '/api/printers')
			.then(function(r) {
				return r.json().then(function(data) {
					if (!r.ok) {
						throw new Error((data && data.message) || ('Printer service error (' + r.status + ')'));
					}
					return data;
				});
			})
			.then(function(data) {
				var osPrinters = (data && Array.isArray(data.printers)) ? data.printers : [];
				var env = (data && data.environment) || null;
				PrintManager.environment = env;

				var combined = osPrinters.concat([BROWSER_PRINTER_OPTION]);
				PrintManager.printers = combined;

				if (osPrinters.length > 0) {
					var preferred = osPrinters.find(function(p) { return p.isDefault && p.isOnline !== false; })
						|| osPrinters.find(function(p) { return p.isOnline !== false && !p.isVirtual; })
						|| osPrinters.find(function(p) { return p.isDefault; })
						|| osPrinters[0];
					selectPrinter(preferred);
					var onlineCount = osPrinters.filter(function(p) { return p.isOnline !== false; }).length;
					setPrintStatus('Found ' + osPrinters.length + ' OS printer(s) (' + onlineCount + ' ready) + System Print Dialog.', false);
					if (env && env.supportsDirectSpool && !PrintManager.__capRefreshScheduled) {
						PrintManager.__capRefreshScheduled = true;
						setTimeout(function() {
							PrintManager.__capRefreshScheduled = false;
							if (!PrintManager.modalEl || PrintManager.modalEl.style.display !== 'flex') return;
							fetch('/api/printers')
								.then(function(r) { return r.ok ? r.json() : null; })
								.then(function(refreshed) {
									var nextOs = (refreshed && Array.isArray(refreshed.printers)) ? refreshed.printers : null;
									if (!nextOs) return;
									PrintManager.printers = nextOs.concat([BROWSER_PRINTER_OPTION]);
									if (PrintManager.selectedPrinter && !PrintManager.selectedPrinter.isBrowserOnly) {
										var updated = nextOs.find(function(p) { return p.name === PrintManager.selectedPrinter.name; });
										if (updated) {
											var prevColor = Boolean(PrintManager.selectedPrinter.supportsColor);
											PrintManager.selectedPrinter = updated;
											if (prevColor !== Boolean(updated.supportsColor)) {
												selectPrinter(updated);
												return;
											}
										}
									}
									renderPrintersList();
								})
								.catch(function() {});
						}, 1800);
					}
				} else {
					selectPrinter(BROWSER_PRINTER_OPTION);
					var msg = (env && env.reason)
						? env.reason
						: 'Cloud/Docker deployment active — click "Print Using System Dialog" to select your local or Wi-Fi printer.';
					setPrintStatus(msg, false);
				}
			})
			.catch(function(err) {
				PrintManager.printers = [BROWSER_PRINTER_OPTION];
				selectPrinter(BROWSER_PRINTER_OPTION);
				setPrintStatus((err && err.message ? err.message + ' — ' : '') + 'Using System / Browser Print Dialog for local & Wi-Fi printers.', false);
			});
	}

	function sendToDirectPrinter() {
		if (!PrintManager.selectedPrinter) {
			setPrintStatus('Please select a printer first (or click Browser Print).', true);
			return;
		}
		if (PrintManager.selectedPrinter.isBrowserOnly) {
			triggerBrowserPrintDialog();
			return;
		}
		// A printer that is not connected would make Windows show "Waiting for printer connection...".
		if (PrintManager.selectedPrinter.isOnline === false) {
			var notReady = PrintManager.selectedPrinter.statusReason
				|| (PrintManager.selectedPrinter.name + ' is ' + (PrintManager.selectedPrinter.status || 'offline') + '.');
			setPrintStatus(notReady + ' Pick another printer, click Scan after fixing it, or use Browser Print.', true);
			updatePrintingOverlay({
				visible: true,
				mode: 'error',
				title: 'Printer Not Ready',
				subtitle: notReady + ' — Pick another printer, click Scan after fixing it, or use the System Print Dialog below.',
				progress: 100,
				steps: [
					{ label: 'Checked ' + PrintManager.selectedPrinter.name, state: 'error' },
					{ label: 'Use another printer or the Browser Print Dialog', state: 'active' }
				]
			});
			return;
		}

		var graph = PrintManager.ui && PrintManager.ui.editor && PrintManager.ui.editor.graph;
		if (!graph) return;
		var hasCells = graph.getChildCells(graph.getDefaultParent(), true, true).length > 0;
		if (!hasCells) {
			setPrintStatus('Canvas is empty. Load a template or add shapes before printing.', true);
			return;
		}

		var printerName = PrintManager.selectedPrinter.name;
		var paperInfo = PrintManager.options.paperSize + ' • ' + (PrintManager.options.landscape ? 'Landscape' : 'Portrait') + ' • ' + PrintManager.options.copies + ' copy';
		var btn = document.getElementById('anex-print-direct-btn');
		if (btn) btn.disabled = true;

		setPrintStatus('Rendering & spooling to ' + printerName + '...', false);
		updatePrintingOverlay({
			visible: true,
			mode: 'printing',
			title: 'Preparing Print Sheet...',
			subtitle: printerName + ' (' + paperInfo + ')',
			progress: 28,
			steps: [
				{ label: 'Rendering high-resolution print sheet', state: 'active' },
				{ label: 'Sending job to printer spooler', state: '' },
				{ label: 'Printing on ' + printerName, state: '' }
			]
		});

		ensureWatermarkLogoDataUrl()
			.then(function() {
				return ensureBakedWatermarkUrl(PrintManager.options.appearance, PrintManager.options.watermarkOpacity, !PrintManager.options.color);
			})
			.then(function() {
				var svgEl = buildSvgForPrint(graph, PrintManager.options.appearance, !PrintManager.options.color, { stripFilter: true });
				return renderSvgToPngDataUrl(svgEl, PrintManager.options.appearance, !PrintManager.options.color);
			})
			.then(function(dataUrl) {
				updatePrintingOverlay({
					visible: true,
					mode: 'printing',
					title: 'Sending to Printer...',
					subtitle: printerName + ' (' + paperInfo + ')',
					progress: 65,
					steps: [
						{ label: 'Rendered high-resolution print sheet', state: 'done' },
						{ label: 'Sending job to printer spooler', state: 'active' },
						{ label: 'Printing on ' + printerName, state: '' }
					]
				});
				var title = (PrintManager.ui.getBaseFilename ? PrintManager.ui.getBaseFilename(false) : 'AnexDRAW Diagram') || 'AnexDRAW Diagram';
				return fetch('/api/printers/print', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({
						printerName: printerName,
						imageDataUrl: dataUrl,
						title: title,
						copies: PrintManager.options.copies,
						landscape: PrintManager.options.landscape,
						paperSize: PrintManager.options.paperSize,
						color: PrintManager.options.color,
						duplex: PrintManager.options.duplex,
						fitToPage: PrintManager.options.fitToPage,
						marginMm: PrintManager.options.marginMm
					})
				}).then(function(res) {
					return res.json().then(function(body) {
						if (!res.ok) throw new Error(body.message || 'Print failed');
						return body;
					});
				});
			})
			.then(function(result) {
				setPrintStatus('Sent to printer: ' + result.printerName + ' (' + result.copies + ' copy, ' + result.paperSize + ')', false);
				updatePrintingOverlay({
					visible: true,
					mode: 'done',
					title: 'Printing Queued!',
					subtitle: 'Sent cleanly to ' + result.printerName + ' (' + result.paperSize + ', ' + (result.landscape ? 'Landscape' : 'Portrait') + ')',
					progress: 100,
					autoHideMs: 2400,
					steps: [
						{ label: 'Rendered high-resolution print sheet', state: 'done' },
						{ label: 'Delivered to printer spooler', state: 'done' },
						{ label: 'Printing on ' + result.printerName, state: 'done' }
					]
				});
				if (PrintManager.ui && PrintManager.ui.__anexStudioMounted) {
					PrintManager.ui.__anexStudioMounted.showToast('Printed to ' + result.printerName);
				}
			})
			.catch(function(err) {
				var msg = err && err.message ? err.message : 'Failed to send print job';
				if (/^Printer not ready:/.test(msg) && PrintManager.selectedPrinter && PrintManager.selectedPrinter.name === printerName) {
					PrintManager.selectedPrinter.isOnline = false;
					PrintManager.selectedPrinter.status = 'Not ready';
					PrintManager.selectedPrinter.statusReason = msg.replace(/^Printer not ready:\s*[^—]*—\s*/, '');
					renderPrintersList();
				}
				setPrintStatus(msg, true);
				updatePrintingOverlay({
					visible: true,
					mode: 'error',
					title: 'Direct Print Failed',
					subtitle: msg + ' — You can still print via System Browser Dialog below.',
					progress: 100,
					steps: [
						{ label: 'Rendered print sheet', state: 'done' },
						{ label: 'Direct spooler returned error', state: 'error' },
						{ label: 'Use Browser Print Dialog as fallback', state: 'active' }
					]
				});
			})
			.finally(function() {
				if (btn) btn.disabled = false;
			});
	}

	function triggerBrowserPrintDialog() {
		var graph = PrintManager.ui && PrintManager.ui.editor && PrintManager.ui.editor.graph;
		if (!graph) return;
		var hasCells = graph.getChildCells(graph.getDefaultParent(), true, true).length > 0;
		if (!hasCells) {
			setPrintStatus('Canvas is empty. Load a template or add shapes before printing.', true);
			return;
		}

		var paperMap = { A4: 'A4', A3: 'A3', Letter: 'letter', Legal: 'legal', Tabloid: '11in 17in' };
		var paper = paperMap[PrintManager.options.paperSize] || 'A4';
		var orient = PrintManager.options.landscape ? 'landscape' : 'portrait';
		var rawMargin = parseInt(PrintManager.options.marginMm, 10);
		var marginNum = isNaN(rawMargin) ? 12 : Math.max(0, rawMargin);
		var marginCss = marginNum + 'mm';
		var pr = getPaperRatio(PrintManager.options.paperSize, PrintManager.options.landscape);
		var printableWmm = Math.max(40, Math.round((pr.w - 2 * marginNum) * 100) / 100);
		var printableHmm = Math.max(40, Math.round((pr.h - 2 * marginNum) * 100) / 100);
		var bg = PrintManager.options.appearance === 'light' ? '#FFFFFF' : '#05070B';
		var grayscale = !PrintManager.options.color;

		setPrintStatus('Preparing vector print sheet for System Print Dialog...', false);
		updatePrintingOverlay({
			visible: true,
			mode: 'printing',
			title: 'Preparing Print Sheet...',
			subtitle: PrintManager.options.paperSize + ' • ' + (PrintManager.options.landscape ? 'Landscape' : 'Portrait') + ' • Opening System Print Dialog',
			progress: 42,
			steps: [
				{ label: 'Preparing crisp full-page vector sheet', state: 'active' },
				{ label: 'Formatting ' + PrintManager.options.paperSize + ' ' + orient + ' (' + printableWmm + '×' + printableHmm + 'mm)', state: '' },
				{ label: 'Opening System Printer Dialog', state: '' }
			]
		});

		ensureWatermarkLogoDataUrl()
			.then(function() {
				return ensureBakedWatermarkUrl(PrintManager.options.appearance, PrintManager.options.watermarkOpacity, grayscale);
			})
			.then(function() {
				var svgEl = buildSvgForPrint(graph, PrintManager.options.appearance, grayscale, { stripFilter: true });
				if (!svgEl) throw new Error('Could not build diagram SVG');
				return inlineRelativeSvgImages(svgEl, { opaqueBg: bg, grayscale: grayscale }).then(function() {
					svgEl.setAttribute('id', 'anex-print-root-svg');
					svgEl.setAttribute('width', printableWmm + 'mm');
					svgEl.setAttribute('height', printableHmm + 'mm');
					svgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet');
					if (svgEl.style) {
						svgEl.style.width = printableWmm + 'mm';
						svgEl.style.height = printableHmm + 'mm';
						svgEl.style.display = 'block';
						svgEl.style.filter = '';
					}
					return { type: 'svg', content: new XMLSerializer().serializeToString(svgEl) };
				});
			})
			.then(function(rendered) {
				var frame = document.getElementById('anex-print-iframe');
				if (!frame) {
					frame = document.createElement('iframe');
					frame.id = 'anex-print-iframe';
					document.body.appendChild(frame);
				}
				frame.style.cssText = 'position:fixed;left:-99999px;top:0;width:' + printableWmm + 'mm;height:' + printableHmm + 'mm;border:0;opacity:0;pointer-events:none;';
				var doc = frame.contentDocument || frame.contentWindow.document;

				doc.open();
				doc.write([
					'<!DOCTYPE html><html><head><title>Print AnexDRAW</title>',
					'<style>',
					'@page{size:' + paper + ' ' + orient + ';margin:' + marginCss + ';}',
					'*{box-sizing:border-box;margin:0;padding:0;}',
					'html,body{margin:0;padding:0;width:' + printableWmm + 'mm;height:' + printableHmm + 'mm;background:' + bg + ';overflow:hidden;-webkit-print-color-adjust:exact;print-color-adjust:exact;}',
					'svg#anex-print-root-svg{display:block;width:' + printableWmm + 'mm;height:' + printableHmm + 'mm;max-width:100%;max-height:100%;}',
					'</style>',
					'</head><body>' + rendered.content + '</body></html>'
				].join(''));
				doc.close();

				var launchNativePrint = function() {
					updatePrintingOverlay({
						visible: true,
						mode: 'done',
						title: 'Print Dialog Ready!',
						subtitle: 'Confirm Paper=' + PrintManager.options.paperSize + ', Layout=' + (PrintManager.options.landscape ? 'Landscape' : 'Portrait') + ' in your browser print dialog.',
						progress: 100,
						autoHideMs: 2200,
						steps: [
							{ label: 'Prepared full-page vector sheet', state: 'done' },
							{ label: 'Formatted ' + PrintManager.options.paperSize + ' ' + orient + ' (' + printableWmm + '×' + printableHmm + 'mm)', state: 'done' },
							{ label: 'System Printer Dialog launched', state: 'done' }
						]
					});
					setPrintStatus('System Print Dialog opened (' + PrintManager.options.paperSize + ' ' + (PrintManager.options.landscape ? 'Landscape' : 'Portrait') + ').', false);
					setTimeout(function() {
						frame.contentWindow.focus();
						frame.contentWindow.print();
					}, 90);
				};

				launchNativePrint();
			})
			.catch(function(err) {
				var msg = err && err.message ? err.message : 'Failed to prepare print sheet';
				setPrintStatus(msg, true);
				updatePrintingOverlay({
					visible: true,
					mode: 'error',
					title: 'Print Preparation Failed',
					subtitle: msg,
					progress: 100,
					steps: [{ label: msg, state: 'error' }]
				});
			});
	}

	function ensurePrintModal() {
		if (PrintManager.modalEl) return PrintManager.modalEl;
		var backdrop = document.createElement('div');
		backdrop.id = 'anex-print-backdrop';
		backdrop.innerHTML = [
			'<div id="anex-print-modal" role="dialog" aria-label="Print Diagram">',
			'  <div class="anex-panel-hdr">',
			'    <div class="anex-panel-title">&#128424; Print Studio &amp; Live Sheet Preview</div>',
			'    <button type="button" class="anex-icon-close" id="anex-print-close">&times;</button>',
			'  </div>',
			'  <div class="anex-print-body">',
			'    <div class="anex-print-col">',
			'      <div class="anex-label">1. Select Printer / Save PDF</div>',
			'      <div class="anex-row">',
			'        <input type="text" class="anex-input" id="anex-printer-search" placeholder="Search HP, Canon, PDF, A4, Color...">',
			'        <button type="button" class="anex-btn secondary" id="anex-printer-scan">Scan</button>',
			'      </div>',
			'      <div id="anex-printer-list"></div>',
			'      <div class="anex-label" style="margin-top:4px;">2. Page &amp; Print Layout</div>',
			'      <div class="anex-grid-2">',
			'        <label class="anex-field"><span>Paper Size</span><select class="anex-input" id="anex-print-paper"><option value="A4">A4</option><option value="A3">A3 Poster</option><option value="Letter">Letter</option><option value="Legal">Legal</option><option value="Tabloid">Tabloid</option></select></label>',
			'        <label class="anex-field"><span>Orientation</span><select class="anex-input" id="anex-print-orient"><option value="landscape" selected>Landscape</option><option value="portrait">Portrait</option></select></label>',
			'        <label class="anex-field"><span>Page Margin</span><select class="anex-input" id="anex-print-margin"><option value="0">Borderless (0mm)</option><option value="6">Narrow (6mm)</option><option value="12" selected>Standard (12mm)</option><option value="20">Wide (20mm)</option></select></label>',
			'        <label class="anex-field"><span>Scale Fit</span><select class="anex-input" id="anex-print-fit"><option value="fit" selected>Fit to Page</option><option value="actual">Actual 100%</option></select></label>',
			'        <label class="anex-field"><span>Copies</span><input type="number" class="anex-input" id="anex-print-copies" min="1" max="50" value="1"></label>',
			'        <label class="anex-field"><span>Color Mode <em id="anex-print-color-lock" class="anex-color-lock-tag" style="display:none;">Mono Locked</em></span><select class="anex-input" id="anex-print-color"><option value="color">Color</option><option value="mono">Grayscale / B&amp;W</option></select></label>',
			'        <label class="anex-field"><span>Two-Sided (Duplex)</span><select class="anex-input" id="anex-print-duplex"><option value="Simplex">One-Sided</option><option value="Vertical">Duplex (Long Edge)</option><option value="Horizontal">Duplex (Short Edge)</option></select></label>',
			'        <label class="anex-field"><span>Paper Style</span><select class="anex-input" id="anex-print-theme"><option value="light" selected>Ink-Saver Light Paper</option><option value="dark">Cyber Dark Canvas</option></select></label>',
			'      </div>',
			'      <div class="anex-label" style="margin-top:4px;">3. Watermark, Grid &amp; Extras</div>',
			'      <div class="anex-grid-2">',
			'        <label class="anex-field"><span>Logo Watermark</span><select class="anex-input" id="anex-print-wm-mode"><option value="center" selected>Center Logo</option><option value="tiled">Tiled Diagonal</option><option value="corner">Corner Stamp</option><option value="off">No Watermark</option></select></label>',
			'        <label class="anex-field"><span>Watermark Opacity</span><select class="anex-input" id="anex-print-wm-op"><option value="0.045">Whisper (5%)</option><option value="0.065" selected>Subtle (7%)</option><option value="0.11">Medium (11%)</option><option value="0.16">Clear (16%)</option></select></label>',
			'        <label class="anex-field" style="grid-column:span 2;"><span>Background Grid</span><select class="anex-input" id="anex-print-grid"><option value="none" selected>Clean Blank Paper</option><option value="lines">Blueprint Line Grid</option><option value="dots">Subtle Dot Grid</option></select></label>',
			'      </div>',
			'      <div class="anex-row" style="flex-wrap:wrap;gap:6px;padding-top:2px;">',
			'        <label class="anex-pcheck"><input type="checkbox" id="anex-print-hdr">Title Header</label>',
			'        <label class="anex-pcheck"><input type="checkbox" id="anex-print-ftr">Date Footer</label>',
			'        <label class="anex-pcheck"><input type="checkbox" id="anex-print-frame">Page Border</label>',
			'      </div>',
			'    </div>',
			'    <div class="anex-print-preview-col">',
			'      <div class="anex-print-preview-hdr">',
			'        <div class="anex-label" style="margin:0;">Live Sheet Preview</div>',
			'        <div class="anex-row">',
			'          <button type="button" class="anex-pill-btn" id="anex-print-pz-out" title="Zoom Out Preview">-</button>',
			'          <button type="button" class="anex-pill-btn active" id="anex-print-pz-fit" title="Fit Sheet in Preview"><span id="anex-print-pzoom-lbl">Fit</span></button>',
			'          <button type="button" class="anex-pill-btn" id="anex-print-pz-in" title="Zoom In Preview">+</button>',
			'          <button type="button" class="anex-pill-btn" id="anex-print-dl-svg" title="Download Print-Ready SVG">SVG</button>',
			'          <button type="button" class="anex-pill-btn" id="anex-print-dl-png" title="Download Print-Ready PNG">PNG</button>',
			'        </div>',
			'      </div>',
			'      <div class="anex-print-stage" id="anex-print-stage"><div id="anex-print-sheet"></div></div>',
			'      <div id="anex-print-sheet-meta" class="anex-print-sheet-meta"></div>',
			'      <div id="anex-print-status" class="anex-print-status"></div>',
			'      <div class="anex-row">',
			'        <button type="button" class="anex-btn" id="anex-print-direct-btn" style="flex:1;">&#128424; Print to Selected Printer</button>',
			'        <button type="button" class="anex-btn secondary" id="anex-print-browser-btn">Browser Print / Save PDF (Ctrl+P)</button>',
			'      </div>',
			'    </div>',
			'  </div>',
			'  <div id="anex-printing-overlay" aria-live="polite">',
			'    <div class="anex-printing-card">',
			'      <div class="anex-printer-anim-stage">',
			'        <svg class="anex-printer-svg" viewBox="0 0 140 130" fill="none" xmlns="http://www.w3.org/2000/svg">',
			'          <rect x="34" y="10" width="72" height="28" rx="4" fill="#EFF6FF" stroke="#93C5FD" stroke-width="2"/>',
			'          <rect x="16" y="34" width="108" height="44" rx="10" fill="#FFFFFF" stroke="#1E3A8A" stroke-width="2.5"/>',
			'          <rect x="24" y="42" width="92" height="10" rx="4" fill="#E0F2FE"/>',
			'          <circle class="anex-printer-led" cx="106" cy="47" r="3.5" fill="#10B981"/>',
			'          <circle cx="94" cy="47" r="2.5" fill="#0A9CFF"/>',
			'          <rect x="28" y="64" width="84" height="7" rx="3.5" fill="#0F172A"/>',
			'          <g class="anex-printer-sheet-group">',
			'            <rect x="34" y="68" width="72" height="52" rx="4" fill="#FFFFFF" stroke="#0284C7" stroke-width="2"/>',
			'            <rect x="44" y="77" width="22" height="11" rx="2.5" fill="#DBEAFE" stroke="#2563EB" stroke-width="1.3"/>',
			'            <rect x="74" y="77" width="22" height="11" rx="2.5" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.3"/>',
			'            <path d="M66 82.5 H74 M55 88 V97 H85 V88" stroke="#0284C7" stroke-width="1.4" fill="none"/>',
			'            <rect x="48" y="97" width="44" height="10" rx="2.5" fill="#F1F5F9" stroke="#64748B" stroke-width="1.2"/>',
			'            <rect class="anex-printer-scanbeam" x="56" y="73" width="28" height="4" rx="2" fill="#0A9CFF" opacity="0.8"/>',
			'          </g>',
			'        </svg>',
			'      </div>',
			'      <div>',
			'        <div id="anex-printing-title" class="anex-printing-title">Printing Diagram...</div>',
			'        <div id="anex-printing-sub" class="anex-printing-sub">Sending print job to your printer</div>',
			'      </div>',
			'      <div class="anex-printing-progress-track">',
			'        <div id="anex-printing-bar" class="anex-printing-progress-bar"></div>',
			'      </div>',
			'      <div id="anex-printing-steps" class="anex-printing-steps"></div>',
			'      <div id="anex-printing-actions" class="anex-row" style="display:none;justify-content:center;width:100%;">',
			'        <button type="button" class="anex-btn" id="anex-printing-browser-fallback" style="display:none;">Open System Print Dialog</button>',
			'        <button type="button" class="anex-btn secondary" id="anex-printing-dismiss">Close</button>',
			'      </div>',
			'    </div>',
			'  </div>',
			'</div>'
		].join('');
		document.body.appendChild(backdrop);
		PrintManager.modalEl = backdrop;

		backdrop.onclick = function(e) {
			if (e.target === backdrop) {
				updatePrintingOverlay({ visible: false });
				backdrop.style.display = 'none';
			}
		};
		document.getElementById('anex-print-close').onclick = function() {
			updatePrintingOverlay({ visible: false });
			backdrop.style.display = 'none';
		};
		var dismissOverlayBtn = document.getElementById('anex-printing-dismiss');
		if (dismissOverlayBtn) {
			dismissOverlayBtn.onclick = function() {
				updatePrintingOverlay({ visible: false });
			};
		}
		var fallbackOverlayBtn = document.getElementById('anex-printing-browser-fallback');
		if (fallbackOverlayBtn) {
			fallbackOverlayBtn.onclick = function() {
				triggerBrowserPrintDialog();
			};
		}
		document.getElementById('anex-printer-search').oninput = function(e) {
			PrintManager.searchQuery = e.target.value;
			renderPrintersList();
		};
		document.getElementById('anex-printer-scan').onclick = function() { fetchPrinters(true); };
		document.getElementById('anex-print-paper').onchange = function(e) {
			PrintManager.options.paperSize = e.target.value;
			refreshPreviewSheet();
		};
		document.getElementById('anex-print-orient').onchange = function(e) {
			PrintManager.options.landscape = e.target.value === 'landscape';
			refreshPreviewSheet();
		};
		document.getElementById('anex-print-margin').onchange = function(e) {
			var val = parseInt(e.target.value, 10);
			PrintManager.options.marginMm = isNaN(val) ? 12 : Math.max(0, val);
			refreshPreviewSheet();
		};
		document.getElementById('anex-print-fit').onchange = function(e) {
			PrintManager.options.fitToPage = e.target.value === 'fit';
			refreshPreviewSheet();
		};
		document.getElementById('anex-print-copies').oninput = function(e) {
			var n = parseInt(e.target.value, 10);
			PrintManager.options.copies = isNaN(n) ? 1 : Math.max(1, Math.min(50, n));
			refreshPreviewSheet();
		};
		document.getElementById('anex-print-color').onchange = function(e) {
			PrintManager.options.color = e.target.value === 'color';
			refreshPreviewSheet();
		};
		document.getElementById('anex-print-duplex').onchange = function(e) {
			PrintManager.options.duplex = e.target.value;
		};
		document.getElementById('anex-print-theme').onchange = function(e) {
			PrintManager.options.appearance = e.target.value;
			refreshPreviewSheet();
		};
		document.getElementById('anex-print-wm-mode').onchange = function(e) {
			PrintManager.options.watermarkMode = e.target.value;
			refreshPreviewSheet();
		};
		document.getElementById('anex-print-wm-op').onchange = function(e) {
			PrintManager.options.watermarkOpacity = e.target.value;
			refreshPreviewSheet();
		};
		document.getElementById('anex-print-grid').onchange = function(e) {
			PrintManager.options.gridStyle = e.target.value;
			refreshPreviewSheet();
		};
		document.getElementById('anex-print-hdr').onchange = function(e) {
			PrintManager.options.showHeader = Boolean(e.target.checked);
			refreshPreviewSheet();
		};
		document.getElementById('anex-print-ftr').onchange = function(e) {
			PrintManager.options.showFooter = Boolean(e.target.checked);
			refreshPreviewSheet();
		};
		document.getElementById('anex-print-frame').onchange = function(e) {
			PrintManager.options.showFrame = Boolean(e.target.checked);
			refreshPreviewSheet();
		};
		var stepPreviewZoom = function(delta) {
			var cur = PrintManager.previewZoom === 'fit' ? 1 : (parseFloat(PrintManager.previewZoom) || 1);
			var next = Math.max(0.6, Math.min(2.2, Number((cur + delta).toFixed(2))));
			PrintManager.previewZoom = String(next);
			document.getElementById('anex-print-pz-fit').classList.remove('active');
			refreshPreviewSheet();
		};
		document.getElementById('anex-print-pz-out').onclick = function() { stepPreviewZoom(-0.2); };
		document.getElementById('anex-print-pz-in').onclick = function() { stepPreviewZoom(0.2); };
		document.getElementById('anex-print-pz-fit').onclick = function() {
			PrintManager.previewZoom = 'fit';
			this.classList.add('active');
			refreshPreviewSheet();
		};
		document.getElementById('anex-print-dl-svg').onclick = function() {
			var graph = PrintManager.ui && PrintManager.ui.editor && PrintManager.ui.editor.graph;
			if (!graph) return;
			ensureWatermarkLogoDataUrl().then(function() {
				var svgEl = buildSvgForPrint(graph, PrintManager.options.appearance, !PrintManager.options.color, { stripFilter: true });
				if (!svgEl) return;
				var markup = new XMLSerializer().serializeToString(svgEl);
				var a = document.createElement('a');
				a.href = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }));
				a.download = 'AnexDRAW-Print-Sheet.svg';
				document.body.appendChild(a); a.click(); document.body.removeChild(a);
				setPrintStatus('Downloaded print-ready SVG sheet', false);
			});
		};
		document.getElementById('anex-print-dl-png').onclick = function() {
			var graph = PrintManager.ui && PrintManager.ui.editor && PrintManager.ui.editor.graph;
			if (!graph) return;
			ensureWatermarkLogoDataUrl().then(function() {
				var svgEl = buildSvgForPrint(graph, PrintManager.options.appearance, !PrintManager.options.color, { stripFilter: true });
				return renderSvgToPngDataUrl(svgEl, PrintManager.options.appearance, !PrintManager.options.color);
			}).then(function(dataUrl) {
				var a = document.createElement('a');
				a.href = dataUrl;
				a.download = 'AnexDRAW-Print-Sheet.png';
				document.body.appendChild(a); a.click(); document.body.removeChild(a);
				setPrintStatus('Downloaded high-res PNG print sheet', false);
			});
		};
		window.addEventListener('resize', function() {
			if (PrintManager.modalEl && PrintManager.modalEl.style.display === 'flex') refreshPreviewSheet();
		});
		document.getElementById('anex-print-direct-btn').onclick = sendToDirectPrinter;
		document.getElementById('anex-print-browser-btn').onclick = triggerBrowserPrintDialog;
		return backdrop;
	}

	function createPrintButtonElement(id, extraStyle) {
		var btn = document.createElement('button');
		btn.id = id;
		btn.type = 'button';
		btn.className = 'geBtn gePrimaryBtn anex-topbar-print-btn';
		btn.title = 'Print & Search Printers';
		btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg><span>Print</span>';
		if (extraStyle) btn.style.cssText = extraStyle;
		btn.onclick = function(e) {
			if (e) e.stopPropagation();
			global.AnexPrint.open();
		};
		return btn;
	}

	function mountMenubarPrintButton(ui) {
		PrintManager.ui = ui;
		if (!ui) return;

		var ensureInBar = function() {
			var container = ui.buttonContainer || document.querySelector('.geMenubarContainer .geButtonContainer');
			if (!container) return;
			var existing = document.getElementById('anex-menubar-print-btn');
			if (!existing) {
				existing = createPrintButtonElement('anex-menubar-print-btn');
			}
			container.style.display = '';
			if (ui.shareButton && ui.shareButton.parentNode === container) {
				if (existing.nextSibling !== ui.shareButton) {
					container.insertBefore(existing, ui.shareButton);
				}
			} else if (!container.contains(existing)) {
				container.insertBefore(existing, container.firstChild);
			}
		};

		ensureInBar();
		if (typeof ui.updateUserElement === 'function' && !ui.__anexPrintWrappedUpdate) {
			ui.__anexPrintWrappedUpdate = true;
			var origUpdateUser = ui.updateUserElement;
			ui.updateUserElement = function() {
				var r = origUpdateUser.apply(this, arguments);
				ensureInBar();
				return r;
			};
		}

		if (ui.actions && typeof ui.actions.get === 'function') {
			var printAct = ui.actions.get('print');
			if (printAct && !printAct.__anexOverridden) {
				printAct.__anexOverridden = true;
				printAct.funct = function() {
					global.AnexPrint.open();
				};
			}
		}

		if (!PrintManager.__escBound) {
			PrintManager.__escBound = true;
			window.addEventListener('keydown', function(e) {
				if (e.key === 'Escape' && PrintManager.modalEl && PrintManager.modalEl.style.display === 'flex') {
					updatePrintingOverlay({ visible: false });
					PrintManager.modalEl.style.display = 'none';
				}
			});
		}
	}

	global.AnexPrint = {
		mount: function(ui) {
			ensureWatermarkLogoDataUrl();
			mountMenubarPrintButton(ui);
		},
		open: function() {
			PrintManager.previewZoom = 'fit';
			ensurePrintModal().style.display = 'flex';
			updatePrintingOverlay({ visible: false });
			var fitPill = document.getElementById('anex-print-pz-fit');
			if (fitPill) fitPill.classList.add('active');
			requestAnimationFrame(refreshPreviewSheet);
			ensureWatermarkLogoDataUrl().then(function(url) {
				if (url && PrintManager.modalEl && PrintManager.modalEl.style.display === 'flex') {
					refreshPreviewSheet();
				}
			});
			fetchPrinters();
		}
	};
})(window);
