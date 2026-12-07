import React, { useRef, useState } from 'react';
import { useMotionSettings, useVisibleReveal } from '../utils/motion';

/**
 * Envuelve un bloque principal para animar su entrada escalonada (opacity + translateY 8px->0).
 * Respeta límite máximo de elementos simultáneos, IntersectionObserver y limpia will-change al terminar.
 */
export default function StaggerBlock({
  index = 0,
  maxItems = 6,
  className = '',
  children
}) {
  const ref = useRef(null);
  const { reducedMotion } = useMotionSettings();
  const shouldStagger = index < maxItems;
  const visible = useVisibleReveal(ref, { enabled: shouldStagger && !reducedMotion });
  const [done, setDone] = useState(false);

  const animClass =
    shouldStagger && visible && !done
      ? 'stagger-enter will-animate'
      : shouldStagger && !visible
      ? 'opacity-0'
      : '';

  return (
    <div
      ref={ref}
      style={shouldStagger ? { '--stagger-index': index } : undefined}
      onAnimationEnd={() => setDone(true)}
      className={`${animClass} ${className}`.trim()}
    >
      {children}
    </div>
  );
}
