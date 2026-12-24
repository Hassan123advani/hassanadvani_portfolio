import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../lib/motion.js';

/** Two rows of technology names that slide in opposite directions as the page scrolls. */
export default function TechBand({ names }) {
  const ref = useRef(null);
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const el = ref.current;
    let raf = 0;
    const place = () => {
      raf = 0;
      const box = el.getBoundingClientRect();
      if (box.bottom < -50 || box.top > innerHeight + 50) return;
      el.style.setProperty('--p', ((innerHeight - box.top) / (innerHeight + box.height)).toFixed(4));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(place);
    };
    place();
    addEventListener('scroll', on, { passive: true });
    return () => {
      removeEventListener('scroll', on);
      cancelAnimationFrame(raf);
    };
  }, [names.length]);

  const half = Math.ceil(names.length / 2);
  const rows = [names.slice(0, half), names.slice(half)];
  return (
    <div className="tech-band" ref={ref} aria-hidden="true">
      {rows.map((row, i) => (
        <p key={row[0] || i} className="tech-band__row">
          {[...row, ...row, ...row].map((n, k) => (
            <span key={`${n}-${k}`}>{n}</span>
          ))}
        </p>
      ))}
    </div>
  );
}
