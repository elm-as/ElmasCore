import React, { useEffect, useRef } from 'react';

/**
 * Difference-blend gallery cursor expanding over interactive elements on desktop fine-pointer devices.
 * Automatically adapts to both noir (#08080A) and chalk (#F3F2EE) sections via mix-blend-difference.
 */
export default function MagneticCursor() {
  const discRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;

    const disc = discRef.current;
    if (!disc) return;

    const pos = { x: -100, y: -100, targetX: -100, targetY: -100, visible: false };
    let rafId = 0;

    const handleMove = (event: PointerEvent) => {
      pos.targetX = event.clientX;
      pos.targetY = event.clientY;
      if (!pos.visible) {
        pos.x = event.clientX;
        pos.y = event.clientY;
        pos.visible = true;
        disc.style.opacity = '1';
      }

      const target = event.target as HTMLElement | null;
      const expand = Boolean(target?.closest('[data-cursor="expand"], a, button'));
      disc.dataset.expanded = expand ? 'true' : 'false';
    };

    const handleLeave = () => {
      pos.visible = false;
      disc.style.opacity = '0';
    };

    const tick = () => {
      pos.x += (pos.targetX - pos.x) * 0.16;
      pos.y += (pos.targetY - pos.y) * 0.16;
      const scale = disc.dataset.expanded === 'true' ? 2.8 : 1;
      disc.style.transform = `translate3d(${(pos.x - 10).toFixed(1)}px, ${(pos.y - 10).toFixed(1)}px, 0) scale(${scale})`;
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('pointerleave', handleLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('pointerleave', handleLeave);
    };
  }, []);

  return (
    <div aria-hidden="true" className="hidden md:block pointer-events-none fixed inset-0 z-50">
      <div
        ref={discRef}
        className="w-5 h-5 rounded-full bg-[#F3F2EE] mix-blend-difference opacity-0 transition-opacity duration-200 will-change-transform"
      />
    </div>
  );
}
