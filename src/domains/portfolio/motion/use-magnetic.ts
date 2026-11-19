import { useCallback, useEffect, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';

interface MagneticResult<T extends HTMLElement> {
  ref: RefObject<T | null>;
  onPointerMove: (event: ReactPointerEvent<T>) => void;
  onPointerLeave: () => void;
}

/**
 * Applies compositor-only translate3d magnetic pull toward the pointer on fine-pointer devices.
 * Automatically disabled when prefers-reduced-motion: reduce is active.
 */
export function useMagnetic<T extends HTMLElement>(strength = 0.28): MagneticResult<T> {
  const ref = useRef<T | null>(null);
  const enabledRef = useRef(false);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    enabledRef.current = fine && !reduced;
  }, []);

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<T>) => {
      const node = ref.current;
      if (!node || !enabledRef.current) return;

      const rect = node.getBoundingClientRect();
      const dx = (event.clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (event.clientY - (rect.top + rect.height / 2)) * strength;
      node.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    },
    [strength]
  );

  const onPointerLeave = useCallback(() => {
    const node = ref.current;
    if (!node) return;
    node.style.transform = 'translate3d(0px, 0px, 0)';
  }, []);

  return { ref, onPointerMove, onPointerLeave };
}
