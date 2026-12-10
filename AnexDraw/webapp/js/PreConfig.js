/**
 * Copyright (c) 2006-2024, JGraph Holdings Ltd
 * Copyright (c) 2006-2024, draw.io AG
 */
// Overrides of global vars need to be pre-loaded
window.urlParams = window.urlParams || {};
window.urlParams['dark'] = '0';
if (window.urlParams['ui'] == 'dark' || window.urlParams['ui'] == 'classic') {
	window.urlParams['ui'] = 'kennedy';
}
if (window.urlParams['page'] == null) {
	window.urlParams['page'] = '0';
}
try {
	if (window.localStorage) {
		var rawCfg = localStorage.getItem('.drawio-config');
		if (rawCfg) {
			var parsedCfg = JSON.parse(rawCfg);
			if (parsedCfg && typeof parsedCfg === 'object') {
				var dirtyCfg = false;
				if (parsedCfg.darkMode !== false) {
					parsedCfg.darkMode = false;
					dirtyCfg = true;
				}
				if (parsedCfg.ui === 'dark' || parsedCfg.ui === 'classic') {
					parsedCfg.ui = 'kennedy';
					dirtyCfg = true;
				}
				if (dirtyCfg) {
					localStorage.setItem('.drawio-config', JSON.stringify(parsedCfg));
				}
			}
		}
	}
} catch (e) {}

window.DRAWIO_PUBLIC_BUILD = true;
window.EXPORT_URL = null; // Replace with the URL of your export server to enable server-side PDF and image export, e.g. https://www.example.com/export. With null, export to PDF uses the print dialog
window.DRAWIO_BASE_URL = null; // Replace with path to base of deployment, e.g. https://www.example.com/folder
window.DRAWIO_VIEWER_URL = null; // Replace your path to the viewer js, e.g. https://www.example.com/js/viewer.min.js
window.DRAWIO_LIGHTBOX_URL = null; // Replace with your lightbox URL, eg. https://www.example.com
window.DRAW_MATH_URL = 'math4/es5';
window.DRAWIO_CONFIG = {
	defaultPageBackgroundColor: '#F6FAFF',
	defaultGridColor: '#DCE8F5',
	rulerFontColor: '#64748B',
	defaultGridEnabled: true,
	defaultPageVisible: false
};
urlParams['sync'] = 'manual';
urlParams['dark'] = '0';
