/**
 * AnexDRAW branding: removes every user-visible draw.io / diagrams.net / JGraph
 * name, link and logo from the draw.io UI at runtime.
 *
 * Loaded from index.html before js/app.min.js has been loaded (bootstrap.js
 * loads it dynamically), so the hooks are installed by polling.
 *  - mxResources: every string (all languages, incl. {1} substitutions) is
 *    rewritten on the way out of mxResources.get and in the parsed table.
 *  - Links to drawio.com / diagrams.net / github.com/jgraph go to anexgate.com.
 *  - Editor.logoImage, AboutDialog, desktop/Confluence/rating banners and the
 *    draw.io-only Help items (quick start videos, desktop download).
 *  - A MutationObserver safety net for hard-coded strings in dialogs and menus
 *    (never touches the diagram canvas or form fields).
 */
(function (global) {
	'use strict';

	var BRAND = 'AnexDRAW';
	var COMPANY = 'AnexGATE';
	var SITE = 'https://anexgate.com';
	var LOGO = 'images/anexgate-icon-192.png';

	var TEST_RX = /draw\.?io|diagrams\.net|jgraph/i;
	var URL_RX = /https?:\/\/(?:[a-z0-9-]+\.)*(?:drawio\.com|diagrams\.net|draw\.io|jgraph\.com)(?::\d+)?(?:[\/?#][^\s"'<>()]*)?|https?:\/\/(?:www\.)?github\.com\/jgraph(?:[\/?#][^\s"'<>()]*)?/gi;
	var MAIL_RX = /\b[\w.+-]+@(?:[a-z0-9-]+\.)*(?:drawio\.com|diagrams\.net|draw\.io|jgraph\.com)\b/gi;
	var COMPANY_RX = /\bJGraph(?:\s+Holdings)?(?:\s+Ltd\.?)?|\bdraw\.io\s+AG\b/gi;
	var EXT_RX = /\.drawio\b/gi;
	var NAME_RX = /\b(?:[a-z0-9-]+\.)*(?:drawio\.com|diagrams\.net|draw\.io)\b|\bdrawio\b|\bjgraph\b/gi;
	var DUP_EXT_RX = /(\.anexdraw)(?:\s*,\s*|\s*\/\s*|\s+or\s+)\.anexdraw\b/gi;

	function brand(s) {
		if (typeof s !== 'string' || !TEST_RX.test(s)) {
			return s;
		}
		return s.replace(URL_RX, SITE)
			.replace(MAIL_RX, 'support@anexgate.com')
			.replace(COMPANY_RX, COMPANY)
			.replace(EXT_RX, '.anexdraw')
			.replace(NAME_RX, BRAND)
			.replace(DUP_EXT_RX, '$1');
	}

	function isDrawioUrl(url) {
		return typeof url === 'string' && /^(?:https?:)?\/\/(?:[a-z0-9-]+\.)*(?:drawio\.com|diagrams\.net|draw\.io|jgraph\.com)(?:[:\/?#]|$)|^(?:https?:)?\/\/(?:www\.)?github\.com\/jgraph(?:[\/?#]|$)|^https?:\/\/(?:www\.)?youtube\.com\/watch\?v=(?:AwGG115DfGg|s5BG0705MHU)/i.test(url);
	}

	function rewriteTable(table) {
		if (table == null) {
			return;
		}
		for (var key in table) {
			if (Object.prototype.hasOwnProperty.call(table, key) && typeof table[key] === 'string') {
				var v = table[key];
				var b = brand(v);
				if (b !== v) {
					table[key] = b;
				}
			}
		}
	}

	/* ---------- mxResources ---------- */

	// Strings that only make sense with cloud storage (which is disabled)
	var OVERRIDES = {
		sharingAvailable: 'To share this diagram, save it to your device (File > Save) or use File > Export as.'
	};

	function hookResources() {
		var R = global.mxResources;
		if (R == null || R.__anexBrand) {
			return R != null;
		}
		R.__anexBrand = true;
		if (R.resources != null) {
			for (var k in OVERRIDES) {
				R.resources[k] = OVERRIDES[k];
			}
		}
		var get = R.get;
		R.get = function () {
			return brand(get.apply(this, arguments));
		};
		var parse = R.parse;
		if (typeof parse === 'function') {
			R.parse = function () {
				var result = parse.apply(this, arguments);
				for (var k in OVERRIDES) {
					R.resources[k] = OVERRIDES[k];
				}
				rewriteTable(R.resources);
				return result;
			};
		}
		rewriteTable(R.resources);
		return true;
	}

	/* ---------- draw.io classes (available once app.min.js ran) ---------- */

	var HIDDEN_ACTIONS = { downloadDesktop: 1, quickStart: 1 };

	function hookEditor() {
		if (typeof global.EditorUi !== 'function' || typeof global.Editor !== 'function' ||
			typeof global.Actions !== 'function' || global.EditorUi.__anexBrand) {
			return global.EditorUi != null && global.EditorUi.__anexBrand;
		}
		global.EditorUi.__anexBrand = true;

		global.Editor.logoImage = LOGO;

		if (global.Omnibox != null && global.Omnibox.englishResources != null) {
			rewriteTable(global.Omnibox.englishResources);
		}

		var EUP = global.EditorUi.prototype;

		var openLink = EUP.openLink;
		if (typeof openLink === 'function') {
			EUP.openLink = function (url) {
				var args = Array.prototype.slice.call(arguments);
				if (isDrawioUrl(url)) {
					args[0] = SITE;
				}
				return openLink.apply(this, args);
			};
		}

		var updateDocumentTitle = EUP.updateDocumentTitle;
		if (typeof updateDocumentTitle === 'function') {
			EUP.updateDocumentTitle = function () {
				var result = updateDocumentTitle.apply(this, arguments);
				fixTitle();
				return result;
			};
		}

		// Help menu: draw.io quick start videos / desktop download are not ours,
		// "Support" goes to AnexGATE.
		var put = global.Actions.prototype.put;
		global.Actions.prototype.put = function (name, action) {
			if (action != null) {
				if (HIDDEN_ACTIONS[name]) {
					action.visible = false;
				} else if (name === 'about') {
					// Help menu shows "vXX" for this item; open our About dialog
					var aboutUi = this.editorUi;
					action.funct = function () {
						if (aboutUi != null) {
							aboutUi.showDialog(new global.AboutDialog(aboutUi).container, 320, 260, true, true);
						}
					};
				} else if (name === 'support') {
					var ui = this.editorUi;
					action.funct = function () {
						if (ui != null && typeof ui.openLink === 'function') {
							ui.openLink(SITE);
						} else {
							global.open(SITE, '_blank');
						}
					};
				}
			}
			return put.apply(this, arguments);
		};

		// File > Embed: Google Docs/Sheets/Slides, Microsoft Office and Notion
		// entries only advertise draw.io's own add-ins
		if (typeof global.Menus === 'function') {
			global.Menus.prototype.getEmbedAppItems = function () {
				return [];
			};
		}

		// draw.io promo banners (desktop app, Confluence, rating)
		if (typeof global.App === 'function') {
			var noop = function () {};
			['showDownloadDesktopBanner', 'showNameConfBanner', 'showRatingBanner'].forEach(function (name) {
				if (typeof global.App.prototype[name] === 'function') {
					global.App.prototype[name] = noop;
				}
			});
		}

		global.AboutDialog = function (ui) {
			var div = document.createElement('div');
			div.setAttribute('align', 'center');
			div.style.fontFamily = 'inherit';
			var img = document.createElement('img');
			img.setAttribute('src', LOGO);
			img.setAttribute('alt', BRAND);
			img.style.cssText = 'width:96px;height:96px;margin:8px 0 10px 0;border:0;';
			div.appendChild(img);
			var h = document.createElement('h3');
			h.style.margin = '0 0 6px 0';
			h.textContent = BRAND;
			div.appendChild(h);
			var ver = document.createElement('div');
			ver.style.cssText = 'font-size:12px;color:#64748B;margin-bottom:8px;';
			ver.textContent = 'Network design studio by ' + COMPANY +
				((global.EditorUi.VERSION) ? ' · v' + global.EditorUi.VERSION : '');
			div.appendChild(ver);
			var a = document.createElement('a');
			a.setAttribute('href', SITE);
			a.setAttribute('target', '_blank');
			a.setAttribute('rel', 'noopener noreferrer');
			a.textContent = 'anexgate.com';
			div.appendChild(a);
			global.mxUtils.br(div);
			global.mxUtils.br(div);
			var btn = global.mxUtils.button(global.mxResources.get('close'), function () {
				ui.hideDialog();
			});
			btn.className = 'geBtn gePrimaryBtn';
			div.appendChild(btn);
			this.container = div;
		};

		return true;
	}

	/* ---------- DOM safety net for hard-coded strings ---------- */

	var ATTRS = ['title', 'aria-label', 'placeholder', 'alt'];
	var ATTR_SELECTOR = '[title],[aria-label],[placeholder],[alt],a[href]';
	var SKIP_SELECTOR = '.geDiagramContainer, script, style, textarea, input, [contenteditable="true"]';

	function skipped(node) {
		var el = (node.nodeType === 1) ? node : node.parentNode;
		if (el == null || el.nodeType !== 1) {
			return true;
		}
		// the diagram itself is SVG; never rewrite user content
		if (el.ownerSVGElement != null || el.nodeName.toLowerCase() === 'svg') {
			return true;
		}
		return typeof el.closest === 'function' && el.closest(SKIP_SELECTOR) != null;
	}

	function fixElementAttrs(el) {
		for (var i = 0; i < ATTRS.length; i++) {
			var v = el.getAttribute(ATTRS[i]);
			if (v != null && TEST_RX.test(v)) {
				var b = brand(v);
				if (b !== v) {
					el.setAttribute(ATTRS[i], b);
				}
			}
		}
		if (el.nodeName === 'A') {
			var href = el.getAttribute('href');
			if (href != null && isDrawioUrl(href)) {
				el.setAttribute('href', SITE);
			}
		}
	}

	function fixText(textNode) {
		var v = textNode.nodeValue;
		if (v != null && TEST_RX.test(v) && !skipped(textNode)) {
			var b = brand(v);
			if (b !== v) {
				textNode.nodeValue = b;
			}
		}
	}

	function fixTree(root) {
		if (root == null) {
			return;
		}
		if (root.nodeType === 3) {
			fixText(root);
			return;
		}
		if (root.nodeType !== 1 || skipped(root)) {
			return;
		}
		fixElementAttrs(root);
		var withAttrs = root.querySelectorAll(ATTR_SELECTOR);
		for (var i = 0; i < withAttrs.length; i++) {
			if (!skipped(withAttrs[i])) {
				fixElementAttrs(withAttrs[i]);
			}
		}
		if (TEST_RX.test(root.textContent || '')) {
			var walker = document.createTreeWalker(root, 4 /* SHOW_TEXT */, null, false);
			var n;
			while ((n = walker.nextNode()) != null) {
				fixText(n);
			}
		}
	}

	function fixTitle() {
		if (TEST_RX.test(document.title)) {
			var b = brand(document.title);
			if (b !== document.title) {
				document.title = b;
			}
		}
	}

	function startObserver() {
		if (typeof global.MutationObserver !== 'function' || document.body == null) {
			return false;
		}
		fixTitle();
		fixTree(document.body);
		var observer = new global.MutationObserver(function (records) {
			for (var i = 0; i < records.length; i++) {
				var r = records[i];
				var target = r.target;
				if (target.nodeType === 1 && (target.ownerSVGElement != null || target.nodeName === 'svg')) {
					continue;
				}
				if (r.type === 'childList') {
					if (target === document.head || (target.parentNode === document.head)) {
						fixTitle();
						continue;
					}
					for (var j = 0; j < r.addedNodes.length; j++) {
						fixTree(r.addedNodes[j]);
					}
				} else if (r.type === 'characterData') {
					if (target.parentNode != null && target.parentNode.nodeName === 'TITLE') {
						fixTitle();
					} else {
						fixText(target);
					}
				} else if (r.type === 'attributes' && !skipped(target)) {
					fixElementAttrs(target);
				}
			}
		});
		observer.observe(document.documentElement, {
			childList: true,
			subtree: true,
			characterData: true,
			attributes: true,
			attributeFilter: ATTRS.concat(['href'])
		});
		return true;
	}

	/* ---------- bootstrap ---------- */

	var resourcesDone = false;
	var editorDone = false;
	var observerDone = false;
	var tries = 0;
	var timer = global.setInterval(function () {
		tries++;
		try {
			resourcesDone = resourcesDone || hookResources();
			editorDone = editorDone || hookEditor();
			observerDone = observerDone || startObserver();
		} catch (e) {
			if (global.console) {
				global.console.warn('AnexDRAW branding:', e);
			}
		}
		if ((resourcesDone && editorDone && observerDone) || tries > 6000) {
			global.clearInterval(timer);
		}
	}, 10);

	global.AnexDrawBranding = { brand: brand, isDrawioUrl: isDrawioUrl };
})(window);
