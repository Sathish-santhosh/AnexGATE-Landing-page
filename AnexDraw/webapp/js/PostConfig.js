/**
 * Copyright (c) 2006-2024, JGraph Holdings Ltd
 * Copyright (c) 2006-2024, draw.io AG
 */
// null'ing of global vars need to be after init.js
window.ICONSEARCH_PATH = null;
window.ICON_SERVICE_PATH = null;

// Enforce AnexDRAW Light Liquid Glass mode even when browser/OS prefers dark
(function() {
	if (typeof document !== 'undefined') {
		if (document.documentElement) {
			document.documentElement.style.colorScheme = 'light';
			document.documentElement.classList.remove('geDarkMode');
		}
		if (document.body) {
			document.body.style.colorScheme = 'light';
			document.body.classList.remove('geDarkMode');
		}
	}
	if (window.Editor) {
		Editor.darkMode = false;
	}
	if (window.mxSettings && window.mxSettings.settings) {
		window.mxSettings.settings.darkMode = false;
	}
	if (window.EditorUi && EditorUi.prototype) {
		if (typeof EditorUi.prototype.setDarkMode === 'function' && !EditorUi.prototype.__anexLightModeLocked) {
			var origSetDarkMode = EditorUi.prototype.setDarkMode;
			EditorUi.prototype.__anexLightModeLocked = true;
			EditorUi.prototype.setDarkMode = function() {
				return origSetDarkMode.call(this, false);
			};
		}
		if (typeof EditorUi.prototype.setAndPersistDarkMode === 'function' && !EditorUi.prototype.__anexPersistLightLocked) {
			var origSetAndPersist = EditorUi.prototype.setAndPersistDarkMode;
			EditorUi.prototype.__anexPersistLightLocked = true;
			EditorUi.prototype.setAndPersistDarkMode = function() {
				return origSetAndPersist.call(this, false);
			};
		}
	}
})();
