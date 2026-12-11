/**
 * Shape factory: turns catalog entries into draw.io cell styles, values and
 * cells. The only module that knows how AnexDraw network items look on the
 * canvas; everything else asks it for styles.
 */
(function (global) {
	'use strict';

	const AnexDraw = global.AnexDraw;
	const { escapeHtml } = AnexDraw.util;
	const KEYS = AnexDraw.Catalog.STYLE_KEYS;

	const ARROWS = {
		none: 'startArrow=none;endArrow=none',
		end: 'startArrow=none;endArrow=block;endFill=1;endSize=6',
		both: 'startArrow=block;startFill=1;startSize=6;endArrow=block;endFill=1;endSize=6',
	};

	class ShapeFactory {
		constructor(catalog) {
			this.catalog = catalog;
		}

		/** Keeps the image aspect ratio when only one dimension is given. */
		sizeFor(item, view, width, height) {
			const base = view === 'rear' && item.rearSize ? item.rearSize : item.size;

			if (width && height) {
				return { w: width, h: height };
			}

			if (width) {
				return { w: width, h: Math.round(width * base.h / base.w) };
			}

			if (height) {
				return { w: Math.round(height * base.w / base.h), h: height };
			}

			return { w: base.w, h: base.h };
		}

		vertexStyle(item, view) {
			const rear = view === 'rear' && item.rearImage;
			const parts = [
				'shape=image',
				'html=1',
				'aspect=fixed',
				'image=' + (rear ? item.rearImage : item.image),
				'verticalLabelPosition=bottom',
				'verticalAlign=top',
				'labelBackgroundColor=none',
				'whiteSpace=wrap',
				'fontSize=11',
				'fontStyle=1',
				'fontColor=#0F172A',
				'spacingTop=2',
				KEYS.item + '=' + item.id,
			];

			if (rear) {
				parts.push('anexView=rear');
			}

			return parts.join(';') + ';';
		}

		/** Services are branded SVGs that already carry their name. */
		vertexValue(item, label) {
			if (label != null) {
				return label;
			}

			return item.kind === 'service' ? '' : item.label;
		}

		edgeStyle(link) {
			const parts = [
				'html=1',
				'rounded=1',
				'strokeColor=' + link.color,
				'strokeWidth=' + link.width,
				'fontColor=' + (link.labelColor || link.color),
				'fontSize=10',
				'fontStyle=1',
				'labelBackgroundColor=#FFFFFF',
				ARROWS[link.arrows] || ARROWS.none,
			];

			if (link.dash) {
				parts.push('dashed=1', 'dashPattern=' + link.dash);
			}

			if (link.orthogonal) {
				parts.push('edgeStyle=orthogonalEdgeStyle');
			}

			if (link.curved) {
				parts.push('curved=1');
			}

			parts.push(KEYS.link + '=' + link.id);

			return parts.join(';') + ';';
		}

		zoneStyle(zone) {
			return [
				'rounded=1',
				'arcSize=3',
				'html=1',
				'whiteSpace=wrap',
				'container=1',
				'collapsible=0',
				'recursiveResize=0',
				'dashed=1',
				'dashPattern=8 4',
				'strokeWidth=2',
				'strokeColor=' + zone.stroke,
				'fillColor=' + zone.fill,
				'verticalAlign=top',
				'align=left',
				'spacingLeft=12',
				'spacingTop=6',
				'fontStyle=1',
				'fontSize=13',
				'fontColor=' + zone.stroke,
				KEYS.zone + '=' + zone.id,
			].join(';') + ';';
		}

		textStyle(options) {
			const o = { size: 11, bold: false, color: '#0F172A', align: 'center', ...options };

			return ['text', 'html=1', 'whiteSpace=wrap', 'align=' + o.align, 'verticalAlign=middle', 'fontSize=' + o.size,
				'fontStyle=' + (o.bold ? 1 : 0), 'fontColor=' + o.color, 'labelBackgroundColor=none'].join(';') + ';';
		}

		/** Compact spec card that can be placed next to a device on the canvas. */
		specCard(item) {
			const rows = (item.highlights || []).map(([label, value]) =>
				'<tr><td style="color:#64748B;padding-right:8px">' + escapeHtml(label) + '</td><td><b>' + escapeHtml(value) + '</b></td></tr>').join('');

			return {
				value: '<div style="font-size:10px;line-height:1.4"><b style="font-size:11px;color:#0369A1">' + escapeHtml(item.name) + '</b>' +
					'<div style="color:#64748B;margin-bottom:3px">' + escapeHtml(item.series || '') + '</div>' +
					'<table style="font-size:10px;border-collapse:collapse">' + rows + '</table></div>',
				style: 'rounded=1;arcSize=6;whiteSpace=wrap;html=1;fillColor=#FFFFFF;strokeColor=#BAE6FD;align=left;verticalAlign=top;spacingLeft=8;spacingTop=6;spacingRight=6;fontSize=10;shadow=0;anexSpecCard=' + item.id + ';',
				size: { w: 210, h: 34 + 15 * (item.highlights || []).length },
			};
		}

		// ------------------------------------------------------ mxGraph cells

		createVertex(item, view, label) {
			const size = this.sizeFor(item, view);
			const cell = new global.mxCell(this.vertexValue(item, label), new global.mxGeometry(0, 0, size.w, size.h), this.vertexStyle(item, view));
			cell.vertex = true;

			return cell;
		}

		createZone(zone, width, height) {
			const cell = new global.mxCell(zone.name, new global.mxGeometry(0, 0, width || 320, height || 200), this.zoneStyle(zone));
			cell.vertex = true;

			return cell;
		}
	}

	AnexDraw.ShapeFactory = ShapeFactory;
	AnexDraw.shapes = AnexDraw.shapes || new ShapeFactory(AnexDraw.catalog);
})(typeof window !== 'undefined' ? window : this);
