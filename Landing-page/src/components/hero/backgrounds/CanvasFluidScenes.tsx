'use client';

import React, { useEffect, useRef } from 'react';

export type FluidMode =
  | 'diag-ocean-wave'
  | 'water-ripples'
  | 'water-caustics'
  | 'silk-ribbons'
  | 'raindrop-glass'
  | 'tidal-crest'
  | 'crystal-kaleidoscope'
  | 'iso-glass-cubes'
  | 'plasma-flux'
  | 'cyber-waterfall';

export default function CanvasFluidScenes({ mode }: { mode: FluidMode }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const updateSize = () => {
      if (!canvas) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.offsetWidth || window.innerWidth;
      height = canvas.offsetHeight || 640;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    updateSize();
    window.addEventListener('resize', updateSize, { passive: true });

    let rafId = 0;
    let inView = true;
    let pageVisible = !document.hidden;
    let t = 0;

    // Seeded entities for raindrops, ripples, cubes, waterfall
    const ripples = Array.from({ length: 7 }, (_, i) => ({
      x: ((i * 0.17 + 0.1) % 0.88 + 0.06),
      y: ((i * 0.29 + 0.15) % 0.78 + 0.11),
      phase: (i * 0.145) % 1,
      speed: 0.16 + (i % 3) * 0.04,
      color: i % 3 === 0 ? 'rgba(10, 156, 255,' : i % 3 === 1 ? 'rgba(6, 182, 212,' : 'rgba(124, 58, 237,',
    }));

    const raindrops = Array.from({ length: 42 }, (_, i) => ({
      xFrac: ((i * 37) % 97) / 100 + 0.015,
      y: ((i * 53) % 100) / 100,
      r: 2.2 + (i % 4) * 1.4,
      speed: 0.08 + (i % 5) * 0.035,
      wobble: (i * 0.7) % (Math.PI * 2),
    }));

    const cubes = Array.from({ length: 12 }, (_, i) => ({
      xFrac: i < 6 ? 0.06 + (i % 3) * 0.09 : 0.74 + (i % 3) * 0.09,
      yFrac: 0.16 + ((i * 23) % 68) / 100,
      size: 22 + (i % 4) * 8,
      speed: 0.45 + (i % 3) * 0.2,
      phase: i * 0.85,
      hue: i % 3 === 0 ? '#1D4ED8' : i % 3 === 1 ? '#7C3AED' : '#059669',
    }));

    const waterfallCols = Array.from({ length: 24 }, (_, i) => ({
      xFrac: i < 12 ? 0.02 + i * 0.022 : 0.72 + (i - 12) * 0.022,
      phase: (i * 0.19) % 1,
      speed: 0.18 + (i % 5) * 0.045,
      len: 75 + (i % 4) * 35,
      color: i % 3 === 0 ? '#1D4ED8' : i % 3 === 1 ? '#06B6D4' : '#7C3AED',
    }));

    // 21: Diagonal AnexGATE Ocean Wave (Bottom-Left -> Top-Right layered glossy liquid)
    const drawDiagOceanWave = (time: number) => {
      const layers = [
        { amp: 46, freq: 0.0042, speed: 0.9, yOffset: 0.72, slope: -0.44, top: 'rgba(10,156,255,0.22)', bot: 'rgba(186,230,253,0.06)', stroke: 'rgba(255,255,255,0.92)' },
        { amp: 38, freq: 0.0052, speed: -1.1, yOffset: 0.65, slope: -0.40, top: 'rgba(6,182,212,0.18)', bot: 'rgba(224,242,254,0.10)', stroke: 'rgba(255,255,255,0.95)' },
        { amp: 32, freq: 0.0062, speed: 1.35, yOffset: 0.57, slope: -0.36, top: 'rgba(124,58,237,0.15)', bot: 'rgba(237,233,254,0.06)', stroke: 'rgba(255,255,255,0.88)' },
        { amp: 26, freq: 0.0074, speed: 1.65, yOffset: 0.79, slope: -0.48, top: 'rgba(255,255,255,0.68)', bot: 'rgba(10,156,255,0.10)', stroke: 'rgba(10,156,255,0.45)' },
      ];

      layers.forEach((l) => {
        ctx.beginPath();
        const pts: [number, number][] = [];
        for (let x = -20; x <= width + 20; x += 18) {
          const xNorm = x / width;
          const diagBase = height * l.yOffset + (xNorm - 0.5) * height * l.slope;
          const wave =
            Math.sin(x * l.freq + time * l.speed) * l.amp +
            Math.cos(x * l.freq * 0.55 - time * l.speed * 0.7) * (l.amp * 0.45);
          pts.push([x, diagBase + wave]);
        }
        pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
        ctx.lineTo(width + 20, height + 20);
        ctx.lineTo(-20, height + 20);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, height * 0.25, width, height);
        grad.addColorStop(0, l.top);
        grad.addColorStop(1, l.bot);
        ctx.fillStyle = grad;
        ctx.fill();

        // Glossy white water-crest highlight
        ctx.beginPath();
        pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
        ctx.strokeStyle = l.stroke;
        ctx.lineWidth = 2.4;
        ctx.stroke();
      });
    };

    // 22: Pure Water Pond Ripples
    const drawWaterRipples = (time: number) => {
      ripples.forEach((rp) => {
        const prog = (rp.phase + time * rp.speed) % 1;
        const cx = rp.x * width;
        const cy = rp.y * height;
        const maxR = Math.min(width, height) * 0.36;

        for (let ring = 0; ring < 4; ring++) {
          const rProg = (prog + ring * 0.14) % 1;
          const r = 10 + rProg * maxR;
          const alpha = Math.max(0, (1 - rProg) * (0.48 - ring * 0.08));

          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.strokeStyle = `${rp.color} ${alpha})`;
          ctx.lineWidth = 2.5 - ring * 0.4;
          ctx.stroke();

          // Glossy white inner refraction rim
          ctx.beginPath();
          ctx.arc(cx, cy, Math.max(4, r - 2), -Math.PI * 0.75, Math.PI * 0.15);
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 1.25})`;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      });
    };

    // 23: Underwater Caustic Light Web
    const drawWaterCaustics = (time: number) => {
      const cols = 10;
      const rows = 7;
      const grid: [number, number][][] = [];
      for (let r = 0; r <= rows; r++) {
        const rowPts: [number, number][] = [];
        for (let c = 0; c <= cols; c++) {
          const bx = (c / cols) * width;
          const by = (r / rows) * height;
          const dx = Math.sin(time * 0.9 + c * 1.3 + r * 0.8) * 32;
          const dy = Math.cos(time * 0.8 + r * 1.4 - c * 0.7) * 26;
          rowPts.push([bx + dx, by + dy]);
        }
        grid.push(rowPts);
      }

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const [x1, y1] = grid[r][c];
          const [x2, y2] = grid[r][c + 1];
          const [x3, y3] = grid[r + 1][c + 1];
          const [x4, y4] = grid[r + 1][c];

          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.lineTo(x3, y3);
          ctx.lineTo(x4, y4);
          ctx.closePath();

          const shimmer = 0.08 + 0.14 * Math.abs(Math.sin(time + c * 0.6 + r * 0.9));
          ctx.fillStyle = `rgba(186, 230, 253, ${shimmer})`;
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.strokeStyle = 'rgba(10, 156, 255, 0.22)';
          ctx.lineWidth = 5;
          ctx.stroke();
        }
      }
    };

    // 24: Silky Liquid Silk Ribbons
    const drawSilkRibbons = (time: number) => {
      const palette = [
        'rgba(10, 156, 255, 0.28)',
        'rgba(124, 58, 237, 0.22)',
        'rgba(6, 182, 212, 0.24)',
        'rgba(236, 72, 153, 0.18)',
        'rgba(255, 255, 255, 0.85)',
      ];
      for (let s = 0; s < 14; s++) {
        ctx.beginPath();
        const baseY = height * (0.14 + (s / 13) * 0.74);
        for (let x = 0; x <= width; x += 20) {
          const y =
            baseY +
            Math.sin(x * 0.004 + time * 0.9 + s * 0.45) * 42 +
            Math.cos(x * 0.008 - time * 0.6 + s * 0.2) * 18;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = palette[s % palette.length];
        ctx.lineWidth = s % 5 === 4 ? 2.8 : 10 - (s % 4) * 1.5;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    };

    // 25: Glass Raindrop Streaks
    const drawRaindropGlass = (time: number) => {
      raindrops.forEach((d) => {
        const yNorm = (d.y + time * d.speed) % 1.15 - 0.08;
        const x = d.xFrac * width + Math.sin(time * 1.4 + d.wobble) * 5;
        const y = yNorm * height;
        const tailLen = 36 + d.r * 10;

        // Wet water trail
        const trailGrad = ctx.createLinearGradient(x, y - tailLen, x, y);
        trailGrad.addColorStop(0, 'rgba(10, 156, 255, 0)');
        trailGrad.addColorStop(1, 'rgba(186, 230, 253, 0.65)');
        ctx.beginPath();
        ctx.moveTo(x, y - tailLen);
        ctx.lineTo(x, y);
        ctx.strokeStyle = trailGrad;
        ctx.lineWidth = d.r * 1.2;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Glossy glass bead droplet
        ctx.beginPath();
        ctx.arc(x, y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(2, 132, 199, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });
    };

    // 26: Tidal Prism Tsunami Crest (Layered Full-Width Frosted Ocean Swell)
    const drawTidalCrest = (time: number) => {
      const swells = [
        { y: 0.64, amp: 52, freq: 0.0036, speed: 1.1, fill: 'rgba(10, 156, 255, 0.20)' },
        { y: 0.72, amp: 44, freq: 0.0048, speed: -1.35, fill: 'rgba(6, 182, 212, 0.22)' },
        { y: 0.81, amp: 34, freq: 0.0062, speed: 1.7, fill: 'rgba(255, 255, 255, 0.72)' },
      ];
      swells.forEach((sw, idx) => {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 16) {
          const curl = Math.sin(x * sw.freq + time * sw.speed) * sw.amp;
          const secondary = Math.sin(x * sw.freq * 2.1 - time * 0.9) * (sw.amp * 0.28);
          const py = height * sw.y + curl + secondary;
          if (x === 0) ctx.moveTo(x, py);
          else ctx.lineTo(x, py);
        }
        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();
        ctx.fillStyle = sw.fill;
        ctx.fill();

        ctx.strokeStyle = idx === 2 ? '#1D4ED8' : '#FFFFFF';
        ctx.lineWidth = 2.6;
        ctx.stroke();
      });

      // Effervescent mist droplets above crest
      for (let i = 0; i < 28; i++) {
        const px = ((i * 61 + time * 24) % width);
        const py = height * 0.58 + Math.sin(time * 2 + i) * 32;
        ctx.beginPath();
        ctx.arc(px, py, 2 + (i % 3), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.fill();
      }
    };

    // 27: Crystal Kaleidoscope Refraction
    const drawCrystalKaleidoscope = (time: number) => {
      const centers = [
        { cx: width * 0.14, cy: height * 0.5, scale: Math.min(width, height) * 0.34 },
        { cx: width * 0.86, cy: height * 0.5, scale: Math.min(width, height) * 0.34 },
      ];
      const colors = ['rgba(10,156,255,0.22)', 'rgba(124,58,237,0.18)', 'rgba(236,72,153,0.16)', 'rgba(255,255,255,0.68)'];
      centers.forEach((c, ci) => {
        const dir = ci === 0 ? 1 : -1;
        for (let i = 0; i < 12; i++) {
          const a1 = (i / 12) * Math.PI * 2 + time * 0.18 * dir;
          const a2 = ((i + 0.85) / 12) * Math.PI * 2 + time * 0.18 * dir;
          const r = c.scale * (0.75 + 0.22 * Math.sin(time * 0.8 + i));

          ctx.beginPath();
          ctx.moveTo(c.cx, c.cy);
          ctx.lineTo(c.cx + Math.cos(a1) * r, c.cy + Math.sin(a1) * r);
          ctx.lineTo(c.cx + Math.cos(a2) * r * 0.85, c.cy + Math.sin(a2) * r * 0.85);
          ctx.closePath();

          ctx.fillStyle = colors[i % colors.length];
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      });
    };

    // 28: Isometric Floating Glass Cubes
    const drawIsoGlassCubes = (time: number) => {
      cubes.forEach((cb) => {
        const cx = cb.xFrac * width;
        const cy = cb.yFrac * height + Math.sin(time * cb.speed + cb.phase) * 18;
        const s = cb.size;
        const h = s * 0.55;

        // Top face
        ctx.beginPath();
        ctx.moveTo(cx, cy - h);
        ctx.lineTo(cx + s, cy);
        ctx.lineTo(cx, cy + h);
        ctx.lineTo(cx - s, cy);
        ctx.closePath();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.fill();
        ctx.strokeStyle = cb.hue;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Left face
        ctx.beginPath();
        ctx.moveTo(cx - s, cy);
        ctx.lineTo(cx, cy + h);
        ctx.lineTo(cx, cy + h + s * 0.8);
        ctx.lineTo(cx - s, cy + s * 0.8);
        ctx.closePath();
        ctx.fillStyle = 'rgba(186, 230, 253, 0.35)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.stroke();

        // Right face
        ctx.beginPath();
        ctx.moveTo(cx + s, cy);
        ctx.lineTo(cx, cy + h);
        ctx.lineTo(cx, cy + h + s * 0.8);
        ctx.lineTo(cx + s, cy + s * 0.8);
        ctx.closePath();
        ctx.fillStyle = 'rgba(221, 214, 254, 0.32)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.stroke();
      });
    };

    // 29: Magnetic Plasma Flux Arcs
    const drawPlasmaFlux = (time: number) => {
      const leftPole: [number, number] = [width * 0.04, height * 0.5];
      const rightPole: [number, number] = [width * 0.96, height * 0.5];

      for (let i = -4; i <= 4; i++) {
        if (i === 0) continue;
        const bend = i * height * 0.11 + Math.sin(time * 1.2 + i) * 16;
        ctx.beginPath();
        ctx.moveTo(leftPole[0], leftPole[1]);
        ctx.bezierCurveTo(
          width * 0.3,
          height * 0.5 + bend,
          width * 0.7,
          height * 0.5 + bend,
          rightPole[0],
          rightPole[1]
        );
        ctx.strokeStyle =
          Math.abs(i) % 2 === 0 ? 'rgba(16, 185, 129, 0.30)' : 'rgba(10, 156, 255, 0.30)';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Traveling glowing plasma bead along Bezier
        const u = (time * 0.25 + (i + 5) * 0.13) % 1;
        const bx =
          Math.pow(1 - u, 3) * leftPole[0] +
          3 * Math.pow(1 - u, 2) * u * (width * 0.3) +
          3 * (1 - u) * Math.pow(u, 2) * (width * 0.7) +
          Math.pow(u, 3) * rightPole[0];
        const by =
          Math.pow(1 - u, 3) * leftPole[1] +
          3 * Math.pow(1 - u, 2) * u * (height * 0.5 + bend) +
          3 * (1 - u) * Math.pow(u, 2) * (height * 0.5 + bend) +
          Math.pow(u, 3) * rightPole[1];

        ctx.beginPath();
        ctx.arc(bx, by, 4, 0, Math.PI * 2);
        ctx.fillStyle = Math.abs(i) % 2 === 0 ? '#10B981' : '#1D4ED8';
        ctx.fill();
      }
    };

    // 30: Cyber Waterfall Mist Veils
    const drawCyberWaterfall = (time: number) => {
      waterfallCols.forEach((col) => {
        const x = col.xFrac * width;
        const prog = (col.phase + time * col.speed) % 1.25 - 0.15;
        const yEnd = prog * height;
        const yStart = yEnd - col.len;

        const grad = ctx.createLinearGradient(x, yStart, x, yEnd);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        grad.addColorStop(0.5, `${col.color}44`);
        grad.addColorStop(1, '#FFFFFF');

        ctx.beginPath();
        ctx.moveTo(x, yStart);
        ctx.lineTo(x, yEnd);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, yEnd, 3, 0, Math.PI * 2);
        ctx.fillStyle = col.color;
        ctx.fill();
      });
    };

    const render = () => {
      rafId = 0;
      ctx.clearRect(0, 0, width, height);

      switch (mode) {
        case 'diag-ocean-wave':
          drawDiagOceanWave(t);
          break;
        case 'water-ripples':
          drawWaterRipples(t);
          break;
        case 'water-caustics':
          drawWaterCaustics(t);
          break;
        case 'silk-ribbons':
          drawSilkRibbons(t);
          break;
        case 'raindrop-glass':
          drawRaindropGlass(t);
          break;
        case 'tidal-crest':
          drawTidalCrest(t);
          break;
        case 'crystal-kaleidoscope':
          drawCrystalKaleidoscope(t);
          break;
        case 'iso-glass-cubes':
          drawIsoGlassCubes(t);
          break;
        case 'plasma-flux':
          drawPlasmaFlux(t);
          break;
        case 'cyber-waterfall':
          drawCyberWaterfall(t);
          break;
      }

      if (!reduced && inView && pageVisible) {
        t += 0.016;
        rafId = requestAnimationFrame(render);
      }
    };

    const schedule = () => {
      if (!reduced && inView && pageVisible && rafId === 0) {
        rafId = requestAnimationFrame(render);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) schedule();
        else if (rafId !== 0) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    const onVisibility = () => {
      pageVisible = !document.hidden;
      if (pageVisible) schedule();
      else if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    render();

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (rafId !== 0) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateSize);
    };
  }, [mode]);

  return (
    <>
      {mode === 'diag-ocean-wave' && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <img
            src="/anexgate-emblem.jpg"
            alt=""
            className="hero-logo-float w-[360px] h-[360px] sm:w-[460px] sm:h-[460px] object-contain rounded-full opacity-[0.06] mix-blend-multiply"
          />
        </div>
      )}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full"
      />
    </>
  );
}
