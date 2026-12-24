import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/motion.js';

/**
 * Plays an entrance once, when the element scrolls into view.
 * kind: 'rise' (default), 'title' (stretches out to full width) or 'wipe' (images).
 * With reduced motion, or without IntersectionObserver, content is simply shown.
 */
export default function Reveal({ as: Tag = 'div', className = '', delay = 0, kind = 'rise', style, children, ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(() => prefersReducedMotion() || typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    if (shown) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        // Also show anything already scrolled past (deep links, fast scrolling).
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) setShown(true);
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [shown]);

  return (
    <Tag ref={ref} className={`reveal reveal--${kind} ${shown ? 'is-in' : ''} ${className}`} style={delay ? { ...style, '--d': `${delay}ms` } : style} {...rest}>
      {children}
    </Tag>
  );
}
