import { useCallback, useRef } from 'react';
import { useLenis } from 'lenis/react';
import { PROJECTS } from '../data/content.js';
import { useCompact } from '../lib/motionMode.js';
import { coverBackdrop } from '../lib/backdrop.js';
import { ScrollTrigger, driver, gsap, readUnits, scrubAmount, smooth, span, useGSAP } from '../lib/gsap.js';
import ProjectField from './ProjectField.jsx';
import ProjectScene from './ProjectScene.jsx';

const NAMES = PROJECTS.map((project) => project.title);

// Where the hole of the title's "o" sits before any transform, in px from the stage's corner.
function measureHole(letter, stage) {
  const style = getComputedStyle(letter);
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const m = ctx.measureText('o');
  const glyphW = m.actualBoundingBoxRight + m.actualBoundingBoxLeft;
  const glyphH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  // Layout offsets ignore the letters' own entrance transforms.
  let x = letter.offsetWidth / 2;
  let y = (letter.offsetHeight - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
  for (let el = letter; el && el !== stage; el = el.offsetParent) {
    x += el.offsetLeft;
    y += el.offsetTop;
  }
  return {
    x,
    y: y + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent + glyphH / 2,
    rx: glyphW * 0.23,
    ry: glyphH * 0.42,
  };
}

export default function ProjectsScroll({ onOpen }) {
  const root = useRef(null);
  const compact = useCompact();
  const lenis = useLenis();

  // Scroll to the point where a scene is fully open, unless it already is.
  const reach = useCallback(
    (scene, force = false) => {
      const [reveal, hold] = readUnits(scene, 'reveal', 'hold');
      const vh = window.innerHeight / 100;
      const top = scene.getBoundingClientRect().top + window.scrollY;
      const into = (window.scrollY - top) / vh;
      if (!force && into > reveal * 0.9 && into < reveal + hold * 1.1) return;
      const target = top + (reveal + hold * 0.3) * vh;
      if (lenis) lenis.scrollTo(target, { immediate: !force, duration: 1.4 });
      else window.scrollTo(0, target);
    },
    [lenis]
  );

  useGSAP(
    (context) => {
      const q = context.selector;
      const [intro, reveal, hold] = readUnits(root.current, 'intro', 'reveal', 'hold');
      const [stage] = q('.pintro__stage');
      const [word] = q('.pintro__word');
      const [letter] = q('[data-hole]');
      const [firstStage] = q('.pscene__stage');
      const scenes = q('.pscene');
      const scrub = scrubAmount();

      // Arriving: the title rises out of its mask while the section scrolls into place.
      gsap.from(q('.pintro__char'), {
        yPercent: 110, ease: 'power2.out', stagger: 0.06,
        scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'top 12%', scrub },
      });
      q('.pintro__names').forEach((line, i) => {
        gsap.fromTo(line, { xPercent: i ? -38 : 0 }, {
          xPercent: i ? 0 : -38, ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: `top -${intro + reveal}%`, scrub },
        });
      });

      // Pinned: the copy clears, then the camera dives through the "o" into the first project.
      let hole;
      const measure = () => {
        word.style.transform = '';
        hole = measureHole(letter, stage);
        hole.w = stage.clientWidth;
        hole.h = stage.clientHeight;
        hole.zoom = Math.hypot(hole.w / 2 / hole.rx, hole.h / 2 / hole.ry) * 1.08;
        word.style.transformOrigin = `${hole.x - word.offsetLeft}px ${hole.y - word.offsetTop}px`;
      };
      const dive = intro * 0.45;
      const opens = (intro - dive) / (intro + reveal - dive);
      const apply = (p) => {
        const s = Math.exp(Math.log(hole.zoom) * p ** 1.35);
        const move = smooth(span(p, 0, 0.6));
        const x = (hole.w / 2 - hole.x) * move;
        const y = (hole.h / 2 - hole.y) * move;
        word.style.transform = p > 0 ? `translate(${x}px, ${y}px) scale(${s})` : '';
        const open = smooth(span(p, opens, opens + 0.12));
        firstStage.style.clipPath =
          p >= 1 ? 'none' : `ellipse(${hole.rx * s * open}px ${hole.ry * s * open}px at ${hole.x + x}px ${hole.y + y}px)`;
      };
      const zoom = driver((p) => hole && apply(p));
      measure();
      apply(0);
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: '.pintro', start: 'top top', end: 'bottom bottom', scrub,
          onRefresh: () => {
            measure();
            apply(zoom.p);
          },
        },
      });
      tl.fromTo(q('.pintro__out'), { y: 0, opacity: 1 }, { y: -90, opacity: 0, duration: intro * 0.35, stagger: intro * 0.06 }, intro * 0.2)
        .fromTo(zoom, { p: 0 }, { p: 1, duration: intro + reveal - dive }, dive)
        .to(q('.pintro__names'), { opacity: 0, duration: intro * 0.3 }, dive + intro * 0.2);

      // From here until the section has left, solid scenes hide the page background completely.
      ScrollTrigger.create({
        trigger: scenes[0], start: `top -${reveal}%`, endTrigger: root.current, end: 'bottom top',
        onToggle: ({ isActive }) => coverBackdrop('projects', isActive),
      });

      // Progress rail: hidden during the intro, then one bar per project.
      gsap.fromTo(q('.prail'), { autoAlpha: 0, y: -16 }, {
        autoAlpha: 1, y: 0, ease: 'none',
        scrollTrigger: { trigger: scenes[0], start: `top -${reveal * 0.6}%`, end: `top -${reveal}%`, scrub },
      });
      gsap.fromTo(q('.prail-track'), { opacity: 1 }, { opacity: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: 'bottom bottom', end: 'bottom 80%', scrub } });
      q('.prail__item').forEach((item, i) => {
        gsap.fromTo(item.querySelector('.prail__fill'), { scaleX: 0 }, {
          scaleX: 1, ease: 'none',
          scrollTrigger: {
            trigger: scenes[i], start: `top -${reveal / 2}%`, end: `top -${reveal * 1.5 + hold}%`, scrub,
            onToggle: ({ isActive }) => (isActive ? item.setAttribute('aria-current', 'step') : item.removeAttribute('aria-current')),
          },
        });
      });

      return () => {
        coverBackdrop('projects', false);
        word.style.removeProperty('transform');
        word.style.removeProperty('transform-origin');
        firstStage.style.removeProperty('clip-path');
      };
    },
    { scope: root, dependencies: [compact], revertOnUpdate: true }
  );

  return (
    <section id="projects" ref={root} className="projects-scroll" aria-labelledby="projects-title">
      <ProjectField compact={compact} />

      <div className="prail-track">
        <nav className="prail" aria-label="Projects">
          {PROJECTS.map((project, i) => (
            <button key={project.id} type="button" className="prail__item" onClick={() => reach(root.current.querySelectorAll('.pscene')[i], true)}>
              <span className="prail__name mono"><span aria-hidden="true">{project.index}</span> {project.title}</span>
              <span className="prail__bar" aria-hidden="true"><span className="prail__fill" /></span>
            </button>
          ))}
        </nav>
      </div>

      <div className="pintro">
        <div className="pintro__stage">
          {[0, 1].map((line) => (
            <p key={line} className="pintro__names" aria-hidden="true">
              {NAMES.map((name) => <span key={name}>{name}</span>)}
            </p>
          ))}
          <p className="eyebrow pintro__eyebrow pintro__out">
            <span className="eyebrow__index">01</span>
            <span className="eyebrow__rule" aria-hidden="true" />
            Selected work
          </p>
          <h2 id="projects-title" className="pintro__word">
            <span className="sr-only">Projects</span>
            <span className="pintro__mask" aria-hidden="true">
              {[...'Projects'].map((char, i) => (
                <span key={i} className="pintro__char" data-hole={char === 'o' ? '' : undefined}>{char}</span>
              ))}
            </span>
          </h2>
          <p className="section-intro pintro__text pintro__out">
            Five projects across AI retrieval, resume analysis, applied cryptography, computer vision, and responsive
            frontend work. Scroll through each one, or open its details for the full write-up, demos, and reported results.
          </p>
        </div>
      </div>

      {PROJECTS.map((project, i) => (
        <ProjectScene key={project.id} project={project} isLast={i === PROJECTS.length - 1} compact={compact} onOpen={onOpen} onReach={reach} />
      ))}
    </section>
  );
}
