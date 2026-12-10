import { useRef } from 'react';

/** Makes an element drift slightly toward the cursor while hovered (mouse only, respects reduced motion). */
export function useMagnetic({ strength = 0.28 } = {}) {
  const ref = useRef<HTMLAnchorElement | HTMLButtonElement>(null);

  const onMouseMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce), (hover: none)').matches) return;
    const { left, top, width, height } = el.getBoundingClientRect();
    const x = (e.clientX - left - width / 2) * strength;
    const y = (e.clientY - top - height / 2) * strength;
    el.style.transform = `translate(${x}px, ${y}px)`;
  };

  const onMouseLeave = () => {
    if (!ref.current) return;
    ref.current.style.transform = '';
  };

  return { ref, onMouseMove, onMouseLeave };
}
