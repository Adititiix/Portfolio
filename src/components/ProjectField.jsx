import { useRef } from 'react';
import { startAmbient, turn } from '../lib/ambient.js';
import { ScrollTrigger, clamp01, lerp, readUnits, smooth, span, useGSAP } from '../lib/gsap.js';
import { BONES, poseAt, swayPoint } from './scenes/pose.js';

const TAU = Math.PI * 2;
const WIRES = [[0.44, 0.3, 0.6, 0.193], [0.44, 0.51, 0.6, 0.4], [0.44, 0.72, 0.6, 0.607]];

// Every formation maps a particle (index share `u`, fixed random `a`/`b`) and the scene's local
// progress to a point in the scene's artwork box, where 0..1 spans the box. `flow` (0..1, looping)
// and `phase` (0..2pi, looping) are driven by time and keep it moving between scrolls. out[2]
// scales the particle, shrinking it to nothing where a looping path starts over.
const FORMATIONS = {
  // Log lines streaming above the panel, and evidence travelling along the wires.
  causora(u, a, b, t, out, flow) {
    if (u < 0.4) {
      const [x0, y0, x1, y1] = WIRES[Math.floor(b * 3) % 3];
      const s = (a + t * 1.4 + flow * 2) % 1;
      out[0] = lerp(x0, x1, s);
      out[1] = lerp(y0, y1, smooth(s)) + (u - 0.2) * 0.03;
      out[2] = ends(s);
    } else {
      const row = Math.floor(b * 4);
      out[0] = (a + (row % 2 ? 1 : -1) * (t * 0.25 + flow) + 2) % 1;
      out[2] = ends(out[0]);
      out[1] = -0.02 - row * 0.034;
    }
  },
  // Circling the screenshot window, never over it, and tight along the bottom where captions sit.
  orbit(u, a, b, t, out, flow) {
    const gap = 0.02 + b * b * 0.09;
    const s = ((a + t * 0.35 + flow) % 1) * 4;
    const side = Math.floor(s);
    const f = lerp(-gap, 1 + gap, s - side);
    out[0] = side === 0 ? f : side === 1 ? 1 + gap : side === 2 ? 1 - f : -gap;
    out[1] = side === 0 ? -gap * 1.6 : side === 1 ? Math.min(1.03, f) : side === 2 ? 1.012 + b * 0.02 : Math.min(1.03, 1 - f);
  },
  // Counter-rotating rings around the vault dial (radii corrected for the 4:3 box).
  trustvault(u, a, b, t, out, flow) {
    const ring = Math.floor(u * 3);
    const angle = (a + (ring % 2 ? -flow : flow)) * TAU + t * (ring % 2 ? -2.2 : 1.6);
    const r = [0.44, 0.47, 0.5][ring] + b * 0.012;
    out[0] = 0.5 + Math.cos(angle) * r * 0.75;
    out[1] = 0.5 + Math.sin(angle) * r;
  },
  // Dust along the bones of the skeleton's current frame.
  posesense(u, a, b, t, out, flow) {
    const pose = poseAt(t);
    if (u < 0.75) {
      const [from, to] = BONES[Math.floor(u * 1600) % BONES.length];
      out[0] = (lerp(pose[from][0], pose[to][0], a) + (b - 0.5) * 13);
      out[1] = (lerp(pose[from][1], pose[to][1], a) + (b - 0.5) * 13);
      swayPoint(out);
      out[0] /= 400;
      out[1] /= 300;
    } else {
      const angle = (a + flow) * TAU;
      out[0] = 0.335 + Math.cos(angle) * 0.27 * Math.sqrt(b);
      out[1] = 0.9 + Math.sin(angle) * 0.045 * Math.sqrt(b);
    }
  },
  // Two waves that part as the layout opens between them.
  pulsestream(u, a, b, t, out, flow, phase) {
    const upper = u < 0.5 ? -1 : 1;
    const open = smooth(span(t, 0, 0.45));
    const swing = lerp(0.22, 0.022, open);
    out[0] = lerp(-0.06, 1.06, a);
    out[1] = 0.5 + open * (upper < 0 ? -0.53 : 0.45) + (Math.sin(a * 14 + t * 7 + upper - phase) * 0.8 + Math.sin(a * 23 + upper * 2 + phase * 2) * 0.2) * swing + (b - 0.5) * 0.04;
  },
};

// How far (px) and how fast (laps per second) particles wander in each formation. The tight
// formations wander least, so their shapes stay readable.
const WANDER = { dust: 15, causora: 2.6, orbit: 7, trustvault: 4, posesense: 2.2, pulsestream: 4.5 };
const FLOW = 0.013;
const ends = (s) => Math.min(1, s * 14, (1 - s) * 14);

// [main, accent], chosen against each scene's background.
const LIGHT = ['#ee6983', '#850e35'];
const DARK = ['#ffc4c4', '#ee6983'];

// Ready-made discs are far cheaper to draw than hundreds of vector circles, and keeping all the
// colours in one image lets the browser batch them. Each colour is a 16px cell.
const CELL = 16;
function makeDiscs(colors) {
  const sheet = document.createElement('canvas');
  sheet.width = CELL * colors.length;
  sheet.height = CELL;
  const ctx = sheet.getContext('2d');
  colors.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(CELL * (i + 0.5), CELL / 2, CELL / 2 - 1, 0, TAU);
    ctx.fill();
  });
  return sheet;
}

// One canvas for the whole Projects section. Scroll decides which formation the particles hold;
// time keeps every particle wandering, flowing, and breathing within it. Per-particle state lives
// in plain objects created once, and drawing stops while the section is off screen.
export default function ProjectField({ compact }) {
  const canvasRef = useRef(null);

  useGSAP(
    () => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const section = canvas.closest('section');
      const scenes = [...section.querySelectorAll('.pscene')];
      const count = compact ? 200 : 480;
      // Seeded, so the field is identical on every visit and every StrictMode pass.
      let seed = 7;
      const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
      const dots = Array.from({ length: count }, (_, i) => ({
        u: i / count, a: random(), b: random(), sx: random(), sy: random(), delay: random() * 0.35,
        size: (compact ? 1.2 : 1.6) + random() * random() * 2.6, tone: random() < 0.72 ? 0 : 1,
        // Two phases at unrelated speeds, so no two particles share a path or a rhythm.
        fa: random() * TAU, fb: random() * TAU, ra: 0.35 + random() * 0.5, rb: 0.2 + random() * 0.45,
        flow: 0, speed: 0.6 + random() * 0.8,
      }));
      const discs = makeDiscs([...LIGHT, ...DARK]);
      let width = 0;
      let height = 0;
      let vh = 1;
      let top = 0;
      let units = [0, 0, 0];
      let boxes = [];
      let scroll = window.scrollY;
      let drawn = null;
      // Shared slow currents, so neighbours also drift together a little.
      let gustA = 0;
      let gustB = 0;
      let wave = 0;
      const dirty = [0, 0, 0, 0];
      const p0 = [0, 0, 1, 0];
      const p1 = [0, 0, 1, 0];

      const place = (dot, index, v, out) => {
        out[2] = 1;
        if (index < 0) {
          out[3] = WANDER.dust;
          // Loose dust drifting through the intro.
          out[0] = dot.sx * width;
          out[1] = (((dot.sy * 1.2 - v * 0.0012 * (0.4 + dot.b)) % 1.2) + 1.2) % 1.2 * height - height * 0.1;
          return;
        }
        const [intro, reveal, hold] = units;
        const t = clamp01((v - intro - index * (reveal + hold) - reveal) / (hold * 0.9));
        const box = boxes[index];
        FORMATIONS[box.kind](dot.u, dot.a, dot.b, t, out, dot.flow, wave);
        out[3] = WANDER[box.kind];
        out[0] = box.x + out[0] * box.w;
        out[1] = box.y + out[1] * box.h;
      };

      const render = () => {
        if (!width) return;
        const v = ((scroll - top) / vh) * 100;
        drawn = scroll;
        // Clear only the area the last frame touched.
        ctx.clearRect(dirty[0] - 8, dirty[1] - 8, dirty[2] - dirty[0] + 16, dirty[3] - dirty[1] + 16);
        dirty[0] = dirty[1] = Infinity;
        dirty[2] = dirty[3] = -Infinity;
        const [intro, reveal, hold] = units;
        const index = Math.min(scenes.length - 1, Math.floor((v - intro) / (reveal + hold)));
        const at = Math.max(-1, index);
        const m = at < 0 ? 1 : span(v, intro + at * (reveal + hold), intro + at * (reveal + hold) + reveal);
        const from = at > 0 && scenes[at - 1].dataset.tone === 'dark' ? 2 : 0;
        const to = at >= 0 && scenes[at].dataset.tone === 'dark' ? 2 : 0;
        const base = at < 0 ? 0.5 : 0.72;
        const calm = compact ? 0.7 : 1;
        for (const dot of dots) {
          const k = m >= 1 ? 1 : smooth(clamp01((m - dot.delay) / 0.65));
          if (k > 0) place(dot, at, v, p1);
          if (k < 1) place(dot, at - 1, v, p0);
          const arc = Math.sin(k * Math.PI) * (dot.b - 0.5) * height * 0.22;
          const sa = Math.sin(dot.fa);
          const sb = Math.sin(dot.fb);
          const reach = calm * (k === 1 ? p1[3] : k === 0 ? p0[3] : lerp(p0[3], p1[3], k));
          let x = k === 1 ? p1[0] : k === 0 ? p0[0] : lerp(p0[0], p1[0], k) + arc;
          let y = k === 1 ? p1[1] : k === 0 ? p0[1] : lerp(p0[1], p1[1], k) - arc;
          x += (sa + Math.sin(dot.fb * 2) * 0.45 + Math.sin((y / height) * 5 + gustA) * 0.6) * reach;
          y += (Math.cos(dot.fb) + Math.cos(dot.fa * 2) * 0.35 + Math.sin((x / width) * 6 + gustB) * 0.6) * reach;
          const size = dot.size * (1 + sb * 0.22) * (k === 1 ? p1[2] : k === 0 ? p0[2] : lerp(p0[2], p1[2], k));
          if (size < 0.1) continue;
          ctx.globalAlpha = base * (0.8 + sa * 0.2);
          ctx.drawImage(discs, ((k > 0.5 ? to : from) + dot.tone) * CELL, 0, CELL, CELL, x - size, y - size, size * 2, size * 2);
          if (x < dirty[0]) dirty[0] = x;
          if (y < dirty[1]) dirty[1] = y;
          if (x > dirty[2]) dirty[2] = x;
          if (y > dirty[3]) dirty[3] = y;
        }
      };

      const drift = (seconds) => {
        gustA = turn(gustA, seconds * 0.23);
        gustB = turn(gustB, seconds * 0.17);
        wave = turn(wave, seconds * 0.9);
        for (const dot of dots) {
          dot.fa = turn(dot.fa, seconds * dot.ra);
          dot.fb = turn(dot.fb, seconds * dot.rb);
          dot.flow = (dot.flow + seconds * FLOW * dot.speed) % 1;
        }
        render();
      };

      // Layout positions only (offset*), so running transforms never skew the boxes.
      const measure = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
          canvas.width = Math.round(width * dpr);
          canvas.height = Math.round(height * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        vh = height;
        scroll = window.scrollY;
        top = section.getBoundingClientRect().top + scroll;
        units = readUnits(section, 'intro', 'reveal', 'hold');
        boxes = scenes.map((scene) => {
          const stage = scene.querySelector('.pscene__stage');
          let el = scene.querySelector('[data-field-box]') ?? scene.querySelector('.pscene__frame');
          const box = { x: 0, y: 0, w: el.offsetWidth, h: el.offsetHeight, kind: scene.dataset.field };
          while (el && el !== stage) {
            box.x += el.offsetLeft;
            box.y += el.offsetTop;
            el = el.offsetParent;
          }
          return box;
        });
        dirty.splice(0, 4, 0, 0, width, height);
        render();
      };

      measure();
      ScrollTrigger.create({
        trigger: section, start: 'top bottom', end: 'bottom top',
        onUpdate: (self) => (scroll = self.scroll()),
        onRefresh: measure,
      });
      // Slow updates while the reader is still, every frame while the page is moving.
      const stop = startAmbient(canvas, drift, () => scroll !== drawn);
      // A scene that swaps its artwork (screenshots arriving) only needs its box measured again.
      const swaps = new MutationObserver(measure);
      swaps.observe(section, { subtree: true, attributeFilter: ['data-field'] });
      return () => {
        stop();
        swaps.disconnect();
      };
    },
    { dependencies: [compact], revertOnUpdate: true }
  );

  return (
    <div className="pfield-track" aria-hidden="true">
      <div className="pfield">
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}
