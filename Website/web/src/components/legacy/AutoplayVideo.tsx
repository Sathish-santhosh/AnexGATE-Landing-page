'use client';

import { useEffect, useRef, type VideoHTMLAttributes } from 'react';

/**
 * A muted, looping product video that starts by itself, as the original <video autoplay loop muted>.
 * React does not write the `muted` attribute into server-rendered HTML, and browsers only
 * autoplay muted videos, so it is set (and playback started) once the page has loaded.
 */
export default function AutoplayVideo({ children, ...props }: VideoHTMLAttributes<HTMLVideoElement>) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    video.play().catch(() => {
      // Autoplay can still be refused (for example in data-saver mode); the first frame shows instead.
    });
  }, []);
  return (
    <video ref={ref} muted autoPlay loop playsInline preload="metadata" {...props}>
      {children}
    </video>
  );
}
