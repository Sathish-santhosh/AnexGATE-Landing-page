'use client';

import React, { useEffect, useRef } from 'react';

interface WaterBubble {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  vx: number;
  vy: number;
  phase: number;
}

export default function CursorWaveGlow() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (reduced || coarse) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let targetX = -500;
    let targetY = -500;
    let curX = -500;
    let curY = -500;
    let lastMoveX = -500;
    let lastMoveY = -500;
    let lastSpawn = 0;
    let isHolding = false;
    let pointerActive = false;
    const bubbles: WaterBubble[] = [];

    const spawnBubble = (x: number, y: number, burst = false) => {
      const spread = burst ? 30 : 12;
      bubbles.push({
        x: x + (Math.random() - 0.5) * spread,
        y: y + (Math.random() - 0.5) * spread,
        r: burst ? 6 + Math.random() * 7 : 6 + Math.random() * 5,
        maxR: burst ? 26 + Math.random() * 20 : 22 + Math.random() * 14,
        alpha: burst ? 0.92 : 0.78,
        vx: (Math.random() - 0.5) * (burst ? 1.8 : 0.5),
        vy: -0.7 - Math.random() * (burst ? 1.8 : 0.9),
        phase: Math.random() * Math.PI * 2,
      });
      if (bubbles.length > 75) bubbles.shift();
    };

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!pointerActive) {
        curX = targetX;
        curY = targetY;
        pointerActive = true;
      }
      const now = performance.now();
      const dist = Math.hypot(targetX - lastMoveX, targetY - lastMoveY);
      if (dist > 22 && now - lastSpawn > 48) {
        spawnBubble(targetX, targetY, false);
        lastMoveX = targetX;
        lastMoveY = targetY;
        lastSpawn = now;
      }
    };

    const onDown = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      isHolding = true;
      for (let i = 0; i < 7; i++) {
        spawnBubble(targetX, targetY, true);
      }
    };

    const onUp = () => {
      isHolding = false;
    };

    const onLeave = () => {
      isHolding = false;
      pointerActive = false;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown, { passive: true });
    window.addEventListener('mouseup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    let rafId = 0;
    let frame = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      frame++;

      // Realistic smooth pointer-follow glass ring
      if (pointerActive) {
        curX += (targetX - curX) * 0.22;
        curY += (targetY - curY) * 0.22;
        const ringR = isHolding ? 11 : 15;

        ctx.beginPath();
        ctx.arc(curX, curY, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = isHolding ? 'rgba(2, 132, 199, 0.65)' : 'rgba(15, 23, 42, 0.26)';
        ctx.lineWidth = isHolding ? 2 : 1.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(curX, curY, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(2, 132, 199, 0.75)';
        ctx.fill();
      }

      // Continuously stream bubbles while holding click
      if (isHolding && frame % 3 === 0) {
        spawnBubble(targetX, targetY, true);
        spawnBubble(targetX, targetY, true);
      }

      // Draw realistic 3D glass/water bubbles
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        b.x += b.vx + Math.sin(frame * 0.08 + b.phase) * 0.35;
        b.y += b.vy;
        if (b.r < b.maxR) b.r += 0.45;
        b.alpha *= 0.972;

        if (b.alpha < 0.04) {
          bubbles.splice(i, 1);
          continue;
        }

        // 3D sphere gradient fill
        const grad = ctx.createRadialGradient(
          b.x - b.r * 0.32,
          b.y - b.r * 0.32,
          b.r * 0.08,
          b.x,
          b.y,
          b.r
        );
        grad.addColorStop(0, `rgba(255, 255, 255, ${(b.alpha * 0.85).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(224, 242, 254, ${(b.alpha * 0.32).toFixed(3)})`);
        grad.addColorStop(1, `rgba(2, 132, 199, ${(b.alpha * 0.24).toFixed(3)})`);

        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        // Crisp outer water-rim
        ctx.strokeStyle = `rgba(2, 132, 199, ${(b.alpha * 0.58).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Top-left bright specular catchlight
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.34, b.y - b.r * 0.34, Math.max(1.5, b.r * 0.2), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.95, b.alpha * 1.1).toFixed(3)})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 w-full h-full"
    />
  );
}
