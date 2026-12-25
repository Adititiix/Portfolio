import { turn } from '../../lib/ambient.js';

const TICKS = Array.from({ length: 36 }, (_, i) => (i * 360) / 36);
const half = (r, side) => `M200 ${150 - r} A ${r} ${r} 0 0 ${side} 200 ${150 + r}`;

// Two parties hold half a key each. The halves turn, meet, and lock into one session key.
function Visual() {
  return (
    <svg viewBox="0 0 400 300" className="scene-svg scene-svg--dark">
      <g data-dial><g data-spin>
        {TICKS.map((angle) => (
          <line key={angle} data-tick x1="200" y1="26" x2="200" y2={angle % 90 === 0 ? 44 : 36} transform={`rotate(${angle} 200 150)`} className="scene-tick" />
        ))}
      </g></g>
      <g data-left>
        <path d={half(92, 0)} className="scene-ring" />
        <path d={half(70, 0)} className="scene-ring scene-ring--thin" />
        <path d="M200 94 A 56 56 0 0 0 200 206 V172 H216 V128 H200 Z" className="scene-half" data-glow />
      </g>
      <g data-right>
        <path d={half(92, 1)} className="scene-ring scene-ring--b" />
        <path d={half(70, 1)} className="scene-ring scene-ring--thin" />
        <path d="M200 94 A 56 56 0 0 1 200 206 V172 H216 V128 H200 Z" className="scene-half scene-half--b" data-glow />
      </g>
      <g data-lock>
        <path data-shackle d="M184 140 v-14 a16 16 0 0 1 32 0 v14" className="scene-shackle" />
        <rect x="172" y="138" width="56" height="44" rx="8" className="scene-lock" />
        <circle cx="200" cy="157" r="5" className="pv-ink-fill" />
        <rect x="198" y="159" width="4" height="12" rx="2" className="pv-ink-fill" />
      </g>
      <text data-label x="0" y="12" className="scene-text scene-text--light">X25519 ECDH</text>
      <text data-label x="400" y="12" textAnchor="end" className="scene-text scene-text--blush">AES-256-GCM</text>
    </svg>
  );
}

function animate(tl, q, { reveal: R, hold: H }) {
  const meet = R + H * 0.45;
  tl.fromTo(q('[data-left]'), { x: -120, rotation: -120, svgOrigin: '200 150' }, { x: 0, rotation: 0, duration: meet - R * 0.2, ease: 'power1.inOut' }, R * 0.2)
    .fromTo(q('[data-right]'), { x: 120, rotation: 120, svgOrigin: '200 150' }, { x: 0, rotation: 0, duration: meet - R * 0.2, ease: 'power1.inOut' }, R * 0.2)
    .fromTo(q('[data-dial]'), { rotation: -90, svgOrigin: '200 150' }, { rotation: 60, duration: R + H }, 0)
    .fromTo(q('[data-tick]'), { opacity: 0.2 }, { opacity: 1, duration: H * 0.05, stagger: { amount: H * 0.5 } }, R + H * 0.1)
    .fromTo(q('[data-lock]'), { scale: 0, svgOrigin: '200 150' }, { scale: 1, duration: H * 0.2, ease: 'back.out(1.6)' }, meet - H * 0.05)
    .fromTo(q('[data-shackle]'), { y: -14 }, { y: 0, duration: H * 0.12, ease: 'power3.in' }, meet + H * 0.18)
    .from(q('[data-label]'), { y: 16, opacity: 0, duration: H * 0.15, stagger: H * 0.06 }, meet);
}

// The dial keeps turning and the key halves glow in alternation; the lock itself stays shut.
function ambient(q) {
  const [spin] = q('[data-spin]');
  const glows = q('[data-glow]');
  let angle = 0;
  let phase = 0;
  return (seconds) => {
    angle = turn(angle, seconds * 0.06);
    phase = turn(phase, seconds * 1.1);
    spin.setAttribute('transform', `rotate(${((angle * 180) / Math.PI).toFixed(2)} 200 150)`);
    glows.forEach((glow, i) => glow.setAttribute('opacity', (0.8 + Math.sin(phase + i * Math.PI) * 0.2).toFixed(3)));
  };
}

export default { Visual, animate, ambient, field: 'trustvault' };
