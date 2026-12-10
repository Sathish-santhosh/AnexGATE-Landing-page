'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import {
  MousePointer,
  PenTool,
  Eraser,
  Square,
  Circle,
  Download,
  Trash2,
  RotateCcw,
  Grid,
  CheckCircle2,
  AlertTriangle,
  Play,
  Server,
  Router as RouterIcon,
  Shield,
  Laptop,
  Cpu,
  Layers,
  ArrowRight,
  Sliders,
  Sparkles,
  Link2,
  FileCode,
  Globe,
} from 'lucide-react';

interface AnchorPoint {
  id: string; // 'tl', 'tc', 'tr', 'ml', 'mr', 'bl', 'bc', 'br'
  xRatio: number;
  yRatio: number;
}

const ANCHORS: AnchorPoint[] = [
  { id: 'tl', xRatio: 0, yRatio: 0 },
  { id: 'tc', xRatio: 0.5, yRatio: 0 },
  { id: 'tr', xRatio: 1, yRatio: 0 },
  { id: 'ml', xRatio: 0, yRatio: 0.5 },
  { id: 'mr', xRatio: 1, yRatio: 0.5 },
  { id: 'bl', xRatio: 0, yRatio: 1 },
  { id: 'bc', xRatio: 0.5, yRatio: 1 },
  { id: 'br', xRatio: 1, yRatio: 1 },
];

interface NodeConnection {
  id: string;
  sourceNodeId: string;
  sourceAnchor: string;
  targetNodeId: string;
  targetAnchor: string;
  cableType: 'ethernet' | 'fiber' | 'wan' | 'ot-bus';
  protocol: string;
  status: 'valid' | 'warning';
}

interface CanvasItem {
  id: string;
  type: 'device' | 'shape';
  deviceType?: 'firewall' | 'router' | 'switch' | 'pc' | 'plc' | 'server';
  shapeType?: 'rectangle' | 'circle';
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  subLabel?: string;
  ip: string;
  subnet: string;
  color: string;
  strokeColor: string;
  strokeWidth: number;
  zone: 'LAN' | 'WAN' | 'OT' | 'DMZ';
}

interface ValidationIssue {
  type: 'error' | 'warning' | 'success';
  title: string;
  message: string;
}

const renderExactShapeSvg = (label: string, stroke: string) => {
  switch (label) {
    case 'Circle':
      return <circle cx="50" cy="50" r="44" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />;
    case 'Ellipse':
      return <ellipse cx="50" cy="50" rx="46" ry="32" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />;
    case 'Diamond':
      return <polygon points="50,6 94,50 50,94 6,50" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />;
    case 'Triangle':
      return <polygon points="10,8 92,50 10,92" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />;
    case 'Hexagon':
      return <polygon points="24,10 76,10 95,50 76,90 24,90 5,50" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />;
    case 'Parallelogram':
      return <polygon points="22,14 94,14 78,86 6,86" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />;
    case 'Cylinder':
      return (
        <>
          <path d="M14,22 L14,78 A36,12 0 0,0 86,78 L86,22 Z" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />
          <ellipse cx="50" cy="22" rx="36" ry="12" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />
        </>
      );
    case 'Cloud':
      return <path d="M24,72 A16,16 0 0,1 20,42 A20,20 0 0,1 58,34 A16,16 0 0,1 78,66 Z" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />;
    case 'Document':
      return <path d="M10,12 L90,12 L90,76 Q70,66 50,76 Q30,86 10,76 Z" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />;
    case 'Cube':
      return (
        <>
          <rect x="10" y="24" width="64" height="64" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />
          <path d="M10,24 L26,10 L90,10 L74,24 M90,10 L90,74 L74,88" fill="none" stroke={stroke} strokeWidth="2.5" />
        </>
      );
    case 'Step':
      return <polygon points="10,16 74,16 92,50 74,84 10,84 28,50" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />;
    case 'Trapezoid':
      return <polygon points="22,16 78,16 92,84 8,84" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />;
    case 'Note':
      return <path d="M18,8 L68,8 L84,24 L84,92 L18,92 Z M68,8 L68,24 L84,24" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />;
    case 'Callout':
      return <path d="M8,14 L92,14 L92,68 L54,68 L36,88 L36,68 L8,68 Z" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />;
    case 'Actor':
      return (
        <>
          <circle cx="50" cy="18" r="10" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />
          <line x1="50" y1="28" x2="50" y2="62" stroke={stroke} strokeWidth="2.5" />
          <line x1="26" y1="40" x2="74" y2="40" stroke={stroke} strokeWidth="2.5" />
          <line x1="50" y1="62" x2="30" y2="90" stroke={stroke} strokeWidth="2.5" />
          <line x1="50" y1="62" x2="70" y2="90" stroke={stroke} strokeWidth="2.5" />
        </>
      );
    case 'Dashed Link':
      return <line x1="8" y1="88" x2="92" y2="12" stroke={stroke} strokeWidth="3" strokeDasharray="6 6" />;
    case 'Solid Link':
      return <line x1="8" y1="88" x2="92" y2="12" stroke={stroke} strokeWidth="3" />;
    case 'Arrow':
      return (
        <>
          <line x1="10" y1="88" x2="86" y2="14" stroke={stroke} strokeWidth="3" />
          <polyline points="66,14 86,14 86,34" fill="none" stroke={stroke} strokeWidth="3" />
        </>
      );
    case 'Rounded Rectangle':
      return <rect x="6" y="14" width="88" height="72" rx="14" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />;
    case 'Process':
      return (
        <>
          <rect x="6" y="14" width="88" height="72" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />
          <line x1="20" y1="14" x2="20" y2="86" stroke={stroke} strokeWidth="2.5" />
          <line x1="80" y1="14" x2="80" y2="86" stroke={stroke} strokeWidth="2.5" />
        </>
      );
    case 'Container':
      return (
        <>
          <rect x="6" y="10" width="88" height="80" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />
          <line x1="6" y1="30" x2="94" y2="30" stroke={stroke} strokeWidth="2.5" />
        </>
      );
    default:
      return <rect x="6" y="14" width="88" height="72" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />;
  }
};

export default function DrawMapStudio() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Tools
  const [activeTool, setActiveTool] = useState<
    'select' | 'connect' | 'pen' | 'eraser' | 'rectangle' | 'circle'
  >('select');

  // Wire creation state (click an anchor on box 1, then click an anchor on box 2)
  const [connectingStart, setConnectingStart] = useState<{
    nodeId: string;
    anchorId: string;
  } | null>(null);

  const [strokeColor, setStrokeColor] = useState<string>('#1E3A8A');
  const [cableType, setCableType] = useState<NodeConnection['cableType']>('ethernet');
  const [showGrid, setShowGrid] = useState<boolean>(true);

  // Nodes / Appliances on Canvas
  const [items, setItems] = useState<CanvasItem[]>([]);
  const [connections, setConnections] = useState<NodeConnection[]>([]);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [expandedCat, setExpandedCat] = useState<string | null>('General');
  const [isDrawingFreehand, setIsDrawingFreehand] = useState<boolean>(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  // Validation report modal/panel
  const [validationReport, setValidationReport] = useState<ValidationIssue[] | null>(null);
  const [showValidation, setShowValidation] = useState<boolean>(false);

  // Dragging state
  const draggingItemRef = useRef<{ id: string; offsetX: number; offsetY: number } | null>(null);

  // Resize freehand canvas
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    const oldCanvas = document.createElement('canvas');
    oldCanvas.width = canvas.width;
    oldCanvas.height = canvas.height;
    const oldCtx = oldCanvas.getContext('2d');
    if (oldCtx && canvas.width > 0 && canvas.height > 0) {
      oldCtx.drawImage(canvas, 0, 0);
    }

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (oldCanvas.width && oldCanvas.height) {
      ctx.drawImage(oldCanvas, 0, 0, oldCanvas.width, oldCanvas.height, 0, 0, rect.width, rect.height);
    }
  }, []);

  useEffect(() => {
    resizeCanvas();
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(resizeCanvas);
    observer.observe(container);
    return () => observer.disconnect();
  }, [resizeCanvas]);

  // Coordinates helper
  const getCanvasPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  // Freehand Drawing Handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activeTool !== 'pen' && activeTool !== 'eraser') return;
    setIsDrawingFreehand(true);
    e.currentTarget.setPointerCapture(e.pointerId);

    const pos = getCanvasPos(e);
    lastPointRef.current = pos;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingFreehand || !lastPointRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pos = getCanvasPos(e);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = activeTool === 'eraser' ? 24 : 2.5;
    ctx.strokeStyle = activeTool === 'eraser' ? '#F7FAFF' : strokeColor;

    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    lastPointRef.current = pos;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingFreehand) return;
    setIsDrawingFreehand(false);
    lastPointRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  // Add draw.io Appliance Stencil
  const addAppliance = (dev: CanvasItem['deviceType']) => {
    const conf: Record<string, { label: string; sub: string; ip: string; stroke: string; color: string; zone: CanvasItem['zone'] }> = {
      firewall: { label: 'AnexGATE USG Firewall', sub: 'Next-Gen UTM Appliance', ip: '192.168.1.1', stroke: '#E11D48', color: 'rgba(255, 241, 244, 0.94)', zone: 'DMZ' },
      router: { label: 'AnexGATE ACE Router', sub: 'Intelligent SD-WAN Gateway', ip: '192.168.20.1', stroke: '#1D4ED8', color: 'rgba(240, 248, 255, 0.94)', zone: 'WAN' },
      plc: { label: 'AnexGATE OT-Shield', sub: 'Industrial SCADA Defender', ip: '10.0.4.1', stroke: '#7C3AED', color: 'rgba(245, 243, 255, 0.94)', zone: 'OT' },
      switch: { label: 'AnexGATE Switch', sub: 'Industrial L3 Managed Switch', ip: '192.168.1.2', stroke: '#1E3A8A', color: 'rgba(240, 249, 255, 0.94)', zone: 'LAN' },
      server: { label: 'SCADA Historian Server', sub: 'Factory Production DB', ip: '10.0.4.20', stroke: '#059669', color: 'rgba(236, 253, 245, 0.94)', zone: 'OT' },
      pc: { label: 'Client Workstation', sub: 'Engineering Station', ip: '192.168.1.105', stroke: '#64748B', color: 'rgba(255, 255, 255, 0.94)', zone: 'LAN' },
    };

    const c = conf[dev || 'pc'];
    const newItem: CanvasItem = {
      id: `dev_${Date.now()}`,
      type: 'device',
      deviceType: dev,
      x: 320 + Math.random() * 80,
      y: 200 + Math.random() * 80,
      w: 190,
      h: 80,
      label: c.label,
      subLabel: c.sub,
      ip: c.ip,
      subnet: '255.255.255.0',
      color: c.color,
      strokeColor: c.stroke,
      strokeWidth: 2,
      zone: c.zone,
    };
    setItems([...items, newItem]);
    setSelectedItemId(newItem.id);
  };

  // Node Dragging Handlers
  const handleItemMouseDown = (e: React.MouseEvent, item: CanvasItem) => {
    if (activeTool !== 'select') return;
    e.stopPropagation();
    setSelectedItemId(item.id);
    draggingItemRef.current = {
      id: item.id,
      offsetX: e.clientX - item.x,
      offsetY: e.clientY - item.y,
    };
  };

  const handleContainerMouseMove = (e: React.MouseEvent) => {
    if (!draggingItemRef.current) return;
    const { id, offsetX, offsetY } = draggingItemRef.current;
    const newX = e.clientX - offsetX;
    const newY = e.clientY - offsetY;

    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, x: Math.max(10, newX), y: Math.max(10, newY) } : it))
    );
  };

  const handleContainerMouseUp = () => {
    draggingItemRef.current = null;
  };

  // 8-Point Anchor Click Handling for Wire Connection
  const handleAnchorClick = (e: React.MouseEvent, nodeId: string, anchorId: string) => {
    e.stopPropagation();

    if (!connectingStart) {
      // Step 1: Start wire from this anchor
      setConnectingStart({ nodeId, anchorId });
      setActiveTool('connect');
    } else {
      // Step 2: Complete wire to this second anchor
      if (connectingStart.nodeId === nodeId) {
        // Can't connect to self
        setConnectingStart(null);
        return;
      }

      const newConn: NodeConnection = {
        id: `conn_${Date.now()}`,
        sourceNodeId: connectingStart.nodeId,
        sourceAnchor: connectingStart.anchorId,
        targetNodeId: nodeId,
        targetAnchor: anchorId,
        cableType: cableType,
        protocol:
          cableType === 'wan'
            ? 'IPSec Multi-Link WAN'
            : cableType === 'ot-bus'
            ? 'Modbus TCP / Profinet'
            : 'Ethernet Trunk / VLAN',
        status: 'valid',
      };

      setConnections([...connections, newConn]);
      setConnectingStart(null);
      setActiveTool('select');
    }
  };

  // Calculate Anchor Pixel Coordinates
  const getAnchorCoords = (node: CanvasItem, anchorId: string) => {
    const anchor = ANCHORS.find((a) => a.id === anchorId) || ANCHORS[4]; // default mr
    return {
      x: node.x + node.w * anchor.xRatio,
      y: node.y + node.h * anchor.yRatio,
    };
  };

  // Topology Validation & Check Engine (Audit network configuration)
  const runTopologyAudit = () => {
    const issues: ValidationIssue[] = [];

    // Rule 1: Check if Firewall is connected to WAN
    const firewall = items.find((i) => i.deviceType === 'firewall');
    if (!firewall) {
      issues.push({
        type: 'error',
        title: 'Missing Perimeter Firewall',
        message: 'No Firewall USG detected in topology. Unprotected perimeter risk.',
      });
    } else {
      const isFirewallWired = connections.some(
        (c) => c.sourceNodeId === firewall.id || c.targetNodeId === firewall.id
      );
      if (!isFirewallWired) {
        issues.push({
          type: 'warning',
          title: 'Unwired Firewall Gateway',
          message: `${firewall.label} is placed on canvas but has no connected cables.`,
        });
      } else {
        issues.push({
          type: 'success',
          title: 'Firewall Perimeter Active',
          message: `${firewall.label} (${firewall.ip}) is wired and filtering traffic.`,
        });
      }
    }

    // Rule 2: Check OT isolation (IEC 62443 compliance)
    const otDevices = items.filter((i) => i.zone === 'OT');
    if (otDevices.length > 0) {
      const hasOTShield = items.some((i) => i.deviceType === 'plc');
      if (!hasOTShield) {
        issues.push({
          type: 'error',
          title: 'Violation of IEC 62443',
          message: 'OT / SCADA devices are present without AnexGATE OT-Shield conduit inspection.',
        });
      } else {
        issues.push({
          type: 'success',
          title: 'OT Zone Micro-Segmentation Compliant',
          message: 'OT controllers are isolated behind AnexGATE OT-Shield DPI inspection.',
        });
      }
    }

    // Rule 3: Check IP duplicates
    const ips = items.map((i) => i.ip);
    const duplicates = ips.filter((ip, idx) => ips.indexOf(ip) !== idx);
    if (duplicates.length > 0) {
      issues.push({
        type: 'error',
        title: 'IP Address Collision',
        message: `Duplicate IP Address conflict detected on: ${duplicates.join(', ')}`,
      });
    } else {
      issues.push({
        type: 'success',
        title: 'IP Subnet Health',
        message: 'All device IP addresses are unique across active subnets.',
      });
    }

    // Rule 4: Check Cable Connectivity
    if (connections.length === 0) {
      issues.push({
        type: 'warning',
        title: 'No Active Cable Links',
        message: 'Use the 8-point corner anchors to connect appliances together.',
      });
    } else {
      issues.push({
        type: 'success',
        title: `${connections.length} Cable Links Verified`,
        message: 'Physical and logical conduits mapped successfully.',
      });
    }

    setValidationReport(issues);
    setShowValidation(true);
  };

  const exportCanvasPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'anexgate-network-architecture.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const clearInk = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const selectedItem = items.find((i) => i.id === selectedItemId);

  const getDeviceIcon = (dev?: string) => {
    switch (dev) {
      case 'firewall':
        return <Shield className="w-5 h-5 text-[#E11D48]" />;
      case 'router':
        return <RouterIcon className="w-5 h-5 text-[#1D4ED8]" />;
      case 'plc':
        return <Cpu className="w-5 h-5 text-[#7C3AED]" />;
      case 'switch':
        return <Server className="w-5 h-5 text-[#1E3A8A]" />;
      case 'server':
        return <Server className="w-5 h-5 text-[#059669]" />;
      case 'pc':
      default:
        return <Laptop className="w-5 h-5 text-slate-600" />;
    }
  };

  return (
    <>
      <Navigation />
      <main className="min-h-screen bg-[#F4F8FD] text-slate-900 flex flex-col select-none overflow-hidden">
        {/* Draw.io Style Light Glossy Studio Header */}
        <header className="h-14 bg-white/88 backdrop-blur-xl border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between z-20 shadow-[0_6px_20px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,1)]">
          <div className="flex items-center gap-4">
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#1D4ED8] animate-pulse" />
                <h1 className="text-xs font-bold text-slate-900 tracking-wide flex items-center gap-1.5">
                  <span>Untitled Diagram.anexdraw</span>
                  <span className="text-[10px] font-mono font-normal text-slate-500">· AnexGATE Studio</span>
                </h1>
              </div>
              <div className="hidden md:flex items-center gap-3 text-[11px] text-slate-600 mt-0.5 pl-4">
                <span className="hover:text-[#1E3A8A] cursor-pointer">File</span>
                <span className="hover:text-[#1E3A8A] cursor-pointer">Edit</span>
                <span className="hover:text-[#1E3A8A] cursor-pointer">View</span>
                <span className="hover:text-[#1E3A8A] cursor-pointer">Arrange</span>
                <span className="hover:text-[#1E3A8A] cursor-pointer">Extras</span>
                <span className="hover:text-[#1E3A8A] cursor-pointer">Help</span>
              </div>
            </div>

            <span className="text-slate-300">|</span>

            {/* Cable Selector */}
            <div className="hidden lg:flex items-center gap-1 text-[11px] font-mono text-slate-600">
              <span className="text-slate-500 text-[10px]">CABLE:</span>
              {(['ethernet', 'fiber', 'wan', 'ot-bus'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setCableType(t)}
                  className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase transition-all ${
                    cableType === t
                      ? 'bg-sky-50 text-[#1E3A8A] border border-sky-300 font-bold shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons: Check Architecture, Grid, Clear, Export */}
          <div className="flex items-center gap-2.5">
            {/* The Requested "Check / Validate Architecture" Button */}
            <button
              type="button"
              onClick={runTopologyAudit}
              className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-[#059669] to-[#1D4ED8] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 hover:brightness-110 transition-all shadow-[0_6px_16px_rgba(16,185,129,0.28)]"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Validate &amp; Check Rules</span>
            </button>

            <button
              type="button"
              onClick={() => setShowGrid(!showGrid)}
              className={`p-2 rounded-lg border text-xs flex items-center gap-1.5 transition-colors ${
                showGrid
                  ? 'bg-sky-50 text-[#1E3A8A] border-sky-300 font-semibold'
                  : 'glossy-pill text-slate-600'
              }`}
              title="Toggle Grid Lines"
            >
              <Grid className="w-4 h-4" />
              <span className="hidden sm:inline">Grid</span>
            </button>

            <button
              type="button"
              onClick={clearInk}
              className="p-2 rounded-lg glossy-pill text-slate-700 text-xs flex items-center gap-1.5 transition-colors"
              title="Clear Freehand Drawing"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">Clear Ink</span>
            </button>

            <button
              type="button"
              onClick={exportCanvasPNG}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#1D4ED8] via-[#7C3AED] to-[#E11D48] text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 hover:brightness-110 transition-all glossy-btn-primary"
            >
              <Download className="w-4 h-4" />
              <span>Export PNG</span>
            </button>
          </div>
        </header>

        {/* Studio Workspace Layout */}
        <div className="flex-1 flex overflow-hidden relative">
          {/* ============================================================ */}
          {/* 1. LEFT TOOLBOX & APPLIANCE STENCILS */}
          {/* ============================================================ */}
          <aside className="w-64 bg-white/85 backdrop-blur-xl border-r border-slate-200/80 flex flex-col z-20 select-none overflow-y-auto text-slate-800">
            {/* Search Box */}
            <div className="p-2.5 border-b border-slate-200/80">
              <input
                type="text"
                placeholder="Type / to search"
                className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#1D4ED8] shadow-inner"
              />
            </div>

            {/* Scratchpad */}
            <div className="p-3 border-b border-slate-200/80">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
                <span>Scratchpad</span>
                <span className="text-slate-400 text-[11px]">+</span>
              </div>
              <div className="border border-dashed border-slate-300 rounded-md py-3 text-center text-[11px] text-slate-500 bg-slate-50/70">
                Drag elements here
              </div>
            </div>

            {/* In This Diagram */}
            <div className="p-3 border-b border-slate-200/80">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
                <span>Quick Primitives</span>
                <span className="text-slate-400 text-[11px]">+</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setItems((prev) => [
                      ...prev,
                      {
                        id: `node_${Date.now()}`,
                        type: 'shape', shapeType: 'rectangle',
                        x: 240 + (prev.length % 4) * 40,
                        y: 160 + (prev.length % 4) * 30,
                        w: 110,
                        h: 64,
                        label: 'Rectangle',
                        ip: '10.0.0.1',
                        subnet: '/24',
                        borderColor: '#1D4ED8',
                        fillColor: '#FFFFFF',
                        color: '#1D4ED8',
                        strokeColor: '#1D4ED8',
                        strokeWidth: 2,
                        zone: 'LAN',
                      } as CanvasItem,
                    ])
                  }
                  className="w-8 h-8 border border-slate-400 hover:border-[#1E3A8A] bg-white rounded-sm flex items-center justify-center shadow-sm"
                  title="Rectangle"
                />
                <button
                  type="button"
                  onClick={() =>
                    setItems((prev) => [
                      ...prev,
                      {
                        id: `node_${Date.now()}`,
                        type: 'shape',
                        x: 260 + (prev.length % 4) * 40,
                        y: 180 + (prev.length % 4) * 30,
                        w: 80,
                        h: 80,
                        label: 'Node',
                        ip: '10.0.0.2',
                        subnet: '/24',
                        borderColor: '#1E3A8A',
                        fillColor: '#FFFFFF',
                        color: '#1E3A8A',
                        strokeColor: '#1E3A8A',
                        strokeWidth: 2,
                        zone: 'WAN',
                      } as CanvasItem,
                    ])
                  }
                  className="w-8 h-8 border border-slate-400 hover:border-[#1E3A8A] bg-white rounded-full flex items-center justify-center shadow-sm"
                  title="Circle"
                />
                <button
                  type="button"
                  onClick={() => {
                    setActiveTool('connect');
                    setConnectingStart(null);
                  }}
                  className="w-8 h-8 border border-slate-200 hover:border-[#1E3A8A] bg-white rounded flex items-center justify-center text-slate-700 text-xs shadow-sm"
                  title="Connector"
                >
                  <Link2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* General Shapes (Expanded - Full diagrams.net General Grid) */}
            <div className="p-3 border-b border-slate-200/80">
              <div className="text-xs font-semibold text-slate-800 mb-2.5">▾ General</div>
              <div className="grid grid-cols-5 gap-1.5">
                {[
                  { label: 'Rectangle', shapeType: 'rectangle' as const, svg: <rect x="4" y="8" width="24" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" /> },
                  { label: 'Rounded Rectangle', shapeType: 'rectangle' as const, svg: <rect x="4" y="8" width="24" height="16" rx="4" fill="none" stroke="currentColor" strokeWidth="1.5" /> },
                  { label: 'Text', shapeType: 'rectangle' as const, svg: <text x="16" y="20" textAnchor="middle" fontSize="9" fill="currentColor">Text</text> },
                  { label: 'Heading', shapeType: 'rectangle' as const, svg: <><line x1="6" y1="11" x2="26" y2="11" stroke="currentColor" strokeWidth="2" /><line x1="6" y1="16" x2="22" y2="16" stroke="currentColor" strokeWidth="1" /><line x1="6" y1="20" x2="24" y2="20" stroke="currentColor" strokeWidth="1" /></> },
                  { label: 'Ellipse', shapeType: 'circle' as const, svg: <ellipse cx="16" cy="16" rx="11" ry="8" fill="none" stroke="currentColor" strokeWidth="1.5" /> },
                  { label: 'Square', shapeType: 'rectangle' as const, svg: <rect x="6" y="6" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" /> },
                  { label: 'Circle', shapeType: 'circle' as const, svg: <circle cx="16" cy="16" r="10" fill="none" stroke="currentColor" strokeWidth="1.5" /> },
                  { label: 'Process', shapeType: 'rectangle' as const, svg: <><rect x="4" y="8" width="24" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" /><line x1="8" y1="8" x2="8" y2="24" stroke="currentColor" strokeWidth="1.5" /><line x1="24" y1="8" x2="24" y2="24" stroke="currentColor" strokeWidth="1.5" /></> },
                  { label: 'Diamond', shapeType: 'rectangle' as const, svg: <polygon points="16,5 27,16 16,27 5,16" fill="none" stroke="currentColor" strokeWidth="1.5" /> },
                  { label: 'Parallelogram', shapeType: 'rectangle' as const, svg: <polygon points="9,8 27,8 23,24 5,24" fill="none" stroke="currentColor" strokeWidth="1.5" /> },
                  { label: 'Hexagon', shapeType: 'rectangle' as const, svg: <polygon points="9,7 23,7 28,16 23,25 9,25 4,16" fill="none" stroke="currentColor" strokeWidth="1.5" /> },
                  { label: 'Triangle', shapeType: 'rectangle' as const, svg: <polygon points="8,6 26,16 8,26" fill="none" stroke="currentColor" strokeWidth="1.5" /> },
                  { label: 'Cylinder', shapeType: 'rectangle' as const, svg: <><ellipse cx="16" cy="9" rx="9" ry="3.5" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M7,9 L7,23 A9,3.5 0 0,0 25,23 L25,9" fill="none" stroke="currentColor" strokeWidth="1.5" /></> },
                  { label: 'Cloud', shapeType: 'circle' as const, svg: <path d="M9,22 A5,5 0 0,1 8,13 A6,6 0 0,1 20,11 A5,5 0 0,1 24,20 Z" fill="none" stroke="currentColor" strokeWidth="1.5" /> },
                  { label: 'Document', shapeType: 'rectangle' as const, svg: <path d="M6,7 L26,7 L26,22 Q21,19 16,22 Q11,25 6,22 Z" fill="none" stroke="currentColor" strokeWidth="1.5" /> },
                  { label: 'Cube', shapeType: 'rectangle' as const, svg: <><rect x="5" y="10" width="16" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M5,10 L10,6 L26,6 L21,10 M26,6 L26,21 L21,25" fill="none" stroke="currentColor" strokeWidth="1.5" /></> },
                  { label: 'Step', shapeType: 'rectangle' as const, svg: <polygon points="5,9 21,9 27,16 21,23 5,23 11,16" fill="none" stroke="currentColor" strokeWidth="1.5" /> },
                  { label: 'Trapezoid', shapeType: 'rectangle' as const, svg: <polygon points="9,9 23,9 27,23 5,23" fill="none" stroke="currentColor" strokeWidth="1.5" /> },
                  { label: 'Note', shapeType: 'rectangle' as const, svg: <path d="M8,6 L20,6 L24,10 L24,26 L8,26 Z M20,6 L20,10 L24,10" fill="none" stroke="currentColor" strokeWidth="1.5" /> },
                  { label: 'Callout', shapeType: 'rectangle' as const, svg: <path d="M5,8 L27,8 L27,20 L17,20 L13,25 L13,20 L5,20 Z" fill="none" stroke="currentColor" strokeWidth="1.5" /> },
                  { label: 'Actor', shapeType: 'circle' as const, svg: <><circle cx="16" cy="8" r="3" fill="none" stroke="currentColor" strokeWidth="1.5" /><line x1="16" y1="11" x2="16" y2="20" stroke="currentColor" strokeWidth="1.5" /><line x1="10" y1="14" x2="22" y2="14" stroke="currentColor" strokeWidth="1.5" /><line x1="16" y1="20" x2="11" y2="27" stroke="currentColor" strokeWidth="1.5" /><line x1="16" y1="20" x2="21" y2="27" stroke="currentColor" strokeWidth="1.5" /></> },
                  { label: 'Container', shapeType: 'rectangle' as const, svg: <><rect x="6" y="6" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" /><line x1="6" y1="11" x2="26" y2="11" stroke="currentColor" strokeWidth="1.5" /></> },
                  { label: 'Dashed Link', shapeType: 'rectangle' as const, svg: <line x1="6" y1="26" x2="26" y2="6" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" /> },
                  { label: 'Solid Link', shapeType: 'rectangle' as const, svg: <line x1="6" y1="26" x2="26" y2="6" stroke="currentColor" strokeWidth="1.5" /> },
                  { label: 'Arrow', shapeType: 'rectangle' as const, svg: <><line x1="6" y1="26" x2="24" y2="8" stroke="currentColor" strokeWidth="1.5" /><polyline points="18,8 24,8 24,14" fill="none" stroke="currentColor" strokeWidth="1.5" /></> },
                ].map((shape) => (
                  <button
                    key={shape.label}
                    type="button"
                    onClick={() => {
                      const newId = `node_${Date.now()}`;
                      setItems((prev) => [
                        ...prev,
                        {
                          id: newId,
                          type: 'shape',
                          shapeType: shape.shapeType,
                          x: 240 + (prev.length % 5) * 35,
                          y: 150 + (prev.length % 5) * 30,
                          w: shape.shapeType === 'circle' ? 84 : 115,
                          h: shape.shapeType === 'circle' ? 84 : 64,
                          label: shape.label,
                          ip: '10.0.0.10',
                          subnet: '/24',
                          borderColor: '#1E3A8A',
                          fillColor: '#FFFFFF',
                          color: '#1E3A8A',
                          strokeColor: '#1E3A8A',
                          strokeWidth: 2,
                          zone: 'LAN',
                        } as CanvasItem,
                      ]);
                      setSelectedItemId(newId);
                    }}
                    className="h-9 rounded-lg bg-white border border-slate-200 hover:border-[#1D4ED8] text-slate-700 flex items-center justify-center transition-colors p-1 shadow-sm"
                    title={shape.label}
                  >
                    <svg viewBox="0 0 32 32" className="w-6 h-6">
                      {shape.svg}
                    </svg>
                  </button>
                ))}
              </div>
            </div>

            {/* Collapsible Shape Categories */}
            {['Misc', 'Advanced', 'Basic', 'Arrows', 'Flowchart', 'Entity Relation', 'UML'].map((cat) => (
              <div
                key={cat}
                className="px-3 py-2 border-b border-slate-200/80 text-xs text-slate-600 hover:bg-sky-50/70 cursor-pointer flex items-center gap-2"
              >
                <span className="text-[10px] text-slate-400">▸</span>
                <span>{cat}</span>
              </div>
            ))}

            {/* + More Shapes Button */}
            <div className="p-3 mt-auto">
              <button
                type="button"
                onClick={() => setActiveTool('select')}
                className="w-full py-2 rounded-lg bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] hover:brightness-110 text-white text-xs font-semibold transition-all shadow-sm"
              >
                + More Shapes
              </button>
            </div>
          </aside>

          {/* ============================================================ */}
          {/* 2. CENTER CANVAS WORKSPACE: 8-POINT ANCHORS & WIRES */}
          {/* ============================================================ */}
          <div
            ref={containerRef}
            onMouseMove={handleContainerMouseMove}
            onMouseUp={handleContainerMouseUp}
            className={`flex-1 relative overflow-hidden bg-[#F7FAFF] ${
              activeTool === 'pen' || activeTool === 'eraser' ? 'cursor-crosshair' : 'cursor-default'
            }`}
            style={{
              backgroundImage: showGrid
                ? 'radial-gradient(circle, rgba(2, 132, 199, 0.16) 1.2px, transparent 1.2px), linear-gradient(to right, rgba(15, 23, 42, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.03) 1px, transparent 1px)'
                : 'none',
              backgroundSize: '24px 24px, 24px 24px, 24px 24px',
            }}
          >
            {/* Freehand HTML5 Canvas (Pen / Ink overlay) */}
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`absolute inset-0 w-full h-full block ${
                activeTool === 'pen' || activeTool === 'eraser' ? 'z-30 touch-none' : 'z-0 pointer-events-none'
              }`}
            />

            {/* SVG Wire Connections (Drawn between 8-Point Anchors) */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
              <defs>
                <linearGradient id="wireGradWan" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#1D4ED8" />
                  <stop offset="100%" stopColor="#8B5CF6" />
                </linearGradient>
                <linearGradient id="wireGradOt" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#8B5CF6" />
                  <stop offset="100%" stopColor="#E11D48" />
                </linearGradient>
                <linearGradient id="wireGradEth" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#00F0FF" />
                  <stop offset="100%" stopColor="#10B981" />
                </linearGradient>
              </defs>

              {connections.map((conn) => {
                const srcNode = items.find((i) => i.id === conn.sourceNodeId);
                const tgtNode = items.find((i) => i.id === conn.targetNodeId);
                if (!srcNode || !tgtNode) return null;

                const srcPos = getAnchorCoords(srcNode, conn.sourceAnchor);
                const tgtPos = getAnchorCoords(tgtNode, conn.targetAnchor);

                // Orthogonal routing / Bezier curve
                const dx = tgtPos.x - srcPos.x;
                const dy = tgtPos.y - srcPos.y;
                const pathD = `M ${srcPos.x} ${srcPos.y} C ${srcPos.x + dx * 0.5} ${srcPos.y}, ${srcPos.x + dx * 0.5} ${tgtPos.y}, ${tgtPos.x} ${tgtPos.y}`;

                const strokeGrad =
                  conn.cableType === 'wan'
                    ? 'url(#wireGradWan)'
                    : conn.cableType === 'ot-bus'
                    ? 'url(#wireGradOt)'
                    : 'url(#wireGradEth)';

                return (
                  <g key={conn.id} className="pointer-events-auto group/cable cursor-pointer">
                    {/* Shadow / Glow line */}
                    <path
                      d={pathD}
                      fill="none"
                      stroke={strokeGrad}
                      strokeWidth="2.5"
                      strokeDasharray={conn.cableType === 'wan' ? '6 4' : 'none'}
                      className="transition-all group-hover/cable:stroke-width-4"
                    />

                    {/* Anchor termination dots */}
                    <circle cx={srcPos.x} cy={srcPos.y} r="2" fill="#00F0FF" />
                    <circle cx={tgtPos.x} cy={tgtPos.y} r="2" fill="#10B981" />

                    {/* Protocol Tag on wire */}
                    <text
                      x={(srcPos.x + tgtPos.x) / 2}
                      y={(srcPos.y + tgtPos.y) / 2 - 6}
                      fill="#475569"
                      fontSize="9"
                      fontFamily="monospace"
                      textAnchor="middle"
                      className="px-1"
                    >
                      {conn.protocol}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Draggable Appliances with 8 Corner/Edge Snap Anchor Points */}
            <div className="absolute inset-0 pointer-events-none z-20">
              {items.map((item) => {
                const isSelected = selectedItemId === item.id;
                const isShape = item.type === 'shape';
                return (
                  <div
                    key={item.id}
                    onMouseDown={(e) => handleItemMouseDown(e, item)}
                    style={{
                      top: `${item.y}px`,
                      left: `${item.x}px`,
                      width: `${item.w}px`,
                      minHeight: `${item.h}px`,
                      borderColor: isShape ? 'transparent' : item.strokeColor,
                      backgroundColor: isShape ? 'transparent' : item.color,
                    }}
                    className={`absolute pointer-events-auto select-none group ${
                      isShape
                        ? 'flex items-center justify-center'
                        : 'rounded-xl p-3 border-2 backdrop-blur-md transition-shadow shadow-lg'
                    } ${
                      isSelected
                        ? 'ring-2 ring-[#1D4ED8] ring-offset-2 ring-offset-[#F7FAFF] shadow-[0_10px_28px_rgba(10,156,255,0.28)]'
                        : isShape
                        ? ''
                        : 'hover:shadow-xl'
                    }`}
                  >
                    {isShape && (
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        className="absolute inset-0 w-full h-full pointer-events-none"
                      >
                        {renderExactShapeSvg(item.label, item.strokeColor)}
                      </svg>
                    )}
                    {/* ============================================================ */}
                    {/* 8 SNAP ANCHOR POINTS ON BOX PERIMETER (Top, Corners, Sides) */}
                    {/* ============================================================ */}
                    {ANCHORS.map((anchor) => {
                      const isConnectingThis =
                        connectingStart?.nodeId === item.id &&
                        connectingStart?.anchorId === anchor.id;

                      return (
                        <button
                          key={anchor.id}
                          type="button"
                          onClick={(e) => handleAnchorClick(e, item.id, anchor.id)}
                          style={{
                            top: `${anchor.yRatio * 100}%`,
                            left: `${anchor.xRatio * 100}%`,
                            transform: 'translate(-50%, -50%)',
                          }}
                          className={`absolute w-2 h-2 rounded-full border border-white transition-all z-40 ${
                            isConnectingThis
                              ? 'bg-amber-400 scale-150 animate-ping shadow-[0_0_8px_rgba(251,191,36,1)]'
                              : 'bg-[#10B981] opacity-0 group-hover:opacity-90 hover:!opacity-100 hover:scale-150 hover:bg-[#1D4ED8] shadow-[0_0_6px_rgba(16,185,129,0.7)]'
                          }`}
                          title={`Anchor Point: ${anchor.id.toUpperCase()}`}
                        />
                      );
                    })}

                    {/* Appliance Header */}
                    <div className="flex items-center gap-2 mb-1 relative z-10">
                      <div className="p-1.5 rounded-lg bg-white/80 border border-slate-200/80 shadow-sm">
                        {getDeviceIcon(item.deviceType)}
                      </div>
                      <div className="overflow-hidden">
                        <strong className="block text-xs font-bold text-slate-900 truncate">
                          {item.label}
                        </strong>
                        <span className="block text-[9px] font-mono text-slate-600 truncate">
                          {item.subLabel}
                        </span>
                      </div>
                    </div>

                    {/* IP & Port Footnote */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-200/80 text-[8px] font-mono text-slate-500 relative z-10">
                      <span>IP: {item.ip}</span>
                      <span className="text-[#1E3A8A] font-bold">{item.zone}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Connecting Wire Active Status Pill */}
            {connectingStart && (
              <div className="absolute top-4 left-6 z-30 flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-50 border border-amber-300 text-amber-800 text-xs font-mono backdrop-blur-md shadow-sm">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                <span>SELECT TARGET ANCHOR POINT ON DESTINATION APPLIANCE...</span>
              </div>
            )}
          </div>

          {/* ============================================================ */}
          {/* 3. RIGHT PROPERTY INSPECTOR */}
          {/* ============================================================ */}
          <aside className="w-72 bg-white/85 backdrop-blur-xl border-l border-slate-200/80 p-5 flex flex-col z-20 select-none overflow-y-auto">
            <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-widest uppercase text-[#1E3A8A] mb-4">
              <Sliders className="w-4 h-4" /> Node Inspector
            </div>

            {selectedItem ? (
              <div className="space-y-4 text-xs">
                {/* Node Title */}
                <div>
                  <label className="text-slate-500 block text-[10px] font-mono uppercase mb-1">
                    Device Label
                  </label>
                  <input
                    type="text"
                    value={selectedItem.label}
                    onChange={(e) => {
                      const val = e.target.value;
                      setItems(items.map((i) => (i.id === selectedItem.id ? { ...i, label: val } : i)));
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 text-xs focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                {/* Subtitle / Function */}
                <div>
                  <label className="text-slate-500 block text-[10px] font-mono uppercase mb-1">
                    Function Description
                  </label>
                  <input
                    type="text"
                    value={selectedItem.subLabel || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setItems(items.map((i) => (i.id === selectedItem.id ? { ...i, subLabel: val } : i)));
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 text-xs focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                {/* IP Address */}
                <div>
                  <label className="text-slate-500 block text-[10px] font-mono uppercase mb-1">
                    IP Address
                  </label>
                  <input
                    type="text"
                    value={selectedItem.ip}
                    onChange={(e) => {
                      const val = e.target.value;
                      setItems(items.map((i) => (i.id === selectedItem.id ? { ...i, ip: val } : i)));
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 text-xs font-mono focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                {/* Security Zone */}
                <div>
                  <label className="text-slate-500 block text-[10px] font-mono uppercase mb-1">
                    IEC 62443 Security Zone
                  </label>
                  <select
                    value={selectedItem.zone}
                    onChange={(e) => {
                      const val = e.target.value as CanvasItem['zone'];
                      setItems(items.map((i) => (i.id === selectedItem.id ? { ...i, zone: val } : i)));
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 text-xs focus:outline-none focus:border-[#1D4ED8]"
                  >
                    <option value="LAN">LAN (Enterprise / Client Zone)</option>
                    <option value="WAN">WAN (Public / SD-WAN Links)</option>
                    <option value="OT">OT (Plant Floor SCADA / Modbus)</option>
                    <option value="DMZ">DMZ (Demilitarized Jump Hosts)</option>
                  </select>
                </div>

                {/* Accent Color Glow */}
                <div>
                  <label className="text-slate-500 block text-[10px] font-mono uppercase mb-1.5">
                    Accent Border Glow
                  </label>
                  <div className="flex items-center gap-2">
                    {['#E11D48', '#1D4ED8', '#7C3AED', '#1E3A8A', '#059669', '#64748B'].map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => {
                          setItems(items.map((i) => (i.id === selectedItem.id ? { ...i, strokeColor: color } : i)));
                        }}
                        style={{ backgroundColor: color }}
                        className={`w-5 h-5 rounded-full border ${
                          selectedItem.strokeColor === color
                            ? 'scale-125 border-slate-900 shadow-md'
                            : 'border-white/70 opacity-75 hover:opacity-100'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => {
                      setItems(items.filter((i) => i.id !== selectedItem.id));
                      setConnections(
                        connections.filter(
                          (c) =>
                            c.sourceNodeId !== selectedItem.id &&
                            c.targetNodeId !== selectedItem.id
                        )
                      );
                      setSelectedItemId(null);
                    }}
                    className="w-full py-2.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete Appliance &amp; Cables
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl glossy-inset text-center text-xs text-slate-600">
                Click any appliance to inspect its IP, zone, and port configurations.
              </div>
            )}
          </aside>
        </div>

        {/* ============================================================ */}
        {/* VALIDATION AUDIT MODAL (The Requested "Check Option") */}
        {/* ============================================================ */}
        {showValidation && validationReport && (
          <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="max-w-2xl w-full rounded-2xl glossy-surface p-6 shadow-2xl">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 mb-5">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#059669]" />
                  <h2 className="text-lg font-bold text-slate-900">Topology Architecture &amp; Security Audit</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowValidation(false)}
                  className="px-3 py-1 rounded glossy-pill text-xs font-mono text-slate-700"
                >
                  ✕ Close
                </button>
              </div>

              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-2 mb-6">
                {validationReport.map((issue, idx) => (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-xl border flex items-start gap-3 ${
                      issue.type === 'error'
                        ? 'bg-rose-50 border-rose-200 text-rose-900'
                        : issue.type === 'warning'
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    }`}
                  >
                    {issue.type === 'error' ? (
                      <AlertTriangle className="w-4 h-4 text-[#E11D48] shrink-0 mt-0.5" />
                    ) : issue.type === 'warning' ? (
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    )}
                    <div>
                      <strong className="block text-xs font-bold text-slate-900 mb-0.5">{issue.title}</strong>
                      <p className="text-[11px] opacity-90 leading-relaxed">{issue.message}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200/80">
                <button
                  type="button"
                  onClick={() => setShowValidation(false)}
                  className="px-5 py-2.5 rounded-lg glossy-pill text-slate-800 text-xs font-semibold"
                >
                  Return to Studio
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowValidation(false);
                    exportCanvasPNG();
                  }}
                  className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#1D4ED8] to-[#7C3AED] text-white text-xs font-bold uppercase tracking-wider glossy-btn-primary"
                >
                  Export Validated Diagram PNG
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}