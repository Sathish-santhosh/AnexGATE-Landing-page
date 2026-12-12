/**
 * Local save: every save and export of AnexDRAW goes into the user's
 * Downloads/AnexDraw folder.
 *
 * Browsers cannot write to a folder on their own, so the first time the user
 * saves we ask once for the Downloads folder (File System Access API), create
 * (or reuse) an "AnexDraw" folder inside it and remember that folder in
 * IndexedDB. Later saves write there directly. When the API is not available
 * (Firefox/Safari, or the page is served over plain http from another
 * machine) files fall back to a normal download into Downloads.
 *
 * API: AnexDraw.localSave.saveFile(filename, data, mime)
 *   data: string | Blob | Promise<string | Blob>
 *   → Promise<{ ok, where: 'folder' | 'downloads', name }>
 *     or { ok: false, cancelled: true } when the user cancels the folder picker.
 * It also replaces draw.io's local download (EditorUi.doSaveLocalFile), so
 * PNG / SVG / PDF / XML exports land in the same folder, and File > Save /
 * Save as / Ctrl+S save the .anexdraw file there.
 */
(function (global) {
	'use strict';

	const AnexDraw = global.AnexDraw = global.AnexDraw || {};
	const FOLDER_NAME = 'AnexDraw';
	const DB_NAME = 'anexdraw-local-save';
	const STORE = 'handles';
	const KEY = 'folder';

	// ----------------------------------------------------------------- IndexedDB

	function withStore(mode, fn) {
		return new Promise((resolve, reject) => {
			const open = global.indexedDB.open(DB_NAME, 1);
			open.onupgradeneeded = () => open.result.createObjectStore(STORE);
			open.onerror = () => reject(open.error);
			open.onsuccess = () => {
				const db = open.result;
				const tx = db.transaction(STORE, mode);
				const req = fn(tx.objectStore(STORE));
				tx.oncomplete = () => {
					db.close();
					resolve(req && req.result);
				};
				tx.onerror = () => {
					db.close();
					reject(tx.error);
				};
			};
		});
	}

	const idbGet = (key) => withStore('readonly', (s) => s.get(key)).catch(() => null);
	const idbSet = (key, value) => withStore('readwrite', (s) => s.put(value, key)).catch(() => null);
	const idbDel = (key) => withStore('readwrite', (s) => s.delete(key)).catch(() => null);

	// ------------------------------------------------------------------ helpers

	function toast(message) {
		if (AnexDraw.app && typeof AnexDraw.app.toast === 'function') {
			AnexDraw.app.toast(message);
		}
	}

	function sanitize(name) {
		const clean = String(name || 'AnexDRAW Diagram')
			.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '-')
			.replace(/\.drawio(?=\.|$)/gi, '.anexdraw')
			.replace(/^\.+/, '')
			.trim();

		return clean || 'AnexDRAW Diagram';
	}

	function toBlob(data, mime) {
		if (data instanceof global.Blob) {
			return data;
		}

		return new global.Blob([data == null ? '' : data], { type: mime || 'application/octet-stream' });
	}

	function base64ToBlob(base64, mime) {
		const bin = global.atob(base64);
		const bytes = new Uint8Array(bin.length);

		for (let i = 0; i < bin.length; i += 1) {
			bytes[i] = bin.charCodeAt(i);
		}

		return new global.Blob([bytes], { type: mime || 'application/octet-stream' });
	}

	function browserDownload(blob, name) {
		const link = global.document.createElement('a');
		link.href = global.URL.createObjectURL(blob);
		link.download = name;
		link.rel = 'noopener';
		global.document.body.appendChild(link);
		link.click();
		link.remove();
		global.setTimeout(() => global.URL.revokeObjectURL(link.href), 10000);
	}

	function hasUserGesture() {
		const activation = global.navigator && global.navigator.userActivation;

		return !activation || activation.isActive;
	}

	// ------------------------------------------------------------- LocalSaver

	class LocalSaver {
		constructor() {
			this.folder = null;
			this.folderPromise = null;
			this.hintShown = false;
		}

		/** True when the browser can write into a chosen folder. */
		isFolderSupported() {
			return typeof global.showDirectoryPicker === 'function' && global.isSecureContext === true;
		}

		folderLabel() {
			return 'Downloads/' + FOLDER_NAME;
		}

		async permitted(dir, ask) {
			const opts = { mode: 'readwrite' };

			try {
				if ((await dir.queryPermission(opts)) === 'granted') {
					return true;
				}

				return ask && hasUserGesture() && (await dir.requestPermission(opts)) === 'granted';
			} catch (err) {
				return false;
			}
		}

		/**
		 * Returns the AnexDraw folder handle. With interactive=true it may ask
		 * the user to pick the Downloads folder (needs a click to be in progress).
		 */
		async getFolder(interactive) {
			if (this.folder && (await this.permitted(this.folder, interactive))) {
				return this.folder;
			}

			const stored = await idbGet(KEY);

			if (stored && (await this.permitted(stored, interactive))) {
				this.folder = stored;
				return stored;
			}

			if (!interactive || !hasUserGesture()) {
				return null;
			}

			return this.pickFolder();
		}

		/** Asks for the Downloads folder and creates/reuses AnexDraw inside it. */
		async pickFolder() {
			toast('Choose your Downloads folder — AnexDRAW saves into an "' + FOLDER_NAME + '" folder inside it');

			const picked = await global.showDirectoryPicker({ id: 'anexdraw-save', mode: 'readwrite', startIn: 'downloads' });
			const dir = picked.name.toLowerCase() === FOLDER_NAME.toLowerCase()
				? picked
				: await picked.getDirectoryHandle(FOLDER_NAME, { create: true });

			this.folder = dir;
			await idbSet(KEY, dir);

			return dir;
		}

		/** Lets the user pick a different base folder next time. */
		async resetFolder() {
			this.folder = null;
			await idbDel(KEY);
		}

		async fileExists(dir, name) {
			try {
				await dir.getFileHandle(name);
				return true;
			} catch (err) {
				return false;
			}
		}

		/**
		 * Saves a file into Downloads/AnexDraw (or a plain download as fallback).
		 * Call it straight from a click handler: the folder prompt needs the click.
		 */
		saveFile(filename, data, mime) {
			const name = sanitize(filename);
			// Ask for the folder first, while the click is still "active", then wait for the data.
			const folderPromise = this.isFolderSupported()
				? this.getFolder(true).catch((err) => (err && err.name === 'AbortError' ? 'cancelled' : null))
				: Promise.resolve(null);

			return Promise.all([folderPromise, Promise.resolve(data)]).then(async ([dir, payload]) => {
				if (dir === 'cancelled') {
					toast('Save cancelled');
					return { ok: false, cancelled: true };
				}

				const blob = toBlob(payload, mime);

				if (dir) {
					try {
						const existed = await this.fileExists(dir, name);
						const handle = await dir.getFileHandle(name, { create: true });
						const writable = await handle.createWritable();
						await writable.write(blob);
						await writable.close();
						toast((existed ? 'Updated ' : 'Saved ') + this.folderLabel() + '/' + name);
						AnexDraw.events && AnexDraw.events.emit('file:saved', { name, where: 'folder' });
						return { ok: true, where: 'folder', name };
					} catch (err) {
						console.warn('[AnexDraw] folder save failed, downloading instead', err);
					}
				}

				browserDownload(blob, name);
				toast('Saved to Downloads: ' + name);
				this.explainFallback();
				AnexDraw.events && AnexDraw.events.emit('file:saved', { name, where: 'downloads' });

				return { ok: true, where: 'downloads', name };
			});
		}

		explainFallback() {
			if (this.hintShown) {
				return;
			}

			this.hintShown = true;

			if (!this.isFolderSupported()) {
				console.info('[AnexDraw] Saving into Downloads/AnexDraw needs Chrome or Edge on https:// or http://localhost. ' +
					'On http://<ip> add the address under edge://flags/#unsafely-treat-insecure-origin-as-secure (chrome://flags/...).');
			}
		}
	}

	const saver = new LocalSaver();
	AnexDraw.localSave = saver;

	// --------------------------------------------------- draw.io integration

	function currentTitle(ui) {
		const file = typeof ui.getCurrentFile === 'function' ? ui.getCurrentFile() : null;
		const name = (file && typeof file.getTitle === 'function' && file.getTitle()) || (ui.editor && ui.editor.filename) || '';

		return String(name).replace(/\.(anexdraw|drawio|xml)$/i, '').trim();
	}

	function isUntitled(title) {
		return !title || /^(untitled( diagram)?|anexdraw diagram)$/i.test(title);
	}

	function diagramXml(ui) {
		try {
			return ui.getFileData(true);
		} catch (err) {
			return global.mxUtils.getXml(ui.editor.getGraphXml());
		}
	}

	function markSaved(ui, title) {
		const filename = title + '.anexdraw';
		const file = typeof ui.getCurrentFile === 'function' ? ui.getCurrentFile() : null;

		if (ui.editor && typeof ui.editor.setFilename === 'function') {
			ui.editor.setFilename(filename);
		}

		if (file) {
			file.title = filename;

			if (typeof file.setModified === 'function') {
				file.setModified(false);
			}
		}

		if (ui.editor && typeof ui.editor.setModified === 'function') {
			ui.editor.setModified(false);
		}

		if (AnexDraw.documentGuard) {
			AnexDraw.documentGuard.markClean();
		}

		if (typeof ui.updateDocumentTitle === 'function') {
			ui.updateDocumentTitle();
		}

		if (ui.fileNode) {
			ui.fileNode.textContent = filename.replace(/\.anexdraw$/i, '');
			ui.fileNode.setAttribute('title', filename);
		}
	}

	/** Saves the open diagram as <title>.anexdraw into the AnexDraw folder. */
	function saveDiagram(ui, title) {
		const clean = sanitize(title);
		const xml = diagramXml(ui);
		const studio = ui.__anexStudioMounted;

		const result = saver.saveFile(clean + '.anexdraw', xml, 'application/xml');

		return result.then((res) => {
			if (res && res.ok) {
				markSaved(ui, clean);

				// Keep a copy in the in-app Recent library as well.
				if (studio && typeof studio.saveToRecentHistory === 'function') {
					try {
						studio.saveToRecentHistory(clean, xml);
					} catch (err) {
						// Recent is a convenience only
					}
				}
			}

			return res;
		});
	}

	/** Asks for a name (in-app dialog: its button click keeps the save gesture). */
	function askName(ui, initial, done) {
		if (typeof global.FilenameDialog === 'function' && typeof ui.showDialog === 'function') {
			const dlg = new global.FilenameDialog(ui, initial, 'Save', (value) => {
				const name = String(value || '').replace(/\.(anexdraw|drawio|xml)$/i, '').trim();

				if (name) {
					done(name);
				}
			}, 'Save to ' + saver.folderLabel() + ' as');
			ui.showDialog(dlg.container, 340, 90, true, true);
			dlg.init();
			return;
		}

		const value = global.prompt('Save to ' + saver.folderLabel() + ' as', initial);

		if (value) {
			done(String(value).replace(/\.(anexdraw|drawio|xml)$/i, '').trim());
		}
	}

	/** Save (asks for a name only the first time) and Save as (always asks). */
	function save(ui, forceAsk) {
		const title = currentTitle(ui);

		if (forceAsk || isUntitled(title)) {
			askName(ui, isUntitled(title) ? 'Network Diagram' : title, (name) => saveDiagram(ui, name));
			return;
		}

		saveDiagram(ui, title);
	}

	function install(ui) {
		if (ui.__anexLocalSave) {
			return;
		}

		ui.__anexLocalSave = true;

		// Every draw.io local download (PNG, SVG, PDF, XML, VSDX …) goes to the folder.
		ui.doSaveLocalFile = function (data, filename, mimeType, base64Encoded) {
			const blob = base64Encoded ? base64ToBlob(data, mimeType) : toBlob(data, mimeType);
			saver.saveFile(filename, blob, mimeType);
		};

		// Ctrl+S, File > Save, File > Save as.
		ui.saveFile = function (forceDialog, success) {
			save(ui, forceDialog);

			if (typeof success === 'function') {
				success();
			}
		};
		ui.saveFile.__anexGuarded = true;

		const bind = (name, fn) => {
			const action = ui.actions && ui.actions.get(name);

			if (action) {
				action.funct = fn;
				action.setEnabled(true);
			}
		};
		bind('save', () => save(ui, false));
		bind('saveAs', () => save(ui, true));

		// The "Save changes?" prompt saves to the folder too.
		const guard = AnexDraw.documentGuard;

		if (guard) {
			guard.download = (filename, xml) => saver.saveFile(filename, xml, 'application/xml');
		}

		AnexDraw.saveDiagram = (forceAsk) => save(ui, forceAsk);
	}

	const timer = global.setInterval(() => {
		const ui = AnexDraw.app && AnexDraw.app.ui;

		if (ui && ui.actions && ui.editor) {
			global.clearInterval(timer);
			install(ui);
		}
	}, 120);
})(typeof window !== 'undefined' ? window : this);
