import { gsap } from './gsap.js';

const TAU = Math.PI * 2;
// Ambient drift is slow, so about 30 updates a second looks the same as 60 at half the cost.
const STEP_MS = 30;
// After a hidden tab or a long frame, continue from where things were instead of jumping ahead.
const MAX_STEP_MS = 60;

// Advance a phase and keep it within one turn, so time never grows without bound. Use phases
// only inside periodic functions (whole multiples), and the wrap is invisible.
export const turn = (phase, by) => (((phase + by) % TAU) + TAU) % TAU;

// Time-driven motion, independent of scroll and pointer. It shares GSAP's single
// requestAnimationFrame loop with Lenis and ScrollTrigger rather than starting another, runs
// only while `el` is on screen, and keeps its state while paused, so nothing ever restarts.
// `urgent` lets a caller ask for a full-rate update, for example while the page is scrolling.
export function startAmbient(el, update, urgent) {
  let pending = 0;
  let running = false;
  const step = (_time, delta) => {
    pending += delta;
    if (pending < STEP_MS && !urgent?.()) return;
    const seconds = Math.min(pending, MAX_STEP_MS) / 1000;
    pending = 0;
    update(seconds);
  };
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting === running) return;
    running = entry.isIntersecting;
    pending = 0;
    if (running) gsap.ticker.add(step);
    else gsap.ticker.remove(step);
  });
  observer.observe(el);
  return () => {
    observer.disconnect();
    gsap.ticker.remove(step);
  };
}
