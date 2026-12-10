'use client';

import React, { useEffect, useRef } from 'react';
import '@/app/anexgate-100.css';
import { HERO_BG_PRESETS, type HeroBgPresetId } from '@/components/hero/heroBgPresets';

const PRE = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform float t,kd;uniform vec2 r;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.+7.;a*=.5;}return s;}
vec3 pl(float x){return .5+.5*cos(6.283*(x+vec3(0.,.33,.67)));}
mat2 R(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
float rb(vec2 p,float o){float y=p.y+.25*sin(p.x*2.+t*.5+o*3.)+.1*sin(p.x*5.-t+o*5.);return .012/(abs(y)+.002);}
`;

const SHADERS = [
  // 1. Gravity Lens (#1)
  `float d=length(p),a=atan(p.y,p.x);float ring=.02/(abs(d-.3-.02*sin(a*5.+t))+.002);c=vec3(1.,.6,.2)*ring*(.5+.5*sin(a*3.-t*2.))+vec3(.5,.7,1.)*.01/(abs(d-.2)+.002);c*=smoothstep(.17,.2,d);c+=fb(p*3.+t*.05)*.05;c=min(c,vec3(2.));`,
];

export default function HeroLogoWaveBg({ preset }: { preset: HeroBgPresetId }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const meta = HERO_BG_PRESETS[preset - 1] || HERO_BG_PRESETS[0];

  // Track pointer for Cursor Glow / Cursor Spotlight CSS presets
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!wrapRef.current) return;
      const rect = wrapRef.current.getBoundingClientRect();
      wrapRef.current.style.setProperty('--x', `${e.clientX - rect.left}px`);
      wrapRef.current.style.setProperty('--y', `${e.clientY - rect.top}px`);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  // WebGL renderer for presets 1..45 (when !meta.cssClass)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || meta.cssClass) return;

    const gl = canvas.getContext('webgl');
    if (!gl) return;

    const shaderIdx = preset - 1;
    const fragBody = SHADERS[shaderIdx];
    if (!fragBody) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}');
    const fs = compile(
      gl.FRAGMENT_SHADER,
      `${PRE}void main(){vec2 u=gl_FragCoord.xy/r;vec2 p=(gl_FragCoord.xy-.5*r)/r.y;vec3 c=vec3(0.);${fragBody}if(kd>.5){float m=max(c.r,max(c.g,c.b));vec3 hu=c/(m+.001);c=mix(vec3(.96,.97,1.),hu*.75+.25,clamp(m*1.1,0.,1.)*.8);}gl_FragColor=vec4(c,1.);}`
    );
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.bindAttribLocation(prog, 0, 'a');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const ut = gl.getUniformLocation(prog, 't');
    const ur = gl.getUniformLocation(prog, 'r');
    const uk = gl.getUniformLocation(prog, 'kd');

    const resize = () => {
      const w = Math.ceil((canvas.offsetWidth || window.innerWidth) * 0.65);
      const h = Math.ceil((canvas.offsetHeight || 640) * 0.65);
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let rafId = 0;
    let inView = true;
    let pageVisible = !document.hidden;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const kv = meta.dark ? 1 : 0;

    const render = (now: number) => {
      rafId = 0;
      gl.useProgram(prog);
      gl.uniform1f(ut, now / 1000);
      gl.uniform1f(uk, kv);
      gl.uniform2f(ur, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!reduced && inView && pageVisible) {
        rafId = requestAnimationFrame(render);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView && !reduced && pageVisible && rafId === 0) rafId = requestAnimationFrame(render);
        else if (!inView && rafId !== 0) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    const onVis = () => {
      pageVisible = !document.hidden;
      if (pageVisible && inView && !reduced && rafId === 0) rafId = requestAnimationFrame(render);
      else if (!pageVisible && rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    document.addEventListener('visibilitychange', onVis);

    rafId = requestAnimationFrame(render);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', resize);
      if (rafId !== 0) cancelAnimationFrame(rafId);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, [preset, meta.cssClass, meta.dark]);

  return (
    <div
      ref={wrapRef}
      className="pointer-events-none absolute inset-0 overflow-hidden select-none bg-[#F5F9FF]"
      aria-hidden="true"
    >
      {/* CSS Effect Layer (balanced clarity without eye strain) */}
      {meta.cssClass && (
        <div className={`ag100-wrap opacity-75 saturate-[0.88] ${meta.dark ? 'inv' : ''}`}>
          <div className={`ag100-bg ${meta.cssClass}`} />
        </div>
      )}

      {/* WebGL Shader Canvas Layer (balanced clarity without eye strain) */}
      {!meta.cssClass && (
        <canvas ref={canvasRef} className="w-full h-full block opacity-75 saturate-[0.88]" />
      )}

      {/* Center Static AnexGATE Logo */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <img
          src="/anexgate-emblem.jpg"
          alt="AnexGATE emblem"
          className="w-[200px] h-[200px] sm:w-[260px] sm:h-[260px] object-contain rounded-full opacity-[0.18] mix-blend-multiply"
        />
      </div>

      {/* Light Gloss Diffusion + Gentle Center Safe-Zone Halo */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 52% 44% at 50% 48%, rgba(248, 251, 255, 0.44) 0%, rgba(248, 251, 255, 0.14) 58%, rgba(248, 251, 255, 0.08) 100%)',
        }}
      />
    </div>
  );
}
