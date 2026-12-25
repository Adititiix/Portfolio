import { lerp, smooth } from '../../lib/gsap.js';

// Joint positions in the scene's 400 x 300 artwork, shared by the drawn skeleton and the
// particle field so the two always strike the same pose.
const POSES = [
  { head: [132, 62], ls: [106, 104], rs: [158, 104], le: [92, 146], re: [172, 146], lw: [86, 186], rw: [178, 186], lh: [114, 184], rh: [150, 184], lk: [110, 224], rk: [154, 224], la: [108, 262], ra: [156, 262] },
  { head: [132, 60], ls: [106, 102], rs: [158, 102], le: [66, 104], re: [198, 104], lw: [28, 98], rw: [236, 98], lh: [114, 182], rh: [150, 182], lk: [100, 222], rk: [164, 222], la: [88, 262], ra: [176, 262] },
  { head: [126, 64], ls: [102, 106], rs: [154, 102], le: [80, 142], re: [188, 76], lw: [112, 160], rw: [178, 32], lh: [116, 184], rh: [152, 184], lk: [106, 224], rk: [170, 218], la: [110, 262], ra: [182, 262] },
  { head: [132, 66], ls: [106, 106], rs: [158, 106], le: [78, 74], re: [186, 74], lw: [100, 34], rw: [164, 34], lh: [114, 186], rh: [150, 186], lk: [84, 214], rk: [180, 214], la: [104, 262], ra: [160, 262] },
];

export const JOINTS = Object.keys(POSES[0]).filter((key) => key !== 'head');
export const BONES = [
  ['ls', 'rs'], ['ls', 'le'], ['le', 'lw'], ['rs', 're'], ['re', 'rw'], ['ls', 'lh'], ['rs', 'rh'],
  ['lh', 'rh'], ['lh', 'lk'], ['lk', 'la'], ['rh', 'rk'], ['rk', 'ra'],
];
export const FRAMES = 30;

// Idle sway: a slow lean around the feet plus a breath, shared by the skeleton and its particles.
export const idle = { phase: 0 };
const FEET = [132, 262];
const lean = () => Math.sin(idle.phase) * 0.018;
const breath = () => Math.sin(idle.phase * 2) * 1.5;
export const swayTransform = () => `rotate(${((lean() * 180) / Math.PI).toFixed(3)} ${FEET[0]} ${FEET[1]}) translate(0 ${breath().toFixed(2)})`;
export function swayPoint(point) {
  const angle = lean();
  const dx = point[0] - FEET[0];
  const dy = point[1] + breath() - FEET[1];
  point[0] = FEET[0] + dx - angle * dy;
  point[1] = FEET[1] + dy + angle * dx;
}

// Poses advance in discrete frames, like the calibration capture they illustrate.
export const frameAt = (p) => Math.round(Math.min(1, Math.max(0, p)) * FRAMES);

let cachedFrame = -1;
let cachedPose = POSES[0];
export function poseAt(p) {
  const frame = frameAt(p);
  if (frame === cachedFrame) return cachedPose;
  const at = (frame / FRAMES) * (POSES.length - 1);
  const i = Math.min(POSES.length - 2, Math.floor(at));
  const t = smooth(at - i);
  cachedPose = Object.fromEntries(
    Object.entries(POSES[i]).map(([key, [x, y]]) => {
      const [nx, ny] = POSES[i + 1][key];
      return [key, [lerp(x, nx, t), lerp(y, ny, t)]];
    })
  );
  cachedFrame = frame;
  return cachedPose;
}
