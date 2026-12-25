import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

// The one place GSAP is configured, so plugins are registered exactly once.
gsap.registerPlugin(ScrollTrigger, useGSAP);

export { gsap, ScrollTrigger, useGSAP };

export const clamp01 = (n) => Math.min(1, Math.max(0, n));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);
// Long programmatic scrolls: leave gently, land gently.
export const glideEase = (t) => (t < 0.5 ? 8 * t ** 4 : 1 - 8 * (1 - t) ** 4);
// Constant speed with a short ramp at each end, for movement that should track the scroll.
export const evenEase = (t) => (t < 0.2 ? 3.125 * t * t : t > 0.8 ? 1 - 3.125 * (1 - t) ** 2 : 1.25 * (t - 0.1));
// Progress of `v` through the range a..b, clamped to 0..1.
export const span = (v, a, b) => clamp01((v - a) / (b - a));

// Lenis already smooths the wheel, so timelines follow it exactly. Touch scrolling stays
// native, so there a short catch-up hides the uneven steps of the browser's scroll events.
export const scrubAmount = () => (window.matchMedia('(pointer: coarse)').matches ? 0.35 : true);

// A tween target whose `p` runs `apply` whenever GSAP writes to it. Unlike onUpdate this also
// runs when ScrollTrigger renders silently (refresh, reload mid-page), so nothing goes stale.
export function driver(apply) {
  let value = 0;
  return {
    get p() {
      return value;
    },
    set p(next) {
      value = next;
      apply(next);
    },
  };
}

// Section lengths live in CSS (in vh, per breakpoint); timelines read them from there.
export function readUnits(el, ...names) {
  const style = getComputedStyle(el);
  return names.map((name) => parseFloat(style.getPropertyValue(`--${name}`)) || 0);
}
