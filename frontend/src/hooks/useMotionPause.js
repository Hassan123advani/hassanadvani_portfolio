import { useState } from 'react';
import { prefersReducedMotion } from '../lib/motion.js';

/** Paused state for a looping graphic; starts paused when the visitor prefers less motion. */
export function useMotionPause() {
  const [paused, setPaused] = useState(prefersReducedMotion);
  return [paused, () => setPaused((p) => !p)];
}
