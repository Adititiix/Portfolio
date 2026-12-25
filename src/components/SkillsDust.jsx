import { useEffect, useRef } from 'react';
import { startAmbient, turn } from '../lib/ambient.js';

const TAU = Math.PI * 2;

// Faint dust on the Skills ground, behind the title and the deck. The solid ground hides the
// page's star field, so this keeps the section alive while the reader is still.
export default function SkillsDust({ compact }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const dots = Array.from({ length: compact ? 36 : 90 }, () => ({
      x: Math.random(), y: Math.random(), size: 1 + Math.random() * 2.2, accent: Math.random() < 0.25,
      fa: Math.random() * TAU, fb: Math.random() * TAU, ra: 0.2 + Math.random() * 0.35, rb: 0.15 + Math.random() * 0.3,
      rise: 0.004 + Math.random() * 0.008,
    }));
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const stop = startAmbient(canvas, (seconds) => {
      ctx.clearRect(0, 0, width, height);
      for (const dot of dots) {
        dot.fa = turn(dot.fa, seconds * dot.ra);
        dot.fb = turn(dot.fb, seconds * dot.rb);
        dot.y = (dot.y - seconds * dot.rise + 1) % 1;
        const x = dot.x * width + (Math.sin(dot.fa) + Math.sin(dot.fb * 2) * 0.5) * 16;
        const y = (dot.y * 1.06 - 0.03) * height + Math.cos(dot.fb) * 12;
        ctx.globalAlpha = 0.34 + Math.sin(dot.fa) * 0.14;
        ctx.fillStyle = dot.accent ? '#850e35' : '#ee6983';
        ctx.beginPath();
        ctx.arc(x, y, dot.size * (1 + Math.sin(dot.fb) * 0.2), 0, TAU);
        ctx.fill();
      }
    });

    return () => {
      stop();
      observer.disconnect();
    };
  }, [compact]);

  return <canvas ref={ref} />;
}
