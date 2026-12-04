import { useEffect, useState } from 'react';

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Types each phrase, pauses, deletes it, moves to the next.
 * Screen readers get the full list once (the animated text is aria-hidden);
 * with prefers-reduced-motion the phrases are shown statically.
 */
export default function TypingText({ phrases = [], className = '', typeMs = 70, deleteMs = 35, holdMs = 1600 }) {
  const [still] = useState(reduced);
  const [i, setI] = useState(0);
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const phrase = phrases[i % (phrases.length || 1)] || '';

  useEffect(() => {
    if (still || !phrases.length) return undefined;
    let delay = deleting ? deleteMs : typeMs;
    if (!deleting && text === phrase) delay = holdMs;
    if (deleting && text === '') delay = 300;
    const t = setTimeout(() => {
      if (!deleting && text === phrase) setDeleting(true);
      else if (deleting && text === '') {
        setDeleting(false);
        setI((n) => n + 1);
      } else setText(deleting ? phrase.slice(0, text.length - 1) : phrase.slice(0, text.length + 1));
    }, delay);
    return () => clearTimeout(t);
  }, [still, phrases.length, phrase, text, deleting, typeMs, deleteMs, holdMs]);

  if (!phrases.length) return null;
  return (
    <span className={`typing ${className}`}>
      <span className="sr-only">{phrases.join(', ')}</span>
      <span aria-hidden="true">
        {still ? phrases.join(' · ') : text}
        {!still && <span className="typing__caret" />}
      </span>
    </span>
  );
}
