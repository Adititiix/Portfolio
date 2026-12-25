import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Clock, PlayCircle } from 'lucide-react';
import { startAmbient } from '../lib/ambient.js';
import { driver, gsap, readUnits, scrubAmount, smooth, useGSAP } from '../lib/gsap.js';
import ExternalLink from './ExternalLink.jsx';
import { getCardSlides, useVideoAvailable } from './ProjectMedia.jsx';
import { getScene } from './scenes/index.jsx';

const pct = (n) => `${(n * 100).toFixed(2)}%`;

// How each scene opens over the one before it: progress 0..1 to a clip-path.
const REVEALS = {
  // A document sliding in from the side.
  hirelens: (p) => `inset(${pct((1 - p) * 0.12)} ${pct(1 - p)} ${pct((1 - p) * 0.12)} 0)`,
  // Two vault doors closing on the centre.
  trustvault: (p) => {
    const l = pct(p / 2);
    const r = pct(1 - p / 2);
    return `polygon(0 0, ${l} 0, ${l} 100%, 0 100%, 0 0, 100% 0, ${r} 0, ${r} 100%, 100% 100%, 100% 0)`;
  },
  // A diagonal sweep.
  posesense: (p) => `polygon(0 0, ${pct(p * 1.5)} 0, ${pct(p * 1.5 - 0.5)} 100%, 0 100%)`,
  // Equaliser bars rising from the bottom.
  pulsestream: (p) => {
    const n = 9;
    const points = [];
    for (let i = 0; i < n; i += 1) {
      const lead = 0.4 * Math.abs(Math.sin(i * 1.7));
      const y = pct(1 - smooth(Math.min(1, Math.max(0, (p * 1.4 - lead)))));
      points.push(`${pct(i / n)} ${y}`, `${pct((i + 1) / n)} ${y}`);
    }
    return `polygon(0 100%, ${points.join(', ')}, 100% 100%)`;
  },
};

// The project's images that really exist, fetched and decoded while the browser is idle after
// load, so no decoding or rebuilding happens in the middle of a scroll. Until then (or for good, if none load) the drawn scene stays in place, so no frame
// is ever blank.
function useShots(project) {
  const [shots, setShots] = useState([]);
  useEffect(() => {
    const slides = getCardSlides(project);
    if (!slides.length) return undefined;
    let live = true;
    const load = async () => {
      const ready = [];
      for (const slide of slides) {
        const image = new Image();
        image.src = slide.src;
        // One at a time; keeping the element keeps its decoded picture warm for the scene.
        if (await image.decode().then(() => true, () => false)) ready.push({ ...slide, image });
        if (!live) return;
      }
      if (ready.length) setShots(ready);
    };
    const idle = window.requestIdleCallback ?? ((run) => setTimeout(run, 600));
    const cancel = window.cancelIdleCallback ?? clearTimeout;
    const id = idle(load, { timeout: 2500 });
    return () => {
      live = false;
      cancel(id);
    };
  }, [project]);
  return shots;
}

export default function ProjectScene({ project, isLast, compact, onOpen, onReach }) {
  const root = useRef(null);
  const shots = useShots(project);
  const hasVideo = useVideoAvailable(project.media?.video);
  const scene = getScene(project, shots);
  const titleId = `project-${project.id}-title`;

  useGSAP(
    (context) => {
      const q = context.selector;
      const [reveal, hold] = readUnits(root.current, 'reveal', 'hold');
      const [stage] = q('.pscene__stage');
      const [copy] = q('.pscene__copy');
      const [inner] = q('.pscene__copy-inner');
      const drift = (p) => {
        const extra = p > 0 ? inner.offsetHeight + 28 - copy.clientHeight : 0;
        inner.style.transform = extra > 0 ? `translateY(${-extra * p}px)` : '';
      };
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: scrubAmount() },
      });

      // The first scene has no entry here: the intro opens it through its title.
      const clip = REVEALS[project.id];
      if (clip) {
        const apply = (p) => (stage.style.clipPath = p >= 1 ? 'none' : clip(p));
        apply(0);
        tl.fromTo(driver(apply), { p: 0 }, { p: 1, duration: reveal }, 0);
      }

      tl.fromTo(q('.pscene__number'), { yPercent: 35 }, { yPercent: -35, duration: reveal * (isLast ? 1 : 2) + hold }, 0)
        .from(q('.pscene__char'), { yPercent: 120, rotation: 8, duration: reveal * 0.4, stagger: { amount: reveal * 0.2 }, ease: 'power2.out' }, reveal * 0.35)
        .from(q('[data-in]'), { y: 56, opacity: 0, duration: reveal * 0.35, stagger: { amount: reveal * 0.25 }, ease: 'power2.out' }, reveal * 0.4)
        .from(q('.pscene__metric'), { y: 40, opacity: 0, duration: reveal * 0.5, ease: 'power1.out' }, reveal * 0.4)
        // On small screens copy taller than its window is scrolled through rather than cut off.
        .fromTo(driver(drift), { p: 0 }, { p: 1, duration: hold * 0.45 }, reveal + hold * 0.4);

      scene.animate(tl, q, { reveal, hold });

      if (!isLast) {
        // The copy clears first, so two projects' text never overlap during the change.
        tl.to(q('.pscene__copy'), { opacity: 0, x: -40, duration: reveal * 0.38 }, reveal + hold)
          .to(q('.pscene__content'), { scale: 0.93, yPercent: -5, duration: reveal, ease: 'power1.in' }, reveal + hold);
      }
      // Time-driven idle movement, on elements the scroll timeline does not touch.
      const idle = scene.ambient?.(q);
      const stopIdle = idle && startAmbient(stage, (seconds) => tl.scrollTrigger.isActive && idle(seconds));
      return () => {
        stopIdle?.();
        stage.style.removeProperty('clip-path');
        inner.style.removeProperty('transform');
      };
    },
    { scope: root, dependencies: [compact, scene, shots.length], revertOnUpdate: true }
  );

  // Tabbing into a scene that is not open yet brings it on stage first.
  const onFocus = (event) => {
    if (event.target.matches(':focus-visible')) onReach(root.current);
  };

  return (
    <article
      ref={root}
      className={`pscene pscene--${project.id}`}
      aria-labelledby={titleId}
      data-field={scene.field}
      data-tone={project.id === 'trustvault' ? 'dark' : 'light'}
      onFocus={onFocus}
    >
      <div className="pscene__stage">
        <span className="pscene__number" aria-hidden="true">{project.index}</span>
        <div className="pscene__content container">
          <div className="pscene__copy">
            <div className="pscene__copy-inner">
              <p className="pscene__meta mono" data-in>
                <span>{project.index}</span>
                {project.subtitle}
              </p>
              {project.label && <p className="pscene__label mono" data-in>{project.label}</p>}
              <h3 id={titleId} className="pscene__title">
                <span className="sr-only">{project.title}</span>
                <span aria-hidden="true">
                  {project.title.split(' ').map((word) => (
                    <span key={word} className="pscene__word">
                      {[...word].map((char, i) => <span key={i} className="pscene__char">{char}</span>)}
                    </span>
                  ))}
                </span>
              </h3>
              <p className="pscene__desc" data-in>{project.description}</p>
              <ul className="tag-row" aria-label={`${project.title} technologies`} data-in>
                {project.tech.map((tech) => <li key={tech} className="tag">{tech}</li>)}
              </ul>
              <div className="pscene__actions" data-in>
                <button type="button" className="btn btn--primary pscene__open" onClick={(event) => onOpen(project, event.currentTarget)}>
                  Project details
                  <span className="sr-only"> for {project.title}</span>
                  <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
                </button>
                {project.status && (
                  <span className="status-badge">
                    <Clock size={14} strokeWidth={1.75} aria-hidden="true" />
                    {project.status}
                  </span>
                )}
                {project.links.map((link) => <ExternalLink key={link.href} {...link} variant="mini" />)}
              </div>
            </div>
          </div>

          <div className="pscene__visual">
            <div className="pscene__frame">
              {shots.length ? (
                <scene.Visual shots={shots} />
              ) : (
                <div aria-hidden="true"><scene.Visual /></div>
              )}
              {hasVideo && (
                <span className="media-badge" aria-hidden="true">
                  <PlayCircle size={13} strokeWidth={2} />
                  Demo video
                </span>
              )}
            </div>
            <div className="pscene__foot">
              {!shots.length && <span className="project-visual__tag">Illustration</span>}
              {project.highlight && (
                <p className="pscene__metric">
                  <span className="pscene__metric-value">{project.highlight.value}</span>
                  <span className="mono">{project.highlight.label}</span>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
