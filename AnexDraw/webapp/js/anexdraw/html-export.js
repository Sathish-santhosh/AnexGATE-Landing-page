/**
 * AnexDRAW offline HTML export.
 *
 * Replaces draw.io's "Export as HTML" (which loads an external viewer script and
 * leaves relative image URLs broken when the file is opened locally) with a
 * self-contained, branded single-file page:
 *   - every page rendered to inline SVG
 *   - every image reference (<image href>, <img src>, CSS url()) inlined as a data: URI
 *   - pan / zoom / fit / print via a tiny inline script, page tabs for multi-page files
 *   - no external network requests, no third-party branding
 *   - diagram XML embedded in <script type="application/xml" id="anexdraw-xml"> for re-import
 *
 * Loaded before app.min.js, so it waits for AnexDraw.app.ui before patching.
 */
(function(global) {
	'use strict';

	var XLINK_NS = 'http://www.w3.org/1999/xlink';
	var LOGO_URL = 'images/anexgate-icon.png';
	var LOGO_SIZE = 96;
	var FETCH_TIMEOUT = 15000;
	var PLACEHOLDER_IMG = 'data:image/svg+xml;base64,' + btoa(
		'<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">' +
		'<rect x="1" y="1" width="46" height="46" rx="6" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="2"/>' +
		'<path d="M10 36l10-12 8 9 5-6 7 9z" fill="#CBD5E1"/><circle cx="33" cy="16" r="4" fill="#CBD5E1"/></svg>');

	var MIME_BY_EXT = {
		svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif',
		webp: 'image/webp', bmp: 'image/bmp', ico: 'image/x-icon', avif: 'image/avif',
		woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf'
	};

	// ---------------------------------------------------------------- helpers

	function getUi() {
		var app = global.AnexDraw && global.AnexDraw.app;
		return app && app.ui;
	}

	function toast(message) {
		var app = global.AnexDraw && global.AnexDraw.app;
		if (app && typeof app.toast === 'function') {
			try { app.toast(message); } catch (e) { /* ignore */ }
		}
	}

	function escapeHtml(value) {
		return String(value == null ? '' : value)
			.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
	}

	function guessMime(url, blobType) {
		var clean = String(url).split(/[?#]/)[0];
		var ext = (clean.match(/\.([a-z0-9]+)$/i) || [])[1];
		ext = ext ? ext.toLowerCase() : '';
		// SVG must keep image/svg+xml or browsers refuse to render it as an image.
		if (ext === 'svg' || /svg/i.test(blobType || '')) return 'image/svg+xml';
		if (blobType && !/^(application\/octet-stream|text\/plain|text\/html)?$/i.test(blobType)) {
			return blobType.split(';')[0].trim();
		}
		return MIME_BY_EXT[ext] || blobType || 'application/octet-stream';
	}

	function blobToDataUri(blob) {
		return new Promise(function(resolve, reject) {
			var reader = new FileReader();
			reader.onload = function() { resolve(reader.result); };
			reader.onerror = function() { reject(reader.error); };
			reader.readAsDataURL(blob);
		});
	}

	function fetchWithTimeout(url, opts) {
		if (typeof AbortController === 'undefined') return fetch(url, opts);
		var ctrl = new AbortController();
		var timer = setTimeout(function() { ctrl.abort(); }, FETCH_TIMEOUT);
		opts = Object.assign({}, opts, { signal: ctrl.signal });
		return fetch(url, opts).finally(function() { clearTimeout(timer); });
	}

	/** Fallback for cross-origin images without CORS fetch access: canvas -> PNG. */
	function imageToPngDataUri(url) {
		return new Promise(function(resolve, reject) {
			var img = new Image();
			img.crossOrigin = 'anonymous';
			img.onload = function() {
				try {
					var c = document.createElement('canvas');
					c.width = img.naturalWidth || 64;
					c.height = img.naturalHeight || 64;
					c.getContext('2d').drawImage(img, 0, 0);
					resolve(c.toDataURL('image/png'));
				} catch (e) { reject(e); }
			};
			img.onerror = function() { reject(new Error('Image load failed: ' + url)); };
			img.src = url;
		});
	}

	/** Converts URLs to data URIs, caching each distinct URL once per export. */
	function createConverter() {
		var cache = Object.create(null);
		var failures = [];

		function convert(rawUrl) {
			var url = String(rawUrl || '').trim().replace(/^['"]|['"]$/g, '');
			if (!url || /^data:/i.test(url) || url.charAt(0) === '#' || /^(blob:|javascript:|about:)/i.test(url)) {
				return Promise.resolve(null);
			}
			var abs;
			try { abs = new URL(url, global.location.href).href; } catch (e) { return Promise.resolve(null); }
			if (!cache[abs]) {
				cache[abs] = fetchWithTimeout(abs, { credentials: 'same-origin', cache: 'force-cache' })
					.then(function(res) {
						if (!res.ok) throw new Error('HTTP ' + res.status);
						return res.blob();
					})
					.then(function(blob) {
						var mime = guessMime(abs, blob.type);
						return blobToDataUri(blob.type === mime ? blob : new Blob([blob], { type: mime }));
					})
					.catch(function() { return imageToPngDataUri(abs); })
					.catch(function() {
						failures.push(abs);
						return PLACEHOLDER_IMG;
					});
			}
			return cache[abs];
		}

		return { convert: convert, failures: failures };
	}

	var CSS_URL_RE = /url\(\s*(['"]?)([^'")]+)\1\s*\)/gi;

	function replaceCssUrls(text, converter) {
		var urls = [];
		text.replace(CSS_URL_RE, function(m, q, u) { urls.push(u); return m; });
		if (!urls.length) return Promise.resolve(text);
		return Promise.all(urls.map(function(u) { return converter.convert(u); })).then(function(results) {
			var map = Object.create(null);
			urls.forEach(function(u, i) { if (results[i]) map[u] = results[i]; });
			return text.replace(CSS_URL_RE, function(m, q, u) {
				if (map[u]) return 'url("' + map[u] + '")';
				// Anything still remote would trigger a network request: drop it.
				return /^(https?:)?\/\//i.test(u) ? 'none' : m;
			});
		});
	}

	/** Inline every image / CSS url() reference inside an SVG root as data URIs. */
	function inlineSvgResources(svgRoot, converter) {
		var jobs = [];
		var all = svgRoot.getElementsByTagName('*');

		for (var i = 0; i < all.length; i++) {
			(function(el) {
				var tag = (el.localName || el.nodeName || '').toLowerCase();

				if (tag === 'image' || tag === 'feimage') {
					var href = el.getAttributeNS(XLINK_NS, 'href') || el.getAttribute('xlink:href') || el.getAttribute('href');
					if (href && !/^data:/i.test(href)) {
						jobs.push(converter.convert(href).then(function(data) {
							if (!data) return;
							if (el.hasAttributeNS(XLINK_NS, 'href') || el.hasAttribute('xlink:href')) {
								el.setAttributeNS(XLINK_NS, 'xlink:href', data);
							}
							if (el.hasAttribute('href') || !el.hasAttributeNS(XLINK_NS, 'href')) {
								el.setAttribute('href', data);
							}
						}));
					}
				} else if (tag === 'img') {
					var src = el.getAttribute('src');
					if (src && !/^data:/i.test(src)) {
						jobs.push(converter.convert(src).then(function(data) { if (data) el.setAttribute('src', data); }));
					}
					if (el.hasAttribute('srcset')) el.removeAttribute('srcset');
				} else if (tag === 'style') {
					var css = el.textContent || '';
					// External stylesheets (e.g. web fonts) are not allowed offline.
					css = css.replace(/@import\s+(url\()?\s*['"]?(https?:)?\/\/[^;]*;?/gi, '');
					jobs.push(replaceCssUrls(css, converter).then(function(out) { el.textContent = out; }));
				} else if (tag === 'link') {
					el.parentNode && jobs.push(Promise.resolve().then(function() {
						if (el.parentNode) el.parentNode.removeChild(el);
					}));
				}

				var style = el.getAttribute && el.getAttribute('style');
				if (style && /url\(/i.test(style)) {
					jobs.push(replaceCssUrls(style, converter).then(function(out) { el.setAttribute('style', out); }));
				}
				['fill', 'stroke', 'filter', 'clip-path', 'mask', 'background'].forEach(function(attr) {
					var v = el.getAttribute && el.getAttribute(attr);
					if (v && /url\(\s*['"]?(?!#)/i.test(v)) {
						jobs.push(replaceCssUrls(v, converter).then(function(out) { el.setAttribute(attr, out); }));
					}
				});
			})(all[i]);
		}

		return Promise.all(jobs).then(function() { return svgRoot; });
	}

	/** Remove draw.io's "Text is not SVG - cannot display" switch (links to drawio.com). */
	function removeForeignObjectWarning(svgRoot) {
		var anchors = svgRoot.getElementsByTagName('a');
		for (var i = anchors.length - 1; i >= 0; i--) {
			var a = anchors[i];
			var href = a.getAttributeNS(XLINK_NS, 'href') || a.getAttribute('xlink:href') || a.getAttribute('href') || '';
			if (/svg-export-text-problems|drawio|diagrams\.net|jgraph/i.test(href)) {
				var sw = a.parentNode;
				while (sw && sw !== svgRoot && (sw.localName || '').toLowerCase() !== 'switch') sw = sw.parentNode;
				var target = sw && sw !== svgRoot ? sw : a;
				if (target.parentNode) target.parentNode.removeChild(target);
			}
		}
	}

	/** Prefix all ids so several inline SVGs can coexist in one document. */
	function prefixSvgIds(svgRoot, prefix) {
		var withId = svgRoot.querySelectorAll('[id]');
		if (!withId.length) return;
		var map = Object.create(null);
		for (var i = 0; i < withId.length; i++) {
			var old = withId[i].getAttribute('id');
			map[old] = prefix + old;
			withId[i].setAttribute('id', prefix + old);
		}
		var all = svgRoot.getElementsByTagName('*');
		var fixRefs = function(v) {
			return v.replace(/url\(\s*(['"]?)#([^'")]+)\1\s*\)/g, function(m, q, id) {
				return map[id] ? 'url(#' + map[id] + ')' : m;
			});
		};
		for (var j = 0; j < all.length; j++) {
			var el = all[j];
			var attrs = el.attributes;
			for (var k = 0; k < attrs.length; k++) {
				var a = attrs[k];
				var v = a.value;
				if (!v || v.indexOf('#') < 0 || /^data:/i.test(v)) continue;
				if ((a.localName === 'href') && v.charAt(0) === '#' && map[v.substring(1)]) {
					el.setAttributeNS(a.namespaceURI, a.name, '#' + map[v.substring(1)]);
				} else if (v.indexOf('url(') >= 0) {
					var nv = fixRefs(v);
					if (nv !== v) el.setAttributeNS(a.namespaceURI, a.name, nv);
				}
			}
			if ((el.localName || '').toLowerCase() === 'style' && el.textContent.indexOf('#') >= 0) {
				el.textContent = fixRefs(el.textContent);
			}
		}
	}

	// ----------------------------------------------------------- page render

	function getPageName(ui, page, index) {
		var name = page && typeof page.getName === 'function' ? page.getName() : null;
		return name || ('Page ' + (index + 1));
	}

	function getPageBackground(ui, page) {
		var graph = ui.editor.graph;
		var bg = null;
		if (page === ui.currentPage || !page) {
			bg = graph.background;
		} else if (page.viewState) {
			bg = page.viewState.background;
		}
		if (bg == null || bg === 'none' || bg === global.mxConstants.NONE) bg = '#ffffff';
		return bg;
	}

	function renderPageSvg(ui, page) {
		var graph = ui.editor.graph;
		var target = graph;
		var temp = null;

		if (page && ui.currentPage && page !== ui.currentPage) {
			temp = ui.createTemporaryGraph(graph.getStylesheet());
			ui.updatePageRoot(page);
			temp.model.setRoot(page.root);
			if (page.viewState) {
				if (page.viewState.mathEnabled != null) temp.mathEnabled = page.viewState.mathEnabled;
				if (page.viewState.shadowVisible != null) temp.shadowVisible = page.viewState.shadowVisible;
			}
			target = temp;
		}

		try {
			var bg = getPageBackground(ui, page);
			// getSvg(background, scale, border, nocrop, crisp, ignoreSelection, showText,
			//        imgExport, linkTarget, hasShadow, incExtFonts, theme)
			var svg = target.getSvg(bg, 1, 16, false, null, true, null, null, '_blank', null, null, 'light');
			var bounds = target.getGraphBounds();
			return { svg: svg, empty: !bounds || bounds.width === 0 || bounds.height === 0 };
		} finally {
			if (temp) {
				try { temp.destroy(); } catch (e) { /* ignore */ }
			}
		}
	}

	function svgSize(svg) {
		var w = parseFloat(svg.getAttribute('width')) || parseFloat(svg.style.width);
		var h = parseFloat(svg.getAttribute('height')) || parseFloat(svg.style.height);
		var vb = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(parseFloat);
		if ((!w || !h) && vb.length === 4) { w = vb[2]; h = vb[3]; }
		w = Math.max(1, Math.ceil(w || 800));
		h = Math.max(1, Math.ceil(h || 600));
		if (vb.length !== 4 || vb.some(isNaN)) svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
		return { w: w, h: h };
	}

	// ------------------------------------------------------------- assets

	var logoPromise = null;

	function loadLogoDataUri() {
		if (!logoPromise) {
			logoPromise = new Promise(function(resolve) {
				var img = new Image();
				img.onload = function() {
					try {
						var ratio = Math.min(1, LOGO_SIZE / Math.max(img.naturalWidth, img.naturalHeight));
						var c = document.createElement('canvas');
						c.width = Math.max(1, Math.round(img.naturalWidth * ratio));
						c.height = Math.max(1, Math.round(img.naturalHeight * ratio));
						var ctx = c.getContext('2d');
						ctx.imageSmoothingQuality = 'high';
						ctx.drawImage(img, 0, 0, c.width, c.height);
						resolve(c.toDataURL('image/png'));
					} catch (e) { resolve(null); }
				};
				img.onerror = function() { resolve(null); };
				img.src = new URL(LOGO_URL, global.location.href).href;
			});
			logoPromise.then(function(v) { if (!v) logoPromise = null; });
		}
		return logoPromise;
	}

	function getDiagramXml(ui) {
		try {
			var xml = ui.getFileData(true, null, null, null, true, null, null, null, null, true);
			// Strip host/agent metadata that could carry third-party branding.
			for (var i = 0; i < 5; i++) {
				xml = xml.replace(/^(<mxfile\b[^>]*?)\s(?:host|agent|etag|version|modified)="[^"]*"/, '$1');
			}
			return xml.replace(/<\/(script)/gi, '&lt;/$1');
		} catch (e) {
			return null;
		}
	}

	function getTitle(ui) {
		var file = ui.getCurrentFile && ui.getCurrentFile();
		var title = file && file.getTitle ? file.getTitle() : null;
		title = title || (ui.getBaseFilename ? ui.getBaseFilename(true) : '') || 'AnexDRAW Diagram';
		return String(title).replace(/\.(anexdraw|drawio|xml|svg|png|html?)$/i, '');
	}

	function getFilename(ui) {
		var base = '';
		try { base = ui.getBaseFilename ? ui.getBaseFilename(true) : ''; } catch (e) { base = ''; }
		base = String(base || getTitle(ui) || 'diagram')
			.replace(/\.(anexdraw|drawio|xml|svg|png|html?)$/i, '')
			.replace(/[\\/:*?"<>|]+/g, '-').trim() || 'diagram';
		return base + '.html';
	}

	// ------------------------------------------------------------ template

	var PAGE_CSS = [
		'*{box-sizing:border-box}',
		'html,body{margin:0;height:100%}',
		'body{background:#F6FAFF;color:#0F172A;font-family:Inter,"Segoe UI",system-ui,-apple-system,Roboto,"Helvetica Neue",Arial,sans-serif;display:flex;flex-direction:column;overflow:hidden}',
		'.ax-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:10px 16px;background:#fff;border-bottom:1px solid #E2E8F0;box-shadow:0 1px 2px rgba(15,23,42,.04);z-index:2}',
		'.ax-brand{display:flex;align-items:center;gap:10px;min-width:0}',
		'.ax-brand img{width:32px;height:32px;object-fit:contain;flex:none}',
		'.ax-brand-name{font-weight:700;font-size:15px;letter-spacing:.2px;white-space:nowrap}',
		'.ax-brand-name b{color:#0284C7}',
		'.ax-title{font-size:14px;color:#334155;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:40vw;padding-left:12px;border-left:1px solid #E2E8F0}',
		'.ax-tabs{display:flex;gap:4px;flex-wrap:wrap}',
		'.ax-spacer{flex:1}',
		'.ax-btn,.ax-tab{font:inherit;font-size:13px;border:1px solid #CBD5E1;background:#fff;color:#0F172A;border-radius:8px;padding:6px 12px;cursor:pointer;line-height:1.2}',
		'.ax-btn:hover,.ax-tab:hover{border-color:#0284C7;color:#0284C7}',
		'.ax-btn:focus-visible,.ax-tab:focus-visible{outline:2px solid #0284C7;outline-offset:1px}',
		'.ax-tab.on{background:#0284C7;border-color:#0284C7;color:#fff}',
		'.ax-btn.primary{background:#0284C7;border-color:#0284C7;color:#fff}',
		'.ax-btn.primary:hover{background:#0369A1;color:#fff}',
		'.ax-tools{display:flex;gap:6px;align-items:center}',
		'.ax-zoom{min-width:48px;text-align:center;font-size:12px;color:#475569;font-variant-numeric:tabular-nums}',
		'.ax-view{position:relative;flex:1;overflow:hidden;cursor:grab;touch-action:none;background-color:#F6FAFF;background-image:linear-gradient(rgba(2,132,199,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(2,132,199,.06) 1px,transparent 1px);background-size:24px 24px}',
		'.ax-view.drag{cursor:grabbing}',
		'.ax-page{position:absolute;left:0;top:0;transform-origin:0 0;display:none;background:#fff;border-radius:6px;box-shadow:0 1px 3px rgba(15,23,42,.08),0 8px 24px rgba(15,23,42,.08)}',
		'.ax-page.on{display:block}',
		'.ax-page>svg{display:block}',
		'.ax-foot{padding:6px 16px;font-size:11px;color:#64748B;background:#fff;border-top:1px solid #E2E8F0;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}',
		'@media (max-width:640px){.ax-title{max-width:60vw;border-left:0;padding-left:0}.ax-head{padding:8px 10px;gap:8px}.ax-btn,.ax-tab{padding:6px 9px}}',
		'@media print{@page{margin:10mm}html,body{height:auto;overflow:visible;background:#fff;display:block}.ax-head .ax-tools,.ax-tabs,.ax-foot{display:none!important}.ax-head{box-shadow:none;border:0;padding:0 0 8px}',
		'.ax-view{overflow:visible;background:none;height:auto!important}.ax-page{position:static;display:block!important;transform:none!important;box-shadow:none;border-radius:0;width:auto!important;height:auto!important;page-break-after:always;break-after:page}',
		'.ax-page:last-child{page-break-after:auto;break-after:auto}.ax-page>svg{width:100%!important;height:auto!important;max-height:95vh}.ax-page-label{display:block!important}}',
		'.ax-page-label{display:none;font-size:12px;color:#475569;margin:0 0 6px}'
	].join('\n');

	// Viewer runtime (kept small, no dependencies).
	var VIEWER_JS = '(' + function() {
		var view = document.getElementById('ax-view');
		var pages = [].slice.call(document.querySelectorAll('.ax-page'));
		var tabs = [].slice.call(document.querySelectorAll('.ax-tab'));
		var zoomLabel = document.getElementById('ax-zoom');
		var cur = 0;
		var st = pages.map(function() { return null; });
		var MIN = 0.05, MAX = 8;

		function size(i) { var p = pages[i]; return { w: +p.getAttribute('data-w'), h: +p.getAttribute('data-h') }; }
		function apply() {
			var s = st[cur];
			if (!s) return;
			pages[cur].style.transform = 'translate(' + s.x + 'px,' + s.y + 'px) scale(' + s.s + ')';
			if (zoomLabel) zoomLabel.textContent = Math.round(s.s * 100) + '%';
		}
		function fit() {
			var d = size(cur), r = view.getBoundingClientRect(), pad = 32;
			var s = Math.min((r.width - pad * 2) / d.w, (r.height - pad * 2) / d.h);
			s = Math.max(MIN, Math.min(s, 2));
			st[cur] = { s: s, x: (r.width - d.w * s) / 2, y: (r.height - d.h * s) / 2 };
			apply();
		}
		function zoomAt(factor, cx, cy) {
			var s = st[cur];
			var ns = Math.max(MIN, Math.min(MAX, s.s * factor));
			s.x = cx - (cx - s.x) * (ns / s.s);
			s.y = cy - (cy - s.y) * (ns / s.s);
			s.s = ns;
			apply();
		}
		function zoomCenter(factor) {
			var r = view.getBoundingClientRect();
			zoomAt(factor, r.width / 2, r.height / 2);
		}
		function show(i) {
			cur = i;
			pages.forEach(function(p, k) { p.classList.toggle('on', k === i); });
			tabs.forEach(function(t, k) { t.classList.toggle('on', k === i); t.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
			if (!st[i]) fit(); else apply();
		}

		view.addEventListener('wheel', function(e) {
			e.preventDefault();
			var r = view.getBoundingClientRect();
			var dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
			zoomAt(Math.exp(-dy * 0.0015), e.clientX - r.left, e.clientY - r.top);
		}, { passive: false });

		var pts = {}, last = null, pinch = null;
		function count() { return Object.keys(pts).length; }
		view.addEventListener('pointerdown', function(e) {
			if (e.button !== 0 && e.pointerType === 'mouse') return;
			pts[e.pointerId] = { x: e.clientX, y: e.clientY };
			try { view.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
			view.classList.add('drag');
			last = { x: e.clientX, y: e.clientY };
			pinch = null;
		});
		view.addEventListener('pointermove', function(e) {
			if (!pts[e.pointerId]) return;
			pts[e.pointerId] = { x: e.clientX, y: e.clientY };
			var s = st[cur];
			if (count() >= 2) {
				var ids = Object.keys(pts), a = pts[ids[0]], b = pts[ids[1]];
				var dist = Math.hypot(a.x - b.x, a.y - b.y);
				var r = view.getBoundingClientRect();
				var mid = { x: (a.x + b.x) / 2 - r.left, y: (a.y + b.y) / 2 - r.top };
				if (pinch) {
					s.x += mid.x - pinch.mid.x; s.y += mid.y - pinch.mid.y;
					zoomAt(dist / pinch.dist, mid.x, mid.y);
				}
				pinch = { dist: dist || 1, mid: mid };
				return;
			}
			if (last) {
				s.x += e.clientX - last.x; s.y += e.clientY - last.y;
				last = { x: e.clientX, y: e.clientY };
				apply();
			}
		});
		function up(e) {
			delete pts[e.pointerId];
			pinch = null;
			if (!count()) { last = null; view.classList.remove('drag'); }
			else { var id = Object.keys(pts)[0]; last = { x: pts[id].x, y: pts[id].y }; }
		}
		view.addEventListener('pointerup', up);
		view.addEventListener('pointercancel', up);
		view.addEventListener('dblclick', function() { fit(); });

		tabs.forEach(function(t, k) { t.addEventListener('click', function() { show(k); }); });
		function on(id, fn) { var el = document.getElementById(id); if (el) el.addEventListener('click', fn); }
		on('ax-fit', fit);
		on('ax-in', function() { zoomCenter(1.25); });
		on('ax-out', function() { zoomCenter(0.8); });
		on('ax-100', function() {
			var r = view.getBoundingClientRect(), d = size(cur);
			st[cur] = { s: 1, x: (r.width - d.w) / 2, y: (r.height - d.h) / 2 };
			apply();
		});
		on('ax-print', function() { window.print(); });
		document.addEventListener('keydown', function(e) {
			if (e.ctrlKey || e.metaKey || e.altKey) return;
			if (e.key === '+' || e.key === '=') zoomCenter(1.25);
			else if (e.key === '-' || e.key === '_') zoomCenter(0.8);
			else if (e.key === '0' || e.key === 'f' || e.key === 'F') fit();
		});
		var rt;
		window.addEventListener('resize', function() {
			clearTimeout(rt);
			rt = setTimeout(function() { st = st.map(function() { return null; }); fit(); }, 120);
		});
		show(0);
	}.toString() + ')();';

	function buildDocument(opts) {
		var pages = opts.pages;
		var multi = pages.length > 1;
		var title = escapeHtml(opts.title);
		var logo = opts.logo
			? '<img src="' + opts.logo + '" alt="AnexGATE">'
			: '';

		var tabs = multi
			? '<nav class="ax-tabs" role="tablist" aria-label="Pages">' + pages.map(function(p, i) {
				return '<button type="button" class="ax-tab' + (i === 0 ? ' on' : '') + '" role="tab">' + escapeHtml(p.name) + '</button>';
			}).join('') + '</nav>'
			: '';

		var body = pages.map(function(p, i) {
			return '<section class="ax-page' + (i === 0 ? ' on' : '') + '" data-w="' + p.w + '" data-h="' + p.h + '" style="width:' + p.w + 'px;height:' + p.h + 'px" aria-label="' + escapeHtml(p.name) + '">' +
				(multi ? '<div class="ax-page-label">' + escapeHtml(p.name) + '</div>' : '') +
				p.svg + '</section>';
		}).join('\n');

		var exported = new Date();
		var stamp = exported.toLocaleString();

		return [
			'<!DOCTYPE html>',
			'<html lang="en">',
			'<head>',
			'<meta charset="utf-8">',
			'<meta name="viewport" content="width=device-width,initial-scale=1">',
			'<meta name="generator" content="AnexDRAW">',
			'<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; font-src data:">',
			'<title>' + title + '</title>',
			opts.logo ? '<link rel="icon" href="' + opts.logo + '">' : '',
			'<style>' + PAGE_CSS + '</style>',
			'</head>',
			'<body>',
			'<header class="ax-head">',
			'<div class="ax-brand">' + logo + '<span class="ax-brand-name">Anex<b>DRAW</b></span></div>',
			'<div class="ax-title" title="' + title + '">' + title + '</div>',
			tabs,
			'<div class="ax-spacer"></div>',
			'<div class="ax-tools">',
			'<button type="button" class="ax-btn" id="ax-out" title="Zoom out (-)" aria-label="Zoom out">&minus;</button>',
			'<span class="ax-zoom" id="ax-zoom">100%</span>',
			'<button type="button" class="ax-btn" id="ax-in" title="Zoom in (+)" aria-label="Zoom in">+</button>',
			'<button type="button" class="ax-btn" id="ax-100" title="Actual size">1:1</button>',
			'<button type="button" class="ax-btn" id="ax-fit" title="Fit to window (F)">Fit</button>',
			'<button type="button" class="ax-btn primary" id="ax-print" title="Print">Print</button>',
			'</div>',
			'</header>',
			'<main class="ax-view" id="ax-view">',
			body,
			'</main>',
			'<footer class="ax-foot"><span>Exported from AnexDRAW &middot; ' + escapeHtml(stamp) + '</span><span>Scroll to zoom &middot; drag to pan &middot; double-click to fit</span></footer>',
			opts.xml ? '<script type="application/xml" id="anexdraw-xml">' + opts.xml + '</script>' : '',
			'<script>' + VIEWER_JS + '</script>',
			'</body>',
			'</html>'
		].filter(Boolean).join('\n');
	}

	// -------------------------------------------------------------- export

	function buildHtml(ui) {
		var pagesList = ui.pages && ui.pages.length ? ui.pages.slice() : [null];
		var converter = createConverter();
		var rendered;

		try {
			rendered = pagesList.map(function(page, i) {
				var r = renderPageSvg(ui, page);
				removeForeignObjectWarning(r.svg);
				if (pagesList.length > 1) prefixSvgIds(r.svg, 'p' + i + '-');
				var dims = svgSize(r.svg);
				r.svg.setAttribute('width', dims.w);
				r.svg.setAttribute('height', dims.h);
				r.svg.style.width = dims.w + 'px';
				r.svg.style.height = dims.h + 'px';
				r.svg.style.backgroundColor = '';
				return { name: getPageName(ui, page, i), svg: r.svg, w: dims.w, h: dims.h };
			});
		} catch (e) {
			return Promise.reject(e);
		}

		var title = getTitle(ui);
		var xml = getDiagramXml(ui);

		return Promise.all([
			Promise.all(rendered.map(function(p) { return inlineSvgResources(p.svg, converter); })),
			loadLogoDataUri()
		]).then(function(res) {
			var pages = rendered.map(function(p) {
				var s = new XMLSerializer().serializeToString(p.svg);
				return { name: p.name, w: p.w, h: p.h, svg: s };
			});
			var html = buildDocument({ title: title, pages: pages, logo: res[1], xml: xml });
			if (converter.failures.length && global.console) {
				console.warn('[AnexDraw] HTML export: could not inline', converter.failures);
			}
			lastExport = { failures: converter.failures.slice(), size: html.length, pages: pages.length };
			return html;
		});
	}

	var lastExport = null;
	var busy = false;

	/**
	 * Entry point. Call directly from a click handler: saveFile() is invoked
	 * synchronously with a Promise<string> so File System Access keeps the user gesture.
	 */
	function exportHtml() {
		var ui = getUi();
		if (!ui) return Promise.resolve({ ok: false });
		if (busy) return Promise.resolve({ ok: false, busy: true });

		var filename = getFilename(ui);
		var htmlPromise = buildHtml(ui);
		htmlPromise.catch(function() { /* reported below */ });
		busy = true;

		var localSave = global.AnexDraw && global.AnexDraw.localSave;
		var result;

		if (localSave && typeof localSave.saveFile === 'function') {
			try {
				result = Promise.resolve(localSave.saveFile(filename, htmlPromise, 'text/html'));
			} catch (e) {
				result = Promise.reject(e);
			}
			result = result.then(function(r) {
				if (r && r.ok === false) {
					if (!r.cancelled) toast('HTML export failed');
					return r;
				}
				var name = (r && r.name) || filename;
				var where = r && r.where === 'folder' ? ' to the AnexDraw folder'
					: r && r.where === 'downloads' ? ' to Downloads' : '';
				toast('Exported ' + name + warnSuffix() + where);
				return r || { ok: true, name: name };
			});
		} else {
			result = htmlPromise.then(function(html) {
				ui.doSaveLocalFile(html, filename, 'text/html');
				toast('Exported ' + filename + warnSuffix());
				return { ok: true, name: filename, where: 'downloads' };
			});
		}

		return result.catch(function(err) {
			if (global.console) console.error('[AnexDraw] HTML export failed', err);
			toast('HTML export failed: ' + ((err && err.message) || err));
			try { if (ui.handleError && !(global.AnexDraw.app && global.AnexDraw.app.toast)) ui.handleError(err); } catch (e) { /* ignore */ }
			return { ok: false, error: err };
		}).finally(function() { busy = false; });
	}

	function warnSuffix() {
		var n = lastExport && lastExport.failures.length;
		return n ? ' (' + n + ' image' + (n > 1 ? 's' : '') + ' could not be embedded)' : '';
	}

	// ------------------------------------------------------------- wiring

	function patchActions(ui) {
		['exportHtml', 'embedHtml'].forEach(function(name) {
			var action = ui.actions && ui.actions.get(name);
			if (action) {
				action.funct = function() { exportHtml(); };
				if (name === 'exportHtml') action.label = 'HTML (offline)...';
			}
		});
		// Catch-all: any remaining path into draw.io's viewer-based HTML dialog.
		ui.showHtmlDialog = function() { exportHtml(); };
	}

	function patchStudio(ui) {
		var studio = ui.__anexStudioMounted;
		if (!studio) return false;
		var proto = Object.getPrototypeOf(studio);
		if (!proto || typeof proto.renderExportTab !== 'function') return false;
		if (proto.renderExportTab.__anexHtml) return true;

		var original = proto.renderExportTab;
		var patched = function() {
			var out = original.apply(this, arguments);
			try {
				var anchor = document.getElementById('anex-exp-xml');
				if (anchor && !document.getElementById('anex-exp-html')) {
					var btn = document.createElement('button');
					btn.type = 'button';
					btn.className = 'anex-btn secondary';
					btn.id = 'anex-exp-html';
					btn.textContent = 'Export Offline HTML Page';
					btn.title = 'Single self-contained .html file with all icons embedded (works offline)';
					btn.onclick = function() { exportHtml(); };
					anchor.parentNode.insertBefore(btn, anchor.nextSibling);
				}
			} catch (e) { /* ignore */ }
			return out;
		};
		patched.__anexHtml = true;
		proto.renderExportTab = patched;
		if (studio.activeTab === 'export' && studio.panelBody) {
			try { studio.renderExportTab(); } catch (e) { /* ignore */ }
		}
		return true;
	}

	function install(ui) {
		patchActions(ui);
		// Studio mounts lazily; keep trying for a while.
		if (!patchStudio(ui)) {
			var tries = 0;
			var t = setInterval(function() {
				if (patchStudio(ui) || ++tries > 240) clearInterval(t);
			}, 500);
		}
	}

	global.AnexDraw = global.AnexDraw || {};
	global.AnexDraw.htmlExport = {
		exportHtml: exportHtml,
		buildHtml: function() { return buildHtml(getUi()); },
		getLastExport: function() { return lastExport; }
	};

	var waited = 0;
	var timer = setInterval(function() {
		var ui = getUi();
		if (ui && ui.actions && ui.editor && typeof global.EditorUi === 'function') {
			clearInterval(timer);
			try { install(ui); } catch (e) { if (global.console) console.error('[AnexDraw] html-export install failed', e); }
		} else if (++waited > 1200) {
			clearInterval(timer);
		}
	}, 250);
})(window);
