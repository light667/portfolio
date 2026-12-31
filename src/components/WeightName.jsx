import React, { useEffect, useRef } from 'react';

export const HEAVY = 820;
const LIGHT = 100;

// "Light" set in a variable font. Its letters load their weights on arrival,
// then get lighter as the cursor comes near.
// `weightsRef` shares the live weights with the 3D letters; once those are on screen
// (`drawnRef`), the hidden text keeps its full weight and the browser has no layout to redo.
const WeightName = ({ className = '', style, weightsRef, drawnRef }) => {
  const rootRef = useRef(null);
  const lettersRef = useRef([]);

  useEffect(() => {
    const letters = lettersRef.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const weights = letters.map(() => LIGHT);
    if (weightsRef) weightsRef.current = weights;
    const start = performance.now();
    let pointer = null;
    let frame = 0;
    let last = start;

    const tick = (now) => {
      // Time-based easing, so the motion is the same at any frame rate.
      const step = 1 - Math.exp(-Math.max(0, now - last) / 130);
      last = now;
      const reach = rootRef.current.offsetWidth * 0.3;
      let moving = false;
      letters.forEach((el, i) => {
        let target = now - start > 150 + i * 90 ? HEAVY : LIGHT;
        if (pointer) {
          const r = el.getBoundingClientRect();
          const d = Math.hypot(pointer.x - (r.left + r.width / 2), (pointer.y - (r.top + r.height / 2)) * 0.8);
          const near = Math.max(0, 1 - d / reach);
          target -= (HEAVY - LIGHT) * near * near * (3 - 2 * near);
        }
        const next = weights[i] + (target - weights[i]) * step;
        if (Math.abs(target - next) > 0.6 || now - start < 900) moving = true;
        weights[i] = next;
        if (!drawnRef?.current) el.style.fontWeight = Math.round(next);
      });
      frame = moving ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      if (window.scrollY > 40) return;
      pointer = { x: e.clientX, y: e.clientY };
      wake();
    };
    // Back to full weight before the letters break into sparks.
    const onScroll = () => window.scrollY > 40 && pointer && onLeave();
    const onLeave = () => {
      pointer = null;
      wake();
    };

    letters.forEach((el) => {
      el.style.fontWeight = LIGHT;
    });
    wake();
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [weightsRef, drawnRef]);

  return (
    <span ref={rootRef} aria-hidden="true" className={`flex select-none justify-center ${className}`} style={style}>
      {[...'Light'].map((letter, i) => (
        <span
          key={i}
          data-letter
          ref={(el) => {
            lettersRef.current[i] = el;
          }}
          style={{ fontWeight: HEAVY }}
        >
          {letter}
        </span>
      ))}
    </span>
  );
};

export default WeightName;
