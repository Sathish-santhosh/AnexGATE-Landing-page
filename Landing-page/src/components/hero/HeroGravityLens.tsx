'use client';

import React, { useEffect, useRef, useState } from 'react';

/**
 * FX 21 "Gravity Lens" from anexgate-100-light.html (light-converted variant), rendered on a
 * transparent canvas so only the glowing rings paint over whatever sits underneath (scrims / slider).
 * An optional light "pad" disc fades in under the rings so they stay readable over photos.
 * The lens centre and scale track `anchorRef` (the hero logo), so the logo always sits exactly in the
 * lens hole at every breakpoint — including while the logo animates in.
 *
 * Lens geometry in shader units: hole ends at 0.17, blue inner ring at 0.20, orange ring at 0.30.
 * LOGO_R places the logo's outer edge just inside the hole.
 */
const LOGO_R = 0.165;

const FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform float t;uniform vec2 ctr;uniform float s;uniform float op;uniform float pad;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.+7.;a*=.5;}return v;}
void main(){
vec2 p=(gl_FragCoord.xy-ctr)/s;vec3 c;
float d=length(p);
if(d>.66){gl_FragColor=vec4(0.);return;} // nothing visible this far out: skip the noise work
float a=atan(p.y,p.x);
float ring=.02/(abs(d-.3-.02*sin(a*5.+t))+.002);
c=vec3(1.,.6,.2)*ring*(.5+.5*sin(a*3.-t*2.))+vec3(.5,.7,1.)*.01/(abs(d-.2)+.002);
c*=smoothstep(.17,.2,d);
c+=fb(p*3.+t*.05)*.05;
c=min(c,vec3(2.));
float m=max(c.r,max(c.g,c.b));vec3 hu=c/(m+.001);
float k=clamp(m*1.1,0.,1.)*.8*op*smoothstep(.62,.4,d); // fade to fully clear away from the lens
float pa=pad*smoothstep(.52,.3,d);
gl_FragColor=vec4((hu*.75+.25)*k+vec3(.957,.973,.992)*pa*(1.-k),k+pa*(1.-k));
}`;

export default function HeroGravityLens({
  anchorRef,
  opacity = 1,
  pad = 0,
  className = '',
  onReady,
}: {
  anchorRef: React.RefObject<HTMLElement>;
  /** Overall ring strength, 0..1. Per-breakpoint override: CSS var --lens-opacity on className */
  opacity?: number;
  /** Opacity of the light disc behind the rings, 0..1 (0 = rings only). Override: --lens-pad */
  pad?: number;
  className?: string;
  /** Called once, right after the first frame of the effect has been drawn */
  onReady?: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [glFailed, setGlFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) {
      setGlFailed(true);
      return;
    }

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.warn('[HeroGravityLens]', gl.getShaderInfoLog(sh));
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}');
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    const prog = vs && fs ? gl.createProgram() : null;
    if (!prog || !vs || !fs) {
      setGlFailed(true);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.bindAttribLocation(prog, 0, 'a');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setGlFailed(true);
      return;
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(prog);

    const ut = gl.getUniformLocation(prog, 't');
    const uc = gl.getUniformLocation(prog, 'ctr');
    const us = gl.getUniformLocation(prog, 's');
    const uop = gl.getUniformLocation(prog, 'op');
    const upad = gl.getUniformLocation(prog, 'pad');

    // Responsive tuning comes from CSS custom properties, so breakpoints stay in Tailwind classes
    const readTuning = () => {
      const cs = getComputedStyle(canvas);
      const num = (name: string, fallback: number) => {
        const v = parseFloat(cs.getPropertyValue(name));
        return Number.isFinite(v) ? v : fallback;
      };
      gl.uniform1f(uop, num('--lens-opacity', opacity));
      gl.uniform1f(upad, num('--lens-pad', pad));
    };

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let readyFired = false;
    let inView = true;
    let pageVisible = !document.hidden;

    const draw = (now: number) => {
      const cr = canvas.getBoundingClientRect();
      if (!cr.width || !cr.height) return;
      const k = canvas.width / cr.width;
      const anchor = anchorRef.current;
      let cx = cr.width * 0.5;
      let cy = cr.height * 0.5;
      let radius = Math.min(cr.width, cr.height) * 0.12;
      if (anchor) {
        const ar = anchor.getBoundingClientRect();
        if (ar.width > 0) {
          cx = ar.left + ar.width / 2 - cr.left;
          cy = cr.bottom - (ar.top + ar.height / 2); // GL origin is bottom-left
          radius = ar.width / 2;
        }
      }
      gl.uniform1f(ut, reduced ? 2.0 : now / 1000);
      gl.uniform2f(uc, cx * k, cy * k);
      gl.uniform1f(us, (radius / LOGO_R) * k);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!readyFired) {
        readyFired = true;
        setReady(true);
        onReadyRef.current?.();
      }
    };

    const loop = (now: number) => {
      rafId = 0;
      draw(now);
      if (!reduced && inView && pageVisible) rafId = requestAnimationFrame(loop);
    };
    const kick = () => {
      if (rafId === 0) rafId = requestAnimationFrame(loop);
    };

    // Sharp on retina without overdrawing large screens
    const resize = () => {
      const q = Math.min(window.devicePixelRatio || 1, 2) * 0.6;
      const w = Math.max(1, Math.round(canvas.clientWidth * q));
      const h = Math.max(1, Math.round(canvas.clientHeight * q));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      readTuning();
      kick();
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    if (anchorRef.current) ro.observe(anchorRef.current);

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) kick();
        else if (rafId !== 0) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    const onVis = () => {
      pageVisible = !document.hidden;
      if (pageVisible) kick();
      else if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      if (rafId !== 0) cancelAnimationFrame(rafId);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, [anchorRef, opacity, pad]);

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {!glFailed && (
        <canvas
          ref={canvasRef}
          className={`block h-full w-full transition-opacity duration-700 ease-out ${ready ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </div>
  );
}
