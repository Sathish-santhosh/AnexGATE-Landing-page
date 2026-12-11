/**
 * AnexGATE product catalog: Unified Security Gateways (USG), ACE SD-WAN
 * routers and AnexGATE cloud services.
 *
 * Specifications are taken from the official AnexGATE datasheets
 * (Landing-page/public/Datasheet, version v1.0 12-2025). Product images were
 * extracted from the same datasheets into images/anexgate/products/.
 */
(function (global) {
	'use strict';

	const { catalog } = global.AnexDraw;

	const PRODUCT_IMG = 'images/anexgate/products/';
	const CLOUD_IMG = 'images/anexgate/cloud/';

	// --------------------------------------------------------------- helpers

	const trimZeros = (text) => text.replace(/\.?0+$/, '');
	const formatMbps = (mbps) => (mbps >= 1000 ? trimZeros((mbps / 1000).toFixed(2)) + ' Gbps' : mbps + ' Mbps');
	const formatInt = (value) => Number(value).toLocaleString('en-IN');

	// ------------------------------------------------------------ categories

	catalog
		.defineCategory({ id: 'anexgate-usg', title: 'AnexGATE · Security Gateways (USG)', group: 'anexgate', order: 10, expanded: true,
			description: 'Next-gen firewall / UTM appliances for HO, branches and data centers.' })
		.defineCategory({ id: 'anexgate-ace', title: 'AnexGATE · ACE SD-WAN Routers', group: 'anexgate', order: 20, expanded: true,
			description: 'Multi-WAN 4G/LTE branch routers with failover, VPN and Wi-Fi.' })
		.defineCategory({ id: 'anexgate-cloud', title: 'AnexGATE · Cloud & Management', group: 'anexgate', order: 30, expanded: true,
			description: 'AnexHUB, AnexSHIELD, AnexSPOT and AnexConnect cloud services.' })
		.defineCategory({ id: 'anexgate-rear', title: 'AnexGATE · Rear Panels', group: 'anexgate', order: 90, expanded: false,
			description: 'Rear-panel views of USG appliances for rack and cabling diagrams.' });

	// ----------------------------------------------------- best practices

	const USG_BEST_PRACTICES = [
		'Place the USG at the perimeter: ISP links on WAN ports, internal networks on LAN/DMZ ports, management on a dedicated port or VLAN.',
		'Size by real-world throughput (all security features ON) and keep ~30% headroom for growth - not by firewall-only numbers.',
		'Use an HA pair (Active-Passive or Active-Active) at head offices and data centers to remove the single point of failure.',
		'Segment the LAN into zones/VLANs (Users, Servers, CCTV, POS, Guest) with deny-by-default rules between zones.',
		'Enable NGIPS, gateway antivirus, web/DNS filtering and application control, with automatic signature updates.',
		'Terminate branch tunnels here: SSL VPN for users and branches, IPSec (AES-256, IKEv2) for site-to-site links.',
		'Forward logs to AnexHUB / Syslog and retain them for audits (RBI, ISO 27001, PCI-DSS).',
		'Restrict admin access by source IP, enforce strong admin passwords/2FA, back up the configuration and keep firmware current.',
	];

	const ACE_BEST_PRACTICES = [
		'Combine two different carriers (dual SIM, or SIM + broadband) so SD-WAN failover keeps billing, POS and CCTV online.',
		'Check signal strength (RSSI/SINR) before fixing the location; mount the router and antennas high and away from metal enclosures.',
		'Build an SSL VPN (or IPSec) tunnel to the HO USG / VPN concentrator - never expose DVR/NVR or POS ports to the internet.',
		'Enrol the router in AnexConnect / AnexHUB for zero-touch configuration, health alerts and remote troubleshooting.',
		'Enable QoS to prioritise billing/POS and video traffic; rate-limit guest Wi-Fi.',
		'Put CCTV, POS and staff devices on separate LAN ports/VLANs and disable unused ports.',
		'Change default credentials, use WPA2/WPA3 for Wi-Fi and keep firmware updated.',
	];

	const USE_CASES = {
		'Desktop / Branch': ['Small offices, shops and branch locations', 'Branch-to-HO VPN with full UTM'],
		'Branch UTM': ['Branch offices that need full UTM (IPS, AV, web filtering)', 'Retail and finance branches'],
		'Mid-Office': ['Mid-size offices and regional hubs', 'Office perimeter with SSL VPN for remote staff'],
		'Enterprise Campus': ['Enterprise campuses and large head offices', 'Hub for many branch VPN tunnels'],
		'1U Rackmount': ['Head offices and server rooms (rack mount)', 'Perimeter firewall with HA pair'],
		'1U High-Speed SFP+': ['HO / data-center edge with 10G SFP+ uplinks', 'Server farm segmentation'],
		'High-Throughput Core': ['Large HO core and multi-branch VPN concentrator', 'High-bandwidth internet edge'],
		'Data Center Perimeter': ['Data-center perimeter firewall', 'VPN concentrator for hundreds of branches'],
		'Core Enterprise': ['Core enterprise networks with 40G uplinks', 'Large DC segmentation'],
		'Carrier & Flagship': ['Carrier-grade and flagship data-center deployments', 'Thousands of VPN peers'],
		'Wireless & SD-WAN Edge': ['AAA hotspot edge with AnexSPOT', 'Captive-portal Wi-Fi for hospitality, retail and campuses'],
	};

	// ------------------------------------------------- USG security gateways

	/* Rows extracted from the AG-series datasheets. Throughput values in Mbps. */
	const USG_MODELS = [
		{"id":"ag25","model":"AG25","series":"Unified Security Gateway · Desktop / Branch","datasheet":"AnexGATE - AG25 Datasheet.pdf","size":[200,46],"rear":[200,44],"intro":"The AnexGATE - AG25 is a powerful, reliable, and robust Unified Security Gateway (USG) appliance, specifically designed to meet the extensive and demanding network requirements of modern businesses, delivering high performance, advanced security, and seamless connectivity.","formFactor":"1U Platform (Rack Mount)","tp":{"all":1800,"real":1750,"fw":1800,"threat":380,"ngfw":680,"ips":1080,"utm":250},"sessions":"3M","newSessions":"27K","interfaces":"4 × 1GbE","wanPorts":2,"expansion":0,"vpn":{"s2s":275,"c2s":275,"ssl":175},"ngips":15000,"ha":"Active-Active, Active-Passive","storage":"128 GB SSD","psu":"Single","hotSwap":"No","fan":"Yes","power":"65 W","temp":"-10°C to 60°C"},
		{"id":"ag25-plus","model":"AG25 Plus","series":"Unified Security Gateway · Desktop / Branch","datasheet":"AnexGATE - AG25 Plus Datasheet.pdf","size":[200,46],"rear":[200,44],"intro":"The AnexGATE - AG25 Plus is a powerful, reliable, and robust Unified Security Gateway (USG) appliance, specifically designed to meet the extensive and demanding network requirements of modern businesses, delivering high performance, advanced security, and seamless connectivity.","formFactor":"1U Platform (Rack Mount)","tp":{"all":1800,"real":1750,"fw":1800,"threat":380,"ngfw":680,"ips":1080,"utm":250},"sessions":"4M","newSessions":"40K","interfaces":"4 × 1GbE","wanPorts":2,"expansion":0,"vpn":{"s2s":500,"c2s":500,"ssl":300},"ngips":15000,"ha":"Active-Active, Active-Passive","storage":"128 GB SSD","psu":"Single","hotSwap":"No","fan":"Yes","power":"65 W","temp":"-10°C to 60°C"},
		{"id":"ag50","model":"AG50","series":"Unified Security Gateway · Branch UTM","datasheet":"AnexGATE - AG50 Datasheet.pdf","size":[200,41],"rear":[200,38],"intro":"The AnexGATE - AG50 is a powerful, reliable, and robust Unified Security Gateway (USG) appliance, specifically designed to meet the extensive and demanding network requirements of modern businesses, delivering high performance, advanced security, and seamless connectivity.","formFactor":"1U Platform (Rack Mount)","tp":{"all":3000,"real":2600,"fw":2700,"threat":570,"ngfw":1020,"ips":1620,"utm":375},"sessions":"5M","newSessions":"50K","interfaces":"6 × 1GbE","wanPorts":2,"expansion":0,"vpn":{"s2s":725,"c2s":725,"ssl":330},"ngips":15000,"ha":"Active-Active, Active-Passive","storage":"128 GB SSD","psu":"Single","hotSwap":"No","fan":"Yes","power":"65 W","temp":"-10°C to 60°C"},
		{"id":"ag50-plus","model":"AG50 Plus","series":"Unified Security Gateway · Branch UTM","datasheet":"AnexGATE - AG50 Plus Datasheet.pdf","size":[200,38],"rear":[200,38],"intro":"The AnexGATE - AG50 Plus is a powerful, reliable, and robust Unified Security Gateway (USG) appliance, specifically designed to meet the extensive and demanding network requirements of modern businesses, delivering high performance, advanced security, and seamless connectivity.","formFactor":"1U Platform (Rack Mount)","tp":{"all":11000,"real":10000,"fw":10800,"threat":2280,"ngfw":4080,"ips":6480,"utm":1500},"sessions":"5M","newSessions":"57K","interfaces":"4 × 1GbE · 2 × 10G SFP+","wanPorts":2,"expansion":0,"vpn":{"s2s":1265,"c2s":1265,"ssl":420},"ngips":22000,"ha":"Active-Active, Active-Passive","storage":"128 GB SSD","psu":"Single","hotSwap":"No","fan":"Yes","power":"65 W","temp":"-10°C to 60°C"},
		{"id":"ag100","model":"AG100","series":"Unified Security Gateway · Mid-Office","datasheet":"AnexGATE - AG100 Datasheet.pdf","size":[200,38],"rear":[200,35],"intro":"The AnexGATE - AG100 is a powerful, reliable, and robust Unified Security Gateway (USG) appliance, specifically designed to meet the extensive and demanding network requirements of modern businesses, delivering high performance, advanced security, and seamless connectivity.","formFactor":"1U Platform (Rack Mount)","tp":{"all":4000,"real":3000,"fw":3600,"threat":760,"ngfw":1360,"ips":2160,"utm":500},"sessions":"8M","newSessions":"72K","interfaces":"6 × 1GbE · 2 × 1G SFP","wanPorts":2,"expansion":0,"vpn":{"s2s":1715,"c2s":1715,"ssl":495},"ngips":25000,"ha":"Active-Active, Active-Passive","storage":"256 GB SSD","psu":"Single","hotSwap":"No","fan":"Yes","power":"65 W","temp":"-10°C to 60°C"},
		{"id":"ag100-plus","model":"AG100 Plus","series":"Unified Security Gateway · Mid-Office","datasheet":"AnexGATE - AG100 Plus Datasheet.pdf","size":[200,37],"rear":[200,33],"intro":"The AnexGATE - AG100 Plus is a powerful, reliable, and robust Unified Security Gateway (USG) appliance, specifically designed to meet the extensive and demanding network requirements of modern businesses, delivering high performance, advanced security, and seamless connectivity.","formFactor":"1U Platform (Rack Mount)","tp":{"all":4000,"real":3000,"fw":3600,"threat":760,"ngfw":1360,"ips":2160,"utm":500},"sessions":"8M","newSessions":"118K","interfaces":"8 × 1GbE","wanPorts":2,"expansion":0,"vpn":{"s2s":2120,"c2s":2120,"ssl":585},"ngips":30000,"ha":"Active-Active, Active-Passive","storage":"256 GB SSD","psu":"Single","hotSwap":"No","fan":"Yes","power":"65 W","temp":"-10°C to 60°C"},
		{"id":"ag200","model":"AG200","series":"Unified Security Gateway · Enterprise Campus","datasheet":"AnexGATE - AG200 Datasheet.pdf","size":[200,41],"rear":[200,38],"intro":"The AnexGATE - AG200 is a powerful, reliable, and robust Unified Security Gateway (USG) appliance, specifically designed to meet the extensive and demanding network requirements of modern businesses, delivering high performance, advanced security, and seamless connectivity.","formFactor":"1U Platform (Rack Mount)","tp":{"all":3000,"real":2600,"fw":2700,"threat":570,"ngfw":1020,"ips":1620,"utm":375},"sessions":"9M","newSessions":"120K","interfaces":"6 × 1GbE","wanPorts":2,"expansion":0,"vpn":{"s2s":2210,"c2s":2210,"ssl":615},"ngips":25000,"ha":"Active-Active, Active-Passive","storage":"256 GB SSD","psu":"Dual / Single","hotSwap":"Yes (dual PSU)","fan":"Yes","power":"65 W","temp":"-10°C to 60°C"},
		{"id":"ag200-plus","model":"AG200 Plus","series":"Unified Security Gateway · Enterprise Campus","datasheet":"AnexGATE - AG200 Plus Datasheet.pdf","size":[200,38],"rear":[200,35],"intro":"The AnexGATE - AG200 Plus is a powerful, reliable, and robust Unified Security Gateway (USG) appliance, specifically designed to meet the extensive and demanding network requirements of modern businesses, delivering high performance, advanced security, and seamless connectivity.","formFactor":"1U Platform (Rack Mount)","tp":{"all":12000,"real":11000,"fw":11700,"threat":2470,"ngfw":4420,"ips":7020,"utm":1625},"sessions":"10M","newSessions":"130K","interfaces":"6 × 1GbE · 2 × 10G SFP+","wanPorts":2,"expansion":0,"vpn":{"s2s":2450,"c2s":2450,"ssl":690},"ngips":21000,"ha":"Active-Active, Active-Passive","storage":"256 GB SSD","psu":"Single","hotSwap":"No","fan":"Yes","power":"65 W","temp":"-10°C to 60°C"},
		{"id":"ag200-plus-pro","model":"AG200 Plus Pro","series":"Unified Security Gateway · Enterprise Campus","datasheet":"AnexGATE - AG200 Plus Pro Datasheet.pdf","size":[200,37],"rear":[200,32],"intro":"The AnexGATE - AG200 Plus Pro is a powerful, reliable, and robust Unified Security Gateway (USG) appliance, specifically designed to meet the extensive and demanding network requirements of modern businesses, delivering high performance, advanced security, and seamless connectivity.","formFactor":"1U Platform (Rack Mount)","tp":{"all":13000,"real":12000,"fw":12600,"threat":2660,"ngfw":4760,"ips":7560,"utm":1750},"sessions":"10M","newSessions":"150K","interfaces":"8 × 1GbE · 2 × 10G SFP+","wanPorts":2,"expansion":0,"vpn":{"s2s":2870,"c2s":2870,"ssl":780},"ngips":22000,"ha":"Active-Active, Active-Passive","storage":"512 GB SSD","psu":"Dual / Single","hotSwap":"Yes (dual PSU)","fan":"Yes","power":"250 W","temp":"-10°C to 60°C"},
		{"id":"ag500","model":"AG500","series":"Unified Security Gateway · 1U Rackmount","datasheet":"AnexGATE - AG500 Datasheet.pdf","size":[200,37],"rear":[200,33],"intro":"The AnexGATE - AG500 is a powerful, reliable, and robust Unified Security Gateway (USG) appliance, specifically designed to meet the extensive and demanding network requirements of modern businesses, delivering high performance, advanced security, and seamless connectivity.","formFactor":"1U Platform (Rack Mount)","tp":{"all":4000,"real":3000,"fw":3600,"threat":760,"ngfw":1360,"ips":2160,"utm":500},"sessions":"15M","newSessions":"160K","interfaces":"8 × 1GbE","wanPorts":2,"expansion":0,"vpn":{"s2s":3050,"c2s":3050,"ssl":840},"ngips":22000,"ha":"Active-Active, Active-Passive","storage":"512 GB SSD","psu":"Dual / Single","hotSwap":"Yes (dual PSU)","fan":"Yes","power":"250 W","temp":"-10°C to 60°C"},
		{"id":"ag500-plus","model":"AG500 Plus","series":"Unified Security Gateway · 1U Rackmount","datasheet":"AnexGATE - AG500 Plus Datasheet.pdf","size":[200,37],"rear":[200,32],"intro":"The AnexGATE - AG500 Plus is a powerful, reliable, and robust Unified Security Gateway (USG) appliance, specifically designed to meet the extensive and demanding network requirements of modern businesses, delivering high performance, advanced security, and seamless connectivity.","formFactor":"1U Platform (Rack Mount)","tp":{"all":13000,"real":12000,"fw":12600,"threat":2660,"ngfw":4760,"ips":7560,"utm":1750},"sessions":"15M","newSessions":"185K","interfaces":"8 × 1GbE · 2 × 10G SFP+","wanPorts":2,"expansion":0,"vpn":{"s2s":3290,"c2s":3290,"ssl":900},"ngips":25000,"ha":"Active-Active, Active-Passive","storage":"512 GB SSD","psu":"Dual / Single","hotSwap":"Yes (dual PSU)","fan":"Yes","power":"60 W","temp":"-10°C to 60°C"},
		{"id":"ag500-plus-pro","model":"AG500 Plus Pro","series":"Unified Security Gateway · 1U High-Speed SFP+","datasheet":"AnexGATE - AG500 Plus Pro Datasheet.pdf","size":[200,37],"rear":[200,35],"intro":"The AnexGATE - AG500 Plus Pro is a powerful, reliable, and robust Unified Security Gateway (USG) appliance, specifically designed to meet the extensive and demanding network requirements of modern businesses, delivering high performance, advanced security, and seamless connectivity.","formFactor":"1U Platform (Rack Mount)","tp":{"all":25000,"real":23000,"fw":21600,"threat":4560,"ngfw":8160,"ips":12960,"utm":3000},"sessions":"15M","newSessions":"350K","interfaces":"8 × 1GbE · 4 × 10G SFP+","wanPorts":2,"expansion":0,"vpn":{"s2s":3770,"c2s":3770,"ssl":2015},"ngips":35000,"ha":"Active-Active, Active-Passive","storage":"512 GB SSD","psu":"Dual / Single","hotSwap":"Yes (dual PSU)","fan":"Yes","power":"250 W","temp":"-10°C to 60°C"},
		{"id":"ag750","model":"AG750","series":"Unified Security Gateway · High-Throughput Core","datasheet":"AnexGATE - AG750 Datasheet.pdf","size":[200,33],"rear":[200,33],"intro":"The AnexGATE - AG750 is a powerful, reliable, and robust Unified Security Gateway (USG) appliance, specifically designed to meet the extensive and demanding network requirements of modern businesses, delivering high performance, advanced security, and seamless connectivity.","formFactor":"1U Platform (Rack Mount)","tp":{"all":25000,"real":23000,"fw":23400,"threat":4940,"ngfw":8840,"ips":14040,"utm":3250},"sessions":"15M","newSessions":"350K","interfaces":"6 × 1GbE · 4 × 10G SFP+ · 6 × 1G SFP","wanPorts":2,"expansion":2,"vpn":{"s2s":4000,"c2s":4000,"ssl":2000},"ngips":35000,"ha":"Active-Active, Active-Passive","storage":"1024 GB SSD","psu":"Dual / Single","hotSwap":"Yes (dual PSU)","fan":"Yes","power":"250 W","temp":"-10°C to 60°C"},
		{"id":"ag750-plus","model":"AG750 Plus","series":"Unified Security Gateway · High-Throughput Core","datasheet":"AnexGATE - AG750 Plus Datasheet.pdf","size":[200,33],"rear":[200,33],"intro":"The AnexGATE - AG750 Plus is a powerful, reliable, and robust Unified Security Gateway (USG) appliance, specifically designed to meet the extensive and demanding network requirements of modern businesses, delivering high performance, advanced security, and seamless connectivity.","formFactor":"1U Platform (Rack Mount)","tp":{"all":55000,"real":54000,"fw":57600,"threat":12160,"ngfw":21760,"ips":34560,"utm":8000},"sessions":"15M","newSessions":"350K","interfaces":"6 × 1GbE · 4 × 10G SFP+ · 2 × 40G QSFP+ · 2 × 1G SFP","wanPorts":2,"expansion":2,"vpn":{"s2s":4500,"c2s":4500,"ssl":2500},"ngips":35000,"ha":"Active-Active, Active-Passive","storage":"128 GB SSD","psu":"Dual / Single","hotSwap":"Yes (dual PSU)","fan":"Yes","power":"250 W","temp":"-10°C to 60°C"},
		{"id":"ag1000","model":"AG1000","series":"Unified Security Gateway · Data Center Perimeter","datasheet":"AnexGATE - AG1000 Datasheet.pdf","size":[200,37],"rear":[200,35],"intro":"The AnexGATE - AG1000 is a powerful, reliable, and robust Unified Security Gateway (USG) appliance, specifically designed to meet the extensive and demanding network requirements of modern businesses, delivering high performance, advanced security, and seamless connectivity.","formFactor":"1U Platform (Rack Mount)","tp":{"all":22000,"real":21000,"fw":21600,"threat":4560,"ngfw":8160,"ips":12960,"utm":4660},"sessions":"18M","newSessions":"380K","interfaces":"8 × 1GbE · 4 × 10G SFP+","wanPorts":2,"expansion":0,"vpn":{"s2s":5000,"c2s":5000,"ssl":3000},"ngips":35000,"ha":"Active-Active, Active-Passive","storage":"1024 GB SSD","psu":"Dual / Single","hotSwap":"Yes (dual PSU)","fan":"Yes","power":"450 W","temp":"-10°C to 60°C"},
		{"id":"ag1000-plus","model":"AG1000 Plus","series":"Unified Security Gateway · Data Center Perimeter","datasheet":"AnexGATE - AG1000 Plus Datasheet.pdf","size":[200,33],"rear":[200,33],"intro":"The AnexGATE - AG1000 Plus is a powerful, reliable, and robust Unified Security Gateway (USG) appliance, specifically designed to meet the extensive and demanding network requirements of modern businesses, delivering high performance, advanced security, and seamless connectivity.","formFactor":"1U Platform (Rack Mount)","tp":{"all":42000,"real":40000,"fw":43200,"threat":9120,"ngfw":16320,"ips":25920,"utm":6000},"sessions":"20M","newSessions":"400K","interfaces":"10 × 1GbE · 4 × 10G SFP+ · 2 × 40G QSFP+ · 8 × 1G SFP","wanPorts":2,"expansion":4,"vpn":{"s2s":6000,"c2s":6000,"ssl":3500},"ngips":35000,"ha":"Active-Active, Active-Passive","storage":"1024 GB SSD","psu":"Dual / Single","hotSwap":"Yes (dual PSU)","fan":"Yes","power":"550 W","temp":"-10°C to 60°C"},
		{"id":"ag2000","model":"AG2000","series":"Unified Security Gateway · Core Enterprise","datasheet":"AnexGATE - AG2000 Datasheet.pdf","size":[200,33],"rear":[200,33],"intro":"The AnexGATE - AG2000 is a powerful, reliable, and robust Unified Security Gateway (USG) appliance, specifically designed to meet the extensive and demanding network requirements of modern businesses, delivering high performance, advanced security, and seamless connectivity.","formFactor":"1U Platform (Rack Mount)","tp":{"all":75000,"real":70000,"fw":76500,"threat":16150,"ngfw":28900,"ips":45900,"utm":10625},"sessions":"30M","newSessions":"450K","interfaces":"10 × 1GbE · 8 × 10G SFP+ · 2 × 40G QSFP+","wanPorts":2,"expansion":0,"vpn":{"s2s":8000,"c2s":8000,"ssl":4500},"ngips":35000,"ha":"Active-Active, Active-Passive","storage":"2048 GB SSD","psu":"Dual / Single","hotSwap":"Yes (dual PSU)","fan":"Yes","power":"550 W","temp":"-10°C to 60°C"},
		{"id":"ag5000","model":"AG5000","series":"Unified Security Gateway · Carrier & Flagship","datasheet":"AnexGATE - AG5000 Datasheet.pdf","size":[200,63],"rear":[200,54],"intro":"The AnexGATE - AG5000 is a powerful, reliable, and robust Unified Security Gateway (USG) appliance, specifically designed to meet the extensive and demanding network requirements of modern businesses, delivering high performance, advanced security, and seamless connectivity.","formFactor":"2U Platform (Rack Mount)","tp":{"all":130000,"real":120000,"fw":123300,"threat":26030,"ngfw":46580,"ips":73980,"utm":17125},"sessions":"40M","newSessions":"500K","interfaces":"18 × 1GbE · 8 × 10G SFP+ · 4 × 40G QSFP+ · 16 × 1G SFP","wanPorts":2,"expansion":8,"vpn":{"s2s":10000,"c2s":10000,"ssl":5000},"ngips":35000,"ha":"Active-Active, Active-Passive","storage":"2048 GB SSD","psu":"Dual / Single","hotSwap":"Yes (dual PSU)","fan":"Yes","power":"900 W","temp":"-10°C to 60°C"},
		{"id":"ag5000-plus","model":"AG5000 Plus","series":"Unified Security Gateway · Carrier & Flagship","datasheet":"AnexGATE - AG5000 Plus Datasheet.pdf","size":[200,63],"rear":[200,54],"intro":"The AnexGATE - AG5000 Plus is a powerful, reliable, and robust Unified Security Gateway (USG) appliance, specifically designed to meet the extensive and demanding network requirements of modern businesses, delivering high performance, advanced security, and seamless connectivity.","formFactor":"2U Platform (Rack Mount)","tp":{"all":168000,"real":153000,"fw":170100,"threat":35910,"ngfw":64260,"ips":102060,"utm":23625},"sessions":"50M","newSessions":"550K","interfaces":"10 × 1GbE · 12 × 10G SFP+ · 6 × 40G QSFP+ · 8 × 1G SFP","wanPorts":2,"expansion":0,"vpn":{"s2s":20000,"c2s":20000,"ssl":10000},"ngips":35000,"ha":"Active-Active, Active-Passive","storage":"2048 GB SSD","psu":"Dual / Single","hotSwap":"Yes (dual PSU)","fan":"Yes","power":"900 W","temp":"-10°C to 60°C"},
		{"id":"awp","model":"AWP","series":"Unified Security Gateway · Wireless & SD-WAN Edge","datasheet":"AnexGATE - AWP Datasheet.pdf","size":[200,57],"rear":[200,53],"intro":"The AnexGATE - AWP is a powerful, reliable, and robust Unified Security Gateway (USG) appliance, specifically designed to meet the extensive and demanding network requirements of modern businesses, delivering high performance, advanced security, and seamless connectivity.","formFactor":"1U Platform (Rack Mount)","tp":{"all":1800,"real":1750,"fw":1800,"threat":380,"ngfw":680,"ips":1080,"utm":250},"sessions":"1.5M","newSessions":"20K","interfaces":"4 × 1GbE","wanPorts":2,"expansion":0,"vpn":{"s2s":175,"c2s":175,"ssl":100},"ngips":15000,"ha":"Active-Active, Active-Passive","storage":"64 GB SSD","psu":"Single","hotSwap":"No","fan":"Yes","power":"65 W","temp":"-10°C to 60°C"},
	];

	function toUsgItem(row) {
		const role = row.series.split(' · ')[1] || 'Security Gateway';
		const isAwp = row.id === 'awp';

		return {
			id: row.id,
			kind: 'product',
			family: 'anexgate-usg',
			category: 'anexgate-usg',
			name: 'AnexGATE ' + row.model,
			label: isAwp ? 'AnexGATE AWP' : 'AnexGATE ' + row.model,
			model: row.model,
			series: row.series,
			role,
			datasheet: row.datasheet,
			image: PRODUCT_IMG + row.id + '-front.png',
			rearImage: PRODUCT_IMG + row.id + '-rear.png',
			size: { w: row.size[0], h: row.size[1] },
			rearSize: { w: row.rear[0], h: row.rear[1] },
			summary: row.intro,
			highlights: [
				['Real-world', formatMbps(row.tp.real)],
				['Firewall', formatMbps(row.tp.fw)],
				['Sessions', row.sessions],
				['SSL VPN users', formatInt(row.vpn.ssl)],
			],
			specs: [
				['Form factor', row.formFactor],
				['Throughput (all features ON)', formatMbps(row.tp.all)],
				['Real-world throughput', formatMbps(row.tp.real)],
				['Firewall throughput', formatMbps(row.tp.fw)],
				['Threat protection', formatMbps(row.tp.threat)],
				['NGFW throughput', formatMbps(row.tp.ngfw)],
				['IPS throughput', formatMbps(row.tp.ips)],
				['UTM throughput', formatMbps(row.tp.utm)],
				['Concurrent sessions', row.sessions],
				['New sessions / sec', row.newSessions],
				['Interfaces', row.interfaces],
				['Expansion slots', row.expansion ? String(row.expansion) : 'None'],
				['IPSec VPN (site-to-site)', formatInt(row.vpn.s2s)],
				['IPSec VPN (client-to-site)', formatInt(row.vpn.c2s)],
				['SSL VPN users', formatInt(row.vpn.ssl)],
				['NGIPS signatures', formatInt(row.ngips)],
				['High availability', row.ha],
				['Storage', row.storage],
				['Power supply', row.psu + (row.hotSwap !== 'No' ? ' · hot-swap ' + row.hotSwap.toLowerCase() : '')],
				['Redundant fan', row.fan],
				['Power consumption', row.power],
				['Operating temperature', row.temp],
			],
			features: isAwp
				? ['AAA authentication for hotspot users', 'Pairs with AnexSPOT cloud captive portal', 'Multi-WAN SD-WAN edge']
				: ['NGFW + UTM (IPS, AV, web & application control)', 'SSL / IPSec VPN hub', 'HA: ' + row.ha],
			useCases: USE_CASES[role] || [],
			bestPractices: isAwp
				? [
					'Place the AWP between the internet firewall and the access switch so every Wi-Fi user is authenticated (AAA) before getting internet access.',
					'Keep guest Wi-Fi on its own VLAN/SSID and isolate clients from each other and from staff/POS networks.',
					'Use AnexSPOT for OTP / Google SSO / voucher logins and keep user session logs for compliance (IT Act retention).',
					'Apply per-user bandwidth limits and session timeouts; block proxies/VPN apps on the guest network.',
				].concat(USG_BEST_PRACTICES.slice(6))
				: USG_BEST_PRACTICES,
			tags: ['anexgate', 'usg', 'firewall', 'utm', 'ngfw', 'security gateway', 'vpn', row.model, row.id, isAwp ? 'awp hotspot aaa wifi' : ''].join(' '),
			/* Machine-readable sizing used by the Tools > Product selector. */
			sizing: {
				throughputMbps: row.tp.real,
				allFeaturesMbps: row.tp.all,
				utmMbps: row.tp.utm,
				sslVpnUsers: row.vpn.ssl,
				siteToSiteTunnels: row.vpn.s2s,
				tenGig: /10G SFP\+/.test(row.interfaces),
				hotspot: isAwp,
			},
		};
	}

	// ------------------------------------------------------ ACE SD-WAN routers

	/* Rows extracted from the ACE datasheets; `summary` holds the curated key specs. */
	const ACE_MODELS = [
		{"id":"ace-classic-plus","name":"ACE Classic Plus","series":"ACE SD-WAN Router · Multi-WAN Branch Gateway","datasheet":"ACE_Classic Plus.pdf","image":"ace-classic-plus.png","size":[120,118],"about":"ACE Classic Plus is the cost-effective mid-segment ACE that connects distributed offices to the head office, tracks branch traffic live and enables secure remote access over VPN, with Bandwidth Aggregation and Multilink Failover.","summary":{"wanPorts":"2","lanPorts":"3","portSpeed":"10/100 Mbps","simSlots":0,"simMode":"USB 3G/4G","wifi":"2T2R (802.11 b/g/n)","usbPorts":"1","users":"~20","sslTunnels":3,"ipsecTunnels":5,"greTunnels":2,"dimensions":"130 × 90 × 25 mm"},"specs":[["Bandwidth Aggregation","Yes"],["Failover","Yes"],["Policy Routing","Yes"],["No. Of Users","~20"],["SIM Slot","NO"],["WAN Ports","2"],["LAN Ports","3"],["QoS Support","Yes"],["WiFi Radio","2T2R"],["USB Port","1"],["SSL VPN","3"],["IPSec VPN","5"],["GRE Tunnel","2"],["DNS & DHCP","Yes"],["Dimensions (mm)","130 x 90 x 25"]],"features":[]},
		{"id":"ace-classic-plus-gigabit","name":"ACE Classic Plus Gigabit","series":"ACE SD-WAN Router · Gigabit Branch Gateway","datasheet":"ACE_Classic_Plus_Gigabit-Updated.pdf","image":"ace-classic-plus-gigabit.png","size":[120,74],"about":"ACE Classic Plus Gigabit is a gigabit multi-WAN branch gateway with 802.11ac Wi-Fi, SD-WAN link monitoring, zone-based firewall and SSL/IPSec/GRE VPN, managed through AnexConnect NMS.","summary":{"wanPorts":"2*","lanPorts":"3*","portSpeed":"10/100/1000 Mbps","simSlots":0,"simMode":"USB 3G/4G Dongle","wifi":"802.11 b/g/n/ac","usbPorts":"1","users":"Branch","sslTunnels":20,"ipsecTunnels":10,"greTunnels":10,"dimensions":"16 × 14 × 3 cm","tunnelBandwidth":"AES-128: 46–52 Mbps · AES-256: 40–45 Mbps","hardwareNote":"Multi Core MIPS · 128 MB RAM · 16 MB Flash · 12V 2A DC"},"specs":[["Processor","Multi Core MIPS Processor"],["Memory","128 MB"],["Flash","16 MB"],["WAN Ports","2*"],["LAN Ports","3*"],["Wireless LAN","802.11 b/g/n/ac"],["Port Speed","10/100/1000 Mbps"],["USB Port","1 (For USB 3G/4G Dongle)"],["SIM Slots","0"],["Dimensions (cm)","16 x 14 x 3"],["Routing","Static Route, Policy Route, Multiple Priority Routes, BGP, ECMP, Failover"],["Firewall","Zone Based Firewall, ACLs (IP/MAC/Protocol), Time Based Rules, Domain Filtering"],["NAT","Static NAT, Destination NAT, Source NAT"],["VPN","SSL VPN, IPSec, GRE"],["No. of SSL VPN Tunnels","20"],["No. IPSec VPN Tunnels","10"],["No. GRE tunnels","10"],["SSL VPN Tunnel Bandwidth","AES-128 - 46-52 Mbps, AES-256 - 40-45 Mbps"],["IPSec Tunnel Bandwidth","AES-128 - 46-52 Mbps, AES-256 - 40-45 Mbps"],["Device Monitoring","MIB, SNMP v2/v3, AnexConnect, SysLog Export"],["SDWAN","WAN+SIM link performance monitoring, performance-based decision making and routing priority rules on source/destination IP and port"],["Management","via GUI, AnexConnect NMS"],["Power","12V, 2A DC"]],"features":[]},
		{"id":"ace-classic-pro","name":"ACE Classic Pro","series":"ACE SD-WAN Router · Single-SIM 4G LTE Branch","datasheet":"ACE-Classic_Pro.pdf","image":"ace-classic-pro.png","size":[120,103],"about":"ACE Classic Pro is a single-SIM 4G LTE branch gateway of the ACE Family with SD-WAN link monitoring, zone-based firewall and SSL/IPSec/GRE VPN to securely connect branches to the head office.","summary":{"wanPorts":"2*","lanPorts":"3*","portSpeed":"10/100 Mbps","simSlots":1,"simMode":"Active 4G SIM","wifi":"802.11 b/g/n","usbPorts":"1","users":"Branch","sslTunnels":10,"ipsecTunnels":5,"greTunnels":5,"dimensions":"12 × 9 × 3.5 cm","tunnelBandwidth":"AES-128: 46–52 Mbps · AES-256: 40–45 Mbps","hardwareNote":"Multi Core MIPS · 128 MB RAM · 16 MB Flash · 12V 2A DC"},"specs":[["Processor","Multi Core MIPS Processor"],["Memory","128 MB"],["Flash","16 MB"],["WAN Ports","2*"],["LAN Ports","3*"],["Wireless LAN","802.11 b/g/n"],["Port Speed","10/100 Mbps"],["USB Port","1 (For USB 3G/4G Dongle)"],["SIM Slots","1"],["4G Mode","Active"],["Dimensions (cm)","12 x 9 x 3.5"],["Routing","Static Route, Policy Route, Multiple Priority Routes, BGP, ECMP, Failover"],["Firewall","Zone Based Firewall, ACLs (IP/MAC/Protocol), Time Based Rules, Domain Filtering"],["NAT","Static NAT, Destination NAT, Source NAT"],["VPN","SSL VPN, IPSec, GRE"],["No. of SSL VPN Tunnels","10"],["No. IPSec VPN Tunnels","5"],["No. GRE tunnels","5"],["IPSec Tunnel Bandwidth","AES-128 - 46-52 Mbps, AES-256 - 40-45 Mbps"],["Device Monitoring","MIB, SNMP v2/v3, AnexConnect, SysLog Export"],["SDWAN","WAN+SIM link performance monitoring, performance-based decision making and routing priority rules on source/destination IP and port"],["Management","via GUI, AnexConnect NMS and commands via SMS from trusted mobile numbers"],["Power","12V, 2A DC"]],"features":[]},
		{"id":"ace-classic-pro-gigabit","name":"ACE Classic Pro Gigabit","series":"ACE SD-WAN Router · Gigabit Single-SIM 4T4R","datasheet":"ACE Classic pro Gigabit.pdf","image":"ace-classic-pro-gigabit.png","size":[120,93],"about":"ACE Classic Pro Gigabit is a boosted ACE variant with Gigabit interfaces for faster, unceasing connectivity between branch and head office. Bandwidth Aggregation and Multilink Auto Failover keep the site online, with a single SIM and a USB slot for extra links.","summary":{"wanPorts":"2","lanPorts":"3","portSpeed":"10/100/1000 Mbps","simSlots":1,"simMode":"Single SIM + USB","wifi":"4T4R (802.11 b/g/n)","usbPorts":"1","users":"~20","sslTunnels":3,"ipsecTunnels":5,"greTunnels":5,"dimensions":"235 × 165 × 25 mm"},"specs":[["Bandwidth Aggregation","Yes"],["Failover","Yes"],["Policy Routing","Yes"],["No. Of Users","~20"],["SIM Slot","1"],["WAN Ports","2"],["LAN Ports","3"],["QoS Support","Yes"],["WiFi Radio","4T4R"],["USB Port","1"],["SSL VPN","3"],["IPSec VPN","5"],["GRE Tunnel","5"],["DNS & DHCP","Yes"],["Dimensions (mm)","235 x 165 x 25"],["Port Speed (Mbps)","10/100/1000"]],"features":["Live tracking and management of all branch offices from your Head Office"]},
		{"id":"ace-classic-pro-od","name":"ACE Classic Pro (OD)","series":"ACE SD-WAN Router · Outdoor Weather-Resistant","datasheet":"ACE Classic Pro (OD).pdf","image":"ace-classic-pro-od.png","size":[120,139],"about":"ACE Classic Pro (OD) is an outdoor appliance of the ACE Family with a sealed casing that resists moderate and harsh weather. It securely connects remote outdoor sites to the head office with single SIM connectivity, Bandwidth Management and Auto Failover.","summary":{"wanPorts":"2","lanPorts":"3","portSpeed":"10/100 Mbps","simSlots":1,"simMode":"Active to Passive","wifi":"2T2R (802.11 b/g/n)","usbPorts":"1","users":"~25","sslTunnels":5,"ipsecTunnels":10,"greTunnels":5,"dimensions":"270 × 170 × 80 mm","hardwareNote":"Sealed casing for outdoor environments"},"specs":[["Bandwidth Aggregation","Yes"],["Failover","Yes"],["Policy Routing","Yes"],["No. Of Users","~25"],["SIM Slot","1"],["WAN Ports","2"],["LAN Ports","3"],["QoS Support","Yes"],["WiFi Radio","2T2R"],["USB Port","1"],["SSL VPN","5"],["IPSec VPN","10"],["GRE Tunnel","5"],["DNS & DHCP","Yes"],["Dimensions (mm)","270 x 170 x 80"]],"features":["Single Sim Connectivity","Special Casing For Outdoor Environment Applications"]},
		{"id":"ace-advanced","name":"ACE Advanced","series":"ACE SD-WAN Router · Dual-SIM Active-Passive","datasheet":"ACE_Advanced.pdf","image":"ace-advanced.png","size":[120,113],"about":"ACE Advanced securely connects branch offices to the head office. Dual SIM connectivity in Active-Passive mode and multiple ports keep remote locations online with Bandwidth Management and Auto Failover.","summary":{"wanPorts":"2","lanPorts":"3","portSpeed":"10/100 Mbps","simSlots":2,"simMode":"Active to Passive","wifi":"2T2R (802.11 b/g/n)","usbPorts":"1","users":"~25","sslTunnels":5,"ipsecTunnels":10,"greTunnels":5,"dimensions":"150 × 100 × 35 mm"},"specs":[["Bandwidth Aggregation","Yes"],["Sim Usage Mode","Active to Passive"],["Failover","Yes"],["Policy Routing","Yes"],["No. Of Users","~25"],["SIM Slot","2"],["WAN Ports","2"],["LAN Ports","3"],["QoS Support","Yes"],["WiFi Radio","2T2R"],["USB Port","1"],["SSL VPN","5"],["IPSec VPN","10"],["GRE Tunnel","5"],["DNS & DHCP","Yes"],["Dimensions (mm)","150 x 100 x 35"]],"features":["Dual Sim Connectivity with Active - Passive Mode"]},
		{"id":"ace-advanced-pro","name":"ACE Advanced Pro","series":"ACE SD-WAN Router · Dual-SIM Active-Active 4T5R","datasheet":"ACE_Advanced_pro.pdf","image":"ace-advanced-pro.png","size":[120,113],"about":"ACE Advanced Pro adds dual SIM connectivity in Active-Active mode with a 4T5R Wi-Fi radio, so remote locations stay online with almost 100% uptime through Bandwidth Management and Multilink Auto Failover.","summary":{"wanPorts":"2","lanPorts":"3","portSpeed":"10/100 Mbps","simSlots":2,"simMode":"Active to Active","wifi":"4T5R (802.11 b/g/n)","usbPorts":"1","users":"~25","sslTunnels":5,"ipsecTunnels":10,"greTunnels":5,"dimensions":"150 × 100 × 35 mm"},"specs":[["Bandwidth Aggregation","Yes"],["Sim Usage Mode","Active to Active"],["Failover","Yes"],["Policy Routing","Yes"],["No. Of Users","~25"],["SIM Slot","2"],["WAN Ports","2"],["LAN Ports","3"],["QoS Support","Yes"],["WiFi Radio","4T5R"],["USB Port","1"],["SSL VPN","5"],["IPSec VPN","10"],["GRE Tunnel","5"],["DNS & DHCP","Yes"],["Dimensions (mm)","150 x 100 x 35"]],"features":["Dual Sim Connectivity with Active - Active Mode"]},
		{"id":"ace-advanced-pro-gigabit","name":"ACE Advanced Pro Gigabit","series":"ACE SD-WAN Router · Dual-SIM Active-Active Gigabit","datasheet":"ACE Advanced Pro Giga.pdf","image":"ace-advanced-pro-giga.png","size":[120,84],"about":"ACE Advanced Pro Gigabit is the most powerful variant of the ACE Family, with gigabit interfaces for a secure connection at higher bandwidths. Dual SIM connectivity in Active-Active mode and multiple ports keep remote locations online with almost 100% uptime, with Bandwidth Management and Multilink Auto Failover.","summary":{"wanPorts":"2*","lanPorts":"3*","portSpeed":"Gigabit (10/100/1000 Mbps)","simSlots":2,"simMode":"Active to Active","wifi":"2T2R (802.11 b/g/n)","usbPorts":"1","users":"~25","sslTunnels":20,"ipsecTunnels":10,"greTunnels":5,"dimensions":"24 × 16 × 3 cm"},"specs":[["Bandwidth Aggregation","Yes"],["Sim Usage Mode","Active to Active"],["Load Balancing and Failover","Yes"],["Policy Routing","Yes"],["No. Of Users","~25"],["SIM Slot","2"],["WAN Ports","2*"],["LAN Ports","3*"],["QoS Support","Yes"],["WiFi Radio","2T2R"],["USB Port","1 (For USB 3G/4G Dongle)"],["SSL VPN","20"],["IPSec VPN","10"],["GRE Tunnel","5"],["DNS & DHCP","Yes"],["Dimensions (cm)","24 x 16 x 3"]],"features":["Dual Sim Connectivity with Active - Active Mode","Gigabit interface for higher speeds"]},
		{"id":"ace-advanced-pro-q","name":"ACE Advanced Pro-Q","series":"ACE SD-WAN Router · Quad-SIM All Active","datasheet":"ACE_Advanced Pro-Q.pdf","image":"ace-advanced-pro-q.png","size":[120,82],"about":"ACE Advanced Pro-Q is the most powerful ACE variant with four SIMs in all-active mode and multiple ports, keeping even remote locations with uncertain connectivity online with almost 100% uptime through Bandwidth Management and Multilink Auto Failover.","summary":{"wanPorts":"2","lanPorts":"3","portSpeed":"10/100 Mbps","simSlots":4,"simMode":"4 SIM All Active","wifi":"2T2R (802.11 b/g/n)","usbPorts":"1","users":"~25","sslTunnels":5,"ipsecTunnels":10,"greTunnels":5,"dimensions":"150 × 100 × 35 mm"},"specs":[["Bandwidth Aggregation","Yes"],["Sim Usage Mode","Active to Active"],["Load Balancing and Failover","Yes"],["Policy Routing","Yes"],["No. Of Users","~25"],["SIM Slot","4"],["WAN Ports","2"],["LAN Ports","3"],["QoS Support","Yes"],["WiFi Radio","2T2R"],["USB Port","1"],["SSL VPN","5"],["IPSec VPN","10"],["GRE Tunnel","5"],["DNS & DHCP","Yes"],["Dimensions (mm)","150 x 100 x 35"]],"features":["4 SIM Connectivity in all Active mode"]},
	];

	function toAceItem(row) {
		const s = row.summary;
		const sim = s.simSlots > 1 ? s.simSlots + ' × SIM · ' + s.simMode : s.simSlots === 1 ? '1 × 4G SIM' : s.simMode || 'USB 3G/4G';
		const outdoor = /\(OD\)/.test(row.name);

		return {
			id: row.id,
			kind: 'product',
			family: 'anexgate-ace',
			category: 'anexgate-ace',
			name: row.name,
			label: row.name,
			model: row.name.replace(/^ACE\s+/, ''),
			series: row.series,
			role: row.series.split(' · ')[1] || 'Branch Gateway',
			datasheet: row.datasheet,
			image: PRODUCT_IMG + row.image,
			size: { w: row.size[0], h: row.size[1] },
			summary: row.about,
			highlights: [
				['Users', s.users || 'Branch'],
				['SIM / 4G', sim],
				['Ports', (s.wanPorts || '2') + ' WAN · ' + (s.lanPorts || '3') + ' LAN'],
				['VPN tunnels', (s.sslTunnels || '-') + ' SSL · ' + (s.ipsecTunnels || '-') + ' IPSec'],
			],
			specs: [['Series', row.series]].concat(row.specs),
			features: row.features,
			useCases: outdoor
				? ['ATMs, kiosks, EV chargers and poles (outdoor enclosure)', 'Remote sites with weak cellular coverage']
				: ['Branch offices, stores and kitchens', 'CCTV / POS connectivity with 4G failover'],
			bestPractices: outdoor
				? ['Use the outdoor (OD) unit for ATMs, EV chargers and pole mounts; seal cable glands and earth the enclosure.'].concat(ACE_BEST_PRACTICES)
				: ACE_BEST_PRACTICES,
			tags: ['anexgate', 'ace', 'sd-wan', 'sdwan', 'router', '4g', 'lte', 'sim', 'branch', 'failover', row.name, row.id].join(' '),
			sizing: {
				users: parseInt(String(s.users || '').replace(/[^0-9]/g, ''), 10) || 0,
				simSlots: s.simSlots || 0,
				activeActive: /active to active|all active/i.test(s.simMode || '') || /Active-Active|All Active/.test(row.series),
				gigabit: /gigabit/i.test(row.name) || /1000/.test(s.portSpeed || ''),
				outdoor,
				wifi: Boolean(s.wifi),
			},
		};
	}

	// ----------------------------------------------------------- cloud services

	const CLOUD_SERVICES = [
		{
			id: 'anex-nms',
			name: 'AnexHUB + AnexSHIELD NMS Console',
			label: 'AnexHUB · AnexSHIELD\nNMS Console',
			image: CLOUD_IMG + 'anex-nms.svg',
			size: { w: 170, h: 100 },
			series: 'Cloud NMS · Central monitoring & security',
			datasheet: "AnexGATE's Tailored Network Security Solutions for Specs Markers.pdf",
			summary: 'Centralized network monitoring and security for multi-branch networks: AnexHUB collects data from every branch device into one console while AnexSHIELD provides real-time threat detection, web filtering and policy enforcement.',
			highlights: [['Branches', 'Unlimited'], ['Deployment', 'Zero-touch'], ['Policies', 'Central'], ['Links', 'Console links']],
			features: ['Real-time device health, bandwidth and traffic', 'Zero-touch deployment and central configuration', 'Threat detection and web filtering (AnexSHIELD)', 'Unified bandwidth / access policies for all branches'],
			bestPractices: [
				'Connect every branch router to the console over an encrypted console link (outbound only - no inbound ports at branches).',
				'Group branches by region/role and push policies from templates instead of editing devices one by one.',
				'Configure alerts for WAN failover, link down and high utilisation so issues are fixed before users notice.',
				'Restrict console access with role-based accounts and keep an audit trail of configuration changes.',
			],
		},
		{
			id: 'anexhub',
			name: 'AnexHUB',
			label: 'AnexHUB\nCentral NMS',
			image: CLOUD_IMG + 'anexhub.svg',
			size: { w: 150, h: 92 },
			series: 'Cloud NMS · Centralized monitoring & management',
			datasheet: "AnexGATE's Tailored Network Security Solutions for Specs Markers.pdf",
			summary: 'AnexHUB is the centralized console that collects data from all branch devices and provides a unified management interface: monitor device health, bandwidth usage and traffic in real time from HO, with zero-touch deployment and centralized configuration.',
			highlights: [['Scope', 'All branches'], ['Deployment', 'Zero-touch'], ['Monitoring', 'Real-time'], ['Policies', 'Unified']],
			features: ['Comprehensive network visibility', 'Unified policies for bandwidth, web filtering and access control', 'Real-time branch health dashboard', 'Proven at 1,743 branches (Asirvad Finance)'],
			bestPractices: [
				'Onboard devices with zero-touch provisioning and name them by site code for quick search.',
				'Create policy templates per branch type (office, ATM, store) and apply them consistently.',
				'Review bandwidth and failover reports weekly to plan ISP upgrades.',
			],
		},
		{
			id: 'anexshield',
			name: 'AnexSHIELD',
			label: 'AnexSHIELD\nThreat protection',
			image: CLOUD_IMG + 'anexshield.svg',
			size: { w: 150, h: 92 },
			series: 'Cloud security · Web filtering & threat detection',
			datasheet: 'Asirvad One pager Case Study.pdf',
			summary: 'AnexSHIELD provides advanced threat detection and real-time mitigation across the enterprise network: granular web filtering, monitoring of incoming and outgoing traffic, and consistent security policies across all branches.',
			highlights: [['Filtering', 'Granular web'], ['Threats', 'Real-time'], ['Compliance', 'RBI-ready'], ['Scope', 'All branches']],
			features: ['Web filtering and threat detection', 'Phishing and malicious-site blocking', 'Consistent policy enforcement across branches', 'Compliance management'],
			bestPractices: [
				'Start with a strict category policy (malware, phishing, proxies blocked) and allow-list business domains.',
				'Apply the same policy set to every branch to avoid security blind spots.',
				'Review blocked-threat reports and tune policies monthly.',
			],
		},
		{
			id: 'anexspot',
			name: 'AnexSPOT Cloud Hotspot',
			label: 'AnexSPOT\nCloud Wi-Fi',
			image: CLOUD_IMG + 'anexspot.svg',
			size: { w: 150, h: 92 },
			series: 'Cloud Wi-Fi · Secure hotspot & AAA',
			datasheet: 'AnexSPOT - SECURE CLOUD HOTSPOT SOLUTION.pdf',
			summary: 'AnexSPOT is a secure, cloud-managed hotspot: customers log in with mobile OTP, Google SSO, vouchers or MAC-based login (with optional 2FA) on a branded landing page, while the business captures customer data, runs campaigns and monitors usage.',
			highlights: [['Login', 'OTP · SSO · Voucher'], ['Portal', 'Branded'], ['Security', 'Malware blocking'], ['Insights', 'Real-time']],
			features: ['Flexible login: OTP, Google SSO, voucher, MAC + 2FA', 'Branded captive portal with ads and video campaigns', 'Surveys, reviews and VIP access', 'Malware, proxy and VPN blocking', 'ERP integration and analytics'],
			useCases: ['Retail stores and malls', 'Cafés, restaurants and hotels', 'Airports, railway stations, hospitals and campuses'],
			bestPractices: [
				'Run guest Wi-Fi on a dedicated SSID/VLAN with client isolation; never bridge it to POS or staff networks.',
				'Use OTP or SSO login so every session is tied to a verified identity (IT Act log retention).',
				'Set per-user bandwidth and session limits; block proxy/VPN apps on the guest network.',
				'Collect consent on the landing page before using customer data for campaigns.',
			],
		},
		{
			id: 'anexconnect',
			name: 'AnexConnect',
			label: 'AnexConnect\nCloud management',
			image: CLOUD_IMG + 'anexconnect.svg',
			size: { w: 150, h: 92 },
			series: 'Cloud NMS · Router fleet management',
			datasheet: 'AnexConnect Intro.pdf',
			summary: 'AnexConnect is the cloud platform to manage your router fleet from anywhere, as if you were in front of it: create an account at connect.anexgate.com, add devices with their license keys, verify them and manage them remotely.',
			highlights: [['Portal', 'connect.anexgate.com'], ['Onboarding', 'License key'], ['Access', 'Anywhere'], ['Devices', 'ACE fleet']],
			features: ['Remote management of ACE routers', 'Fleet dashboard with device status', 'Device onboarding by license key', 'SMS commands from trusted numbers (ACE Classic Plus Gigabit)'],
			bestPractices: [
				'Add every router by license key during staging so it is visible before it ships to site.',
				'Use separate operator accounts and remove access for staff who leave.',
				'Monitor SIM/WAN status from the dashboard and act on failover alerts.',
			],
		},
		{
			id: 'anex-cloud',
			name: 'Anex Cloud',
			label: 'Anex Cloud',
			image: CLOUD_IMG + 'anex-cloud.svg',
			size: { w: 150, h: 92 },
			series: 'AnexGATE cloud · Hosted authentication & services',
			datasheet: 'AnexSPOT - SECURE CLOUD HOTSPOT SOLUTION.pdf',
			summary: 'The AnexGATE cloud hosts AnexSPOT user authentication, AnexConnect and AnexHUB services. Sites reach it over their normal internet links.',
			highlights: [['Hosting', 'AnexGATE'], ['Services', 'SPOT · Connect · HUB'], ['Access', 'Internet'], ['Availability', 'Cloud']],
			features: ['User authentication for AnexSPOT', 'Cloud management endpoints'],
			bestPractices: [
				'Allow outbound HTTPS from every site to the AnexGATE cloud; no inbound ports are required.',
				'Keep two WAN links per site so cloud authentication survives an ISP outage.',
			],
		},
	].map((service) => ({
		kind: 'service',
		family: 'anexgate-cloud',
		category: 'anexgate-cloud',
		highlights: [],
		specs: [],
		useCases: [],
		tags: 'anexgate cloud service nms ' + service.id + ' ' + service.name,
		...service,
	}));

	// ------------------------------------------------------------ registration

	catalog.addItems(USG_MODELS.map(toUsgItem));
	catalog.addItems(ACE_MODELS.map(toAceItem));
	catalog.addItems(CLOUD_SERVICES);
})(typeof window !== 'undefined' ? window : this);
