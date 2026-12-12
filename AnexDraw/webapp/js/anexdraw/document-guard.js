/**
 * Document guard: tracks whether the open diagram has unsaved changes and,
 * before another diagram replaces it (template, blueprint, Recent, upload,
 * blank page, generated system design), asks "Save changes?" with Save /
 * Don't save / Cancel. Closing the tab shows the browser's leave-page prompt
 * only when there really are unsaved changes.
 *
 * It replaces draw.io's "Unsaved changes. Click here to save." status bar
 * button (save errors are still reported there).
 */
(function (global) {
	'use strict';

	const AnexDraw = global.AnexDraw;
	const { escapeHtml: esc } = AnexDraw.util;

	AnexDraw.settings
		.define({
			key: 'guard.askToSave',
			label: 'Ask to save before opening another diagram',
			hint: 'Shows Save / Don\'t save / Cancel when the current diagram has unsaved changes. Closing the tab always warns.',
			section: 'Files',
			default: true,
			order: 30,
		})
		.define({
			key: 'guard.saveTarget',
			label: 'Save from the prompt to',
			type: 'select',
			options: [
				['both', 'Downloads/AnexDraw folder + Recent'],
				['download', 'Downloads/AnexDraw folder only'],
				['recent', 'AnexDraw library (Recent) only'],
			],
			section: 'Files',
			default: 'both',
			order: 31,
		});

	/** Changes made this long after a diagram load are treated as part of the load. */
	const LOAD_WINDOW_MS = 5000;
	const SETTLE_MS = 700;

	const ICON_SAVE = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
		'<path d="M5 3h11l4 4v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill="currentColor" fill-opacity="0.12"/><path d="M8 3v5h7V3M8 21v-6h8v6"/></svg>';

	class DocumentGuard {
		constructor(options) {
			this.ui = options.ui;
			this.graph = options.ui.editor.graph;
			this.settings = options.settings || AnexDraw.settings;
			this.toast = options.toast || (() => {});
			this.dirty = false;
			this.replacing = false;
			this.loadWindowEnd = 0;
			this.settleTimer = null;
			this.pending = null;
		}

		mount() {
			this.graph.getModel().addListener(global.mxEvent.CHANGE, (sender, evt) => this.onModelChange(evt));
			this.quietUnsavedStatus();
			this.guardUnload();
			this.wrapSaveFile();
			this.beginLoad(1500);

			AnexDraw.documentGuard = this;

			return this;
		}

		// ------------------------------------------------------------ state

		isEnabled() {
			return this.settings.get('guard.askToSave') !== false;
		}

		isDiagramEmpty() {
			const ui = this.ui;

			if (Array.isArray(ui.pages) && ui.pages.length > 1) {
				return false;
			}

			return typeof ui.isDiagramEmpty === 'function' ? ui.isDiagramEmpty() : false;
		}

		isDirty() {
			return this.dirty && !this.isDiagramEmpty();
		}

		/** The diagram now matches what the user saved (or just opened). */
		markClean() {
			this.dirty = false;

			const file = typeof this.ui.getCurrentFile === 'function' ? this.ui.getCurrentFile() : null;

			if (file && typeof file.setModified === 'function') {
				file.setModified(false);
			}

			if (typeof this.ui.clearStatus === 'function') {
				this.ui.clearStatus();
			}

			AnexDraw.events.emit('document:clean');
		}

		/** Opens a window in which model changes count as loading, not editing. */
		beginLoad(duration) {
			this.dirty = false;
			this.loadWindowEnd = Date.now() + (duration || LOAD_WINDOW_MS);
		}

		onModelChange(evt) {
			const edit = evt && evt.getProperty ? evt.getProperty('edit') : null;
			const changes = (edit && edit.changes) || [];

			if (changes.length === 0 || changes.every((change) => global.SelectPage && change instanceof global.SelectPage)) {
				return; // switching pages is not an edit
			}

			const loaded = changes.some((change) => change instanceof global.mxRootChange);

			if (loaded) {
				this.loadWindowEnd = Math.max(this.loadWindowEnd, Date.now() + 1500);
			}

			if (Date.now() < this.loadWindowEnd) {
				global.clearTimeout(this.settleTimer);
				this.settleTimer = global.setTimeout(() => {
					this.loadWindowEnd = 0;
					this.markClean();
				}, SETTLE_MS);
				return;
			}

			if (!this.dirty) {
				this.dirty = true;
				AnexDraw.events.emit('document:dirty');
			}
		}

		// ------------------------------------------------------------ guard

		/**
		 * Runs an action that replaces the current diagram, asking to save first
		 * when there are unsaved changes. Nested guarded calls run directly.
		 */
		run(nextLabel, action) {
			if (this.replacing || !this.isEnabled() || !this.isDirty()) {
				return this.perform(action);
			}

			if (this.pending) {
				return undefined;
			}

			this.ask(nextLabel).then((choice) => {
				if (choice === 'cancel') {
					return;
				}

				if (choice === 'save') {
					this.saveCurrent(this.settings.get('guard.saveTarget')).then(() => this.perform(action), () => {});
				} else {
					this.perform(action);
				}
			});

			return undefined;
		}

		perform(action) {
			const outer = !this.replacing;

			if (outer) {
				this.beginLoad();
			}

			this.replacing = true;

			try {
				return action();
			} finally {
				if (outer) {
					this.replacing = false;
				}
			}
		}

		/**
		 * Replaces obj[name] with a guarded version. describe(...args) returns
		 * the label of what is being opened, or false when the call does not
		 * replace the diagram.
		 */
		wrap(obj, name, describe) {
			const original = obj && obj[name];

			if (typeof original !== 'function' || original.__anexGuarded) {
				return;
			}

			const guard = this;
			const guarded = function (...args) {
				const label = describe ? describe.apply(this, args) : null;

				if (label === false) {
					return original.apply(this, args);
				}

				return guard.run(label, () => original.apply(this, args));
			};

			guarded.__anexGuarded = true;
			obj[name] = guarded;
		}

		/** Guards every AnexDraw path that opens another diagram. */
		protect(workspace, studio) {
			const notAReplacement = (item) => !item || item.kind === 'action' || item.kind === 'studio-topo';

			if (workspace) {
				this.wrap(workspace, 'loadTemplateItem', (item) => (notAReplacement(item) ? false : item.label));
				this.wrap(workspace, 'openXmlDiagram', (xml, label) => label || 'another diagram');
				this.wrap(workspace, 'loadMultiPageXml', (xml, title) => title || 'another diagram');
				this.wrap(workspace, 'createBlankDiagramCanvas', () => 'a blank page');
				this.wrap(workspace, 'generateSystemDesignDiagram', (append) => (append ? false : 'the generated system design'));
			}

			if (studio) {
				this.wrap(studio, 'loadXmlString', () => 'another diagram');

				const saveToRecent = studio.saveToRecentHistory;

				if (typeof saveToRecent === 'function' && !saveToRecent.__anexGuarded) {
					const guard = this;
					studio.saveToRecentHistory = function (...args) {
						const result = saveToRecent.apply(this, args);
						guard.markClean();
						return result;
					};
					studio.saveToRecentHistory.__anexGuarded = true;
				}
			}
		}

		// ------------------------------------------------------------- save

		currentTitle() {
			const editor = this.ui.editor;
			const file = typeof this.ui.getCurrentFile === 'function' ? this.ui.getCurrentFile() : null;
			const name = (editor && editor.filename) || (file && typeof file.getTitle === 'function' && file.getTitle()) || 'AnexDRAW Diagram';

			return String(name).replace(/\.(anexdraw|drawio|xml)$/i, '');
		}

		currentXml() {
			if (typeof this.ui.getFileData === 'function') {
				try {
					return this.ui.getFileData(true);
				} catch (err) {
					// fall through to the current page only
				}
			}

			return global.mxUtils.getXml(this.ui.editor.getGraphXml());
		}

		saveCurrent(target) {
			const title = this.currentTitle();
			const xml = this.currentXml();
			const studio = this.ui.__anexStudioMounted;

			if (target !== 'download' && studio && typeof studio.saveToRecentHistory === 'function') {
				studio.saveToRecentHistory(title, xml);

				if (typeof studio.persistAutosaveNow === 'function') {
					studio.persistAutosaveNow();
				}
			}

			if (target === 'download' || target === 'both' || !studio) {
				this.download(title + '.anexdraw', xml);
			}

			this.markClean();
			if (target === 'recent') {
				this.toast('Saved "' + title + '" to Recent');
			}

			return Promise.resolve();
		}

		download(filename, xml) {
			const blob = new global.Blob([xml], { type: 'application/xml' });
			const link = global.document.createElement('a');

			link.href = global.URL.createObjectURL(blob);
			link.download = filename;
			global.document.body.appendChild(link);
			link.click();
			link.remove();
			global.setTimeout(() => global.URL.revokeObjectURL(link.href), 4000);
		}

		// ----------------------------------------------------------- dialog

		ask(nextLabel) {
			this.pending = new Promise((resolve) => {
				const title = this.currentTitle();
				const target = this.settings.get('guard.saveTarget');
				const definition = this.settings.definitions.get('guard.saveTarget');
				const backdrop = global.document.createElement('div');

				backdrop.className = 'anex-guard-backdrop';
				backdrop.innerHTML = '<div class="anex-guard" role="alertdialog" aria-modal="true" aria-labelledby="anex-guard-title" aria-describedby="anex-guard-desc">' +
					'<div class="anex-guard-icon">' + ICON_SAVE + '</div>' +
					'<h2 id="anex-guard-title">Save changes to “' + esc(title) + '”?</h2>' +
					'<p id="anex-guard-desc">Your diagram has changes that are not saved yet. If you open ' +
					(nextLabel ? '“' + esc(nextLabel) + '”' : 'another diagram') + ' without saving, they will be lost.</p>' +
					'<label class="anex-guard-target"><span>Save to</span><select class="ax-select" data-role="target">' +
					definition.options.map(([value, label]) => '<option value="' + value + '"' + (value === target ? ' selected' : '') + '>' + esc(label) + '</option>').join('') +
					'</select></label>' +
					'<div class="anex-guard-actions"><button type="button" class="ax-btn" data-choice="cancel">Cancel</button><span class="anex-guard-gap"></span>' +
					'<button type="button" class="ax-btn" data-choice="discard">Don\'t save</button>' +
					'<button type="button" class="ax-btn ax-btn--primary" data-choice="save">Save</button></div></div>';

				const close = (choice) => {
					global.document.removeEventListener('keydown', onKey, true);
					backdrop.classList.remove('open');
					global.setTimeout(() => backdrop.remove(), 160);
					this.pending = null;
					resolve(choice);
				};
				const onKey = (evt) => {
					if (evt.key === 'Escape') {
						evt.preventDefault();
						evt.stopPropagation();
						close('cancel');
					}
				};

				backdrop.addEventListener('click', (evt) => {
					if (evt.target === backdrop) {
						close('cancel');
						return;
					}

					const button = evt.target.closest('[data-choice]');

					if (button) {
						close(button.getAttribute('data-choice'));
					}
				});
				backdrop.querySelector('[data-role="target"]').addEventListener('change', (evt) => this.settings.set('guard.saveTarget', evt.target.value));
				global.document.addEventListener('keydown', onKey, true);
				global.document.body.appendChild(backdrop);
				global.requestAnimationFrame(() => backdrop.classList.add('open'));
				backdrop.querySelector('[data-choice="save"]').focus();
			});

			return this.pending;
		}

		// --------------------------------------------------- draw.io hooks

		/** Removes draw.io's "Unsaved changes. Click here to save." button; errors still show. */
		quietUnsavedStatus() {
			const proto = global.DrawioFile && global.DrawioFile.prototype;

			if (!proto || proto.__anexQuietStatus || typeof proto.addUnsavedStatus !== 'function') {
				return;
			}

			const original = proto.addUnsavedStatus;

			proto.addUnsavedStatus = function (err) {
				const result = original.apply(this, arguments);
				const isError = err instanceof Error && err.message;

				if (!isError && !this.inConflictState && this.ui && this.ui.getCurrentFile() === this && typeof this.ui.clearStatus === 'function') {
					this.ui.clearStatus();
				}

				return result;
			};
			proto.__anexQuietStatus = true;

			if (typeof this.ui.clearStatus === 'function') {
				this.ui.clearStatus();
			}
		}

		/** The browser asks before leaving only when there are unsaved changes. */
		guardUnload() {
			const ui = this.ui;
			const original = ui.onBeforeUnload;
			const guard = this;

			ui.onBeforeUnload = function () {
				if (!guard.isEnabled()) {
					return typeof original === 'function' ? original.apply(this, arguments) : undefined;
				}

				return guard.isDirty() ? 'You have unsaved changes. Leave AnexDraw without saving?' : null;
			};
		}

		/** A successful draw.io save (Ctrl+S, File > Save) marks the diagram clean. */
		wrapSaveFile() {
			const ui = this.ui;
			const original = ui.saveFile;
			const guard = this;

			if (typeof original !== 'function' || original.__anexGuarded) {
				return;
			}

			ui.saveFile = function (forceDialog, success) {
				return original.call(this, forceDialog, function () {
					guard.markClean();

					if (typeof success === 'function') {
						success.apply(this, arguments);
					}
				});
			};
			ui.saveFile.__anexGuarded = true;
		}
	}

	AnexDraw.DocumentGuard = DocumentGuard;
})(typeof window !== 'undefined' ? window : this);
