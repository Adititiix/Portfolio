// Lets sections with a solid full-screen ground tell the fixed page background that nobody can
// see it, so it can stop drawing. Several sections may cover it at once.
const covers = new Set();
const listeners = new Set();

export function coverBackdrop(key, covered) {
  const before = covers.size > 0;
  if (covered) covers.add(key);
  else covers.delete(key);
  const after = covers.size > 0;
  if (before !== after) listeners.forEach((listener) => listener(after));
}

export function onBackdropCover(listener) {
  listeners.add(listener);
  listener(covers.size > 0);
  return () => listeners.delete(listener);
}
