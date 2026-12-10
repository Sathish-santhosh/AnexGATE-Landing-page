'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import {
  Router as RouterIcon,
  Shield,
  Server,
  Laptop,
  Globe,
  Wifi,
  Cpu,
  Plus,
  Trash2,
  RotateCcw,
  Link2,
  Play,
  Terminal,
  AlertTriangle,
  CheckCircle2,
  Move,
} from 'lucide-react';

export interface SimNode {
  id: string;
  type: 'internet' | 'firewall' | 'router' | 'switch' | 'ap' | 'server' | 'pc';
  label: string;
  ip: string;
  cidr: number;
  gateway: string;
  zone: 'WAN' | 'DMZ' | 'LAN' | 'GUEST' | 'OT';
  x: number;
  y: number;
}

export interface SimLink {
  id: string;
  source: string;
  target: string;
  medium: string;
}

export interface SimTraceResult {
  success: boolean;
  headline: string;
  pathIds: string[];
  hops: string[];
}

const PRESET_HEALTHY_NODES: SimNode[] = [
  { id: 'wan1', type: 'internet', label: 'ISP Fiber + LTE', ip: '203.0.113.1', cidr: 24, gateway: '203.0.113.1', zone: 'WAN', x: 300, y: 36 },
  { id: 'usg1', type: 'firewall', label: 'USG Firewall', ip: '192.168.10.1', cidr: 24, gateway: '203.0.113.1', zone: 'DMZ', x: 300, y: 150 },
  { id: 'sw1', type: 'switch', label: 'Core L2 Switch', ip: '192.168.10.2', cidr: 24, gateway: '192.168.10.1', zone: 'LAN', x: 155, y: 275 },
  { id: 'ace1', type: 'router', label: 'ACE Branch Router', ip: '192.168.20.1', cidr: 24, gateway: '192.168.10.1', zone: 'WAN', x: 455, y: 275 },
  { id: 'pc1', type: 'pc', label: 'Office Workstation', ip: '192.168.10.45', cidr: 24, gateway: '192.168.10.1', zone: 'LAN', x: 65, y: 400 },
  { id: 'srv1', type: 'server', label: 'Internal ERP Server', ip: '192.168.10.20', cidr: 24, gateway: '192.168.10.1', zone: 'LAN', x: 255, y: 400 },
  { id: 'ap1', type: 'ap', label: 'AnexSPOT Guest AP', ip: '172.16.50.10', cidr: 24, gateway: '192.168.10.1', zone: 'GUEST', x: 455, y: 400 },
];

const PRESET_HEALTHY_LINKS: SimLink[] = [
  { id: 'l1', source: 'wan1', target: 'usg1', medium: 'Multi-WAN Fiber/LTE' },
  { id: 'l2', source: 'usg1', target: 'sw1', medium: '1G LAN Trunk' },
  { id: 'l3', source: 'usg1', target: 'ace1', medium: 'IPsec VPN Overlay' },
  { id: 'l4', source: 'sw1', target: 'pc1', medium: 'Cat6 VLAN 10' },
  { id: 'l5', source: 'sw1', target: 'srv1', medium: 'Cat6 Server Port' },
  { id: 'l6', source: 'usg1', target: 'ap1', medium: 'Isolated Guest VLAN' },
];

function ipToInt(ip: string): number | null {
  const m = ip.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return null;
  const o = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
  if (o.some((v) => v < 0 || v > 255)) return null;
  return ((o[0] << 24) | (o[1] << 16) | (o[2] << 8) | o[3]) >>> 0;
}

function sameSubnet(ipA: string, ipB: string, cidr: number): boolean {
  const a = ipToInt(ipA);
  const b = ipToInt(ipB);
  if (a === null || b === null) return false;
  const mask = cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
  return ((a & mask) >>> 0) === ((b & mask) >>> 0);
}

function findShortestPath(nodes: SimNode[], links: SimLink[], srcId: string, dstId: string): string[] | null {
  if (srcId === dstId) return [srcId];
  const adj = new Map<string, string[]>();
  nodes.forEach((n) => adj.set(n.id, []));
  links.forEach((l) => {
    adj.get(l.source)?.push(l.target);
    adj.get(l.target)?.push(l.source);
  });

  const queue: string[][] = [[srcId]];
  const visited = new Set<string>([srcId]);
  while (queue.length > 0) {
    const path = queue.shift()!;
    const last = path[path.length - 1];
    const neighbors = adj.get(last) || [];
    for (const next of neighbors) {
      if (next === dstId) return [...path, next];
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...path, next]);
      }
    }
  }
  return null;
}

export default function TopologySimulator() {
  const [nodes, setNodes] = useState<SimNode[]>(PRESET_HEALTHY_NODES);
  const [links, setLinks] = useState<SimLink[]>(PRESET_HEALTHY_LINKS);
  const [selectedId, setSelectedId] = useState<string>('usg1');
  const [connectMode, setConnectMode] = useState<boolean>(false);
  const [connectStartId, setConnectStartId] = useState<string | null>(null);
  const [sourcePingId, setSourcePingId] = useState<string>('pc1');
  const [destPingId, setDestPingId] = useState<string>('wan1');
  const [traceResult, setTraceResult] = useState<SimTraceResult | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragOffset = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const boardRef = useRef<HTMLDivElement | null>(null);

  const selectedNode = nodes.find((n) => n.id === selectedId) || null;

  const addDevice = (type: SimNode['type']) => {
    const id = `dev_${Date.now().toString().slice(-4)}`;
    const names: Record<SimNode['type'], string> = {
      firewall: 'USG Firewall',
      router: 'ACE SD-WAN',
      switch: 'L2 Switch',
      ap: 'Wi-Fi AP',
      server: 'App Server',
      pc: 'Workstation',
      internet: 'ISP Gateway',
    };
    const newNode: SimNode = {
      id,
      type,
      label: names[type],
      ip: `192.168.10.${Math.floor(Math.random() * 140) + 60}`,
      cidr: 24,
      gateway: '192.168.10.1',
      zone: type === 'internet' ? 'WAN' : type === 'ap' ? 'GUEST' : 'LAN',
      x: 190 + Math.floor(Math.random() * 160),
      y: 170 + Math.floor(Math.random() * 150),
    };
    setNodes((prev) => [...prev, newNode]);
    setSelectedId(id);
    setTraceResult(null);
  };

  const handleNodePointerDown = (e: React.PointerEvent, node: SimNode) => {
    e.stopPropagation();
    if (connectMode) {
      if (!connectStartId) {
        setConnectStartId(node.id);
      } else if (connectStartId !== node.id) {
        const exists = links.some(
          (l) =>
            (l.source === connectStartId && l.target === node.id) ||
            (l.source === node.id && l.target === connectStartId)
        );
        if (!exists) {
          setLinks((prev) => [
            ...prev,
            { id: `l_${Date.now()}`, source: connectStartId, target: node.id, medium: 'Ethernet Link' },
          ]);
        }
        setConnectStartId(null);
        setConnectMode(false);
        setTraceResult(null);
      }
      return;
    }

    setSelectedId(node.id);
    if (!boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    dragOffset.current = {
      dx: e.clientX - rect.left - node.x,
      dy: e.clientY - rect.top - node.y,
    };
    setDraggingId(node.id);
  };

  const handleBoardPointerMove = (e: React.PointerEvent) => {
    if (!draggingId || !boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const nx = Math.max(12, Math.min(rect.width - 156, e.clientX - rect.left - dragOffset.current.dx));
    const ny = Math.max(46, Math.min(rect.height - 78, e.clientY - rect.top - dragOffset.current.dy));
    setNodes((prev) => prev.map((n) => (n.id === draggingId ? { ...n, x: nx, y: ny } : n)));
  };

  const updateSelectedField = (field: 'label' | 'ip' | 'gateway' | 'zone' | 'cidr', value: string) => {
    if (!selectedNode) return;
    setNodes((prev) =>
      prev.map((n) => {
        if (n.id !== selectedNode.id) return n;
        if (field === 'cidr') return { ...n, cidr: Math.min(32, Math.max(8, Number(value) || 24)) };
        if (field === 'zone') return { ...n, zone: value as SimNode['zone'] };
        return { ...n, [field]: value };
      })
    );
    setTraceResult(null);
  };

  const runPacketTest = () => {
    const src = nodes.find((n) => n.id === sourcePingId);
    const dst = nodes.find((n) => n.id === destPingId);
    if (!src || !dst) return;

    const path = findShortestPath(nodes, links, src.id, dst.id);
    if (!path) {
      setTraceResult({
        success: false,
        headline: `Link Failure: No cable/tunnel exists between ${src.label} and ${dst.label}.`,
        pathIds: [],
        hops: ['Enable "Connect Link" mode and click two devices to add an Ethernet or VPN path.'],
      });
      return;
    }

    // Check IP validity
    if (ipToInt(src.ip) === null || ipToInt(dst.ip) === null) {
      setTraceResult({
        success: false,
        headline: 'Configuration Error: Invalid IPv4 syntax detected on source or destination.',
        pathIds: path,
        hops: ['Fix malformed dotted-decimal IP address inside Node Properties.'],
      });
      return;
    }

    // Educational Guest Isolation Check (AnexSPOT)
    if (src.zone === 'GUEST' && (dst.zone === 'LAN' || dst.zone === 'OT')) {
      setTraceResult({
        success: false,
        headline: 'Policy Drop: AnexSPOT Guest Isolation blocked packet toward internal LAN/OT.',
        pathIds: path,
        hops: [
          `1. Packet originates in GUEST zone (${src.ip})`,
          '2. USG / Firewall enforces guest-to-LAN isolation ACL → PACKET DROPPED (Intended Security Behavior)',
        ],
      });
      return;
    }

    // Check cross-subnet gateway requirement
    const isSame = sameSubnet(src.ip, dst.ip, src.cidr);
    const passesL3Device = path.some((id) => {
      const node = nodes.find((n) => n.id === id);
      return node && (node.type === 'router' || node.type === 'firewall');
    });

    if (!isSame) {
      if (!passesL3Device) {
        setTraceResult({
          success: false,
          headline: `Subnet Mismatch: ${src.ip}/${src.cidr} cannot reach ${dst.ip} without a Layer-3 Router or Firewall.`,
          pathIds: path,
          hops: ['Either place both hosts in the same subnet or route the path through USG / ACE Router.'],
        });
        return;
      }
      if (!sameSubnet(src.ip, src.gateway, src.cidr)) {
        setTraceResult({
          success: false,
          headline: `Gateway Unreachable: ${src.label}'s gateway (${src.gateway}) is outside ${src.ip}/${src.cidr}.`,
          pathIds: path,
          hops: ['Update Default Gateway in Node Inspector to match the host subnet (e.g. 192.168.10.1).'],
        });
        return;
      }
    }

    const hops = path.map((id, idx) => {
      const node = nodes.find((n) => n.id === id)!;
      return `Hop ${idx + 1}: ${node.label} (${node.ip}/${node.cidr}) [${node.zone}]`;
    });

    setTraceResult({
      success: true,
      headline: `Echo Reply Success (${path.length - 1} hops): ${src.label} → ${dst.label}`,
      pathIds: path,
      hops,
    });
  };

  const loadBrokenChallenge = () => {
    setNodes([
      ...PRESET_HEALTHY_NODES.slice(0, 4),
      { ...PRESET_HEALTHY_NODES[4], ip: '192.168.99.45', label: 'Broken PC (Wrong IP!)' },
      ...PRESET_HEALTHY_NODES.slice(5),
    ]);
    setLinks(PRESET_HEALTHY_LINKS);
    setSelectedId('pc1');
    setSourcePingId('pc1');
    setDestPingId('wan1');
    setTraceResult(null);
  };

  const getNodeIcon = (type: SimNode['type']) => {
    switch (type) {
      case 'firewall':
        return <Shield className="w-4 h-4 text-[#E11D48]" />;
      case 'router':
        return <RouterIcon className="w-4 h-4 text-[#1E3A8A]" />;
      case 'switch':
        return <Server className="w-4 h-4 text-[#7C3AED]" />;
      case 'internet':
        return <Globe className="w-4 h-4 text-[#1D4ED8]" />;
      case 'ap':
        return <Wifi className="w-4 h-4 text-[#059669]" />;
      case 'server':
        return <Cpu className="w-4 h-4 text-[#1E3A8A]" />;
      default:
        return <Laptop className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <section id="simulator" className="space-y-5 scroll-mt-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-[0.15em] text-[#1E3A8A]">
            Lightweight Browser Educational Simulator
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Interactive Topology Builder, IP Config &amp; Packet Tracer
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Drag devices, wire links, edit IPs/subnets, and diagnose reachability or firewall blocks. (For full
            production architectural diagrams, use <Link href="/draw-map" className="text-[#1E3A8A] font-semibold underline">AnexDRAW Studio</Link>.)
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadBrokenChallenge}
            className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-800 text-xs font-semibold"
          >
            Load Troubleshooting Challenge
          </button>
          <button
            type="button"
            onClick={() => {
              setNodes(PRESET_HEALTHY_NODES);
              setLinks(PRESET_HEALTHY_LINKS);
              setTraceResult(null);
            }}
            className="px-3.5 py-2 rounded-xl glossy-pill text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Topology</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Toolbox */}
        <div className="lg:col-span-3 space-y-4">
          <div className="p-4 rounded-2xl cyber-card space-y-3">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-500 font-bold block">
              Add Devices to Canvas
            </span>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
              {(['firewall', 'router', 'switch', 'ap', 'server', 'pc'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => addDevice(type)}
                  className="p-2.5 rounded-xl glossy-inset hover:border-[#1D4ED8]/60 flex items-center gap-2 text-xs text-slate-800 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5 text-[#1E3A8A] shrink-0" />
                  <span className="capitalize font-semibold">{type === 'ap' ? 'Wi-Fi AP' : type}</span>
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-200/80 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setConnectMode((c) => !c);
                  setConnectStartId(null);
                }}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all ${
                  connectMode
                    ? 'bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] text-white border-[#1D4ED8] glossy-btn-primary'
                    : 'glossy-pill text-slate-800'
                }`}
              >
                <Link2 className="w-4 h-4" />
                <span>{connectMode ? (connectStartId ? 'Click Target Device...' : 'Click Source Device...') : 'Connect Link'}</span>
              </button>

              <button
                type="button"
                disabled={!selectedNode}
                onClick={() => {
                  if (!selectedNode) return;
                  setNodes((prev) => prev.filter((n) => n.id !== selectedNode.id));
                  setLinks((prev) => prev.filter((l) => l.source !== selectedNode.id && l.target !== selectedNode.id));
                  setSelectedId('');
                  setTraceResult(null);
                }}
                className="w-full py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-semibold text-rose-700 disabled:opacity-35 inline-flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Selected Node</span>
              </button>
            </div>
          </div>

          {/* Packet Tracer Controls */}
          <div className="p-4 rounded-2xl cyber-card space-y-3">
            <span className="text-xs font-mono uppercase tracking-wider text-[#059669] font-bold block">
              Packet Path &amp; Ping Test
            </span>
            <div className="space-y-2 text-xs">
              <label className="block text-slate-700 font-medium">
                Source Node
                <select
                  value={sourcePingId}
                  onChange={(e) => setSourcePingId(e.target.value)}
                  className="mt-1 w-full px-2.5 py-2 rounded-lg bg-white border border-slate-300 text-slate-900"
                >
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.label} ({n.ip})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-slate-700 font-medium">
                Destination Node
                <select
                  value={destPingId}
                  onChange={(e) => setDestPingId(e.target.value)}
                  className="mt-1 w-full px-2.5 py-2 rounded-lg bg-white border border-slate-300 text-slate-900"
                >
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.label} ({n.ip})
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={runPacketTest}
                className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#059669] to-[#10B981] hover:brightness-110 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 shadow-md"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Trace Packet &amp; Diagnose</span>
              </button>
            </div>
          </div>
        </div>

        {/* Center Draggable Canvas */}
        <div className="lg:col-span-6 space-y-4">
          <div
            ref={boardRef}
            onPointerMove={handleBoardPointerMove}
            onPointerUp={() => setDraggingId(null)}
            onPointerLeave={() => setDraggingId(null)}
            className="relative h-[500px] sm:h-[540px] rounded-2xl border border-slate-200/90 bg-[#F7FAFF] overflow-hidden select-none touch-none shadow-inner"
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(2,132,199,0.18) 1px, transparent 1px), linear-gradient(to right, rgba(15,23,42,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.035) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          >
            <div className="absolute top-3 left-3 z-20 flex items-center gap-2 px-3 py-1 rounded-full glossy-pill text-xs font-mono text-slate-700">
              <Move className="w-3 h-3 text-[#1E3A8A]" />
              <span>Drag nodes freely · Click to configure</span>
            </div>

            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {links.map((l) => {
                const a = nodes.find((n) => n.id === l.source);
                const b = nodes.find((n) => n.id === l.target);
                if (!a || !b) return null;
                const onTracedPath =
                  traceResult &&
                  traceResult.pathIds.includes(a.id) &&
                  traceResult.pathIds.includes(b.id);
                return (
                  <line
                    key={l.id}
                    x1={a.x + 70}
                    y1={a.y + 30}
                    x2={b.x + 70}
                    y2={b.y + 30}
                    stroke={onTracedPath ? (traceResult.success ? '#059669' : '#E11D48') : '#1E3A8A'}
                    strokeOpacity={onTracedPath ? 0.95 : 0.45}
                    strokeWidth={onTracedPath ? 3 : 1.75}
                    strokeDasharray={onTracedPath ? '6 4' : undefined}
                  />
                );
              })}
            </svg>

            {nodes.map((node) => {
              const selected = node.id === selectedId || node.id === connectStartId;
              return (
                <div
                  key={node.id}
                  onPointerDown={(e) => handleNodePointerDown(e, node)}
                  style={{ left: `${node.x}px`, top: `${node.y}px` }}
                  className={`absolute z-10 w-[144px] p-2.5 rounded-xl border cursor-grab active:cursor-grabbing transition-shadow ${
                    selected
                      ? 'bg-white border-[#1D4ED8] shadow-[0_8px_24px_rgba(10,156,255,0.28)]'
                      : 'bg-white/95 border-slate-200/90 hover:border-[#1D4ED8]/50 shadow-[0_4px_14px_rgba(15,23,42,0.08)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    {getNodeIcon(node.type)}
                    <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-sky-50 text-[#1E3A8A]">
                      {node.zone}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 truncate">{node.label}</div>
                  <div className="text-xs font-mono text-slate-600 truncate">
                    {node.ip}/{node.cidr}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live Diagnostic Result Banner */}
          {traceResult && (
            <div
              className={`p-4 rounded-xl border space-y-2 ${
                traceResult.success
                  ? 'bg-emerald-50/90 border-emerald-300'
                  : 'bg-rose-50/90 border-rose-300'
              }`}
            >
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900">
                {traceResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-[#E11D48] shrink-0" />
                )}
                <span>{traceResult.headline}</span>
              </div>
              <ul className="text-xs font-mono text-slate-700 space-y-1 pl-6 list-disc">
                {traceResult.hops.map((hop) => (
                  <li key={hop}>{hop}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Node Configuration Inspector */}
        <div className="lg:col-span-3 p-5 rounded-2xl cyber-card space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#1E3A8A] font-bold">
            <Terminal className="w-4 h-4" />
            <span>Node Properties</span>
          </div>

          {selectedNode ? (
            <div className="space-y-3 text-xs">
              <label className="block text-slate-700 font-medium">
                Device Name
                <input
                  type="text"
                  value={selectedNode.label}
                  onChange={(e) => updateSelectedField('label', e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900"
                />
              </label>

              <div className="grid grid-cols-3 gap-2">
                <label className="col-span-2 block text-slate-700 font-medium">
                  IPv4 Address
                  <input
                    type="text"
                    value={selectedNode.ip}
                    onChange={(e) => updateSelectedField('ip', e.target.value)}
                    className="mt-1 w-full px-2.5 py-2 rounded-lg bg-white border border-slate-300 font-mono text-slate-900"
                  />
                </label>
                <label className="block text-slate-700 font-medium">
                  CIDR
                  <input
                    type="number"
                    min={8}
                    max={32}
                    value={selectedNode.cidr}
                    onChange={(e) => updateSelectedField('cidr', e.target.value)}
                    className="mt-1 w-full px-2.5 py-2 rounded-lg bg-white border border-slate-300 font-mono text-slate-900"
                  />
                </label>
              </div>

              <label className="block text-slate-700 font-medium">
                Default Gateway
                <input
                  type="text"
                  value={selectedNode.gateway}
                  onChange={(e) => updateSelectedField('gateway', e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-lg bg-white border border-slate-300 font-mono text-slate-900"
                />
              </label>

              <label className="block text-slate-700 font-medium">
                Security Zone
                <select
                  value={selectedNode.zone}
                  onChange={(e) => updateSelectedField('zone', e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900"
                >
                  <option value="LAN">LAN (Trusted)</option>
                  <option value="DMZ">DMZ (Edge)</option>
                  <option value="WAN">WAN (External)</option>
                  <option value="GUEST">GUEST (Isolated)</option>
                  <option value="OT">OT / SCADA</option>
                </select>
              </label>

              <div className="pt-2 border-t border-slate-200/80 text-xs text-slate-500">
                Tip: Try changing Zone to <code className="text-[#1E3A8A] font-semibold">GUEST</code> on a workstation and pinging{' '}
                <code className="text-slate-900 font-semibold">srv1</code>!
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-600">Click any device on the canvas to configure its IP, subnet, gateway, or security zone.</p>
          )}
        </div>
      </div>
    </section>
  );
}
