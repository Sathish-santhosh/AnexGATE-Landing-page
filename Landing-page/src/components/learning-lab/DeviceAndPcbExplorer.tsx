'use client';

import React, { useState } from 'react';
import { LAB_DEVICES, PCB_COMPONENTS } from '@/data/learningLab';
import { Cpu, ZoomIn, ZoomOut, RotateCcw, Eye, Info, Layers } from 'lucide-react';

export default function DeviceAndPcbExplorer() {
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>(LAB_DEVICES[0].id);
  const [selectedPcbId, setSelectedPcbId] = useState<string>(PCB_COMPONENTS[0].id);
  const [zoom, setZoom] = useState<number>(1);
  const [tiltX, setTiltX] = useState<number>(8);
  const [tiltY, setTiltY] = useState<number>(-4);
  const [beginnerMode, setBeginnerMode] = useState<boolean>(true);

  const device = LAB_DEVICES.find((d) => d.id === selectedDeviceId) || LAB_DEVICES[0];
  const activePart = PCB_COMPONENTS.find((p) => p.id === selectedPcbId) || PCB_COMPONENTS[0];

  const handleSelectDevice = (id: string) => {
    setSelectedDeviceId(id);
    const dev = LAB_DEVICES.find((d) => d.id === id);
    if (dev?.featuredPcbId) {
      setSelectedPcbId(dev.featuredPcbId);
    }
  };

  return (
    <section id="explorer" className="space-y-6 scroll-mt-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-[0.15em] text-[#1E3A8A]">
            Interactive Hardware &amp; Schematic Explorer
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            15 Networking Devices &amp; Educational PCB Teardown
          </h2>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-violet-50 border border-violet-200/80 text-xs font-mono text-slate-700">
          <Info className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
          <span>Illustrative Educational Reference Model (Not a proprietary production Gerber schematic)</span>
        </div>
      </div>

      {/* 15 Networking Devices Selector Strip */}
      <div className="rounded-2xl cyber-card p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-mono uppercase tracking-wider text-slate-600 font-semibold">
            Select Device (15 Core Network Hardware Types)
          </span>
          <span className="text-xs font-mono font-semibold text-[#059669]">{device.osiLayer}</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {LAB_DEVICES.map((d) => {
            const active = d.id === device.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => handleSelectDevice(d.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#1D4ED8] to-[#1E40AF] text-white border-[#1D4ED8] glossy-btn-primary'
                    : 'glossy-pill text-slate-700 hover:text-slate-900'
                }`}
              >
                {d.name.split(' (')[0]}
              </button>
            );
          })}
        </div>

        {/* Selected Device Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-200/80">
          <div className="p-3.5 rounded-xl glossy-inset">
            <span className="text-xs font-mono font-bold uppercase text-[#1E3A8A] block mb-1">Beginner Explanation</span>
            <p className="text-xs text-slate-700 leading-relaxed">{device.beginnerSummary}</p>
          </div>
          <div className="p-3.5 rounded-xl glossy-inset">
            <span className="text-xs font-mono font-bold uppercase text-[#7C3AED] block mb-1">How It Connects</span>
            <p className="text-xs text-slate-700 leading-relaxed">{device.howItConnects}</p>
          </div>
          <div className="p-3.5 rounded-xl glossy-inset">
            <span className="text-xs font-mono font-bold uppercase text-[#059669] block mb-1">Interfaces &amp; Practical Use</span>
            <p className="text-xs text-slate-700 leading-relaxed">
              <strong className="text-slate-900 block mb-0.5">{device.ports}</strong>
              {device.practicalUse}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Rotatable / Zoomable PCB Layout + Component Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive PCB Canvas */}
        <div className="lg:col-span-7 rounded-2xl cyber-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-900 font-semibold">
              <Cpu className="w-4 h-4 text-[#1E3A8A]" />
              <span>Interactive Reference Network Appliance PCB</span>
            </div>

            {/* Rotate / Zoom Controls */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                aria-label="Zoom out PCB"
                onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))))}
                className="p-1.5 rounded-lg glossy-pill text-slate-700"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-mono text-slate-600 px-1.5">{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                aria-label="Zoom in PCB"
                onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
                className="p-1.5 rounded-lg glossy-pill text-slate-700"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setTiltY((y) => (y >= 16 ? -16 : y + 8))}
                className="px-2.5 py-1 rounded-lg glossy-pill text-xs font-mono text-slate-700"
              >
                Rotate Y
              </button>
              <button
                type="button"
                onClick={() => setTiltX((x) => (x >= 20 ? 0 : x + 6))}
                className="px-2.5 py-1 rounded-lg glossy-pill text-xs font-mono text-slate-700"
              >
                Tilt X
              </button>
              <button
                type="button"
                aria-label="Reset PCB view"
                onClick={() => {
                  setZoom(1);
                  setTiltX(8);
                  setTiltY(-4);
                }}
                className="p-1.5 rounded-lg glossy-pill text-slate-700"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 3D Perspective Stage */}
          <div className="relative h-[360px] sm:h-[420px] rounded-xl bg-gradient-to-br from-[#F1F6FD] to-[#E6EFFB] border border-slate-200/90 overflow-hidden flex items-center justify-center [perspective:1000px] shadow-inner">
            <div
              className="transition-transform duration-300 ease-out origin-center"
              style={{
                transform: `scale(${zoom}) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
              }}
            >
              <svg
                viewBox="0 0 600 420"
                className="w-[480px] sm:w-[540px] max-w-full h-auto drop-shadow-[0_18px_28px_rgba(15,23,42,0.22)]"
                role="img"
                aria-label="Illustrative educational networking appliance PCB layout"
              >
                {/* Solder-Mask PCB Substrate */}
                <rect
                  x="70"
                  y="40"
                  width="475"
                  height="365"
                  rx="14"
                  fill="#0B2936"
                  stroke="#059669"
                  strokeWidth="2.5"
                  strokeOpacity="0.85"
                />

                {/* Ground Copper Mounting Holes */}
                {[
                  [90, 60],
                  [525, 60],
                  [90, 385],
                  [525, 385],
                ].map(([cx, cy], idx) => (
                  <g key={idx}>
                    <circle cx={cx} cy={cy} r="7" fill="#F4F8FD" stroke="#F59E0B" strokeWidth="2.5" />
                  </g>
                ))}

                {/* Illustrative Signal & Power Copper Traces */}
                <g stroke="#3B82F6" strokeOpacity="0.38" strokeWidth="2" fill="none">
                  <path d="M291 142 H315 M291 182 H315 M243 202 V230 M195 256 H176 M143 297 V312 M143 344 V358 M287 284 L328 358" />
                  <path d="M425 150 H391 M452 183 V205 M486 221 H507" stroke="#F59E0B" strokeOpacity="0.45" />
                  <path d="M385 165 L444 345" stroke="#FB7185" strokeOpacity="0.45" />
                </g>

                {/* Clickable Components */}
                {PCB_COMPONENTS.map((comp) => {
                  const selected = comp.id === activePart.id;
                  return (
                    <g
                      key={comp.id}
                      className="cursor-pointer"
                      onClick={() => setSelectedPcbId(comp.id)}
                    >
                      <rect
                        x={comp.x}
                        y={comp.y}
                        width={comp.w}
                        height={comp.h}
                        rx="6"
                        fill={selected ? comp.color : '#112233'}
                        fillOpacity={selected ? 0.42 : 0.94}
                        stroke={comp.color}
                        strokeWidth={selected ? 2.8 : 1.3}
                      />
                      <text
                        x={comp.x + comp.w / 2}
                        y={comp.y + comp.h / 2 + 3}
                        textAnchor="middle"
                        fill={selected ? '#FFFFFF' : '#E2E8F0'}
                        fontSize="10"
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        {comp.shortLabel}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Quick Component Picker */}
          <div className="flex flex-wrap gap-1.5">
            {PCB_COMPONENTS.map((part) => {
              const active = part.id === activePart.id;
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => setSelectedPcbId(part.id)}
                  className={`px-2.5 py-1 rounded text-xs font-mono border transition-all ${
                    active
                      ? 'bg-sky-50 text-[#1E3A8A] border-[#1D4ED8] font-bold shadow-sm'
                      : 'glossy-inset text-slate-700 hover:text-slate-900'
                  }`}
                >
                  {part.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Component Deep-Dive Card */}
        <div className="lg:col-span-5 rounded-2xl cyber-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/80">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#1E3A8A]">
                {activePart.category}
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">{activePart.name}</h3>
            </div>
            <button
              type="button"
              onClick={() => setBeginnerMode((b) => !b)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg glossy-pill text-xs font-mono font-semibold text-[#059669]"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{beginnerMode ? 'Beginner + Tech' : 'Technical Only'}</span>
            </button>
          </div>

          {beginnerMode && (
            <div className="p-3.5 rounded-xl bg-emerald-50/90 border border-emerald-200/80">
              <span className="text-xs font-mono uppercase font-bold text-[#059669] block mb-1">
                Simple Analogy for Beginners
              </span>
              <p className="text-xs text-slate-700 leading-relaxed">{activePart.beginnerNote}</p>
            </div>
          )}

          <div className="space-y-3 text-xs sm:text-sm">
            <div>
              <span className="text-xs font-mono uppercase text-slate-500 font-semibold block">Primary Function</span>
              <p className="text-slate-700 mt-0.5 leading-relaxed">{activePart.functionSummary}</p>
            </div>
            <div>
              <span className="text-xs font-mono uppercase text-slate-500 font-semibold block">How It Works</span>
              <p className="text-slate-700 mt-0.5 leading-relaxed">{activePart.howItWorks}</p>
            </div>
            <div>
              <span className="text-xs font-mono uppercase text-slate-500 font-semibold block">PCB &amp; Bus Connections</span>
              <p className="text-slate-700 mt-0.5 leading-relaxed">{activePart.connections}</p>
            </div>
            <div>
              <span className="text-xs font-mono uppercase text-slate-500 font-semibold block">Practical Network Impact</span>
              <p className="text-slate-700 mt-0.5 leading-relaxed">{activePart.practicalApplication}</p>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200/80 flex items-start gap-2">
            <Layers className="w-4 h-4 text-[#7C3AED] shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-mono uppercase text-slate-500 font-semibold block">Technical Terminology</span>
              <span className="text-xs font-mono font-semibold text-[#1E3A8A]">{activePart.terminology}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
