/**
 * Extra blueprint renderers, registered on the blueprint library by type:
 *
 * - flow:     flowcharts on a row/column grid, optional swimlanes and a
 *             shape legend for learners.
 * - sequence: protocol message sequences (lifelines, numbered messages,
 *             phases and notes); an actor can be an AnexGATE product.
 * - layers:   layered reference models (OSI, defense in depth, SD-WAN
 *             planes) with optional grouped side column.
 *
 * All share BaseRenderer (title, "How it works", "Best practices").
 */
(function (global) {
	'use strict';

	const AnexDraw = global.AnexDraw;

	if (!AnexDraw || !AnexDraw.BlueprintRenderers) {
		return;
	}

	const { Base, htmlLabel } = AnexDraw.BlueprintRenderers;

	// ------------------------------------------------------------------ flow

	const FLOW_COMMON = 'whiteSpace=wrap;html=1;strokeWidth=1.6;fontSize=12;fontColor=#0F172A;spacing=6;';

	/** Flowchart symbols: default size, style and the meaning shown in the legend. */
	const FLOW_KINDS = {
		start: { w: 150, h: 48, meaning: 'Start', style: 'rounded=1;arcSize=50;fillColor=#DCFCE7;strokeColor=#16A34A;fontStyle=1;' },
		end: { w: 150, h: 48, meaning: 'End', style: 'rounded=1;arcSize=50;fillColor=#FEE2E2;strokeColor=#DC2626;fontStyle=1;' },
		process: { w: 176, h: 60, meaning: 'Process / action', style: 'rounded=1;arcSize=14;fillColor=#EFF6FF;strokeColor=#3B82F6;' },
		decision: { w: 176, h: 96, meaning: 'Decision (yes / no)', style: 'rhombus;fillColor=#FEF3C7;strokeColor=#D97706;' },
		io: { w: 176, h: 60, meaning: 'Input / output', style: 'shape=parallelogram;perimeter=parallelogramPerimeter;fixedSize=1;size=16;fillColor=#F3E8FF;strokeColor=#9333EA;' },
		data: { w: 140, h: 78, meaning: 'Database / store', style: 'shape=cylinder3;boundedLbl=1;backgroundOutline=1;size=10;fillColor=#E0F2FE;strokeColor=#0284C7;' },
		document: { w: 170, h: 70, meaning: 'Document / report', style: 'shape=document;boundedLbl=1;size=0.2;fillColor=#F8FAFC;strokeColor=#64748B;' },
		subprocess: { w: 186, h: 60, meaning: 'Predefined process', style: 'shape=process;backgroundOutline=1;size=0.08;fillColor=#E0E7FF;strokeColor=#4F46E5;' },
		delay: { w: 150, h: 56, meaning: 'Wait / delay', style: 'shape=delay;fillColor=#FFF7ED;strokeColor=#EA580C;' },
		manual: { w: 176, h: 60, meaning: 'Manual step', style: 'shape=manualInput;size=14;fillColor=#F0FDFA;strokeColor=#0D9488;' },
		alert: { w: 176, h: 60, meaning: 'Block / alert', style: 'rounded=1;arcSize=14;fillColor=#FEF2F2;strokeColor=#EF4444;fontColor=#7F1D1D;fontStyle=1;' },
		success: { w: 176, h: 60, meaning: 'Allow / success', style: 'rounded=1;arcSize=14;fillColor=#F0FDF4;strokeColor=#22C55E;fontColor=#14532D;fontStyle=1;' },
	};

	const FLOW_TONES = {
		yes: '#16A34A',
		no: '#DC2626',
		loop: '#7C3AED',
		neutral: '#475569',
	};

	const SIDES = {
		top: [0.5, 0],
		bottom: [0.5, 1],
		left: [0, 0.5],
		right: [1, 0.5],
	};

	class FlowRenderer extends Base {
		constructor(catalog, shapes, bp) {
			super(catalog, shapes, bp);
			this.lanes = bp.lanes || [];
			this.grid = { x0: 160, y0: this.lanes.length ? 220 : 160, dx: 240, dy: 124, ...(bp.grid || {}) };
			this.placed = new Map();
		}

		kind(step) {
			const kind = FLOW_KINDS[step.kind || 'process'];

			if (!kind) {
				throw new Error('[AnexDraw.Blueprints] unknown flow step kind "' + step.kind + '" in ' + this.bp.id);
			}

			return kind;
		}

		column(step) {
			if (step.lane != null) {
				const index = this.lanes.findIndex((lane) => lane.id === step.lane);

				if (index < 0) {
					throw new Error('[AnexDraw.Blueprints] unknown lane "' + step.lane + '" in ' + this.bp.id);
				}

				return index + (step.shift || 0);
			}

			return step.col || 0;
		}

		laneRect(index, rows) {
			const g = this.grid;

			return { x: g.x0 + index * g.dx - g.dx / 2 + 8, y: g.y0 - g.dy / 2 - 30, w: g.dx - 16, h: rows * g.dy + 40 };
		}

		renderLanes(rows) {
			this.lanes.forEach((lane, index) => {
				const r = this.laneRect(index, rows);
				const color = lane.color || '#0284C7';

				this.vertex(this.cellId('lane', lane.id), htmlLabel(lane.label),
					'swimlane;startSize=34;horizontal=1;rounded=1;arcSize=3;html=1;whiteSpace=wrap;collapsible=0;recursiveResize=0;' +
					'fillColor=' + color + ';swimlaneFillColor=' + (lane.fill || '#F8FAFC') + ';strokeColor=' + color + ';fontColor=#FFFFFF;fontStyle=1;fontSize=13;',
					'1', r.x, r.y, r.w, r.h);
				this.track(r.x, r.y, r.w, r.h);
			});
		}

		renderSteps() {
			const g = this.grid;

			this.bp.steps.forEach((step) => {
				const kind = this.kind(step);
				const w = step.w || kind.w;
				const h = step.h || kind.h;
				const col = this.column(step);
				const cx = g.x0 + col * g.dx;
				const cy = g.y0 + (step.row || 0) * g.dy;
				const x = cx - w / 2;
				const y = cy - h / 2;
				const laneIndex = step.lane != null ? this.lanes.findIndex((lane) => lane.id === step.lane) : -1;
				let parent = '1';
				let px = x;
				let py = y;

				if (laneIndex >= 0) {
					const r = this.laneRect(laneIndex, 1);
					parent = this.cellId('lane', step.lane);
					px = x - r.x;
					py = y - r.y;
				}

				this.vertex(this.cellId('s', step.id), htmlLabel(step.text), kind.style + FLOW_COMMON + (step.style || '') + 'anexFlow=' + (step.kind || 'process') + ';', parent, px, py, w, h);
				this.placed.set(step.id, { col, row: step.row || 0, kind: step.kind || 'process', cx, cy, w, h });
				this.track(x, y, w, h);
			});
		}

		/** Picks exit/entry sides from the relative grid position when the blueprint does not say. */
		sides(from, to, arrow) {
			if (arrow.exit || arrow.entry) {
				return [arrow.exit, arrow.entry];
			}

			if (to.row > from.row && to.col === from.col) {
				return ['bottom', 'top'];
			}

			if (to.row === from.row) {
				return to.col > from.col ? ['right', 'left'] : ['left', 'right'];
			}

			if (to.row < from.row) {
				return to.col === from.col ? ['left', 'left'] : [to.col > from.col ? 'right' : 'left', 'bottom'];
			}

			return from.kind === 'decision' ? [to.col > from.col ? 'right' : 'left', 'top'] : ['bottom', 'top'];
		}

		renderArrows() {
			this.bp.arrows.forEach((arrow, index) => {
				const from = this.placed.get(arrow.from);
				const to = this.placed.get(arrow.to);

				if (!from || !to) {
					throw new Error('[AnexDraw.Blueprints] unknown flow arrow endpoint "' + (!from ? arrow.from : arrow.to) + '" in ' + this.bp.id);
				}

				const color = FLOW_TONES[arrow.tone] || FLOW_TONES.neutral;
				const [exit, entry] = this.sides(from, to, arrow);
				const constraint = (prefix, side) => (SIDES[side] ? prefix + 'X=' + SIDES[side][0] + ';' + prefix + 'Y=' + SIDES[side][1] + ';' + prefix + 'Dx=0;' + prefix + 'Dy=0;' : '');

				this.edge(this.cellId('a', index), htmlLabel(arrow.label || ''),
					'edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;endArrow=blockThin;endFill=1;endSize=6;strokeWidth=1.6;' +
					'fontSize=11;fontStyle=1;labelBackgroundColor=#FFFFFF;strokeColor=' + color + ';fontColor=' + color + ';' +
					(arrow.dashed ? 'dashed=1;dashPattern=6 4;' : '') + constraint('exit', exit) + constraint('entry', entry) + (arrow.style || ''),
					{ source: this.cellId('s', arrow.from), target: this.cellId('s', arrow.to), points: arrow.points, labelAt: arrow.labelAt });
			});
		}

		/** Small "what the shapes mean" key - only for the symbols the flow uses. */
		renderLegend(x, y) {
			const used = [...new Set(this.bp.steps.map((step) => step.kind || 'process'))].filter((kind) => FLOW_KINDS[kind]);
			const height = 36 + used.length * 30;

			this.vertex('legend', '<b style="font-size:11px">Flowchart symbols</b>',
				'rounded=1;arcSize=6;whiteSpace=wrap;html=1;fillColor=#FFFFFF;strokeColor=#CBD5E1;align=left;verticalAlign=top;spacingLeft=10;spacingTop=4;fontColor=#0F172A;',
				'1', x, y, 220, height);

			used.forEach((kind, index) => {
				const rowY = y + 30 + index * 30;
				this.vertex('legend-shape-' + index, '', FLOW_KINDS[kind].style + 'whiteSpace=wrap;html=1;strokeWidth=1.2;size=6;', '1', x + 14, rowY + 3, 40, 22);
				this.vertex('legend-text-' + index, FLOW_KINDS[kind].meaning, 'text;html=1;align=left;verticalAlign=middle;fontSize=11;fontColor=#334155;', '1', x + 64, rowY, 150, 28);
			});

			return { width: 220, height };
		}

		renderBody() {
			const rows = Math.max(1, ...this.bp.steps.map((step) => (step.row || 0) + 1));

			if (this.lanes.length) {
				this.renderLanes(rows);
			}

			this.renderSteps();
			this.renderArrows();

			const left = Math.max(30, this.grid.x0 - this.grid.dx / 2 + 8);
			const at = this.bp.legendAt || [left, this.bounds.maxY + 40];
			const legend = this.bp.legend === false ? null : this.renderLegend(at[0], at[1]);

			this.renderFooter(at[0], at[1], legend);
		}
	}

	// -------------------------------------------------------------- sequence

	const ACTOR_TONES = {
		client: { fill: '#E0F2FE', stroke: '#0284C7' },
		anexgate: { fill: '#FFE4E6', stroke: '#E11D48' },
		server: { fill: '#F1F5F9', stroke: '#475569' },
		cloud: { fill: '#EDE9FE', stroke: '#7C3AED' },
		neutral: { fill: '#EFF6FF', stroke: '#3B82F6' },
	};

	const MESSAGE_STYLES = {
		sync: 'endArrow=block;endFill=1;endSize=7;strokeColor=#0F172A;fontColor=#0F172A;',
		async: 'endArrow=open;endFill=0;endSize=9;strokeColor=#0F172A;fontColor=#0F172A;',
		reply: 'endArrow=open;endFill=0;endSize=9;dashed=1;dashPattern=6 4;strokeColor=#64748B;fontColor=#475569;',
		secure: 'endArrow=block;endFill=1;endSize=7;strokeColor=#E11D48;fontColor=#BE123C;strokeWidth=2;',
		drop: 'endArrow=cross;endFill=0;endSize=9;strokeColor=#DC2626;fontColor=#B91C1C;dashed=1;dashPattern=2 3;',
	};

	class SequenceRenderer extends Base {
		constructor(catalog, shapes, bp) {
			super(catalog, shapes, bp);
			this.spacing = bp.spacing || 230;
			this.x0 = bp.x0 || 130;
			this.headerHeight = 46;
			this.top = (bp.actors || []).some((actor) => actor.item) ? 200 : 126;
			this.columns = new Map((bp.actors || []).map((actor, index) => [actor.id, this.x0 + index * this.spacing]));
		}

		x(actorId) {
			if (!this.columns.has(actorId)) {
				throw new Error('[AnexDraw.Blueprints] unknown actor "' + actorId + '" in ' + this.bp.id);
			}

			return this.columns.get(actorId);
		}

		lines(text) {
			return String(text || '').split('\n').length;
		}

		renderMessages() {
			const bp = this.bp;
			const left = this.x0 - 90;
			const right = this.x0 + (bp.actors.length - 1) * this.spacing + 90;
			let y = this.top + this.headerHeight + 34;
			let number = 0;

			bp.messages.forEach((message, index) => {
				if (message.phase) {
					this.vertex(this.cellId('phase', index), htmlLabel(message.phase),
						'rounded=1;arcSize=30;html=1;whiteSpace=wrap;fillColor=#E2E8F0;opacity=75;strokeColor=none;fontSize=11;fontStyle=1;fontColor=#334155;align=left;spacingLeft=12;',
						'1', left, y - 6, right - left, 24);
					y += 40;
					return;
				}

				if (message.note) {
					const over = (message.over || [message.at || bp.actors[0].id]).map((id) => this.x(id));
					const x1 = Math.min(...over) - 80;
					const x2 = Math.max(...over) + 80;
					const height = 20 + 15 * Math.max(this.lines(message.note), Math.ceil(message.note.length / ((x2 - x1) / 6.4)));

					this.vertex(this.cellId('note', index), htmlLabel(message.note),
						'shape=note;size=10;whiteSpace=wrap;html=1;fillColor=#FEF9C3;strokeColor=#CA8A04;fontSize=11;fontColor=#713F12;align=left;spacingLeft=8;spacingRight=8;',
						'1', x1, y - 8, x2 - x1, height);
					y += height + 18;
					return;
				}

				number += 1;
				const text = (bp.numbered === false ? '' : number + '. ') + (message.text || '');
				const style = 'html=1;rounded=0;fontSize=11;verticalAlign=bottom;labelBackgroundColor=none;anexStatic=1;flowAnimation=0;' + (MESSAGE_STYLES[message.kind] || MESSAGE_STYLES.sync);
				const fromX = this.x(message.from);
				const toX = this.x(message.to);
				const extra = (this.lines(text) - 1) * 14;

				y += extra;

				if (message.from === message.to) {
					this.edge(this.cellId('m', index), '', style, {
						sourcePoint: [fromX, y - 6], targetPoint: [fromX, y + 20], points: [[fromX + 46, y - 6], [fromX + 46, y + 20]],
					});
					this.vertex(this.cellId('mt', index), htmlLabel(text), 'text;html=1;align=left;verticalAlign=middle;fontSize=11;fontColor=#0F172A;whiteSpace=wrap;',
						'1', fromX + 54, y - 14, this.spacing - 70, 40);
					y += 52;
				} else {
					this.edge(this.cellId('m', index), htmlLabel(text), style, { sourcePoint: [fromX, y], targetPoint: [toX, y] });
					y += 44;
				}
			});

			return y;
		}

		renderActors(bottom) {
			const height = bottom - this.top + 10;

			this.bp.actors.forEach((actor) => {
				const cx = this.x(actor.id);
				const tone = ACTOR_TONES[actor.tone || (actor.item ? 'anexgate' : 'neutral')] || ACTOR_TONES.neutral;

				this.vertex(this.cellId('actor', actor.id), htmlLabel(actor.label),
					'shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;html=1;container=0;dropTarget=0;collapsible=0;recursiveResize=0;outlineConnect=0;' +
					'size=' + this.headerHeight + ';fillColor=' + tone.fill + ';strokeColor=' + tone.stroke + ';fontColor=#0F172A;fontStyle=1;fontSize=12;strokeWidth=1.6;',
					'1', cx - 80, this.top, 160, height);
				this.track(cx - 80, this.top, 160, height);

				const item = actor.item && this.catalog.getItem(actor.item);

				if (actor.item && !item) {
					throw new Error('[AnexDraw.Blueprints] unknown item "' + actor.item + '" in ' + this.bp.id);
				}

				if (item) {
					const size = this.shapes.sizeFor(item, 'front', Math.min(150, item.size.w * 1.4));
					const scale = Math.min(1, 62 / size.h);
					const w = Math.round(size.w * scale);
					const h = Math.round(size.h * scale);

					this.vertex(this.cellId('icon', actor.id), '', this.shapes.vertexStyle(item, 'front'), '1', cx - w / 2, this.top - h - 10, w, h);
				}
			});
		}

		renderBody() {
			const bottom = this.renderMessages();

			// Lifelines go first in z-order so phases, notes and messages draw on top.
			const messageCells = this.cells.splice(0);
			this.renderActors(bottom);
			this.cells.push(...messageCells);

			const at = this.bp.legendAt || [this.x0 - 90, bottom + 40];
			this.renderFooter(at[0], at[1], null);
		}
	}

	// ---------------------------------------------------------------- layers

	class LayersRenderer extends Base {
		renderBody() {
			const bp = this.bp;
			const x0 = bp.x0 || 60;
			const top = 130;
			const rowHeight = bp.rowHeight || 56;
			const columns = bp.columns || [];
			const headerHeight = 34;
			let x = x0;

			columns.forEach((column, index) => {
				this.vertex(this.cellId('h', index), htmlLabel(column.title),
					'rounded=1;arcSize=12;html=1;whiteSpace=wrap;fillColor=#0F172A;strokeColor=none;fontColor=#FFFFFF;fontStyle=1;fontSize=12;',
					'1', x, top, column.width, headerHeight - 4);

				bp.rows.forEach((row, rowIndex) => {
					const first = index === 0;
					const fill = first ? row.color : (rowIndex % 2 ? '#FFFFFF' : '#F8FAFC');
					const style = first
						? 'rounded=1;arcSize=10;html=1;whiteSpace=wrap;fillColor=' + row.color + ';strokeColor=none;fontColor=#FFFFFF;fontStyle=1;fontSize=13;'
						: 'rounded=0;html=1;whiteSpace=wrap;fillColor=' + fill + ';strokeColor=#E2E8F0;fontColor=#0F172A;fontSize=12;align=left;spacingLeft=12;spacingRight=8;';

					this.vertex(this.cellId('c', rowIndex + '-' + index), htmlLabel(row.cells[index] || ''), style, '1', x, top + headerHeight + rowIndex * rowHeight, column.width, rowHeight - (first ? 4 : 0));
				});

				x += column.width + (index === 0 ? 8 : 0);
			});

			const bottom = top + headerHeight + bp.rows.length * rowHeight;

			if (bp.side) {
				const sx = x + 24;
				const width = bp.side.width || 200;

				this.vertex('side-head', htmlLabel(bp.side.title),
					'rounded=1;arcSize=12;html=1;whiteSpace=wrap;fillColor=#0369A1;strokeColor=none;fontColor=#FFFFFF;fontStyle=1;fontSize=12;',
					'1', sx, top, width, headerHeight - 4);

				bp.side.groups.forEach((group, index) => {
					const y = top + headerHeight + group.from * rowHeight;
					const h = (group.to - group.from + 1) * rowHeight - 4;

					this.vertex(this.cellId('g', index), htmlLabel(group.text),
						'rounded=1;arcSize=8;html=1;whiteSpace=wrap;fillColor=' + (group.color || '#E0F2FE') + ';strokeColor=#0284C7;fontColor=#0F172A;fontStyle=1;fontSize=12;',
						'1', sx, y, width, h);
				});

				x = sx + width;
			}

			if (bp.arrow) {
				const ax = x + 30;
				this.edge('flow-arrow', htmlLabel(bp.arrow.label || ''),
					'html=1;anexStatic=1;flowAnimation=0;endArrow=block;endFill=1;endSize=8;startArrow=' + (bp.arrow.both ? 'block;startFill=1;startSize=8' : 'none') + ';strokeWidth=3;strokeColor=#0284C7;fontColor=#0369A1;fontStyle=1;fontSize=11;labelBackgroundColor=#FFFFFF;horizontal=0;',
					{ sourcePoint: [ax, top + headerHeight + 4], targetPoint: [ax, bottom - 4] });
				x = ax + 20;
			}

			this.track(x0, top, x - x0, bottom - top);

			const at = bp.legendAt || [x0, bottom + 36];
			this.renderFooter(at[0], at[1], null);
		}
	}

	AnexDraw.blueprints
		.registerRenderer('flow', FlowRenderer)
		.registerRenderer('sequence', SequenceRenderer)
		.registerRenderer('layers', LayersRenderer);

	Object.assign(AnexDraw.BlueprintRenderers, { Flow: FlowRenderer, Sequence: SequenceRenderer, Layers: LayersRenderer, FLOW_KINDS });
})(typeof window !== 'undefined' ? window : this);
