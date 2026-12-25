import { turn } from '../../lib/ambient.js';

const ROWS = [92, 70, 104, 84, 60, 98, 76, 108, 66, 88, 80];
const HITS = [2, 5, 8];
const SOURCES = ['Incident logs', 'Runbooks', 'Schema docs'];
const rowY = (i) => 44 + i * 21;
const cardY = (i) => 34 + i * 62;

// Log lines are scanned, three are pulled out as evidence, and the evidence forms one answer.
function Visual() {
  return (
    <svg viewBox="0 0 400 300" className="scene-svg">
      <rect x="14" y="18" width="170" height="264" rx="10" className="pv-panel" />
      {ROWS.map((width, i) => (
        <g key={i} data-row>
          <rect x="28" y={rowY(i)} width="22" height="7" rx="2" className={HITS.includes(i) ? 'pv-hot' : 'pv-mute'} />
          <rect data-log x="58" y={rowY(i)} width={width} height="7" rx="2" className={HITS.includes(i) ? 'pv-hot-soft' : 'pv-line'} />
        </g>
      ))}
      <rect data-scan x="21" y={rowY(8) - 7} width="156" height="21" rx="5" className="pv-select" />
      {HITS.map((row, i) => (
        <path key={row} data-wire pathLength="1" d={`M177 ${rowY(row) + 3} C 212 ${rowY(row) + 3}, 208 ${cardY(i) + 24}, 240 ${cardY(i) + 24}`} className="scene-wire" />
      ))}
      {SOURCES.map((label, i) => (
        <g key={label} data-card><g data-float>
          <rect x="240" y={cardY(i)} width="146" height="48" rx="8" className="pv-card-hot" />
          <text x="252" y={cardY(i) + 20} className="scene-text">{label}</text>
          <rect x="252" y={cardY(i) + 30} width={[110, 92, 102][i]} height="5" rx="2" className="pv-hot-soft" />
        </g></g>
      ))}
      <path data-wire pathLength="1" d="M313 206 L 313 226" className="scene-wire" />
      <g data-answer>
        <rect x="226" y="226" width="160" height="56" rx="10" className="pv-ink-fill" />
        <text x="240" y="249" className="scene-text scene-text--light">Grounded answer</text>
        <rect x="240" y="260" width="124" height="5" rx="2" className="pv-hot" />
      </g>
    </svg>
  );
}

function animate(tl, q, { reveal: R, hold: H }) {
  tl.from(q('[data-row]'), { x: -70, opacity: 0, duration: R * 0.4, stagger: { amount: R * 0.3 } }, R * 0.3)
    .fromTo(q('[data-scan]'), { y: rowY(0) - rowY(8), opacity: 0 }, { y: rowY(2) - rowY(8), opacity: 1, duration: R * 0.25, ease: 'steps(2)' }, R * 0.75);
  HITS.forEach((row, i) => {
    const at = R + H * 0.18 * i;
    if (i) tl.to(q('[data-scan]'), { y: rowY(row) - rowY(8), duration: H * 0.1, ease: 'steps(3)' }, at);
    tl.fromTo(q('[data-wire]')[i], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: H * 0.12 }, at + H * 0.06)
      .from(q('[data-card]')[i], { x: 60, opacity: 0, duration: H * 0.14, ease: 'power2.out' }, at + H * 0.1);
  });
  tl.fromTo(q('[data-wire]')[3], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: H * 0.1 }, R + H * 0.62)
    .from(q('[data-answer]'), { y: 34, opacity: 0, duration: H * 0.2, ease: 'power2.out' }, R + H * 0.68);
}

// Activity ripples down the log, and the evidence cards hover.
function ambient(q) {
  const logs = q('[data-log]');
  const cards = q('[data-float]');
  let phase = 0;
  let slow = 0;
  return (seconds) => {
    phase = turn(phase, seconds * 1.5);
    slow = turn(slow, seconds * 0.8);
    logs.forEach((log, i) => log.setAttribute('opacity', (0.78 + Math.sin(phase - i * 0.7) * 0.22).toFixed(3)));
    cards.forEach((card, i) => card.setAttribute('transform', `translate(0 ${(Math.sin(slow + i * 1.9) * 1.6).toFixed(2)})`));
  };
}

export default { Visual, animate, ambient, field: 'causora' };
