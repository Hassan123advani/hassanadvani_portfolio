import PauseButton from '../ui/PauseButton.jsx';
import { useMotionPause } from '../../hooks/useMotionPause.js';
import { cdn } from '../../lib/format.js';

/** Decorative: three columns of project screenshots drifting past each other. */
export default function ProjectWall({ projects }) {
  const [paused, toggle] = useMotionPause();
  const covers = projects.map((p) => p.coverImage?.url).filter(Boolean);
  if (covers.length < 6) return null;
  const columns = [0, 1, 2].map((c) => covers.filter((_, i) => i % 3 === c));
  return (
    <div className={`wall ${paused ? 'is-paused' : ''}`}>
      <div className="wall__columns" aria-hidden="true">
        {columns.map((list, c) => (
          <div key={list[0]} className="wall__column" style={{ '--c': c }}>
            {/* Twice, so the loop has no seam */}
            {[...list, ...list].map((url, i) => (
              <img key={`${url}-${i}`} src={cdn(url, { w: 420, h: 262 })} alt="" width="420" height="262" decoding="async" />
            ))}
          </div>
        ))}
      </div>
      <PauseButton paused={paused} onToggle={toggle} />
    </div>
  );
}
