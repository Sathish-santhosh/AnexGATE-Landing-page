'use client';

import React from 'react';

export type MediaMode =
  | 'img-usg'
  | 'img-ace'
  | 'img-ot'
  | 'img-brand'
  | 'img-emblem'
  | 'vid-ocean'
  | 'vid-fiber'
  | 'vid-liquid'
  | 'vid-cyber'
  | 'vid-aurora';

const IMAGE_CONFIG: Record<
  'img-usg' | 'img-ace' | 'img-ot' | 'img-brand' | 'img-emblem',
  { src: string; alt: string; tint: string }
> = {
  'img-usg': {
    src: '/products/usg-series-stack.jpg',
    alt: 'AnexGATE USG Firewall Series',
    tint: 'from-rose-50/75 via-white/80 to-sky-50/75',
  },
  'img-ace': {
    src: '/products/ace-sdwan-6ant.jpg',
    alt: 'AnexGATE ACE SD-WAN Router',
    tint: 'from-emerald-50/75 via-white/80 to-sky-50/75',
  },
  'img-ot': {
    src: '/products/ot-shield-healthcare.jpg',
    alt: 'AnexGATE OT SHIELD Healthcare Architecture',
    tint: 'from-sky-50/75 via-white/82 to-indigo-50/75',
  },
  'img-brand': {
    src: '/anexgate-logo-full.jpg',
    alt: 'AnexGATE Official Brand',
    tint: 'from-slate-50/75 via-white/80 to-sky-50/75',
  },
  'img-emblem': {
    src: '/anexgate-emblem.jpg',
    alt: 'AnexGATE AG Emblem',
    tint: 'from-violet-50/75 via-white/80 to-sky-50/75',
  },
};

const VIDEO_CONFIG: Record<
  'vid-ocean' | 'vid-fiber' | 'vid-liquid' | 'vid-cyber' | 'vid-aurora',
  { src: string; overlay: string }
> = {
  'vid-ocean': {
    src: 'https://assets.mixkit.co/videos/preview/mixkit-waves-in-the-water-1164-large.mp4',
    overlay: 'from-sky-100/75 via-white/70 to-cyan-100/75',
  },
  'vid-fiber': {
    src: 'https://assets.mixkit.co/videos/preview/mixkit-digital-animation-of-a-network-29564-large.mp4',
    overlay: 'from-violet-100/75 via-white/75 to-sky-100/75',
  },
  'vid-liquid': {
    src: 'https://assets.mixkit.co/videos/preview/mixkit-ink-in-water-196-large.mp4',
    overlay: 'from-cyan-100/75 via-white/72 to-blue-100/75',
  },
  'vid-cyber': {
    src: 'https://assets.mixkit.co/videos/preview/mixkit-abstract-technology-network-connections-27611-large.mp4',
    overlay: 'from-emerald-100/75 via-white/75 to-sky-100/75',
  },
  'vid-aurora': {
    src: 'https://assets.mixkit.co/videos/preview/mixkit-clouds-and-blue-sky-2408-large.mp4',
    overlay: 'from-rose-100/70 via-white/72 to-violet-100/75',
  },
};

export default function MediaHeroScenes({ mode }: { mode: MediaMode }) {
  if (mode.startsWith('img-')) {
    const cfg = IMAGE_CONFIG[mode as keyof typeof IMAGE_CONFIG];
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src={cfg.src}
          alt={cfg.alt}
          className="hero-logo-float w-full h-full object-contain sm:object-cover opacity-25 scale-105"
        />
        <div className={`absolute inset-0 bg-gradient-to-br ${cfg.tint} backdrop-blur-[2px]`} />
      </div>
    );
  }

  const vCfg = VIDEO_CONFIG[mode as keyof typeof VIDEO_CONFIG];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <video
        key={vCfg.src}
        src={vCfg.src}
        autoPlay
        loop
        muted
        playsInline
        className="w-full h-full object-cover opacity-45"
      />
      <div className={`absolute inset-0 bg-gradient-to-br ${vCfg.overlay} backdrop-blur-[1px]`} />
    </div>
  );
}
