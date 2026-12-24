import { useEffect, useRef, useState } from 'react';
import Icon from '../ui/Icon.jsx';
import { prefersReducedMotion } from '../../lib/motion.js';

const GAP = 46;
const REACH = 190;

/**
 * The hero's moving background: the diamond weave of the tie in the portrait.
 * A slow wave runs through it and it parts around the pointer. It stops when off
 * screen or in a background tab, and the visitor can pause it.
 */
export default function HeroLattice() {
  const ref = useRef(null);
  const [paused, setPaused] = useState(prefersReducedMotion);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas.parentElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let t = 6;
    let onScreen = true;
    const pointer = { x: -999, y: -999, power: 0, target: 0 };

    const point = (c, r) => {
      const x = c * GAP + (r % 2 ? GAP / 2 : 0);
      const y = (r * GAP) / 2;
      const wave = Math.sin(x * 0.006 + y * 0.009 - t * 0.9);
      const dx = x - pointer.x;
      const dy = y - pointer.y;
      const d = Math.hypot(dx, dy) || 1;
      const near = Math.max(0, 1 - d / REACH) * pointer.power;
      return { x: x + wave * 5 + (dx / d) * near * 26, y: y + Math.cos(x * 0.007 - t * 0.7) * 6 + (dy / d) * near * 26, glow: Math.max(0, wave) ** 3, near };
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const cols = Math.ceil(w / GAP) + 1;
      const rows = Math.ceil((h * 2) / GAP) + 1;
      const grid = [];
      for (let r = -1; r <= rows; r += 1) {
        const row = [];
        for (let c = -1; c <= cols; c += 1) row.push(point(c, r + 2));
        grid.push(row);
      }
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.075)';
      ctx.beginPath();
      grid.forEach((row, i) => {
        const next = grid[i + 1];
        if (!next) return;
        // Odd rows sit half a cell to the right, so each knot joins two knots below it.
        const shift = i % 2 ? -1 : 0;
        row.forEach((p, c) => {
          [next[c + shift], next[c + shift + 1]].forEach((q) => {
            if (!q) return;
            ctx.moveTo(p.x, p.y - GAP);
            ctx.lineTo(q.x, q.y - GAP);
          });
        });
      });
      ctx.stroke();
      grid.forEach((row) =>
        row.forEach((p) => {
          const a = 0.1 + p.glow * 0.4 + p.near * 0.5;
          const s = 1.4 + p.glow * 1.8 + p.near * 2;
          ctx.fillStyle = `rgba(247, 196, 206, ${a})`;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - GAP - s);
          ctx.lineTo(p.x + s, p.y - GAP);
          ctx.lineTo(p.x, p.y - GAP + s);
          ctx.lineTo(p.x - s, p.y - GAP);
          ctx.fill();
        }),
      );
    };

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 30) return; // about 30 fps is enough for a slow wave
      t += Math.min(0.1, (now - last) / 1000);
      last = now;
      pointer.power += (pointer.target - pointer.power) * 0.12;
      draw();
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      if (!paused && onScreen && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const resize = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = hero.clientWidth;
      h = hero.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    const move = (e) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = e.clientX - box.left;
      pointer.y = e.clientY - box.top;
      pointer.target = 1;
    };
    const leave = () => {
      pointer.target = 0;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(hero);
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    io.observe(hero);
    hero.addEventListener('pointermove', move, { passive: true });
    hero.addEventListener('pointerleave', leave);
    document.addEventListener('visibilitychange', sync);
    resize();
    sync();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', leave);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [paused]);

  return (
    <>
      <canvas ref={ref} className="hero__lattice" aria-hidden="true" />
      <button type="button" className="hero__pause" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play background animation' : 'Pause background animation'}>
        <Icon name={paused ? 'play' : 'pause'} size={16} />
      </button>
    </>
  );
}
