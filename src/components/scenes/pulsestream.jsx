import { turn } from '../../lib/ambient.js';

const BARS = Array.from({ length: 41 }, (_, i) => 16 + Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.21)) * 120);

// A live waveform swells, flattens into a seam, and opens into the app's responsive layouts.
function Visual() {
  return (
    <svg viewBox="0 0 400 300" className="scene-svg">
      <g data-desktop>
        <rect x="10" y="22" width="276" height="240" rx="12" className="pv-panel" />
        <line x1="10" y1="48" x2="286" y2="48" className="pv-rule" />
        {[28, 42, 56].map((x) => <circle key={x} cx={x} cy="35" r="4" className="pv-mute" />)}
        <rect x="26" y="62" width="156" height="104" rx="8" className="pv-card-hot" />
        <path data-play d="M94 98 L118 114 L94 130 Z" className="pv-ink-fill" />
        <rect x="26" y="180" width="110" height="10" rx="3" className="pv-ink" />
        <rect x="26" y="198" width="148" height="6" rx="3" className="pv-line" />
        <rect x="26" y="210" width="120" height="6" rx="3" className="pv-line" />
        <rect x="26" y="228" width="64" height="18" rx="9" className="pv-hot" />
      </g>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} data-comment><g data-float>
          <rect x="196" y={62 + i * 47} width="78" height="39" rx="7" className={i % 2 ? 'pv-card' : 'pv-card-hot'} />
          <circle cx="209" cy={76 + i * 47} r="6" className="pv-hot" />
          <rect x="220" y={73 + i * 47} width="42" height="5" rx="2" className="pv-ink" />
          <rect x="203" y={88 + i * 47} width={[60, 50, 62, 44][i]} height="4" rx="2" className="pv-line" />
        </g></g>
      ))}
      <g data-phone>
        <rect x="302" y="74" width="88" height="188" rx="16" className="pv-panel" />
        <rect x="332" y="82" width="28" height="4" rx="2" className="pv-mute" />
        <rect x="312" y="96" width="68" height="48" rx="6" className="pv-card-hot" />
        <path data-play d="M340 112 L352 120 L340 128 Z" className="pv-ink-fill" />
        {[0, 1, 2].map((i) => <rect key={i} x="312" y={154 + i * 32} width="68" height="25" rx="5" className="pv-card" />)}
      </g>
      <g data-wave>
        {BARS.map((height, i) => (
          <rect key={i} data-pulse x={8 + i * 9.5} y={150 - height / 2} width="4.5" height={height} rx="2.2" className={i % 4 ? 'pv-hot' : 'pv-ink'} />
        ))}
      </g>
    </svg>
  );
}

function animate(tl, q, { reveal: R, hold: H }) {
  const seam = R + H * 0.18;
  tl.fromTo(q('[data-pulse]'), { scaleY: 0.08, transformOrigin: '50% 50%' }, { scaleY: 1, duration: R * 0.45, stagger: { amount: R * 0.3 }, ease: 'sine.inOut' }, R * 0.25)
    .to(q('[data-pulse]'), { scaleY: 0.03, duration: H * 0.2, stagger: { amount: H * 0.08, from: 'center' }, ease: 'power2.inOut' }, seam - H * 0.18)
    .fromTo(q('[data-desktop]'), { scaleY: 0, svgOrigin: '148 150' }, { scaleY: 1, duration: H * 0.3, ease: 'power2.out' }, seam)
    .fromTo(q('[data-phone]'), { scaleY: 0, svgOrigin: '346 150' }, { scaleY: 1, duration: H * 0.3, ease: 'power2.out' }, seam + H * 0.06)
    .to(q('[data-wave]'), { opacity: 0, duration: H * 0.12 }, seam + H * 0.04)
    .from(q('[data-comment]'), { y: 46, opacity: 0, duration: H * 0.16, stagger: H * 0.08, ease: 'power2.out' }, seam + H * 0.24);
}

// The waveform keeps evolving while it is on stage; afterwards the comment feed and play marks
// carry the movement.
function ambient(q) {
  const [wave] = q('[data-wave]');
  const bars = q('[data-pulse]');
  const comments = q('[data-float]');
  const plays = q('[data-play]');
  let phase = 0;
  let slow = 0;
  return (seconds) => {
    phase = turn(phase, seconds * 2.2);
    slow = turn(slow, seconds * 0.9);
    if (wave.style.opacity !== '0') {
      bars.forEach((bar, i) => {
        const height = BARS[i] * (0.72 + Math.sin(phase - i * 0.45) * 0.18 + Math.sin(slow * 2 + i * 1.3) * 0.1);
        bar.setAttribute('height', height.toFixed(1));
        bar.setAttribute('y', (150 - height / 2).toFixed(1));
      });
    }
    comments.forEach((comment, i) => comment.setAttribute('transform', `translate(0 ${(Math.sin(slow - i * 0.8) * 1.4).toFixed(2)})`));
    plays.forEach((play) => play.setAttribute('opacity', (0.8 + Math.sin(slow * 2) * 0.2).toFixed(3)));
  };
}

export default { Visual, animate, ambient, field: 'pulsestream' };
