'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';

export default function NetworkSketch() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<'pen' | 'eraser'>('pen');
  const [color, setColor] = useState<string>('#1D4ED8');
  const [isDrawing, setIsDrawing] = useState(false);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);

  const colors = [
    { label: 'Electric Blue', value: '#1D4ED8' },
    { label: 'Cyber Cyan', value: '#00F0FF' },
    { label: 'Neon Purple', value: '#8B5CF6' },
    { label: 'Crimson Red', value: '#E11D48' },
    { label: 'Emerald Green', value: '#10B981' },
    { label: 'Pure White', value: '#FFFFFF' },
  ];

  const resize = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = wrap.getBoundingClientRect();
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
    resize();
    const wrap = wrapRef.current;
    if (!wrap) return;

    const observer = new ResizeObserver(() => {
      resize();
    });
    observer.observe(wrap);

    return () => observer.disconnect();
  }, [resize]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    const pos = getPos(e);
    lastPoint.current = pos;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !lastPoint.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const currentPos = getPos(e);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = mode === 'eraser' ? 26 : 2.5;
    ctx.strokeStyle = mode === 'eraser' ? '#090D16' : color;

    ctx.lineTo(currentPos.x, currentPos.y);
    ctx.stroke();
    lastPoint.current = currentPos;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setIsDrawing(false);
    lastPoint.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignored
    }
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'anexgate-network-architecture-sketch.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="rounded-2xl border border-white/10 overflow-hidden shadow-2xl bg-[#090D16] relative">
      {/* Sketch Toolbar */}
      <div className="h-14 border-b border-white/10 bg-[#070A12] px-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-[#00F0FF] animate-pulse" />
          <strong className="text-xs font-bold text-white tracking-wide">Network Architecture Studio</strong>
          <span className="hidden sm:inline-block text-[10px] font-mono uppercase tracking-wider text-slate-500">
            · LIVE CANVAS
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('pen')}
            className={`h-8 px-3 rounded-md text-xs font-semibold border transition-all ${
              mode === 'pen'
                ? 'bg-[#1D4ED8] text-white border-[#1D4ED8] shadow-[0_0_15px_rgba(10,156,255,0.4)]'
                : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10 hover:text-white'
            }`}
          >
            ✎ Draw
          </button>
          <button
            type="button"
            onClick={() => setMode('eraser')}
            className={`h-8 px-3 rounded-md text-xs font-semibold border transition-all ${
              mode === 'eraser'
                ? 'bg-[#E11D48] text-white border-[#E11D48] shadow-[0_0_15px_rgba(225,29,72,0.4)]'
                : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10 hover:text-white'
            }`}
          >
            ⌫ Eraser
          </button>

          <div className="h-4 w-[1px] bg-white/10 mx-1" />

          {/* Color Palette */}
          <div className="flex items-center gap-1.5">
            {colors.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => {
                  setColor(c.value);
                  setMode('pen');
                }}
                style={{ backgroundColor: c.value }}
                className={`w-5 h-5 rounded-full border transition-all ${
                  color === c.value && mode === 'pen'
                    ? 'scale-125 border-white shadow-[0_0_10px_rgba(255,255,255,0.8)]'
                    : 'border-black/50 opacity-80 hover:opacity-100 hover:scale-110'
                }`}
                title={c.label}
              />
            ))}
          </div>

          <div className="h-4 w-[1px] bg-white/10 mx-1" />

          <button
            type="button"
            onClick={handleClear}
            className="h-8 px-3 rounded-md text-xs font-medium text-slate-400 hover:text-[#E11D48] hover:bg-[#E11D48]/10 transition-colors"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="h-8 px-3.5 rounded-md text-xs font-bold bg-gradient-to-r from-[#1D4ED8] to-[#8B5CF6] text-white hover:opacity-90 transition-opacity shadow-sm"
          >
            ↓ Export PNG
          </button>
        </div>
      </div>

      {/* Futuristic Dark Cyber Canvas */}
      <div
        ref={wrapRef}
        className="relative h-[360px] md:h-[420px] bg-[#070B14] touch-none cursor-crosshair select-none"
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(10, 156, 255, 0.15) 1px, transparent 1px), linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.03) 1px, transparent 1px)',
          backgroundSize: '24px 24px, 24px 24px, 24px 24px',
        }}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-full block touch-none"
          aria-label="Interactive network sketch pad"
        />
      </div>

      {/* Footer bar */}
      <div className="h-9 px-5 flex items-center justify-between bg-[#070A12] border-t border-white/10 text-[10px] font-mono text-slate-500">
        <span className="flex items-center gap-2 text-[#00F0FF]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00F0FF] animate-ping" />
          SYSTEM READY: SKETCH SITES, FIREWALL ZONES, AND WAN TUNNELS
        </span>
        <span className="text-slate-400">DESIGNED FOR ENTERPRISE ARCHITECTS</span>
      </div>
    </div>
  );
}
