import { useEffect, useRef } from 'react';
import { ReactLenis, useLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';
import { gsap, glideEase, ScrollTrigger, smooth, span } from '../lib/gsap.js';

const OPTIONS = { autoRaf: false, stopInertiaOnNavigate: true, lerp: 0.12 };
const updateTriggers = () => ScrollTrigger.update();
// Journeys longer than this many screens are softened by the veil.
const LONG = 3;
// During a trip a slow frame counts as at most this long (ms): a brief pause, never a leap.
// Under a closed veil nobody sees a leap, so there the trip keeps better time.
const MAX_STEP = 50;
const MAX_STEP_VEILED = 100;

// Where an in-page link leads, honouring the page's scroll padding as the browser would.
function destination(el, limit) {
  if (el.id === 'home') return 0;
  const inset = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0)
    + (parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
  return Math.min(limit, Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - inset)));
}

// Continue keyboard and screen-reader navigation from the section the link led to.
function land(el) {
  el.tabIndex = -1;
  el.addEventListener('blur', () => el.removeAttribute('tabindex'), { once: true });
  el.focus({ preventScroll: true });
}

// The page's single Lenis instance. GSAP's ticker drives it, so scrolling and every timeline
// advance in the same frame; touch and reduced-motion users keep native scrolling.
export default function SmoothScroll() {
  const ref = useRef(null);
  const veilRef = useRef(null);
  useLenis(updateTriggers);

  useEffect(() => {
    const veil = veilRef.current;
    let trip = null;
    let shown = 0;
    let clock = 0;

    // Crossing every pinned scene in under two seconds would flash them past. The veil is a pure
    // function of the distance from either end of the trip, so the page is seen leaving and
    // arriving at a gentle speed. If a trip is interrupted or redirected, it fades, never cuts.
    const drawVeil = (lenis, delta) => {
      let next = 0;
      if (trip && lenis.isLocked) {
        const near = Math.min(Math.abs(lenis.scroll - trip.from), Math.abs(lenis.scroll - trip.to));
        next = trip.long ? smooth(span(near / window.innerHeight, 0.15, 1.6)) : 0;
      } else {
        trip = null;
      }
      next = Math.max(next, shown - delta / 200, 0);
      if (next === shown) return;
      shown = next;
      veil.style.opacity = shown;
      veil.style.visibility = shown ? 'visible' : 'hidden';
    };

    const raf = (_time, delta) => {
      const lenis = ref.current?.lenis;
      if (!lenis) return;
      clock += trip ? Math.min(delta, shown === 1 ? MAX_STEP_VEILED : MAX_STEP) : delta;
      lenis.raf(clock);
      drawVeil(lenis, delta);
    };

    // In-page links (Back to top, the navigation) travel through Lenis alone: the browser's own
    // jump is cancelled, so the two never move the page at the same time.
    const onClick = (event) => {
      const lenis = ref.current?.lenis;
      const link = event.target.closest?.('a[href^="#"]');
      const el = link && document.getElementById(link.hash.slice(1));
      if (!lenis || !el || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      // Already on the way there: let the trip finish. Another link redirects it.
      const travelling = trip && lenis.isLocked;
      if (travelling && trip.el === el) return;
      if (window.location.hash !== link.hash) window.history.pushState(null, '', link.hash);
      const from = window.scrollY;
      const to = destination(el, lenis.limit);
      const screens = Math.abs(to - from) / window.innerHeight;
      trip = { el, from, to, long: screens > LONG };
      lenis.scrollTo(to, {
        duration: Math.min(1.8, 0.8 + screens * 0.3),
        easing: glideEase,
        // Leftover wheel or trackpad momentum must not cancel the trip halfway.
        lock: true,
        force: Boolean(travelling),
        onComplete: () => land(el),
      });
    };

    // First in every frame, so timelines and canvases always see the current scroll position.
    gsap.ticker.add(raf, false, true);
    gsap.ticker.lagSmoothing(0);
    document.addEventListener('click', onClick);
    // Web fonts change text heights above the scenes, so measure again once they are in.
    let live = true;
    document.fonts?.ready.then(() => live && ScrollTrigger.refresh());
    return () => {
      live = false;
      document.removeEventListener('click', onClick);
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
    };
  }, []);

  return (
    <>
      <ReactLenis root ref={ref} options={OPTIONS} />
      <div ref={veilRef} className="travel-veil" aria-hidden="true" />
    </>
  );
}
