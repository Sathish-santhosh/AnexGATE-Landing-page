'use client';

import React, { useEffect, useRef } from 'react';

type CanvasMode = 'quantum-mesh' | 'crystal-fiber' | 'laser-traces' | 'bio-vortex';

export default function CanvasHeroScenes({ mode }: { mode: CanvasMode }) {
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

    // Pre-seeded state for crystal-fiber & laser-traces
    const packetOffsets = Array.from({ length: 14 }, (_, i) => (i * 0.14) % 1);

    const drawQuantumMesh = (time: number) => {
      const cols = width < 768 ? 14 : 22;
      const rows = width < 768 ? 10 : 14;
      const points: { sx: number; sy: number; z: number }[][] = [];

      for (let r = 0; r <= rows; r++) {
        const rowPts: { sx: number; sy: number; z: number }[] = [];
        const vNorm = r / rows;
        const depthScale = 0.42 + vNorm * 0.92;
        const baseY = height * 0.46 + Math.pow(vNorm, 1.35) * height * 0.56;

        for (let c = 0; c <= cols; c++) {
          const uNorm = c / cols - 0.5;
          const wave1 = Math.sin(c * 0.55 + time * 1.4) * Math.cos(r * 0.65 - time * 0.9);
          const wave2 = Math.sin(c * 0.95 - time * 1.1 + r * 0.4) * 0.5;
          const elevation = (wave1 + wave2) * (20 + vNorm * 26);

          const sx = width * 0.5 + uNorm * width * 1.38 * depthScale;
          const sy = baseY - elevation;
          rowPts.push({ sx, sy, z: wave1 + wave2 });
        }
        points.push(rowPts);
      }

      // Draw intersecting wireframe lines
      for (let r = 0; r <= rows; r++) {
        for (let c = 0; c <= cols; c++) {
          const p = points[r][c];
          const alpha = 0.08 + (r / rows) * 0.34;
          if (c < cols) {
            const right = points[r][c + 1];
            ctx.beginPath();
            ctx.moveTo(p.sx, p.sy);
            ctx.lineTo(right.sx, right.sy);
            ctx.strokeStyle =
              p.z > 0.35
                ? `rgba(2, 132, 199, ${alpha + 0.12})`
                : `rgba(109, 40, 217, ${alpha})`;
            ctx.lineWidth = p.z > 0.4 ? 1.4 : 0.9;
            ctx.stroke();
          }
          if (r < rows) {
            const down = points[r + 1][c];
            ctx.beginPath();
            ctx.moveTo(p.sx, p.sy);
            ctx.lineTo(down.sx, down.sy);
            ctx.strokeStyle = `rgba(30, 64, 175, ${alpha * 0.85})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
          // Glowing crests at positive frequency peaks
          if (p.z > 0.55) {
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, 2.3, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(10, 156, 255, ${0.4 + (r / rows) * 0.45})`;
            ctx.fill();
          }
        }
      }
    };

    const drawOctagon = (cx: number, cy: number, r: number, color: string) => {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (Math.PI / 4) * i + Math.PI / 8;
        const px = cx + Math.cos(ang) * r;
        const py = cy + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    };

    const drawCrystalFiber = (time: number) => {
      // Perimeter crystalline octagon hubs framing the central hero text
      const hubs = [
        { x: width * 0.08, y: height * 0.18, r: 22, c: '#1E3A8A' },
        { x: width * 0.22, y: height * 0.14, r: 14, c: '#7C3AED' },
        { x: width * 0.11, y: height * 0.54, r: 26, c: '#1D4ED8' },
        { x: width * 0.19, y: height * 0.84, r: 18, c: '#059669' },
        { x: width * 0.89, y: height * 0.19, r: 24, c: '#1E3A8A' },
        { x: width * 0.78, y: height * 0.13, r: 15, c: '#E11D48' },
        { x: width * 0.91, y: height * 0.56, r: 25, c: '#7C3AED' },
        { x: width * 0.81, y: height * 0.85, r: 19, c: '#059669' },
        { x: width * 0.42, y: height * 0.91, r: 14, c: '#1E3A8A' },
        { x: width * 0.59, y: height * 0.90, r: 14, c: '#7C3AED' },
      ];

      const edges: [number, number, string][] = [
        [0, 1, 'rgba(2, 132, 199, 0.30)'],
        [0, 2, 'rgba(10, 156, 255, 0.35)'],
        [2, 3, 'rgba(5, 150, 105, 0.32)'],
        [3, 8, 'rgba(2, 132, 199, 0.28)'],
        [8, 9, 'rgba(124, 58, 237, 0.28)'],
        [9, 7, 'rgba(5, 150, 105, 0.28)'],
        [7, 6, 'rgba(124, 58, 237, 0.34)'],
        [6, 4, 'rgba(2, 132, 199, 0.35)'],
        [4, 5, 'rgba(225, 29, 72, 0.26)'],
        [1, 5, 'rgba(124, 58, 237, 0.18)'],
      ];

      edges.forEach(([aIdx, bIdx, stroke], idx) => {
        const a = hubs[aIdx];
        const b = hubs[bIdx];
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Traveling optical photon packet
        const prog = (time * (0.28 + (idx % 3) * 0.08) + packetOffsets[idx]) % 1;
        const px = a.x + (b.x - a.x) * prog;
        const py = a.y + (b.y - a.y) * prog;

        ctx.beginPath();
        ctx.arc(px, py, 3.4, 0, Math.PI * 2);
        ctx.fillStyle = idx % 2 === 0 ? '#1D4ED8' : '#059669';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(px, py, 8, 0, Math.PI * 2);
        ctx.fillStyle = idx % 2 === 0 ? 'rgba(10,156,255,0.22)' : 'rgba(5,150,105,0.22)';
        ctx.fill();
      });

      hubs.forEach((h) => {
        drawOctagon(h.x, h.y, h.r, h.c);
        ctx.beginPath();
        ctx.arc(h.x, h.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = h.c;
        ctx.fill();
      });
    };

    const drawLaserTraces = (time: number) => {
      // Orthogonal + 45-degree precision circuit board traces routing around hero text zone
      const traces: { pts: [number, number][]; color: string; speed: number }[] = [
        {
          pts: [
            [0, height * 0.22],
            [width * 0.14, height * 0.22],
            [width * 0.19, height * 0.31],
            [width * 0.19, height * 0.68],
            [width * 0.26, height * 0.78],
            [width * 0.06, height * 0.96],
          ],
          color: '#1E3A8A',
          speed: 0.24,
        },
        {
          pts: [
            [0, height * 0.82],
            [width * 0.10, height * 0.82],
            [width * 0.15, height * 0.72],
            [width * 0.15, height * 0.16],
            [width * 0.26, height * 0.07],
            [width * 0.44, height * 0.07],
          ],
          color: '#7C3AED',
          speed: 0.31,
        },
        {
          pts: [
            [width, height * 0.24],
            [width * 0.85, height * 0.24],
            [width * 0.79, height * 0.34],
            [width * 0.79, height * 0.72],
            [width * 0.88, height * 0.84],
            [width, height * 0.84],
          ],
          color: '#1D4ED8',
          speed: 0.27,
        },
        {
          pts: [
            [width, height * 0.74],
            [width * 0.86, height * 0.74],
            [width * 0.83, height * 0.65],
            [width * 0.83, height * 0.14],
            [width * 0.72, height * 0.06],
            [width * 0.56, height * 0.06],
          ],
          color: '#059669',
          speed: 0.22,
        },
        {
          pts: [
            [width * 0.22, height],
            [width * 0.31, height * 0.89],
            [width * 0.69, height * 0.89],
            [width * 0.78, height],
          ],
          color: '#E11D48',
          speed: 0.36,
        },
      ];

      traces.forEach((tr, idx) => {
        // Subtle engraved trace channel
        ctx.beginPath();
        tr.pts.forEach(([x, y], i) => {
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Solder pads at vertices
        tr.pts.forEach(([x, y]) => {
          ctx.beginPath();
          ctx.arc(x, y, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
          ctx.fill();
        });

        // Compute total path length for smooth constant-speed laser pulse
        let total = 0;
        const segLens: number[] = [];
        for (let i = 0; i < tr.pts.length - 1; i++) {
          const dx = tr.pts[i + 1][0] - tr.pts[i][0];
          const dy = tr.pts[i + 1][1] - tr.pts[i][1];
          const len = Math.hypot(dx, dy);
          segLens.push(len);
          total += len;
        }
        const headDist = ((time * tr.speed + idx * 0.23) % 1) * total;

        const pointAtDist = (targetDist: number): [number, number] => {
          let rem = Math.max(0, Math.min(total, targetDist));
          for (let i = 0; i < segLens.length; i++) {
            if (rem <= segLens[i] || i === segLens.length - 1) {
              const frac = segLens[i] > 0 ? rem / segLens[i] : 0;
              return [
                tr.pts[i][0] + (tr.pts[i + 1][0] - tr.pts[i][0]) * frac,
                tr.pts[i][1] + (tr.pts[i + 1][1] - tr.pts[i][1]) * frac,
              ];
            }
            rem -= segLens[i];
          }
          return tr.pts[0];
        };

        const [hx, hy] = pointAtDist(headDist);
        const [tx, ty] = pointAtDist(Math.max(0, headDist - 68));
        const grad = ctx.createLinearGradient(tx, ty, hx, hy);
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(1, tr.color);

        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(hx, hy);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(hx, hy, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = tr.color;
        ctx.fill();
      });
    };

    const drawBioVortex = (time: number) => {
      // Twin organic spiral particle ribbons flanking left and right edges cleanly
      const centers = [
        { cx: width * 0.14, cy: height * 0.52, baseHue: 'rgba(5, 150, 105,', dir: 1 },
        { cx: width * 0.86, cy: height * 0.48, baseHue: 'rgba(124, 58, 237,', dir: -1 },
      ];

      centers.forEach((c) => {
        for (let arm = 0; arm < 2; arm++) {
          const armOffset = arm * Math.PI;
          const particleCount = 34;
          for (let i = 2; i < particleCount; i++) {
            const frac = i / particleCount;
            const angle = frac * 4.4 + time * 0.55 * c.dir + armOffset;
            const radius = 26 + frac * Math.min(width * 0.22, 185);
            const px = c.cx + Math.cos(angle) * radius;
            const py = c.cy + Math.sin(angle) * radius * 0.85;
            const alpha = (1 - frac * 0.65) * 0.52;
            const size = 1.6 + (1 - frac) * 3.2;

            ctx.beginPath();
            ctx.arc(px, py, size, 0, Math.PI * 2);
            ctx.fillStyle =
              arm === 0
                ? `${c.baseHue} ${alpha})`
                : `rgba(10, 156, 255, ${alpha * 0.9})`;
            ctx.fill();
          }
        }
      });
    };

    const render = () => {
      rafId = 0;
      ctx.clearRect(0, 0, width, height);

      if (mode === 'quantum-mesh') drawQuantumMesh(t);
      else if (mode === 'crystal-fiber') drawCrystalFiber(t);
      else if (mode === 'laser-traces') drawLaserTraces(t);
      else if (mode === 'bio-vortex') drawBioVortex(t);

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
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
    />
  );
}
