import { driver, span } from '../../lib/gsap.js';
import { turn } from '../../lib/ambient.js';
import { BONES, FRAMES, JOINTS, frameAt, idle, poseAt, swayTransform } from './pose.js';

const FEATURES = ['Joint angles', 'Distances', 'Finger states', 'Facial features'];
const start = poseAt(1);
const GHOSTS = [0.09, 0.045];

const Skeleton = ({ ghost }) => (
  <g data-skeleton={ghost ?? 'main'} className={ghost === undefined ? 'scene-bones' : 'scene-bones scene-bones--ghost'}>
    {BONES.map(([a, b]) => <line key={a + b} x1={start[a][0]} y1={start[a][1]} x2={start[b][0]} y2={start[b][1]} />)}
    <circle data-head cx={start.head[0]} cy={start.head[1]} r="20" />
    {ghost === undefined && JOINTS.map((key) => <circle key={key} data-joint cx={start[key][0]} cy={start[key][1]} r="5" />)}
  </g>
);

// A landmark skeleton advances frame by frame with scroll, trailing its previous frames.
function Visual() {
  return (
    <svg viewBox="0 0 400 300" className="scene-svg">
      <rect x="10" y="10" width="248" height="280" rx="12" className="pv-panel" />
      <path d="M24 44 V24 H44 M224 24 H244 V44 M244 256 V276 H224 M44 276 H24 V256" className="scene-corner" />
      {GHOSTS.map((lag) => <Skeleton key={lag} ghost={lag} />)}
      <Skeleton />
      <g data-side>
        <rect x="270" y="44" width="120" height="212" rx="12" className="pv-panel" />
        {FEATURES.map((label, i) => (
          <g key={label}>
            <text x="282" y={70 + i * 36} className="scene-text scene-text--sm">{label}</text>
            <rect x="282" y={78 + i * 36} width="96" height="6" rx="3" className="pv-track" />
            <rect data-bar x="282" y={78 + i * 36} width="96" height="6" rx="3" className="pv-bar" />
          </g>
        ))}
        <text x="282" y="222" className="scene-text scene-text--sm">Calibration frame</text>
        <text data-frame x="282" y="242" className="scene-count">{FRAMES} / {FRAMES}</text>
      </g>
    </svg>
  );
}

function animate(tl, q, { reveal: R, hold: H }) {
  const parts = q('[data-skeleton]').map((group) => ({
    lag: Number(group.dataset.skeleton) || 0,
    lines: [...group.querySelectorAll('line')],
    head: group.querySelector('[data-head]'),
    joints: [...group.querySelectorAll('[data-joint]')],
  }));
  const bars = q('[data-bar]');
  const [count] = q('[data-frame]');
  let last = -1;

  const draw = (p) => {
    const frame = frameAt(p);
    if (frame === last) return;
    last = frame;
    parts.forEach(({ lag, lines, head, joints }) => {
      const pose = poseAt(p - lag);
      BONES.forEach(([a, b], i) => {
        lines[i].setAttribute('x1', pose[a][0]);
        lines[i].setAttribute('y1', pose[a][1]);
        lines[i].setAttribute('x2', pose[b][0]);
        lines[i].setAttribute('y2', pose[b][1]);
      });
      head.setAttribute('cx', pose.head[0]);
      head.setAttribute('cy', pose.head[1]);
      joints.forEach((dot, i) => {
        dot.setAttribute('cx', pose[JOINTS[i]][0]);
        dot.setAttribute('cy', pose[JOINTS[i]][1]);
      });
    });
    bars.forEach((bar, i) => bar.setAttribute('width', 96 * span(p, i * 0.12, 0.6 + i * 0.13)));
    count.textContent = `${String(frame).padStart(2, '0')} / ${FRAMES}`;
  };

  draw(0);
  // Same range as the particle field's local progress for this scene.
  tl.fromTo(driver(draw), { p: 0 }, { p: 1, duration: H * 0.9 }, R)
    .from(q('[data-side]'), { x: 70, opacity: 0, duration: R * 0.5, ease: 'power2.out' }, R * 0.5);
}

// The figure sways and breathes in whichever pose scroll has put it, and the frame marks pulse.
function ambient(q) {
  const figures = q('[data-skeleton]');
  const [corner] = q('.scene-corner');
  return (seconds) => {
    idle.phase = turn(idle.phase, seconds * 0.9);
    const sway = swayTransform();
    figures.forEach((figure) => figure.setAttribute('transform', sway));
    corner.setAttribute('opacity', (0.75 + Math.sin(idle.phase * 2) * 0.25).toFixed(3));
  };
}

export default { Visual, animate, ambient, field: 'posesense' };
