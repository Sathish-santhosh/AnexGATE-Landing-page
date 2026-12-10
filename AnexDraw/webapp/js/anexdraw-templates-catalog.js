(function(global) {
	'use strict';

	var CATEGORY_MAP = {
		basic: { id: 'builtin-basic', title: 'Basic Diagrams', department: 'Core & General', expanded: false },
		business: { id: 'builtin-business', title: 'Business Models & BPMN', department: 'Business & Management', expanded: false },
		charts: { id: 'builtin-charts', title: 'Charts & Org Structures', department: 'Analytics & Management', expanded: false },
		aws: { id: 'builtin-aws', title: 'Cloud: AWS Architecture', department: 'Cloud Computing', expanded: false },
		azure: { id: 'builtin-azure', title: 'Cloud: Azure Architecture', department: 'Cloud Computing', expanded: false },
		gcp: { id: 'builtin-gcp', title: 'Cloud: GCP Architecture', department: 'Cloud Computing', expanded: false },
		ibm: { id: 'builtin-ibm', title: 'Cloud: IBM Architecture', department: 'Cloud Computing', expanded: false },
		engineering: { id: 'builtin-engineering', title: 'Engineering & Electrical', department: 'ECE / EEE / Hardware', expanded: false },
		flowcharts: { id: 'builtin-flowcharts', title: 'Flowcharts & Process', department: 'Core & Process', expanded: false },
		layout: { id: 'builtin-layout', title: 'Layouts & Page Grids', department: 'Design & UI/UX', expanded: false },
		maps: { id: 'builtin-maps', title: 'Mind Maps & Concept Maps', department: 'Academic & Study', expanded: false },
		network: { id: 'builtin-network', title: 'Network Topologies (Classic)', department: 'Networking & Telecom', expanded: false },
		software: { id: 'builtin-software', title: 'Software, DB & Git Flows', department: 'CSE / IT Software', expanded: false },
		tables: { id: 'builtin-tables', title: 'Tables & Gantt Schedules', department: 'Project Management', expanded: false },
		uml: { id: 'builtin-uml', title: 'UML & SysML Diagrams', department: 'CSE / Software Eng', expanded: false },
		venn: { id: 'builtin-venn', title: 'Venn & Spider Diagrams', department: 'Math & Analysis', expanded: false },
		wireframes: { id: 'builtin-wireframes', title: 'UI / Web Wireframes', department: 'Design & UI/UX', expanded: false },
		other: { id: 'builtin-other', title: 'Other & Educational Diagrams', department: 'Science & General', expanded: false }
	};

	var CURATED_GROUPS = [
		{
			id: 'quick-from-text',
			title: 'From Text & Smart Builders',
			department: 'Create & Generate',
			expanded: true,
			items: [
				{ label: 'Blank Diagram (Light Glass Canvas)', tag: 'Blank', keywords: 'blank clean start canvas', kind: 'blank', file: '' },
				{ label: 'Draw From Text (List / Diagram)', tag: 'From Text', keywords: 'text flowchart prompt builder', kind: 'action', action: 'fromText' },
				{ label: 'Mermaid Diagram Generator', tag: 'Mermaid', keywords: 'mermaid flowchart sequence study code', kind: 'action', action: 'mermaid' },
				{ label: 'PlantUML Diagram Generator', tag: 'PlantUML', keywords: 'plantuml uml sequence class study', kind: 'action', action: 'plantUml' },
				{ label: 'CSV Table / Org Chart Import', tag: 'CSV', keywords: 'csv table org chart data', kind: 'action', action: 'csv' },
				{ label: 'SQL Schema to ER Diagram', tag: 'SQL', keywords: 'sql dbms erd database study table', kind: 'action', action: 'formatSql' },
				{ label: 'Auto Topology Builder (Client -> DB)', tag: 'Topology', keywords: 'topology network architecture system design', kind: 'studio-topo', action: '' }
			]
		},
		{
			id: 'student-study-pack',
			title: 'Student Study & CS Exam Pack (Animated)',
			department: 'Academic, CSE, IT & Exam Revision',
			expanded: true,
			items: [
				{ label: 'OS Process States & CPU Scheduling', tag: 'Study • OS', keywords: 'study exam os operating system process pcb scheduling cpu ready running waiting', kind: 'sample', file: 'samples/os-process-lifecycle.anexdraw' },
				{ label: 'DBMS Normalization (1NF-BCNF) & ERD', tag: 'Study • DBMS', keywords: 'study exam dbms sql database normalization 1nf 2nf 3nf bcnf erd acid keys', kind: 'sample', file: 'samples/dbms-normalization-erd.anexdraw' },
				{ label: 'Data Structures & Algorithms (DSA) Map', tag: 'Study • DSA', keywords: 'study exam dsa algorithm tree bst graph bfs dfs dp big-o sorting array stack queue', kind: 'sample', file: 'samples/dsa-algorithms-study-map.anexdraw' },
				{ label: 'Compiler Design 6-Phase Pipeline', tag: 'Study • Compiler', keywords: 'study exam compiler lexical syntax semantic ast icg optimizer target code symbol table', kind: 'sample', file: 'samples/compiler-design-phases.anexdraw' },
				{ label: 'OOP Pillars & SOLID Design Principles', tag: 'Study • OOP/UML', keywords: 'study exam oop solid inheritance polymorphism encapsulation abstraction uml software', kind: 'sample', file: 'samples/oop-solid-principles.anexdraw' },
				{ label: 'System Design & Caching Architecture', tag: 'Study • SysDesign', keywords: 'study interview system design cdn load balancer redis cache kafka sharding cloud', kind: 'sample', file: 'samples/system-design-caching-guide.anexdraw' },
				{ label: 'Computer Architecture: CPU, Cache & Bus', tag: 'Study • COA', keywords: 'study exam computer architecture cpu alu cache ram bus io dma', kind: 'sample', file: 'samples/computer-architecture-cpu-bus.anexdraw' },
				{ label: 'SDLC & Agile Sprint Development Loop', tag: 'Study • SDLC', keywords: 'study software engineering sdlc agile sprint flowchart design test deploy', kind: 'sample', file: 'samples/sdlc-agile-study-flow.anexdraw' },
				{ label: 'Full Stack Development Study Roadmap', tag: 'Study • Web', keywords: 'study fullstack web frontend backend database devops roadmap mindmap', kind: 'sample', file: 'samples/fullstack-roadmap.anexdraw' }
			]
		},
		{
			id: 'dept-engineering-tech',
			title: 'AI/ML, Cyber SOC, IoT & ECE / VLSI',
			department: 'Specialized Tech Departments',
			expanded: false,
			items: [
				{ label: 'AI / ML & LLM Production Pipeline', tag: 'AI/ML', keywords: 'study ai ml deep learning llm data pipeline neural training', kind: 'sample', file: 'samples/ai-ml-training-pipeline.anexdraw' },
				{ label: 'Cybersecurity SOC & Incident Response', tag: 'Security', keywords: 'security cybersec soc incident response siem firewall study', kind: 'sample', file: 'samples/cybersecurity-soc-ir-flow.anexdraw' },
				{ label: 'IoT & Embedded MQTT Telemetry Flow', tag: 'IoT/ECE', keywords: 'iot ece mqtt embedded sensor study engineering', kind: 'sample', file: 'samples/iot-embedded-mqtt-architecture.anexdraw' },
				{ label: 'VLSI RTL-to-GDSII Chip Design Flow', tag: 'VLSI', keywords: 'vlsi rtl chip ece engineering flowchart study', kind: 'sample', file: 'samples/vlsi-rtl-to-gdsii-flow.anexdraw' }
			]
		},
		{
			id: 'dept-robotics-industry',
			title: 'Robotics, Web3, EV & Healthcare',
			department: 'Robotics, EEE & Biotech Depts',
			expanded: false,
			items: [
				{ label: 'Robotics ROS2 Navigation Control Loop', tag: 'Robotics', keywords: 'robotics ros2 control loop sensor study engineering', kind: 'sample', file: 'samples/robotics-ros2-control-loop.anexdraw' },
				{ label: 'Blockchain & Web3 Smart Contract DApp', tag: 'Web3', keywords: 'blockchain web3 smart contract dapp architecture study', kind: 'sample', file: 'samples/blockchain-web3-dapp-flow.anexdraw' },
				{ label: 'EV Battery BMS & Traction Powertrain', tag: 'EV / EEE', keywords: 'ev battery bms eee electrical engineering study', kind: 'sample', file: 'samples/ev-bms-powertrain-architecture.anexdraw' },
				{ label: 'Healthcare Telemedicine & HL7/FHIR', tag: 'Medical', keywords: 'healthcare medical fhir hospital study', kind: 'sample', file: 'samples/healthcare-his-fhir-flow.anexdraw' }
			]
		},
		{
			id: 'dept-campus-enterprise',
			title: 'College ERP, FinTech, Supply Chain & HR',
			department: 'Campus, Finance & Operations Depts',
			expanded: false,
			items: [
				{ label: 'College LMS, Exam Proctoring & ERP', tag: 'Campus', keywords: 'college study lms exam campus erp education', kind: 'sample', file: 'samples/college-lms-exam-workflow.anexdraw' },
				{ label: 'FinTech UPI Real-Time Settlement Flow', tag: 'FinTech', keywords: 'fintech upi payment sequence flow banking', kind: 'sample', file: 'samples/fintech-upi-payment-flow.anexdraw' },
				{ label: 'Supply Chain & Smart Warehouse (WMS)', tag: 'Logistics', keywords: 'supply chain logistics warehouse flowchart business', kind: 'sample', file: 'samples/supply-chain-logistics-flow.anexdraw' },
				{ label: 'HR Talent ATS & Onboarding Pipeline', tag: 'HR Dept', keywords: 'hr recruitment onboarding business flowchart', kind: 'sample', file: 'samples/hr-recruitment-onboarding-flow.anexdraw' }
			]
		},
		{
			id: 'net-security-labs',
			title: 'Network & Security Labs (Animated)',
			department: 'Computer Networks & Cyber Labs',
			expanded: true,
			items: [
				{ label: 'OSI 7-Layer Network Model', tag: 'Network • Study', keywords: 'study network osi 7 layer protocol tcp ip exam', kind: 'sample', file: 'samples/osi-7-layer-model.anexdraw' },
				{ label: 'TCP/IP 3-Way Handshake & TLS 1.3', tag: 'Protocol • Study', keywords: 'study network tcp ip handshake tls 1.3 security protocol sequence', kind: 'sample', file: 'samples/tcp-ip-handshake-flow.anexdraw' },
				{ label: 'DNS Resolution Workflow', tag: 'DNS • Study', keywords: 'study network dns domain resolver lookup flowchart', kind: 'sample', file: 'samples/dns-resolution-workflow.anexdraw' },
				{ label: 'DHCP DORA & ARP Packet Flow', tag: 'LAN • Study', keywords: 'study network dhcp dora arp packet lan', kind: 'sample', file: 'samples/dhcp-arp-packet-flow.anexdraw' },
				{ label: 'Campus Star LAN & VLAN Topology', tag: 'Campus', keywords: 'network campus lan vlan switch topology', kind: 'sample', file: 'samples/campus-lan-vlan-topology.anexdraw' },
				{ label: 'Zero-Trust Firewall, DMZ & IDS/IPS', tag: 'Security', keywords: 'network security firewall dmz ids ips zero trust', kind: 'sample', file: 'samples/zero-trust-firewall-ids.anexdraw' },
				{ label: 'Site-to-Site IPSec / WireGuard VPN', tag: 'VPN', keywords: 'network security vpn ipsec wireguard tunnel', kind: 'sample', file: 'samples/vpn-ipsec-tunnel.anexdraw' },
				{ label: 'HTTP/3 Load Balancer & CDN Flow', tag: 'Web', keywords: 'network cloud http load balancer cdn system design', kind: 'sample', file: 'samples/http-load-balancer-cdn.anexdraw' },
				{ label: 'BGP & OSPF Autonomous Routing', tag: 'Routing', keywords: 'network routing bgp ospf study', kind: 'sample', file: 'samples/bgp-ospf-routing.anexdraw' },
				{ label: 'DDoS Mitigation & Anycast Scrubbing', tag: 'Defense', keywords: 'network security ddos anycast defense', kind: 'sample', file: 'samples/ddos-mitigation-pipeline.anexdraw' },
				{ label: 'Enterprise Network & Fiber Topology', tag: 'Fiber', keywords: 'network enterprise fiber topology', kind: 'sample', file: 'samples/enterprise-network-topology.anexdraw' },
				{ label: 'Server Network Diagram', tag: 'Switches', keywords: 'network server switches diagram', kind: 'sample', file: 'samples/server-network-diagram.anexdraw' },
				{ label: 'Cloud VPC Multi-AZ Network', tag: 'VPC', keywords: 'cloud network vpc multi-az aws', kind: 'sample', file: 'samples/cloud-vpc.anexdraw' }
			]
		},
		{
			id: 'cloud-devops-db',
			title: 'Cloud, DevOps & Databases (Animated)',
			department: 'Cloud & Software Engineering',
			expanded: false,
			items: [
				{ label: 'AWS Production Architecture (Full)', tag: 'AWS', keywords: 'cloud aws production system design architecture', kind: 'sample', file: 'samples/aws-production-architecture.anexdraw' },
				{ label: 'Microservices & Kafka Mesh', tag: 'K8s', keywords: 'cloud microservices kafka kubernetes system design', kind: 'sample', file: 'samples/microservices.anexdraw' },
				{ label: 'CI/CD GitOps & Trivy Pipeline', tag: 'DevOps', keywords: 'cloud devops cicd git pipeline flowchart', kind: 'sample', file: 'samples/cicd-pipeline.anexdraw' },
				{ label: 'Multi-Tenant SaaS Database ER', tag: 'SQL • ERD', keywords: 'sql dbms database erd schema entity relationship study', kind: 'sample', file: 'samples/database-er.anexdraw' }
			]
		},
		{
			id: 'business-process',
			title: 'Business, Sales & Operations (Animated)',
			department: 'Commerce & Enterprise Ops',
			expanded: false,
			items: [
				{ label: 'E-Commerce Order & Payment Flow', tag: 'Flow', keywords: 'business ecommerce order flowchart sequence', kind: 'sample', file: 'samples/ecommerce-order-flow.anexdraw' },
				{ label: 'Sales Decision Flowchart', tag: 'Sales', keywords: 'business sales decision flowchart', kind: 'sample', file: 'samples/sales-flowchart.anexdraw' },
				{ label: 'Sales Process Swimlane Roadmap', tag: 'CRM', keywords: 'business sales swimlane roadmap', kind: 'sample', file: 'samples/sales-process-roadmap.anexdraw' },
				{ label: 'Manufacturing Production Flow', tag: 'Ops', keywords: 'business manufacturing production flowchart', kind: 'sample', file: 'samples/manufacturing-process-flow.anexdraw' },
				{ label: 'Marketing Plan Process', tag: 'Plan', keywords: 'business marketing plan process', kind: 'sample', file: 'samples/marketing-plan-process.anexdraw' }
			]
		}
	];

	var POPULAR_TAGS = [
		{ id: '', label: 'All Tags', query: '' },
		{ id: 'study', label: 'Study', query: 'study' },
		{ id: 'flowchart', label: 'Flowchart', query: 'flowchart' },
		{ id: 'network', label: 'Network', query: 'network' },
		{ id: 'cloud', label: 'Cloud', query: 'cloud' },
		{ id: 'dsa', label: 'DSA', query: 'dsa' },
		{ id: 'os', label: 'OS', query: 'os' },
		{ id: 'dbms', label: 'DBMS / SQL', query: 'dbms' },
		{ id: 'sysdesign', label: 'System Design', query: 'system design' },
		{ id: 'uml', label: 'UML', query: 'uml' },
		{ id: 'mindmap', label: 'Mind Map', query: 'mind' },
		{ id: 'venn', label: 'Venn', query: 'venn' },
		{ id: 'security', label: 'Security', query: 'security' },
		{ id: 'ai', label: 'AI / ML', query: 'ai' },
		{ id: 'devops', label: 'DevOps', query: 'devops' }
	];

	function formatTemplateLabel(rawName, url) {
		if (url && /water_cycle\.xml$/i.test(url)) return 'Water Cycle (Science)';
		var label = (rawName || '').trim();
		if (!label && url) {
			label = url.split('/').pop().replace(/\.xml$/i, '').replace(/[_-]+/g, ' ');
		}
		var friendlyTitles = {
			classDiagram: 'Class Diagram',
			flowchart: 'Basic Flowchart',
			orgChart: 'Organization Chart',
			swimlaneDiagram: 'Swimlane Diagram',
			entityRelationshipDiagram: 'Entity Relationship (ERD)',
			placeholders: 'Network Subnet Placeholders',
			mindmaps: 'Mind Map Tree'
		};
		if (friendlyTitles[label]) return friendlyTitles[label];
		return label.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\b\w/g, function(ch) { return ch.toUpperCase(); });
	}

	function resolveCategoryKey(url) {
		var parts = String(url || '').split('/');
		if (parts[0] === 'cloud' && parts.length > 2) return parts[1];
		return parts[0] || 'other';
	}

	function parseTemplatesIndexXml(xmlText) {
		var groupsById = Object.create(null);
		var order = [];
		var regex = /<template\b([^>]+)\/?>/gi;
		var match;
		while ((match = regex.exec(xmlText)) !== null) {
			var attrs = match[1];
			var getAttr = function(name) {
				var am = attrs.match(new RegExp('\\b' + name + '="([^"]*)"', 'i'));
				return am ? am[1] : '';
			};
			var url = getAttr('url');
			if (!url) continue;
			var catKey = resolveCategoryKey(url);
			var meta = CATEGORY_MAP[catKey] || {
				id: 'builtin-' + catKey,
				title: catKey.toUpperCase(),
				department: 'Built-in Templates',
				expanded: false
			};
			if (!groupsById[meta.id]) {
				groupsById[meta.id] = {
					id: meta.id,
					title: meta.title,
					department: meta.department,
					expanded: Boolean(meta.expanded),
					items: []
				};
				order.push(meta.id);
			}
			var rawTitle = getAttr('name') || getAttr('title');
			var tags = getAttr('tags').replace(/;/g, ' ').trim();
			var tagBadge = catKey.toUpperCase().slice(0, 8);
			var isStudyBuiltin = /^(maps|venn|uml|software|flowcharts|engineering|other)$/.test(catKey);
			var extraKw = isStudyBuiltin ? ' study academic student' : '';
			groupsById[meta.id].items.push({
				label: formatTemplateLabel(rawTitle, url),
				tag: tagBadge,
				keywords: (rawTitle + ' ' + tags + ' ' + catKey + ' ' + meta.title + ' ' + meta.department + extraKw).toLowerCase(),
				kind: 'builtin',
				file: 'templates/' + url
			});
		}
		return order.map(function(id) { return groupsById[id]; });
	}

	function adaptBuiltInTemplateForLight(graph) {
		if (!graph || !graph.getModel) return;
		var model = graph.getModel();
		var cellsObj = model.cells || {};
		var defaultEdges = [];
		var allEdges = [];

		Object.keys(cellsObj).forEach(function(id) {
			if (id === '0' || id === '1') return;
			var c = cellsObj[id];
			if (!c) return;
			var st = graph.getCellStyle(c) || {};
			if (model.isEdge(c)) {
				allEdges.push(c);
				var sc = String(st.strokeColor || '').trim().toLowerCase();
				if (!sc || sc === 'default' || sc === '#00f0ff') {
					defaultEdges.push(c);
				}
			}
		});

		model.beginUpdate();
		try {
			if (defaultEdges.length) {
				graph.setCellStyles('strokeColor', '#0284C7', defaultEdges);
				graph.setCellStyles('fontColor', '#0F172A', defaultEdges);
			}
			if (allEdges.length) {
				graph.setCellStyles('flowAnimation', '1', allEdges);
				graph.setCellStyles('defaultLabelBackgroundColor', 'page', allEdges);
				graph.setCellStyles('labelBackgroundColor', 'default', allEdges);
				graph.setCellStyles('labelPadding', '2 6', allEdges);
			}
		} finally {
			model.endUpdate();
		}
	}

	global.AnexTemplatesCatalog = {
		getCuratedGroups: function() {
			return CURATED_GROUPS;
		},
		getPopularTags: function() {
			return POPULAR_TAGS;
		},
		parseTemplatesIndexXml: parseTemplatesIndexXml,
		adaptBuiltInTemplateForLight: adaptBuiltInTemplateForLight,
		adaptBuiltInTemplateForDark: adaptBuiltInTemplateForLight
	};
})(window);
