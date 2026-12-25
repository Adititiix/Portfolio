import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

// The scroll-driven sections need motion to be welcome and enough height to compose a scene.
// Otherwise (reduced motion, phones in landscape) the static layouts render instead.
const motion = window.matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 481px)');
const compact = window.matchMedia('(max-width: 860px)');

const listeners = new Set();

// Scene lengths follow the viewport, so rotating a device or swapping layouts moves everything
// below. Remember how far through which section the reader is, and return there afterwards.
let size = [window.innerWidth, window.innerHeight];
let place = null;
const readingLine = () => window.innerHeight * 0.4;

const remember = () => {
  // A scroll event caused by the resize itself must not overwrite the real position.
  if (size[0] !== window.innerWidth || size[1] !== window.innerHeight) return;
  const line = readingLine();
  for (const el of document.querySelectorAll('main > section[id]')) {
    const { top, height } = el.getBoundingClientRect();
    if (top <= line && top + height > line) place = { id: el.id, ratio: (line - top) / height };
  }
};

const restore = () => {
  const el = place && document.getElementById(place.id);
  if (!el) return;
  const { top, height } = el.getBoundingClientRect();
  window.scrollTo({ top: window.scrollY + top + height * place.ratio - readingLine(), behavior: 'instant' });
};

// Measured once scrolling pauses, not on every scroll event.
let settle = 0;
window.addEventListener('scroll', () => {
  clearTimeout(settle);
  settle = setTimeout(remember, 120);
}, { passive: true });
window.addEventListener('resize', () => {
  const [width, height] = size;
  size = [window.innerWidth, window.innerHeight];
  // Ignore the small height changes of mobile browser toolbars.
  if (width !== size[0] || Math.abs(size[1] / height - 1) > 0.25) restore();
});
motion.addEventListener('change', () => {
  flushSync(() => listeners.forEach((notify) => notify()));
  restore();
});

const subscribeMotion = (notify) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};

const subscribeCompact = (notify) => {
  compact.addEventListener('change', notify);
  return () => compact.removeEventListener('change', notify);
};

export const useMotionAllowed = () => useSyncExternalStore(subscribeMotion, () => motion.matches);
export const useCompact = () => useSyncExternalStore(subscribeCompact, () => compact.matches);
