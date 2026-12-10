'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

interface NodeData {
  id: string;
  name: string;
  tag: string;
  slug: string;
  colorType: 'blue' | 'purple' | 'red' | 'cyan';
  top: string;
  left?: string;
  right?: string;
  bottom?: string;
  cx: number;
  cy: number;
}

const NODES: NodeData[] = [
  { id: 'n1', name: 'USG Firewall', tag: 'PERIMETER SECURITY', slug: 'usg', colorType: 'red', top: '4%', left: '34%', cx: 250, cy: 45 },
  { id: 'n2', name: 'WiFi-access', tag: 'SECURE CONNECTIVITY', slug: 'wifi-access', colorType: 'blue', top: '18%', right: '1%', cx: 410, cy: 110 },
  { id: 'n3', name: 'Carbon', tag: 'DEVICE VISIBILITY', slug: 'carbon', colorType: 'purple', top: '44%', right: '-6%', cx: 445, cy: 235 },
  { id: 'n4', name: 'Switch', tag: 'NETWORK FABRIC', slug: 'switch', colorType: 'cyan', top: 'auto', bottom: '18%', right: '2%', cx: 405, cy: 365 },
  { id: 'n5', name: 'SIEM · NEXUS', tag: 'DETECT & RESPOND', slug: 'nexus', colorType: 'blue', top: 'auto', bottom: '2%', left: '34%', cx: 250, cy: 435 },
  { id: 'n6', name: 'OT-Shield', tag: 'INDUSTRIAL DEFENSE', slug: 'ot-security', colorType: 'red', top: 'auto', bottom: '18%', left: '0%', cx: 95, cy: 365 },
  { id: 'n7', name: 'ACE · SD-WAN', tag: 'EDGE CONNECTIVITY', slug: 'ace-sdwan', colorType: 'purple', top: '44%', left: '-8%', cx: 55, cy: 235 },
  { id: 'n8', name: 'Cloud · Sites', tag: 'ONE VIEW, EVERYWHERE', slug: 'nexus', colorType: 'cyan', top: '18%', left: '0%', cx: 95, cy: 110 },
];

export default function InteractiveDiagram() {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [processingIndex, setProcessingIndex] = useState<number>(0);

  useEffect(() => {
    if (hoveredNode !== null) return;
    const timer = setInterval(() => {
      setProcessingIndex((prev) => (prev + 1) % NODES.length);
    }, 1400);
    return () => clearInterval(timer);
  }, [hoveredNode]);

  const activeNode = hoveredNode ?? NODES[processingIndex].id;

  const getStrokeColor = (type: string) => {
    switch (type) {
      case 'red': return '#E11D48';
      case 'purple': return '#8B5CF6';
      case 'cyan': return '#00F0FF';
      default: return '#1D4ED8';
    }
  };

  const getColorClasses = (type: string, isActive: boolean) => {
    switch (type) {
      case 'red':
        return isActive
          ? 'border-[#E11D48] bg-[#1a0c14] text-white shadow-[0_0_25px_rgba(225,29,72,0.5)] scale-110'
          : 'border-[#E11D48]/40 hover:border-[#E11D48] hover:shadow-[0_0_15px_rgba(225,29,72,0.3)] bg-[#0d0910]';
      case 'purple':
        return isActive
          ? 'border-[#8B5CF6] bg-[#140c20] text-white shadow-[0_0_25px_rgba(139,92,246,0.5)] scale-110'
          : 'border-[#8B5CF6]/40 hover:border-[#8B5CF6] hover:shadow-[0_0_15px_rgba(139,92,246,0.3)] bg-[#0a0814]';
      case 'cyan':
        return isActive
          ? 'border-[#00F0FF] bg-[#071922] text-white shadow-[0_0_25px_rgba(0,240,255,0.5)] scale-110'
          : 'border-[#00F0FF]/40 hover:border-[#00F0FF] hover:shadow-[0_0_15px_rgba(0,240,255,0.3)] bg-[#050f16]';
      case 'blue':
      default:
        return isActive
          ? 'border-[#1D4ED8] bg-[#081524] text-white shadow-[0_0_25px_rgba(10,156,255,0.5)] scale-110'
          : 'border-[#1D4ED8]/40 hover:border-[#1D4ED8] hover:shadow-[0_0_15px_rgba(10,156,255,0.3)] bg-[#060c18]';
    }
  };

  const getDotColor = (type: string) => {
    switch (type) {
      case 'red': return 'bg-[#E11D48]';
      case 'purple': return 'bg-[#8B5CF6]';
      case 'cyan': return 'bg-[#00F0FF]';
      default: return 'bg-[#1D4ED8]';
    }
  };

  return (
    <div className="relative w-full h-[430px] md:h-[480px] flex items-center justify-center select-none overflow-visible">
      {/* Background Multi-Glow Orbs */}
      <div className="absolute w-[360px] md:w-[420px] h-[360px] md:h-[420px] rounded-full border border-white/5 pointer-events-none" />
      <div className="absolute w-[300px] md:w-[350px] h-[300px] md:h-[350px] rounded-full border border-dashed border-[#8B5CF6]/20 pointer-events-none animate-[spin_80s_linear_infinite]" />
      <div className="absolute w-[220px] md:w-[260px] h-[220px] md:h-[260px] rounded-full border border-dotted border-[#1D4ED8]/25 pointer-events-none animate-[spin_50s_linear_infinite_reverse]" />

      {/* Dotted SVG Connectors from Center Circle to Each Node */}
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full z-0"
        viewBox="0 0 500 480"
        preserveAspectRatio="xMidYMid meet"
      >
        {NODES.map((node) => {
          const isActive = activeNode === node.id;
          const color = getStrokeColor(node.colorType);
          const pathD = `M 250 240 L ${node.cx} ${node.cy}`;
          return (
            <g key={`line-${node.id}`}>
              <path
                d={pathD}
                fill="none"
                stroke={isActive ? color : 'rgba(255,255,255,0.18)'}
                strokeWidth={isActive ? 2.5 : 1.5}
                strokeDasharray="4 5"
                className="transition-all duration-300"
              />
              {isActive && (
                <circle r="4.5" fill={color}>
                  <animateMotion dur="1.1s" repeatCount="indefinite" path={pathD} />
                </circle>
              )}
            </g>
          );
        })}
      </svg>

      {/* Central Hub with Tricolor Radial Glow */}
      <div className="relative z-10 w-32 h-32 rounded-full p-[2px] bg-gradient-to-br from-[#1D4ED8] via-[#8B5CF6] to-[#E11D48] shadow-[0_0_60px_rgba(139,92,246,0.35)] transition-transform duration-300 hover:scale-105">
        <div className="w-full h-full rounded-full bg-[#070B14] flex flex-col items-center justify-center text-center p-2">
          <span className="font-extrabold text-xs tracking-wider text-white">ANEXGATE</span>
          <span className="text-[8px] font-mono tracking-widest text-[#00F0FF] mt-1">UNIFIED FABRIC</span>
          <span className="text-[7px] text-[#8B5CF6] font-mono mt-0.5">EST. 2004</span>
        </div>
      </div>

      {/* Connected Nodes */}
      {NODES.map((node) => {
        const isActive = activeNode === node.id;
        return (
          <Link
            key={node.id}
            href={`/products/${node.slug}`}
            onMouseEnter={() => setHoveredNode(node.id)}
            onMouseLeave={() => setHoveredNode(null)}
            style={{
              top: node.top,
              left: node.left,
              right: node.right,
              bottom: node.bottom,
            }}
            className={`absolute z-20 px-3.5 py-2.5 rounded-lg border transition-all duration-300 cursor-pointer shadow-lg backdrop-blur-md group ${getColorClasses(
              node.colorType,
              isActive
            )}`}
          >
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${getDotColor(node.colorType)} ${isActive ? 'animate-ping' : ''}`} />
              <span className="text-xs font-bold text-white whitespace-nowrap">{node.name}</span>
            </div>
            <span className="block text-[8px] font-mono text-slate-400 group-hover:text-white transition-colors mt-0.5 whitespace-nowrap">
              {node.tag}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
