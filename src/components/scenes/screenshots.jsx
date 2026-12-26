import { turn } from '../../lib/ambient.js';
import { driver, lerp, smooth, span } from '../../lib/gsap.js';

// Real screenshots. A lens slides across the current one, showing the next inside it, then
// opens until the next fills the frame. Works for any number of images.
function Visual({ shots }) {
  return (
    <div className="shots">
      <div className="shots__window" data-field-box>
        <div className="shots__bar" aria-hidden="true"><i /><i /><i /></div>
        <div className="shots__view">
          {shots.map((shot) => (
            <img key={shot.src} data-shot className="shots__img" src={shot.src} alt={shot.alt} decoding="async" draggable="false" />
          ))}
          <span data-lens className="shots__lens" aria-hidden="true" />
        </div>
      </div>
      <div className="shots__captions">
        {shots.map((shot, i) => (
          <p key={shot.src} data-caption className="shots__caption">
            <span className="mono">Screenshot {i + 1}/{shots.length}</span>
            {shot.caption ?? shot.alt}
          </p>
        ))}
      </div>
    </div>
  );
}

// The lens hovers slightly while it is open. Its position is set here and used below, so the
// ring and the picture inside it always move together. The screenshots themselves stay still.
const hover = { a: 0, b: 0 };
// Set by animate and picked up by the ambient call right after it, so each project keeps its own.
let redraw = null;

function animate(tl, q, { reveal: R, hold: H }) {
  redraw = null;
  const images = q('[data-shot]');
  const captions = q('[data-caption]');
  const [lens] = q('[data-lens]');
  const view = lens.parentElement;
  tl.from(q('.shots__window'), { y: 90, rotation: 3, duration: R * 0.7, ease: 'power2.out' }, R * 0.3);

  const steps = images.length - 1;
  if (!steps) return;
  // Slight overlap into the reveal so the first swap starts as the scene settles.
  const from = R * 0.95;
  const each = (H * 1.02) / steps;
  const swaps = [];
  images.slice(1).forEach((image, i) => {
    const flip = i % 2 === 1;
    const apply = (p) => {
      const w = view.clientWidth;
      const h = view.clientHeight;
      const travel = smooth(span(p, 0.08, 0.66));
      const x = w * lerp(flip ? 0.8 : 0.2, flip ? 0.35 : 0.65, travel) + Math.sin(hover.a) * w * 0.012;
      const y = h * lerp(0.3, 0.6, travel) + Math.cos(hover.b) * h * 0.018;
      const small = Math.min(w, h) * (0.24 + Math.sin(hover.b * 2) * 0.006) * smooth(span(p, 0, 0.18));
      const r = small + Math.hypot(w, h) * smooth(span(p, 0.6, 0.98)) ;
      image.style.clipPath = p >= 0.98 ? 'none' : `circle(${r.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
      if (p > 0 && p < 1) {
        lens.style.transform = `translate(${x - 100}px, ${y - 100}px) scale(${r / 100})`;
        lens.style.opacity = r > 1 && p < 0.98 ? 1 : 0;
      }
      const swap = smooth(span(p, 0.6, 0.85));
      captions[i + 1].style.opacity = swap;
      captions[i].style.opacity = 1 - swap;
    };
    apply(0);
    const target = driver(apply);
    swaps.push(() => target.p > 0 && target.p < 0.98 && apply(target.p));
    tl.fromTo(target, { p: 0 }, { p: 1, duration: each, immediateRender: false }, from + each * i);
  });
  // Setting up each swap also shows the caption before it, so only now settle on the first.
  captions.forEach((caption, i) => (caption.style.opacity = i ? 0 : 1));
  redraw = () => swaps.forEach((swap) => swap());
}

const ambient = () => {
  const draw = redraw;
  return (seconds) => {
    hover.a = turn(hover.a, seconds * 0.9);
    hover.b = turn(hover.b, seconds * 0.7);
    draw?.();
  };
};

export default { Visual, animate, ambient, field: 'orbit' };
