(function(global) {
	'use strict';

	var DEFAULT_EDGE_STYLE = 'edgeStyle=orthogonalEdgeStyle;rounded=1;jettySize=auto;html=1;strokeColor=#0284C7;fontColor=#0F172A;strokeWidth=2;flowAnimation=1;defaultLabelBackgroundColor=page;labelBackgroundColor=default;labelPadding=2 6;';
	var DASHED_EDGE_STYLE = 'edgeStyle=orthogonalEdgeStyle;rounded=1;jettySize=auto;html=1;dashed=1;strokeColor=#0D9488;fontColor=#0F172A;strokeWidth=2;flowAnimation=1;defaultLabelBackgroundColor=page;labelBackgroundColor=default;labelPadding=2 6;';
	var WARN_EDGE_STYLE = 'edgeStyle=orthogonalEdgeStyle;rounded=1;jettySize=auto;html=1;dashed=1;strokeColor=#E11D48;fontColor=#9F1239;strokeWidth=2;flowAnimation=1;defaultLabelBackgroundColor=page;labelBackgroundColor=default;labelPadding=2 6;';

	var LAYER_THEMES = {
		client:   { title: 'Client & Actors',        fill: '#FFFFFF', stroke: '#0284C7', font: '#0F172A', badgeFill: '#E0F2FE', badgeFont: '#0369A1' },
		edge:     { title: 'Edge, Gateway & Routes', fill: '#E0F2FE', stroke: '#0A9CFF', font: '#0C4A6E', badgeFill: '#DBEAFE', badgeFont: '#1D4ED8' },
		auth:     { title: 'Auth & Security',        fill: '#FFE4E6', stroke: '#E11D48', font: '#881337', badgeFill: '#FECDD3', badgeFont: '#9F1239' },
		service:  { title: 'Core Services & Logic',  fill: '#F5F3FF', stroke: '#7C3AED', font: '#4C1D95', badgeFill: '#EDE9FE', badgeFont: '#5B21B6' },
		async:    { title: 'Cache & Async Queue',    fill: '#FEF3C7', stroke: '#D97706', font: '#78350F', badgeFill: '#FDE68A', badgeFont: '#92400E' },
		data:     { title: 'Database & Storage',     fill: '#ECFDF5', stroke: '#059669', font: '#064E3B', badgeFill: '#D1FAE5', badgeFont: '#065F46' },
		ops:      { title: 'Testing, CI/CD & Ops',   fill: '#EEF2FF', stroke: '#4F46E5', font: '#312E81', badgeFill: '#E0E7FF', badgeFont: '#3730A3' }
	};

	function escXml(str) {
		return String(str == null ? '' : str)
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;')
			.replace(/'/g, '&#39;')
			.replace(/\r?\n/g, '&#xa;');
	}

	function cleanText(str) {
		return String(str || '')
			.replace(/\*\*([^*]+)\*\*/g, '$1')
			.replace(/__([^_]+)__/g, '$1')
			.replace(/`([^`]+)`/g, '$1')
			.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
			.replace(/\s+/g, ' ')
			.trim();
	}

	function clipText(str, maxLen) {
		var s = cleanText(str);
		if (!s || s.length <= maxLen) return s;
		return s.slice(0, Math.max(8, maxLen - 1)).trim() + '…';
	}

	function wrapLines(str, maxChars, maxLines) {
		var text = cleanText(str);
		if (!text) return [];
		var words = text.split(/\s+/);
		var lines = [];
		var cur = '';
		for (var i = 0; i < words.length; i++) {
			var w = words[i];
			if (!cur) {
				cur = w;
			} else if ((cur.length + 1 + w.length) <= maxChars) {
				cur += ' ' + w;
			} else {
				lines.push(cur);
				cur = w;
				if (lines.length >= maxLines) break;
			}
		}
		if (cur && lines.length < maxLines) lines.push(cur);
		if (lines.length === maxLines && words.length > 0) {
			var joined = lines.join(' ');
			if (text.length > joined.length + 2) {
				lines[maxLines - 1] = clipText(lines[maxLines - 1], maxChars);
			}
		}
		return lines;
	}

	function makeHtmlLabel(title, detailLines) {
		var cleanTitle = cleanText(title).replace(/[<>&]/g, '');
		var lines = (detailLines || []).map(function(l) { return clipText(l, 42); }).filter(Boolean);
		if (!lines.length) return cleanTitle;
		var html = '<b>' + cleanTitle + '</b>';
		lines.forEach(function(ln) {
			html += '<br><span style="font-size:10.5px;font-weight:400;color:#475569;">' + ln.replace(/[<>&]/g, '') + '</span>';
		});
		return html;
	}

	function classifyLayer(text) {
		var low = String(text || '').toLowerCase();
		if (/\b(user|actor|client|browser|mobile|web app|frontend|react|vue|angular|next\.?js|ui|dashboard|customer|admin|student|webapp)\b/.test(low)) return 'client';
		if (/\b(auth|jwt|oauth|token|csrf|ssrf|firewall|waf|ids|ips|tls|ssl|cookie|security|guard|rbac|permission|encrypt)\b/.test(low)) return 'auth';
		if (/\b(redis|cache|memcached|kafka|rabbitmq|queue|bull|pubsub|event|stream|worker|cron|job|broker)\b/.test(low)) return 'async';
		if (/\b(db|database|sql|postgres|mysql|mongo|sqlite|dynamo|prisma|schema|table|erd|storage|s3|blob|bucket|json|disk|data\b|repository)\b/.test(low)) return 'data';
		if (/\b(docker|k8s|kubernetes|ci\/cd|deploy|nginx|build|test|vitest|jest|supertest|monitor|log|metrics|env|config|terraform|helm|cloud)\b/.test(low)) return 'ops';
		if (/\b(gateway|proxy|router|route|load balancer|alb|cdn|ingress|endpoint|api|http|rest|graphql|webhook|servlet|controller)\b/.test(low)) return 'edge';
		return 'service';
	}

	function classifySectionDomain(title, bodyText) {
		var hay = (title + ' ' + bodyText.slice(0, 600)).toLowerCase();
		if (/\b(overview|introduction|summary|executive|problem|goal|scope|context|about|readme)\b/.test(title.toLowerCase())) return 'overview';
		if (/\b(api|endpoint|route|rest|graphql|webhook|contract|request|response|sequence|rpc)\b/.test(title.toLowerCase())) return 'apis';
		if (/\b(data|database|schema|model|erd|sql|storage|cache|entity|table|migration)\b/.test(title.toLowerCase())) return 'data';
		if (/\b(security|auth|authentication|authorization|deploy|deployment|infra|docker|ci\/cd|testing|test|environment|env|config|ops|monitoring)\b/.test(title.toLowerCase())) return 'security';
		if (/\b(flow|workflow|pipeline|process|journey|lifecycle|step|algorithm|how it works)\b/.test(title.toLowerCase())) return 'flows';
		if (/\b(architecture|component|module|service|layer|structure|design|system|stack|file|backend|frontend)\b/.test(title.toLowerCase())) return 'architecture';

		// Content-based fallback scoring
		var scores = {
			apis: (hay.match(/\b(get|post|put|patch|delete)\s+\/|\bendpoint\b|\broute\b|\bapi\b/g) || []).length,
			data: (hay.match(/\b(table|schema|database|postgres|mysql|mongo|redis|cache|sql|entity|storage)\b/g) || []).length,
			security: (hay.match(/\b(oauth|jwt|csrf|ssrf|security|docker|deploy|vitest|env|cookie)\b/g) || []).length,
			flows: (hay.match(/->|-->|=>|\bstep\s+\d+/g) || []).length,
			architecture: (hay.match(/\b(service|module|controller|component|layer|frontend|backend|server)\b/g) || []).length
		};
		var best = 'architecture';
		var bestScore = 0;
		Object.keys(scores).forEach(function(k) {
			if (scores[k] > bestScore) {
				bestScore = scores[k];
				best = k;
			}
		});
		return bestScore > 0 ? best : 'architecture';
	}

	function parseMermaidBlock(code, sourceFile, heading) {
		var lines = code.split(/\r?\n/).map(function(l) { return l.trim(); }).filter(Boolean);
		if (!lines.length) return null;
		var first = lines[0].toLowerCase();

		if (/^sequencediagram/.test(first)) {
			var actors = [];
			var actorSet = Object.create(null);
			var steps = [];
			lines.slice(1).forEach(function(line) {
				if (/^(participant|actor)\s+/i.test(line)) {
					var m = line.match(/^(?:participant|actor)\s+([a-zA-Z0-9_-]+)(?:\s+as\s+(.+))?$/i);
					if (m) {
						var id = m[1];
						var lbl = cleanText(m[2] || m[1]);
						if (!actorSet[id]) { actorSet[id] = lbl; actors.push({ id: id, label: lbl }); }
					}
					return;
				}
				var sm = line.match(/^([a-zA-Z0-9_.-]+)\s*(->>|-->>|->|-->)\s*([a-zA-Z0-9_.-]+)\s*:\s*(.+)$/);
				if (sm) {
					var from = sm[1];
					var to = sm[3];
					if (!actorSet[from]) { actorSet[from] = from; actors.push({ id: from, label: from }); }
					if (!actorSet[to]) { actorSet[to] = to; actors.push({ id: to, label: to }); }
					steps.push({ from: actorSet[from], to: actorSet[to], label: cleanText(sm[4]), dashed: sm[2].indexOf('--') === 0 });
				}
			});
			if (steps.length) {
				return { kind: 'sequence', title: heading || 'Sequence Interaction', sourceFile: sourceFile, actors: actors, steps: steps };
			}
		}

		if (/^erdiagram/.test(first)) {
			var entities = [];
			var entityMap = Object.create(null);
			var rels = [];
			var curEnt = null;
			lines.slice(1).forEach(function(line) {
				var openM = line.match(/^([a-zA-Z0-9_-]+)\s*\{$/);
				if (openM) {
					curEnt = openM[1];
					if (!entityMap[curEnt]) {
						entityMap[curEnt] = { name: curEnt, fields: [] };
						entities.push(entityMap[curEnt]);
					}
					return;
				}
				if (line === '}') { curEnt = null; return; }
				if (curEnt) {
					entityMap[curEnt].fields.push(clipText(line, 34));
					return;
				}
				var rm = line.match(/^([a-zA-Z0-9_-]+)\s+[|o}{]+--[|o}{]+\s+([a-zA-Z0-9_-]+)\s*(?::\s*(.+))?$/);
				if (rm) {
					[rm[1], rm[2]].forEach(function(en) {
						if (!entityMap[en]) {
							entityMap[en] = { name: en, fields: [] };
							entities.push(entityMap[en]);
						}
					});
					rels.push({ from: rm[1], to: rm[2], label: cleanText(rm[3] || 'relates') });
				}
			});
			if (entities.length) {
				return { kind: 'er', title: heading || 'Entity Relationship', sourceFile: sourceFile, entities: entities, rels: rels };
			}
		}

		// Flowchart / Graph
		var nodeLabels = Object.create(null);
		var flowEdges = [];
		var parseNodeToken = function(tok) {
			var t = tok.trim();
			var m = t.match(/^([a-zA-Z0-9_-]+)\s*(?:\[\(?([^\])]+)\)?\]|\(\[([^\]]+)\]\)|\{([^}]+)\}|\(([^)]+)\))?$/);
			if (!m) return { id: t.replace(/[^a-zA-Z0-9_-]/g, '_'), label: cleanText(t), isDecision: /\?/.test(t) };
			var id = m[1];
			var isDec = Boolean(m[4]);
			var label = cleanText(m[2] || m[3] || m[4] || m[5] || nodeLabels[id] || id);
			if (!nodeLabels[id] || (m[2] || m[3] || m[4] || m[5])) {
				nodeLabels[id] = { label: label, isDecision: isDec || /\?/.test(label) };
			}
			return { id: id, label: nodeLabels[id].label, isDecision: nodeLabels[id].isDecision };
		};
		lines.slice(1).forEach(function(line) {
			if (/^(subgraph|end|style|classDef|class|linkStyle|%%)/i.test(line)) return;
			var em = line.match(/^(.+?)\s*(?:-->|-.->|==>|->)\s*(?:\|([^|]+)\|\s*)?(.+)$/);
			if (em) {
				var lhs = parseNodeToken(em[1]);
				var rhs = parseNodeToken(em[3]);
				var lbl = cleanText(em[2] || '');
				flowEdges.push({ from: lhs.label, to: rhs.label, label: lbl, fromDecision: lhs.isDecision, toDecision: rhs.isDecision, dashed: line.indexOf('-.->') !== -1 });
			}
		});
		if (flowEdges.length) {
			return { kind: 'flowchart', title: heading || 'Flowchart', sourceFile: sourceFile, edges: flowEdges };
		}
		return null;
	}

	function parseSqlTables(code, sourceFile) {
		var tables = [];
		var re = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?[`"']?([a-zA-Z0-9_.-]+)[`"']?\s*\(([\s\S]*?)\);/gi;
		var m;
		while ((m = re.exec(code)) !== null) {
			var name = m[1];
			var body = m[2];
			var fields = [];
			var refs = [];
			body.split(/\r?\n|,/).forEach(function(rawLine) {
				var ln = rawLine.trim();
				if (!ln) return;
				var refM = ln.match(/REFERENCES\s+[`"']?([a-zA-Z0-9_.-]+)[`"']?/i);
				if (refM) refs.push(refM[1]);
				if (/^(PRIMARY|FOREIGN|UNIQUE|CONSTRAINT|KEY|INDEX)\b/i.test(ln)) return;
				var colM = ln.match(/^[`"']?([a-zA-Z0-9_]+)[`"']?\s+([A-Z0-9_()]+)/i);
				if (colM) {
					fields.push(colM[1] + ': ' + colM[2].toUpperCase());
				}
			});
			tables.push({ name: name, fields: fields.slice(0, 6), refs: refs, sourceFile: sourceFile });
		}
		return tables;
	}

	function parseMarkdownTable(lines) {
		if (lines.length < 2) return null;
		var splitRow = function(row) {
			return row.replace(/^\|/, '').replace(/\|$/, '').split('|').map(function(c) { return cleanText(c); });
		};
		var headers = splitRow(lines[0]);
		if (headers.length < 2) return null;
		var sep = lines[1].replace(/\s/g, '');
		if (!/^\|?[:\-|]+\|?$/.test(sep)) return null;
		var rows = [];
		for (var i = 2; i < lines.length; i++) {
			if (!/\|/.test(lines[i])) break;
			var cols = splitRow(lines[i]);
			if (cols.some(Boolean)) rows.push(cols);
		}
		return rows.length ? { headers: headers, rows: rows } : null;
	}

	function parseSingleDocument(file) {
		var name = (file && file.name) ? String(file.name) : 'project-notes.md';
		var raw = String((file && file.content) || '').replace(/\r\n/g, '\n');
		var mermaids = [];
		var sqlTables = [];
		var envVars = [];

		// Extract fenced code blocks first while replacing them with markers
		var stripped = raw.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, function(_full, lang, code) {
			var l = String(lang || '').toLowerCase();
			if (l === 'mermaid') {
				var parsedM = parseMermaidBlock(code, name, '');
				if (parsedM) mermaids.push(parsedM);
			} else if (l === 'sql' || /CREATE\s+TABLE/i.test(code)) {
				sqlTables = sqlTables.concat(parseSqlTables(code, name));
			} else {
				// Look for env vars or docker services or routes in code blocks
				var envMatches = code.match(/\b[A-Z][A-Z0-9_]{2,}(?=\s*=)/g) || [];
				envMatches.forEach(function(ev) {
					if (envVars.indexOf(ev) === -1) envVars.push(ev);
				});
			}
			return '\n';
		});

		// Scan inline env vars like `ENABLE_DRAWIO_PROXY`
		var inlineEnv = stripped.match(/`([A-Z][A-Z0-9_]{3,})`/g) || [];
		inlineEnv.forEach(function(tok) {
			var ev = tok.replace(/`/g, '');
			if (envVars.indexOf(ev) === -1 && !/^(HTTP|HTTPS|JSON|HTML|REST|CRUD|UUID|CORS|SSRF|CSRF|JWT|OAUTH|SQL)$/.test(ev)) {
				envVars.push(ev);
			}
		});

		var lines = stripped.split('\n');
		var docTitle = '';
		var sections = [];
		var current = {
			title: name.replace(/\.(md|markdown|txt|log)$/i, ''),
			level: 1,
			sourceFile: name,
			bullets: [],
			steps: [],
			arrows: [],
			tables: [],
			endpoints: [],
			paragraphs: []
		};

		var flushSection = function() {
			if (
				current.bullets.length ||
				current.steps.length ||
				current.arrows.length ||
				current.tables.length ||
				current.endpoints.length ||
				current.paragraphs.length
			) {
				var bodyText = current.paragraphs.join(' ') + ' ' + current.bullets.map(function(b) { return b.raw; }).join(' ');
				current.domain = classifySectionDomain(current.title, bodyText);
				sections.push(current);
			}
		};

		for (var i = 0; i < lines.length; i++) {
			var line = lines[i].trim();
			if (!line) continue;

			// Underline heading in .txt / .md
			if (i + 1 < lines.length && /^(?:={3,}|-{3,})$/.test(lines[i + 1].trim()) && line.length <= 80) {
				flushSection();
				if (!docTitle) docTitle = cleanText(line);
				current = {
					title: cleanText(line),
					level: lines[i + 1].trim()[0] === '=' ? 1 : 2,
					sourceFile: name,
					bullets: [], steps: [], arrows: [], tables: [], endpoints: [], paragraphs: []
				};
				i++;
				continue;
			}

			// Markdown heading
			var hMatch = line.match(/^(#{1,4})\s+(.+)$/);
			if (hMatch) {
				var hTitle = cleanText(hMatch[2]);
				if (!docTitle && hMatch[1].length === 1) docTitle = hTitle;
				flushSection();
				current = {
					title: hTitle,
					level: hMatch[1].length,
					sourceFile: name,
					bullets: [], steps: [], arrows: [], tables: [], endpoints: [], paragraphs: []
				};
				continue;
			}

			// Plain-text ALL CAPS or Title: heading (only when short and not an arrow/bullet/route)
			var txtHead = line.match(/^([A-Z][A-Za-z0-9 &/_()-]{2,48}):\s*$/);
			if (txtHead && !/->|https?:/.test(line)) {
				flushSection();
				current = {
					title: cleanText(txtHead[1]),
					level: 2,
					sourceFile: name,
					bullets: [], steps: [], arrows: [], tables: [], endpoints: [], paragraphs: []
				};
				continue;
			}

			// Markdown Table
			if (/^\|/.test(line) && i + 1 < lines.length && /^\|?[\s:\-|]+\|?$/.test(lines[i + 1].trim())) {
				var tblLines = [];
				while (i < lines.length && /\|/.test(lines[i].trim())) {
					tblLines.push(lines[i].trim());
					i++;
				}
				i--;
				var parsedTbl = parseMarkdownTable(tblLines);
				if (parsedTbl) current.tables.push(parsedTbl);
				continue;
			}

			// Explicit arrow flow line (e.g. Client -> Gateway -> Service -> DB)
			if (/(?:->|-->|=>|==>)/.test(line) && !/^https?:/.test(line)) {
				var cleanFlow = line.replace(/^[-*+\d.)\s]+/, '').trim();
				if (cleanFlow.split(/\s*(?:->|-->|=>|==>)\s*/).length >= 2) {
					current.arrows.push(cleanFlow);
					continue;
				}
			}

			// Endpoint detection inside line
			var epRe = /\b(GET|POST|PUT|PATCH|DELETE|ALL|WS)\s+([/`][a-zA-Z0-9_./:*?{}-]+`?)/gi;
			var epM;
			while ((epM = epRe.exec(line)) !== null) {
				current.endpoints.push({
					method: epM[1].toUpperCase(),
					path: epM[2].replace(/`/g, ''),
					desc: clipText(line.replace(epM[0], '').replace(/^[-*+:|()\s]+/, ''), 54),
					sourceFile: name
				});
			}
			// Standalone backticked path `/api/...` if not already matched
			if (!/\b(GET|POST|PUT|PATCH|DELETE|ALL|WS)\b/i.test(line)) {
				var pathRe = /`(\/[a-zA-Z0-9_./:*?{}-]+)`/g;
				var pm;
				while ((pm = pathRe.exec(line)) !== null) {
					if (pm[1].length > 2 && !/^\/(src|webapp|dist|docs|node_modules)\b/i.test(pm[1])) {
						current.endpoints.push({
							method: 'ROUTE',
							path: pm[1],
							desc: clipText(line.replace(pm[0], '').replace(/^[-*+:|()\s]+/, ''), 54),
							sourceFile: name
						});
					}
				}
			}

			// Numbered step (1. Do X, Step 1: Do X)
			var stepM = line.match(/^(?:Step\s+(\d+)|Phase\s+(\d+)|(\d+))[.):\-]\s+(.+)$/i);
			if (stepM) {
				var stepBody = stepM[4];
				var kvStep = stepBody.match(/^\*\*([^*]+)\*\*\s*[:-]?\s*(.*)$/);
				current.steps.push({
					num: Number(stepM[1] || stepM[2] || stepM[3]),
					title: kvStep ? cleanText(kvStep[1]) : clipText(stepBody, 34),
					detail: kvStep ? cleanText(kvStep[2]) : clipText(stepBody, 68),
					raw: cleanText(stepBody),
					isDecision: /\b(if|check|verify|valid|validate|decision|branch|whether|authenticated|authorized)\b|\?/i.test(stepBody)
				});
				continue;
			}

			// Bullet list
			var bulM = line.match(/^[-*+•]\s+(.+)$/);
			if (bulM) {
				var bText = bulM[1];
				var kv = bText.match(/^\*\*([^*]+)\*\*\s*[:-]?\s*(.*)$/) || bText.match(/^([A-Za-z0-9 _./()-]{2,32}):\s+(.+)$/);
				current.bullets.push({
					key: kv ? cleanText(kv[1]) : clipText(bText, 30),
					value: kv ? cleanText(kv[2]) : clipText(bText, 76),
					raw: cleanText(bText)
				});
				continue;
			}

			current.paragraphs.push(cleanText(line));
		}
		flushSection();

		return {
			name: name,
			title: docTitle || name.replace(/\.(md|markdown|txt|log)$/i, ''),
			sections: sections,
			mermaids: mermaids,
			sqlTables: sqlTables,
			envVars: envVars,
			rawLength: raw.length
		};
	}

	function extractAllComponents(docs) {
		var items = [];
		var seen = Object.create(null);
		var addItem = function(name, role, sourceFile, forcedLayer) {
			var cleanName = clipText(name, 34);
			if (!cleanName || cleanName.length < 2) return;
			var key = cleanName.toLowerCase();
			if (seen[key]) {
				if (role && !seen[key].role) seen[key].role = clipText(role, 68);
				return;
			}
			var entry = {
				name: cleanName,
				role: clipText(role || '', 68),
				sourceFile: sourceFile,
				layer: forcedLayer || classifyLayer(cleanName + ' ' + (role || ''))
			};
			seen[key] = entry;
			items.push(entry);
		};

		docs.forEach(function(doc) {
			doc.sections.forEach(function(sec) {
				if (sec.domain === 'architecture' || sec.domain === 'overview' || sec.domain === 'data' || sec.domain === 'security') {
					sec.tables.forEach(function(tbl) {
						var hdr0 = (tbl.headers[0] || '').toLowerCase();
						if (/endpoint|route|method|path/.test(hdr0)) return;
						tbl.rows.forEach(function(r) {
							var nm = r[0];
							var desc = r.slice(1).filter(Boolean).join(' • ');
							addItem(nm, desc, sec.sourceFile);
						});
					});
					sec.bullets.forEach(function(b) {
						if (/^(overview|note|example|usage|license)$/i.test(b.key)) return;
						addItem(b.key, b.value, sec.sourceFile, sec.domain === 'data' ? 'data' : (sec.domain === 'security' ? 'auth' : null));
					});
				}
				sec.arrows.forEach(function(chain) {
					chain.split(/\s*(?:->|-->|=>|==>)\s*/).forEach(function(part) {
						part.split(/\s*,\s*/).forEach(function(nd) {
							var clean = nd.replace(/\([^)]*\)/g, '').trim();
							if (clean) addItem(clean, '', sec.sourceFile);
						});
					});
				});
			});

			doc.sqlTables.forEach(function(t) {
				addItem(t.name + ' (Table)', t.fields.slice(0, 3).join(', '), doc.name, 'data');
			});
		});

		// Fallback keyword entity scan from paragraphs if sparse
		if (items.length < 4) {
			var techSignals = [
				{ re: /\b(frontend|react|next\.?js|vue|angular|webapp|ui|browser|client)\b/i, name: 'Client / Frontend UI', role: 'User interface & interaction layer', layer: 'client' },
				{ re: /\b(api gateway|nginx|proxy|load balancer|cdn|router|express)\b/i, name: 'API Gateway / Router', role: 'Request routing & middleware layer', layer: 'edge' },
				{ re: /\b(auth|oauth|jwt|login|session|rbac|csrf|ssrf)\b/i, name: 'Auth & Security Guard', role: 'Authentication, tokens & access rules', layer: 'auth' },
				{ re: /\b(backend|server|service|controller|worker|api|node\.?js|nestjs|fastapi|django|spring)\b/i, name: 'Core Backend Service', role: 'Business logic & orchestration', layer: 'service' },
				{ re: /\b(redis|cache|memcached|kafka|rabbitmq|queue|bull)\b/i, name: 'Cache & Event Queue', role: 'Low-latency cache & async jobs', layer: 'async' },
				{ re: /\b(database|postgres|mysql|mongo|sqlite|sql|prisma|storage|s3|json)\b/i, name: 'Primary Data Store', role: 'Persistent storage & records', layer: 'data' }
			];
			var allText = docs.map(function(d) {
				return d.sections.map(function(s) {
					return s.title + ' ' + s.paragraphs.join(' ') + ' ' + s.bullets.map(function(b) { return b.raw; }).join(' ');
				}).join(' ');
			}).join(' ');
			techSignals.forEach(function(sig) {
				if (sig.re.test(allText)) addItem(sig.name, sig.role, docs[0] ? docs[0].name : 'docs', sig.layer);
			});
		}

		return items;
	}

	function extractAllEndpoints(docs) {
		var list = [];
		var seen = Object.create(null);
		var addEp = function(method, path, desc, sourceFile) {
			var p = cleanText(path);
			if (!p) return;
			var key = method + ' ' + p;
			if (seen[key]) return;
			seen[key] = true;
			list.push({ method: method, path: p, desc: clipText(desc || '', 58), sourceFile: sourceFile });
		};

		docs.forEach(function(doc) {
			doc.sections.forEach(function(sec) {
				sec.endpoints.forEach(function(ep) { addEp(ep.method, ep.path, ep.desc, ep.sourceFile); });
				sec.tables.forEach(function(tbl) {
					var hdrLine = tbl.headers.join(' ').toLowerCase();
					if (/endpoint|route|method|path|url/.test(hdrLine)) {
						tbl.rows.forEach(function(r) {
							var joined = r.join(' ');
							var m = joined.match(/\b(GET|POST|PUT|PATCH|DELETE|ALL)\b/i);
							var p = joined.match(/(\/[a-zA-Z0-9_./:*?{}-]+)/);
							if (p) {
								addEp(m ? m[1].toUpperCase() : 'API', p[1], r.slice(1).join(' • '), sec.sourceFile);
							}
						});
					}
				});
			});
		});
		return list;
	}

	function extractAllWorkflows(docs) {
		var flows = [];

		docs.forEach(function(doc) {
			doc.mermaids.forEach(function(mm) {
				if (mm.kind === 'flowchart' && mm.edges.length) {
					flows.push({
						title: mm.title || (doc.title + ' Flowchart'),
						sourceFile: doc.name,
						kind: 'graph',
						edges: mm.edges
					});
				} else if (mm.kind === 'sequence' && mm.steps.length) {
					flows.push({
						title: mm.title || (doc.title + ' Sequence'),
						sourceFile: doc.name,
						kind: 'sequence',
						actors: mm.actors,
						steps: mm.steps
					});
				}
			});

			doc.sections.forEach(function(sec) {
				if (sec.arrows.length) {
					var chainEdges = [];
					sec.arrows.forEach(function(line) {
						var stages = line.split(/\s*(?:->|-->|=>|==>)\s*/).map(function(s) { return s.trim(); }).filter(Boolean);
						for (var i = 0; i < stages.length - 1; i++) {
							var fromList = stages[i].split(/\s*,\s*/).map(cleanText).filter(Boolean);
							var toList = stages[i + 1].split(/\s*,\s*/).map(cleanText).filter(Boolean);
							fromList.forEach(function(f) {
								toList.forEach(function(t) {
									if (f !== t) {
										chainEdges.push({
											from: f,
											to: t,
											label: '',
											fromDecision: /\?$/.test(f) || /\b(check|valid|decision|if)\b/i.test(f),
											toDecision: /\?$/.test(t) || /\b(check|valid|decision|if)\b/i.test(t)
										});
									}
								});
							});
						}
					});
					if (chainEdges.length) {
						flows.push({
							title: sec.title,
							sourceFile: sec.sourceFile,
							kind: 'graph',
							edges: chainEdges
						});
					}
				}

				if (sec.steps.length >= 2) {
					flows.push({
						title: sec.title + ' (Step Flow)',
						sourceFile: sec.sourceFile,
						kind: 'steps',
						steps: sec.steps
					});
				} else if (sec.domain === 'flows' && sec.bullets.length >= 2) {
					flows.push({
						title: sec.title,
						sourceFile: sec.sourceFile,
						kind: 'steps',
						steps: sec.bullets.map(function(b, idx) {
							return {
								num: idx + 1,
								title: b.key,
								detail: b.value,
								isDecision: /\b(if|check|verify|valid|decision|branch)\b|\?/i.test(b.raw)
							};
						})
					});
				}
			});
		});

		return flows;
	}

	function extractDataModel(docs, components) {
		var entities = [];
		var stores = [];
		var seenEnt = Object.create(null);

		docs.forEach(function(doc) {
			doc.sqlTables.forEach(function(t) {
				if (!seenEnt[t.name.toLowerCase()]) {
					seenEnt[t.name.toLowerCase()] = true;
					entities.push(t);
				}
			});
			doc.mermaids.forEach(function(mm) {
				if (mm.kind === 'er') {
					mm.entities.forEach(function(e) {
						if (!seenEnt[e.name.toLowerCase()]) {
							seenEnt[e.name.toLowerCase()] = true;
							entities.push({ name: e.name, fields: e.fields, refs: [], sourceFile: doc.name });
						}
					});
				}
			});
			doc.sections.forEach(function(sec) {
				if (sec.domain === 'data') {
					sec.tables.forEach(function(tbl) {
						tbl.rows.forEach(function(r) {
							var nm = cleanText(r[0]);
							if (nm && !seenEnt[nm.toLowerCase()]) {
								seenEnt[nm.toLowerCase()] = true;
								entities.push({ name: nm, fields: r.slice(1).filter(Boolean).slice(0, 4), refs: [], sourceFile: sec.sourceFile });
							}
						});
					});
					sec.bullets.forEach(function(b) {
						if (!seenEnt[b.key.toLowerCase()]) {
							seenEnt[b.key.toLowerCase()] = true;
							stores.push({ name: b.key, detail: b.value, sourceFile: sec.sourceFile });
						}
					});
				}
			});
		});

		components.forEach(function(c) {
			if ((c.layer === 'data' || c.layer === 'async') && !seenEnt[c.name.toLowerCase()]) {
				stores.push({ name: c.name, detail: c.role, sourceFile: c.sourceFile, layer: c.layer });
			}
		});

		return { entities: entities, stores: stores };
	}

	function extractSecurityAndOps(docs, components) {
		var secControls = [];
		var opsItems = [];
		var envVars = [];

		docs.forEach(function(doc) {
			doc.envVars.forEach(function(ev) {
				if (envVars.indexOf(ev) === -1) envVars.push(ev);
			});
			doc.sections.forEach(function(sec) {
				if (sec.domain === 'security') {
					sec.bullets.forEach(function(b) {
						var low = (b.key + ' ' + b.value).toLowerCase();
						if (/\b(docker|k8s|build|test|vitest|jest|ci|deploy|runtime|node|express|env|port|url)\b/.test(low)) {
							opsItems.push({ name: b.key, detail: b.value, sourceFile: sec.sourceFile });
						} else {
							secControls.push({ name: b.key, detail: b.value, sourceFile: sec.sourceFile });
						}
					});
					sec.steps.forEach(function(st) {
						secControls.push({ name: st.title, detail: st.detail, sourceFile: sec.sourceFile });
					});
				}
			});
		});

		components.forEach(function(c) {
			if (c.layer === 'auth') secControls.push({ name: c.name, detail: c.role, sourceFile: c.sourceFile });
			if (c.layer === 'ops') opsItems.push({ name: c.name, detail: c.role, sourceFile: c.sourceFile });
		});

		return { secControls: secControls, opsItems: opsItems, envVars: envVars };
	}

	// --- Page Builders (Coordinates & Node/Edge Graph Synthesis) ---
	function createPageShell(id, name, summary, sourceFiles, bannerTitle, bannerSub) {
		return {
			id: id,
			name: name,
			summary: summary,
			sourceFiles: sourceFiles,
			bannerTitle: bannerTitle || name,
			bannerSub: bannerSub || summary,
			nodes: [],
			edges: []
		};
	}

	function makeBannerNode(pageId, title, sub, width) {
		return {
			id: pageId + '_banner',
			x: 40,
			y: 24,
			w: Math.max(640, width),
			h: 56,
			value: makeHtmlLabel(title, [sub]),
			style: 'rounded=1;whiteSpace=wrap;html=1;fillColor=#EFF6FF;strokeColor=#2563EB;fontColor=#0F172A;fontSize=13;align=left;spacingLeft=16;strokeWidth=2;shadow=1;'
		};
	}

	function buildOverviewPage(projectTitle, docs, components, workflows, endpoints, dataModel, secOps, pageDirectory) {
		var layerOrder = ['client', 'edge', 'auth', 'service', 'async', 'data', 'ops'];
		var byLayer = Object.create(null);
		layerOrder.forEach(function(l) { byLayer[l] = []; });

		components.forEach(function(c) {
			if (byLayer[c.layer]) byLayer[c.layer].push(c);
		});

		var activeLayers = layerOrder.filter(function(l) { return byLayer[l].length > 0; });
		if (activeLayers.length < 2) {
			activeLayers = ['client', 'edge', 'service', 'data'];
			if (!byLayer.client.length) byLayer.client.push({ name: 'Users / Client', role: 'Frontend & Requests', layer: 'client' });
			if (!byLayer.edge.length) byLayer.edge.push({ name: 'API / Entry Layer', role: 'Routing & Validation', layer: 'edge' });
			if (!byLayer.service.length) byLayer.service.push({ name: projectTitle + ' Core', role: 'Business Logic & Processing', layer: 'service' });
			if (!byLayer.data.length) byLayer.data.push({ name: 'State & Storage', role: 'Persistence & Outputs', layer: 'data' });
		}

		var sourceNames = docs.map(function(d) { return d.name; });
		var page = createPageShell(
			'overview',
			'1. System Overview',
			'End-to-end architecture flow across ' + activeLayers.length + ' system tiers',
			sourceNames,
			projectTitle + ' — End-to-End System Design',
			'Generated from: ' + sourceNames.join(', ') + ' • ' + components.length + ' modules • ' + workflows.length + ' flows'
		);

		var startX = 40;
		var colW = 200;
		var colGap = 76;
		var headerY = 104;
		var nodeStartY = 158;
		var rowGap = 24;
		var maxCols = activeLayers.length;
		var totalW = Math.max(780, maxCols * colW + (maxCols - 1) * colGap);

		page.nodes.push(makeBannerNode(page.id, page.bannerTitle, page.bannerSub, totalW));

		var colRepIds = [];
		activeLayers.forEach(function(layer, cIdx) {
			var theme = LAYER_THEMES[layer];
			var x = startX + cIdx * (colW + colGap);
			page.nodes.push({
				id: 'ov_hdr_' + layer,
				x: x,
				y: headerY,
				w: colW,
				h: 36,
				value: theme.title,
				style: 'rounded=1;arcSize=50;whiteSpace=wrap;html=1;fillColor=' + theme.badgeFill + ';strokeColor=' + theme.stroke + ';fontColor=' + theme.badgeFont + ';fontSize=11;fontStyle=1;strokeWidth=1.5;'
			});

			var list = byLayer[layer].slice(0, 4);
			var colIds = [];
			var y = nodeStartY;
			list.forEach(function(item, rIdx) {
				var nid = 'ov_' + layer + '_' + rIdx;
				var shapePrefix = layer === 'data' ? 'shape=cylinder3;whiteSpace=wrap;html=1;boundedLbl=1;size=10;' : 'rounded=1;whiteSpace=wrap;html=1;';
				var h = item.role ? 84 : 64;
				page.nodes.push({
					id: nid,
					x: x,
					y: y,
					w: colW,
					h: h,
					value: makeHtmlLabel(item.name, item.role ? wrapLines(item.role, 28, 2) : []),
					style: shapePrefix + 'fillColor=' + theme.fill + ';strokeColor=' + theme.stroke + ';fontColor=' + theme.font + ';fontSize=11.5;strokeWidth=2;shadow=1;'
				});
				colIds.push(nid);
				y += h + rowGap;
			});
			if (byLayer[layer].length > 4) {
				var moreId = 'ov_' + layer + '_more';
				page.nodes.push({
					id: moreId,
					x: x,
					y: y,
					w: colW,
					h: 42,
					value: '+' + (byLayer[layer].length - 4) + ' more in Page 2',
					style: 'rounded=1;dashed=1;whiteSpace=wrap;html=1;fillColor=#F8FAFC;strokeColor=#94A3B8;fontColor=#475569;fontSize=10.5;fontStyle=2;'
				});
			}
			colRepIds.push({ layer: layer, ids: colIds });
		});

		// Connect adjacent tiers cleanly
		var linkLabels = {
			'client->edge': 'HTTPS / Request',
			'client->auth': 'Credentials / Token',
			'client->service': 'User Action',
			'edge->auth': 'Verify Auth',
			'edge->service': 'Route Dispatch',
			'auth->service': 'Authorized',
			'service->async': 'Cache / Publish',
			'service->data': 'Read / Write',
			'async->data': 'Persist / Flush',
			'data->ops': 'Backup / Logs'
		};
		for (var i = 0; i < colRepIds.length - 1; i++) {
			var srcCol = colRepIds[i];
			var dstCol = colRepIds[i + 1];
			var lbl = linkLabels[srcCol.layer + '->' + dstCol.layer] || 'Flow';
			var srcPrimary = srcCol.ids[0];
			dstCol.ids.forEach(function(dstId, idx) {
				page.edges.push({
					from: idx < srcCol.ids.length ? srcCol.ids[idx] : srcPrimary,
					to: dstId,
					label: idx === 0 ? lbl : '',
					style: DEFAULT_EDGE_STYLE
				});
			});
		}

		// Multi-page Directory Note at the bottom
		var maxNodesInCol = activeLayers.reduce(function(mx, l) { return Math.max(mx, Math.min(4, byLayer[l].length)); }, 1);
		var noteY = nodeStartY + maxNodesInCol * 108 + 26;
		var dirLines = pageDirectory.map(function(p) { return p.name + ' — ' + p.summary; });
		page.nodes.push({
			id: 'ov_dir_note',
			x: startX,
			y: noteY,
			w: Math.min(totalW, 680),
			h: Math.max(92, 34 + dirLines.length * 18),
			value: makeHtmlLabel('Multi-Page System Design Map', dirLines),
			style: 'shape=note;whiteSpace=wrap;html=1;backgroundOutline=1;size=16;fillColor=#FEF3C7;strokeColor=#D97706;fontColor=#78350F;fontSize=11;align=left;spacingLeft=14;'
		});

		return page;
	}

	function buildArchitecturePage(projectTitle, docs, components) {
		var layerOrder = ['client', 'edge', 'auth', 'service', 'async', 'data', 'ops'];
		var byLayer = Object.create(null);
		layerOrder.forEach(function(l) { byLayer[l] = []; });
		components.forEach(function(c) {
			if (byLayer[c.layer]) byLayer[c.layer].push(c);
		});
		var activeLayers = layerOrder.filter(function(l) { return byLayer[l].length > 0; });
		if (!activeLayers.length) return null;

		var sourceNames = Array.from(new Set(components.map(function(c) { return c.sourceFile; }).filter(Boolean)));
		var page = createPageShell(
			'architecture',
			'2. Architecture & Modules',
			components.length + ' components organized across ' + activeLayers.length + ' architecture layers',
			sourceNames.length ? sourceNames : docs.map(function(d) { return d.name; }),
			projectTitle + ' — Layered Module Architecture',
			'Detailed breakdown of components, modules & layer dependencies'
		);

		var startX = 40;
		var colW = 215;
		var colGap = 68;
		var totalW = Math.max(760, activeLayers.length * colW + (activeLayers.length - 1) * colGap);
		page.nodes.push(makeBannerNode(page.id, page.bannerTitle, page.bannerSub, totalW));

		var colPrimary = [];
		activeLayers.forEach(function(layer, cIdx) {
			var theme = LAYER_THEMES[layer];
			var x = startX + cIdx * (colW + colGap);
			var items = byLayer[layer].slice(0, 8);
			var laneH = 56 + items.length * 98;

			// Background Zone Box
			page.nodes.push({
				id: 'arch_zone_' + layer,
				x: x - 8,
				y: 100,
				w: colW + 16,
				h: Math.max(180, laneH),
				value: theme.title,
				style: 'rounded=1;dashed=1;whiteSpace=wrap;html=1;fillColor=#F8FAFC;strokeColor=' + theme.stroke + ';fontColor=' + theme.badgeFont + ';fontSize=11.5;fontStyle=1;verticalAlign=top;spacingTop=8;strokeWidth=1.5;'
			});

			var y = 140;
			var colIds = [];
			items.forEach(function(comp, idx) {
				var nid = 'arch_' + layer + '_' + idx;
				var shapePrefix = layer === 'data' ? 'shape=cylinder3;whiteSpace=wrap;html=1;boundedLbl=1;size=10;' : 'rounded=1;whiteSpace=wrap;html=1;';
				var h = comp.role ? 82 : 60;
				page.nodes.push({
					id: nid,
					x: x,
					y: y,
					w: colW,
					h: h,
					value: makeHtmlLabel(comp.name, comp.role ? wrapLines(comp.role, 30, 2) : []),
					style: shapePrefix + 'fillColor=' + theme.fill + ';strokeColor=' + theme.stroke + ';fontColor=' + theme.font + ';fontSize=11;strokeWidth=2;shadow=1;'
				});
				colIds.push(nid);
				y += h + 16;
			});
			colPrimary.push(colIds);
		});

		for (var i = 0; i < colPrimary.length - 1; i++) {
			var a = colPrimary[i];
			var b = colPrimary[i + 1];
			if (a.length && b.length) {
				page.edges.push({ from: a[0], to: b[0], label: 'Uses / Connects', style: DEFAULT_EDGE_STYLE });
				if (a.length > 1 && b.length > 1) {
					page.edges.push({ from: a[1], to: b[1], label: '', style: DASHED_EDGE_STYLE });
				}
			}
		}

		return page;
	}

	function buildFlowsPages(projectTitle, docs, workflows) {
		if (!workflows.length) return [];
		var pages = [];
		var chunkSize = 5;
		for (var start = 0; start < workflows.length; start += chunkSize) {
			var chunk = workflows.slice(start, start + chunkSize);
			var partIdx = Math.floor(start / chunkSize);
			var sourceNames = Array.from(new Set(chunk.map(function(w) { return w.sourceFile; }).filter(Boolean)));
			var pageTitle = partIdx === 0 ? '3. Core Flows & Processes' : ('Core Flows (Part ' + (partIdx + 1) + ')');
			var page = createPageShell(
				partIdx === 0 ? 'flows' : ('flows_' + (partIdx + 1)),
				pageTitle,
				chunk.length + ' end-to-end execution workflow(s) & decision branches',
				sourceNames,
				projectTitle + ' — Detailed Execution & User Flows' + (partIdx > 0 ? (' (Part ' + (partIdx + 1) + ')') : ''),
				'Step-by-step pipelines, decisions & runtime transitions'
			);

			var curY = 104;
			var maxW = 860;

			chunk.forEach(function(flow, localIdx) {
				var fIdx = start + localIdx;
				page.nodes.push({
					id: 'fl_hdr_' + fIdx,
					x: 40,
					y: curY,
					w: 390,
					h: 34,
					value: (fIdx + 1) + '. ' + clipText(flow.title, 44) + ' (' + flow.sourceFile + ')',
					style: 'rounded=1;arcSize=50;whiteSpace=wrap;html=1;fillColor=#DBEAFE;strokeColor=#2563EB;fontColor=#1E3A8A;fontSize=11;fontStyle=1;strokeWidth=1.5;'
				});
				curY += 50;

				if (flow.kind === 'steps') {
					var steps = flow.steps.slice(0, 12);
					var colsPerRow = 4;
					var stepW = 195;
					var stepGapX = 68;
					var stepIds = [];
					var rowMaxH = 0;
					steps.forEach(function(st, sIdx) {
						var col = sIdx % colsPerRow;
						var row = Math.floor(sIdx / colsPerRow);
						var effCol = (row % 2 === 1) ? (colsPerRow - 1 - col) : col;
						var x = 40 + effCol * (stepW + stepGapX);
						var y = curY + row * 124;
						var nid = 'fl_' + fIdx + '_s_' + sIdx;
						var isDec = Boolean(st.isDecision);
						var h = isDec ? 92 : 80;
						rowMaxH = Math.max(rowMaxH, (row + 1) * 124);
						maxW = Math.max(maxW, 40 + colsPerRow * stepW + (colsPerRow - 1) * stepGapX);

						var style = isDec
							? 'rhombus;whiteSpace=wrap;html=1;fillColor=#F5F3FF;strokeColor=#7C3AED;fontColor=#4C1D95;fontSize=11;strokeWidth=2;'
							: 'rounded=1;whiteSpace=wrap;html=1;fillColor=#FFFFFF;strokeColor=#0284C7;fontColor=#0F172A;fontSize=11;strokeWidth=2;shadow=1;';
						var title = (st.num || (sIdx + 1)) + '. ' + st.title;
						var subLines = st.detail && st.detail !== st.title ? wrapLines(st.detail, 26, 2) : [];
						page.nodes.push({
							id: nid,
							x: x,
							y: y,
							w: stepW,
							h: h,
							value: makeHtmlLabel(title, subLines),
							style: style
						});
						stepIds.push(nid);
						if (sIdx > 0) {
							page.edges.push({
								from: stepIds[sIdx - 1],
								to: nid,
								label: isDec ? 'Check' : ('Step ' + (sIdx + 1)),
								style: DEFAULT_EDGE_STYLE
							});
						}
					});
					curY += Math.max(115, rowMaxH) + 26;
				} else if (flow.kind === 'sequence') {
					var actors = flow.actors.slice(0, 6);
					var aW = 165;
					var aGap = 62;
					var actorIdMap = Object.create(null);
					actors.forEach(function(act, aIdx) {
						var nid = 'fl_' + fIdx + '_a_' + aIdx;
						var theme = LAYER_THEMES[classifyLayer(act.label)];
						page.nodes.push({
							id: nid,
							x: 40 + aIdx * (aW + aGap),
							y: curY,
							w: aW,
							h: 64,
							value: makeHtmlLabel(act.label, ['Participant']),
							style: 'rounded=1;whiteSpace=wrap;html=1;fillColor=' + theme.fill + ';strokeColor=' + theme.stroke + ';fontColor=' + theme.font + ';fontSize=11.5;strokeWidth=2;shadow=1;'
						});
						actorIdMap[act.label] = nid;
					});
					maxW = Math.max(maxW, 40 + actors.length * (aW + aGap));
					flow.steps.slice(0, 12).forEach(function(st, stIdx) {
						var fid = actorIdMap[st.from];
						var tid = actorIdMap[st.to];
						if (fid && tid) {
							page.edges.push({
								from: fid,
								to: tid,
								label: (stIdx + 1) + '. ' + clipText(st.label, 30),
								style: st.dashed ? DASHED_EDGE_STYLE : DEFAULT_EDGE_STYLE
							});
						}
					});
					curY += 126;
				} else {
					var nodesByName = Object.create(null);
					var rankByName = Object.create(null);
					var order = [];
					var ensure = function(nm, isDec) {
						if (!nodesByName[nm]) {
							nodesByName[nm] = { name: nm, isDecision: Boolean(isDec) };
							rankByName[nm] = 0;
							order.push(nm);
						} else if (isDec) {
							nodesByName[nm].isDecision = true;
						}
					};
					flow.edges.forEach(function(e) {
						ensure(e.from, e.fromDecision);
						ensure(e.to, e.toDecision);
					});
					for (var pass = 0; pass < order.length; pass++) {
						flow.edges.forEach(function(e) {
							if (rankByName[e.to] <= rankByName[e.from]) {
								rankByName[e.to] = Math.min(6, rankByName[e.from] + 1);
							}
						});
					}
					var cols = Object.create(null);
					var maxRank = 0;
					order.forEach(function(nm) {
						var r = rankByName[nm];
						if (r > maxRank) maxRank = r;
						if (!cols[r]) cols[r] = [];
						cols[r].push(nodesByName[nm]);
					});
					var boxW = 185;
					var boxGapX = 76;
					var maxRowsInFlow = 1;
					Object.keys(cols).forEach(function(rkStr) {
						var rk = Number(rkStr);
						maxRowsInFlow = Math.max(maxRowsInFlow, cols[rk].length);
						cols[rk].forEach(function(nd, rIdx) {
							var nid = 'fl_' + fIdx + '_n_' + rk + '_' + rIdx;
							nd.nid = nid;
							var theme = LAYER_THEMES[classifyLayer(nd.name)];
							var style = nd.isDecision
								? 'rhombus;whiteSpace=wrap;html=1;fillColor=#F5F3FF;strokeColor=#7C3AED;fontColor=#4C1D95;fontSize=11;strokeWidth=2;'
								: 'rounded=1;whiteSpace=wrap;html=1;fillColor=' + theme.fill + ';strokeColor=' + theme.stroke + ';fontColor=' + theme.font + ';fontSize=11.5;strokeWidth=2;shadow=1;';
							page.nodes.push({
								id: nid,
								x: 40 + rk * (boxW + boxGapX),
								y: curY + rIdx * 98,
								w: boxW,
								h: nd.isDecision ? 84 : 68,
								value: makeHtmlLabel(nd.name, []),
								style: style
							});
						});
					});
					maxW = Math.max(maxW, 40 + (maxRank + 1) * (boxW + boxGapX));
					flow.edges.forEach(function(e) {
						var fNode = nodesByName[e.from];
						var tNode = nodesByName[e.to];
						if (fNode && tNode) {
							page.edges.push({
								from: fNode.nid,
								to: tNode.nid,
								label: clipText(e.label || '', 26),
								style: e.dashed ? DASHED_EDGE_STYLE : DEFAULT_EDGE_STYLE
							});
						}
					});
					curY += maxRowsInFlow * 98 + 36;
				}
			});

			page.nodes.unshift(makeBannerNode(page.id, page.bannerTitle, page.bannerSub, maxW - 40));
			pages.push(page);
		}
		return pages;
	}

	function buildApisPage(projectTitle, docs, endpoints) {
		if (!endpoints.length) return null;
		var sourceNames = Array.from(new Set(endpoints.map(function(e) { return e.sourceFile; }).filter(Boolean)));
		var page = createPageShell(
			'apis',
			'4. APIs & Routes',
			endpoints.length + ' API endpoint(s) & request routing flow',
			sourceNames,
			projectTitle + ' — API & Integration Contracts',
			'Client -> Gateway / Middleware -> Endpoints -> Backend Handlers'
		);

		var eps = endpoints.slice(0, 12);
		var totalW = 920;
		page.nodes.push(makeBannerNode(page.id, page.bannerTitle, page.bannerSub, totalW));

		var midY = 120 + Math.max(0, (eps.length - 1) * 40);
		page.nodes.push({
			id: 'api_client',
			x: 40,
			y: Math.min(280, midY),
			w: 175,
			h: 76,
			value: makeHtmlLabel('Client / Caller', ['HTTP / REST / JSON']),
			style: 'rounded=1;whiteSpace=wrap;html=1;fillColor=#FFFFFF;strokeColor=#0284C7;fontColor=#0F172A;fontSize=12;strokeWidth=2;shadow=1;'
		});
		page.nodes.push({
			id: 'api_gw',
			x: 285,
			y: Math.min(280, midY),
			w: 185,
			h: 76,
			value: makeHtmlLabel('Router & Auth Guard', ['Validation & Middleware']),
			style: 'rounded=1;whiteSpace=wrap;html=1;fillColor=#FFE4E6;strokeColor=#E11D48;fontColor=#881337;fontSize=11.5;strokeWidth=2;shadow=1;'
		});
		page.edges.push({ from: 'api_client', to: 'api_gw', label: 'TLS Request', style: DEFAULT_EDGE_STYLE });

		// Endpoint cards in 1 or 2 columns
		var col1Count = eps.length > 6 ? Math.ceil(eps.length / 2) : eps.length;
		eps.forEach(function(ep, idx) {
			var inSecondCol = idx >= col1Count;
			var rowIdx = inSecondCol ? (idx - col1Count) : idx;
			var x = inSecondCol ? 820 : 545;
			var y = 112 + rowIdx * 84;
			var nid = 'api_ep_' + idx;
			var methodColor = ep.method === 'POST' ? '#059669' : (ep.method === 'DELETE' ? '#E11D48' : (ep.method === 'PUT' || ep.method === 'PATCH' ? '#D97706' : '#2563EB'));
			page.nodes.push({
				id: nid,
				x: x,
				y: y,
				w: 245,
				h: 68,
				value: makeHtmlLabel(ep.method + ' ' + ep.path, ep.desc ? [ep.desc] : []),
				style: 'rounded=1;whiteSpace=wrap;html=1;fillColor=#F8FAFC;strokeColor=' + methodColor + ';fontColor=#0F172A;fontSize=11;strokeWidth=2;shadow=1;'
			});
			page.edges.push({
				from: 'api_gw',
				to: nid,
				label: idx === 0 ? 'Dispatch' : '',
				style: DEFAULT_EDGE_STYLE
			});
		});

		return page;
	}

	function buildDataPage(projectTitle, docs, dataModel) {
		var entities = dataModel.entities || [];
		var stores = dataModel.stores || [];
		if (!entities.length && !stores.length) return null;

		var sourceNames = Array.from(new Set(entities.map(function(e) { return e.sourceFile; }).concat(stores.map(function(s) { return s.sourceFile; })).filter(Boolean)));
		var page = createPageShell(
			'data',
			'5. Data & Storage',
			entities.length + ' model(s) & ' + stores.length + ' storage/cache layer(s)',
			sourceNames.length ? sourceNames : docs.map(function(d) { return d.name; }),
			projectTitle + ' — Data Model, Cache & Persistence',
			'Entities, schemas, cache layers & storage relationships'
		);

		var totalW = 860;
		page.nodes.push(makeBannerNode(page.id, page.bannerTitle, page.bannerSub, totalW));

		var storeIds = [];
		stores.slice(0, 5).forEach(function(st, idx) {
			var nid = 'data_store_' + idx;
			var isAsync = st.layer === 'async' || /cache|redis|memcached|queue|kafka/i.test(st.name);
			var theme = LAYER_THEMES[isAsync ? 'async' : 'data'];
			var shape = isAsync ? 'rounded=1;whiteSpace=wrap;html=1;' : 'shape=cylinder3;whiteSpace=wrap;html=1;boundedLbl=1;size=12;';
			page.nodes.push({
				id: nid,
				x: 40,
				y: 112 + idx * 106,
				w: 215,
				h: 84,
				value: makeHtmlLabel(st.name, st.detail ? wrapLines(st.detail, 28, 2) : []),
				style: shape + 'fillColor=' + theme.fill + ';strokeColor=' + theme.stroke + ';fontColor=' + theme.font + ';fontSize=11.5;strokeWidth=2;shadow=1;'
			});
			storeIds.push(nid);
		});

		var entNodes = Object.create(null);
		entities.slice(0, 9).forEach(function(ent, idx) {
			var col = idx % 2;
			var row = Math.floor(idx / 2);
			var x = (storeIds.length ? 335 : 40) + col * 270;
			var y = 112 + row * 124;
			var nid = 'data_ent_' + idx;
			var fields = (ent.fields || []).slice(0, 4);
			page.nodes.push({
				id: nid,
				x: x,
				y: y,
				w: 225,
				h: Math.max(72, 42 + fields.length * 16),
				value: makeHtmlLabel(ent.name, fields),
				style: 'rounded=1;whiteSpace=wrap;html=1;fillColor=#FFFFFF;strokeColor=#059669;fontColor=#0F172A;fontSize=11.5;strokeWidth=2;shadow=1;'
			});
			entNodes[ent.name] = nid;
			if (storeIds.length) {
				page.edges.push({
					from: storeIds[idx % storeIds.length],
					to: nid,
					label: idx === 0 ? 'Stores / Queries' : '',
					style: DASHED_EDGE_STYLE
				});
			}
		});

		// Connect foreign key refs if found
		entities.forEach(function(ent) {
			(ent.refs || []).forEach(function(target) {
				if (entNodes[ent.name] && entNodes[target]) {
					page.edges.push({ from: entNodes[ent.name], to: entNodes[target], label: 'FK', style: DEFAULT_EDGE_STYLE });
				}
			});
		});

		return page;
	}

	function buildSecurityOpsPage(projectTitle, docs, secOps) {
		var secControls = secOps.secControls || [];
		var opsItems = secOps.opsItems || [];
		var envVars = secOps.envVars || [];
		if (!secControls.length && !opsItems.length && !envVars.length) return null;

		var sourceNames = docs.map(function(d) { return d.name; });
		var page = createPageShell(
			'security',
			'6. Security & Deploy',
			secControls.length + ' security guard(s), ' + opsItems.length + ' runtime/deploy item(s)',
			sourceNames,
			projectTitle + ' — Security Controls, Testing & Deployment',
			'Defense layers, validation pipeline, runtime & configuration'
		);

		page.nodes.push(makeBannerNode(page.id, page.bannerTitle, page.bannerSub, 860));

		// Top Lane: Security Pipeline
		var secNodes = secControls.slice(0, 4);
		if (secNodes.length) {
			page.nodes.push({
				id: 'sec_lane_hdr',
				x: 40,
				y: 104,
				w: 230,
				h: 32,
				value: 'Security & Guard Pipeline',
				style: 'rounded=1;arcSize=50;whiteSpace=wrap;html=1;fillColor=#FECDD3;strokeColor=#E11D48;fontColor=#9F1239;fontSize=11;fontStyle=1;'
			});
			var prevSecId = null;
			secNodes.forEach(function(sc, idx) {
				var nid = 'sec_n_' + idx;
				page.nodes.push({
					id: nid,
					x: 40 + idx * 245,
					y: 150,
					w: 195,
					h: 82,
					value: makeHtmlLabel(sc.name, sc.detail ? wrapLines(sc.detail, 26, 2) : []),
					style: 'rounded=1;whiteSpace=wrap;html=1;fillColor=#FFE4E6;strokeColor=#E11D48;fontColor=#881337;fontSize=11;strokeWidth=2;shadow=1;'
				});
				if (prevSecId) {
					page.edges.push({ from: prevSecId, to: nid, label: 'Validate', style: WARN_EDGE_STYLE });
				}
				prevSecId = nid;
			});
		}

		// Bottom Lane: Build / Test / Deploy Pipeline
		var opsY = secNodes.length ? 276 : 112;
		var opsList = opsItems.slice(0, 4);
		if (!opsList.length && envVars.length) {
			opsList = [{ name: 'Runtime Config', detail: envVars.slice(0, 4).join(', ') }];
		}
		if (opsList.length) {
			page.nodes.push({
				id: 'ops_lane_hdr',
				x: 40,
				y: opsY,
				w: 250,
				h: 32,
				value: 'Runtime, Testing & Deployment',
				style: 'rounded=1;arcSize=50;whiteSpace=wrap;html=1;fillColor=#E0E7FF;strokeColor=#4F46E5;fontColor=#3730A3;fontSize=11;fontStyle=1;'
			});
			var prevOpsId = null;
			opsList.forEach(function(op, idx) {
				var nid = 'ops_n_' + idx;
				page.nodes.push({
					id: nid,
					x: 40 + idx * 245,
					y: opsY + 46,
					w: 195,
					h: 82,
					value: makeHtmlLabel(op.name, op.detail ? wrapLines(op.detail, 26, 2) : []),
					style: 'rounded=1;whiteSpace=wrap;html=1;fillColor=#EEF2FF;strokeColor=#4F46E5;fontColor=#312E81;fontSize=11;strokeWidth=2;shadow=1;'
				});
				if (prevOpsId) {
					page.edges.push({ from: prevOpsId, to: nid, label: 'Next Stage', style: DEFAULT_EDGE_STYLE });
				}
				prevOpsId = nid;
			});
		}

		if (envVars.length) {
			var noteY = opsY + (opsList.length ? 156 : 0);
			page.nodes.push({
				id: 'sec_env_note',
				x: 40,
				y: noteY,
				w: 520,
				h: Math.max(82, 42 + Math.min(6, envVars.length) * 16),
				value: makeHtmlLabel('Environment & Config Variables', envVars.slice(0, 6)),
				style: 'shape=note;whiteSpace=wrap;html=1;backgroundOutline=1;size=16;fillColor=#FEF3C7;strokeColor=#D97706;fontColor=#78350F;fontSize=11;align=left;spacingLeft=14;'
			});
		}

		return page;
	}

	function serializePageToMxGraphModel(page) {
		var xml = [
			'<mxGraphModel dx="1400" dy="900" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="0" pageScale="1" pageWidth="1400" pageHeight="900" adaptiveColors="none">',
			'  <root>',
			'    <mxCell id="0"/>',
			'    <mxCell id="1" parent="0"/>'
		];
		page.nodes.forEach(function(n) {
			xml.push(
				'    <mxCell id="' + escXml(n.id) + '" value="' + escXml(n.value) + '" style="' + escXml(n.style) + '" vertex="1" parent="1">' +
				'<mxGeometry x="' + Math.round(n.x) + '" y="' + Math.round(n.y) + '" width="' + Math.round(n.w) + '" height="' + Math.round(n.h) + '" as="geometry"/>' +
				'</mxCell>'
			);
		});
		page.edges.forEach(function(e, idx) {
			var eid = page.id + '_e_' + idx;
			xml.push(
				'    <mxCell id="' + escXml(eid) + '" value="' + escXml(e.label || '') + '" style="' + escXml(e.style || DEFAULT_EDGE_STYLE) + '" edge="1" parent="1" source="' + escXml(e.from) + '" target="' + escXml(e.to) + '">' +
				'<mxGeometry relative="1" as="geometry"/>' +
				'</mxCell>'
			);
		});
		xml.push('  </root>', '</mxGraphModel>');
		return xml.join('\n');
	}

	function buildMxFileXml(plan, selectedIds) {
		var pages = (plan && plan.pages) || [];
		if (Array.isArray(selectedIds) && selectedIds.length) {
			var allow = Object.create(null);
			selectedIds.forEach(function(id) { allow[id] = true; });
			var filtered = pages.filter(function(p) { return allow[p.id]; });
			if (filtered.length) pages = filtered;
		}
		var out = ['<mxfile host="AnexDRAW" modified="' + escXml(new Date().toISOString()) + '" type="device">'];
		pages.forEach(function(p, idx) {
			var pid = 'anex_sys_' + idx + '_' + String(p.id || idx).replace(/[^a-zA-Z0-9_-]/g, '');
			out.push('  <diagram id="' + escXml(pid) + '" name="' + escXml(p.name) + '">');
			out.push(serializePageToMxGraphModel(p));
			out.push('  </diagram>');
		});
		out.push('</mxfile>');
		return out.join('\n');
	}

	function analyzeProjectDocs(files) {
		var docList = (files || [])
			.filter(function(f) { return f && String(f.content || '').trim().length > 0; })
			.map(parseSingleDocument);

		if (!docList.length) {
			return {
				projectTitle: 'Empty Project',
				files: [],
				pages: [],
				stats: { files: 0, sections: 0, components: 0, workflows: 0, endpoints: 0 }
			};
		}

		var projectTitle = docList[0].title || 'Project System Design';
		var components = extractAllComponents(docList);
		var workflows = extractAllWorkflows(docList);
		var endpoints = extractAllEndpoints(docList);
		var dataModel = extractDataModel(docList, components);
		var secOps = extractSecurityAndOps(docList, components);

		// If no explicit workflows were found in arrows/steps, synthesize a clean default request flow from discovered layers
		if (!workflows.length) {
			var fallbackChain = [];
			['client', 'edge', 'auth', 'service', 'async', 'data'].forEach(function(l) {
				var match = components.find(function(c) { return c.layer === l; });
				if (match) fallbackChain.push({ title: match.name, detail: match.role || LAYER_THEMES[l].title, isDecision: l === 'auth' });
			});
			if (fallbackChain.length >= 2) {
				workflows.push({
					title: projectTitle + ' Request & Data Lifecycle',
					sourceFile: docList[0].name,
					kind: 'steps',
					steps: fallbackChain.map(function(it, idx) {
						return { num: idx + 1, title: it.title, detail: it.detail, isDecision: it.isDecision };
					})
				});
			}
		}

		// Build specialized pages first so Overview directory knows the exact pages generated
		var archPage = buildArchitecturePage(projectTitle, docList, components);
		var flowPages = buildFlowsPages(projectTitle, docList, workflows);
		var apiPage = buildApisPage(projectTitle, docList, endpoints);
		var dataPage = buildDataPage(projectTitle, docList, dataModel);
		var secPage = buildSecurityOpsPage(projectTitle, docList, secOps);

		var specialized = [archPage].concat(flowPages).concat([apiPage, dataPage, secPage]).filter(Boolean);
		var directory = [{ name: '1. System Overview', summary: 'End-to-end layered flow across all subsystems' }]
			.concat(specialized.map(function(p, i) {
				var cleanNm = (i + 2) + '. ' + p.name.replace(/^\d+\.\s*/, '');
				return { name: cleanNm, summary: p.summary };
			}));

		var overviewPage = buildOverviewPage(projectTitle, docList, components, workflows, endpoints, dataModel, secOps, directory);
		var allPages = [overviewPage].concat(specialized);

		// Renumber page titles cleanly 1..N so there are never gaps like 1, 2, 5
		allPages.forEach(function(p, idx) {
			p.name = (idx + 1) + '. ' + p.name.replace(/^\d+\.\s*/, '');
		});

		var totalSections = docList.reduce(function(acc, d) { return acc + d.sections.length; }, 0);
		return {
			projectTitle: projectTitle,
			files: docList.map(function(d) {
				return {
					name: d.name,
					title: d.title,
					sectionsCount: d.sections.length,
					mermaidCount: d.mermaids.length,
					sqlCount: d.sqlTables.length
				};
			}),
			pages: allPages,
			stats: {
				files: docList.length,
				sections: totalSections,
				components: components.length,
				workflows: workflows.length,
				endpoints: endpoints.length,
				entities: dataModel.entities.length
			}
		};
	}

	global.AnexSysDesign = {
		analyzeProjectDocs: analyzeProjectDocs,
		buildMxFileXml: buildMxFileXml,
		serializePageToMxGraphModel: serializePageToMxGraphModel
	};
})(window);
