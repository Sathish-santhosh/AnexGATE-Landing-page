/**
 * AnexDraw application composition root. Wires the network modules (sidebar,
 * inspector, start center) to the draw.io EditorUi and to the existing
 * AnexDraw workspace / studio controllers. Called once from index.html after
 * EditorUi.init.
 */
(function (global) {
	'use strict';

	const AnexDraw = global.AnexDraw;

	class AnexDrawApp {
		/**
		 * @param ui draw.io EditorUi
		 * @param hooks { loadTemplate(item) } provided by index.html
		 */
		mount(ui, hooks) {
			if (this.ui || !ui || !ui.editor || !ui.editor.graph) {
				return this;
			}

			this.ui = ui;
			this.hooks = hooks || {};

			const { catalog, shapes, prefs, layout, events, blueprints, designChecker } = AnexDraw;
			const toast = (message) => this.toast(message);

			this.sidebar = new AnexDraw.NetworkSidebar(catalog, shapes, prefs);
			this.sidebar.attach(ui);

			this.inspector = new AnexDraw.Inspector({ ui, catalog, shapes, checker: designChecker, layout, prefs, toast });
			this.inspector.mount();

			this.startCenter = new AnexDraw.StartCenter({ ui, blueprints, prefs, actions: this.startActions() });
			this.startCenter.mount();

			this.guard = new AnexDraw.DocumentGuard({ ui, settings: AnexDraw.settings, toast }).mount();
			this.guard.protect(this.workspace(), this.studio());

			const actions = this.appActions();
			this.view3d = new AnexDraw.View3D({ ui });
			this.tools = new AnexDraw.ToolsPane({ ui, workspace: this.workspace(), actions, toast }).mount();
			this.guide = new AnexDraw.Guide({ ui, blueprints, catalog, actions }).mount();
			AnexDraw.guide = this.guide;

			events.on('layout:change', () => this.syncFloatingWidgets());
			events.emit('app:ready', this);

			const requestedBlueprint = this.getRequestedBlueprintId();

			if (requestedBlueprint) {
				if (this.startCenter) {
					this.startCenter.dismiss();
				}

				global.setTimeout(() => this.openBlueprintFromUrl(requestedBlueprint), 150);
			}

			return this;
		}

		getRequestedBlueprintId() {
			try {
				const id = new global.URLSearchParams(global.location.search).get('blueprint');

				return id && AnexDraw.blueprints.get(id) ? id : null;
			} catch (err) {
				return null;
			}
		}

		openBlueprintFromUrl(id) {
			if (!id || !AnexDraw.blueprints.get(id)) {
				return;
			}

			if (this.startCenter && !this.startCenter.isCanvasEmpty()) {
				return;
			}

			if (this.startCenter) {
				this.startCenter.dismiss();
			}

			if (this.guard && typeof this.guard.beginLoad === 'function') {
				this.guard.beginLoad(4000);
			}

			this.loadBlueprint(id);
		}

		workspace() {
			return this.ui && this.ui.__anexWorkspaceMounted;
		}

		studio() {
			return this.ui && this.ui.__anexStudioMounted;
		}

		toast(message) {
			const studio = this.studio();

			if (studio && typeof studio.showToast === 'function') {
				studio.showToast(message);
			}
		}

		/** Keeps studio dock, minimap and recenter button clear of docked panels. */
		syncFloatingWidgets() {
			const studio = this.studio();

			if (studio && typeof studio.syncPositions === 'function') {
				studio.syncPositions();
			}

			const recenter = global.document.getElementById('anexdraw-recenter-btn');

			if (recenter) {
				recenter.style.right = (18 + AnexDraw.layout.getInset('right')) + 'px';
			}
		}

		blueprintTemplateItem(id) {
			const bp = AnexDraw.blueprints.get(id);

			return bp ? { kind: 'blueprint', blueprint: bp.id, label: bp.title, tag: bp.category, file: 'blueprint:' + bp.id } : null;
		}

		loadBlueprint(id) {
			const item = this.blueprintTemplateItem(id);
			const workspace = this.workspace();

			if (!item) {
				return;
			}

			if (workspace && typeof workspace.loadTemplateItem === 'function') {
				workspace.loadTemplateItem(item);
			} else if (typeof this.hooks.loadTemplate === 'function') {
				this.hooks.loadTemplate(item);
			}
		}

		openStartCenter() {
			if (this.startCenter) {
				this.startCenter.open();
			}
		}

		runAction(name) {
			const action = this.ui.actions && this.ui.actions.get(name);

			if (action && typeof action.funct === 'function') {
				action.funct();
			}
		}

		pickDiagramFile() {
			const input = global.document.createElement('input');
			input.type = 'file';
			input.accept = '.anexdraw,.drawio,.xml';
			input.addEventListener('change', () => {
				const workspace = this.workspace();

				if (input.files && input.files.length && workspace && typeof workspace.handleUploadedFiles === 'function') {
					workspace.handleUploadedFiles(input.files);
				}
			});
			input.click();
		}

		appActions() {
			const openTab = (id) => () => this.workspace() && this.workspace().openTab(id);

			return {
				loadBlueprint: (id) => this.loadBlueprint(id),
				openStartCenter: () => this.openStartCenter(),
				openTemplates: openTab('templates'),
				openElements: openTab('elements'),
				openLayout: openTab('layout'),
				openLab: openTab('lab'),
				openRecent: openTab('recent'),
				openTools: () => this.tools && this.tools.focusSection('selector'),
				openSettings: () => this.tools && this.tools.focusSection('settings'),
				open3d: () => this.view3d && this.view3d.open(),
				openPalette: () => this.workspace() && this.workspace().openCommandPalette(),
			};
		}

		startActions() {
			return {
				loadBlueprint: (id) => this.loadBlueprint(id),
				blankCanvas: () => {
					const workspace = this.workspace();

					if (workspace) {
						workspace.openTab('elements');
					}

					this.toast('Drag AnexGATE products and network elements onto the canvas');
				},
				openFile: () => (this.workspace() ? this.pickDiagramFile() : this.runAction('open')),
				openTemplates: () => this.workspace() && this.workspace().openTab('templates'),
				openSystemDesign: () => {
					const workspace = this.workspace();

					if (workspace) {
						workspace.openTab('create');
						const input = workspace.createBody && workspace.createBody.querySelector('#anex-create-docs-input');

						if (input) {
							input.click();
						}
					}
				},
				drawFromText: () => this.runAction('fromText'),
				openGuide: () => this.guide && this.guide.open(),
			};
		}
	}

	AnexDraw.AnexDrawApp = AnexDrawApp;
	AnexDraw.app = AnexDraw.app || new AnexDrawApp();
})(typeof window !== 'undefined' ? window : this);
