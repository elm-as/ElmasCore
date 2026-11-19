import React, { useEffect, useState } from 'react';

const INTRO_SESSION_KEY = 'elmas_intro_seen_v1';

/**
 * Brief editorial shutter reveal (00 -> 100) shown once per session.
 * Immediately bypassed under prefers-reduced-motion: reduce.
 */
export default function IntroCurtain() {
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return !window.sessionStorage.getItem(INTRO_SESSION_KEY);
  });
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!visible) return;

    let rafId = 0;
    const start = performance.now();
    const duration = 760;

    const tick = (now: number) => {
      const ratio = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - ratio, 3);
      setProgress(Math.round(eased * 100));

      if (ratio < 1) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      setExiting(true);
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
      window.setTimeout(() => setVisible(false), 580);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[70] bg-[#F5F4F0] text-[#0A0A0D] flex flex-col justify-between p-8 md:p-12 pointer-events-none transition-transform duration-[560ms] ease-[cubic-bezier(0.76,0,0.24,1)]"
      style={{ transform: exiting ? 'translate3d(0, -100%, 0)' : 'translate3d(0, 0, 0)' }}
    >
      <div className="flex items-center justify-between text-xs font-mono text-[#71717A]">
        <span>ElmasCore Studio</span>
        <span>Abidjan · Daloa</span>
      </div>

      <div className="flex items-end justify-between border-t border-[#0A0A0D]/15 pt-6">
        <p className="font-editorial text-3xl md:text-5xl italic text-[#0A0A0D]/80">
          From Data to Systems.
        </p>
        <span className="font-editorial text-7xl md:text-9xl leading-none tabular-nums">
          {String(progress).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
}
