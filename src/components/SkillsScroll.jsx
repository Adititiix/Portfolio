import { useCallback, useRef } from 'react';
import { useLenis } from 'lenis/react';
import { SKILL_GROUPS } from '../data/content.js';
import { useCompact } from '../lib/motionMode.js';
import { startAmbient, turn } from '../lib/ambient.js';
import { coverBackdrop } from '../lib/backdrop.js';
import { ScrollTrigger, driver, evenEase, glideEase, gsap, lerp, readUnits, scrubAmount, smooth, useGSAP } from '../lib/gsap.js';
import SkillsDust from './SkillsDust.jsx';
import { SkillDetail, SkillTile } from './SkillParts.jsx';

const LAST = SKILL_GROUPS.length - 1;
// The first panel starts rising while the title is still settling.
const LEAD = 0.75;

export default function SkillsScroll({ selected, select, detail }) {
  const root = useRef(null);
  const compact = useCompact();
  const lenis = useLenis();

  // Scroll to the point where a category's panel has landed on top of the stack.
  const reach = useCallback(
    (index, immediate = false) => {
      const [intro, panel] = readUnits(root.current, 'intro', 'panel');
      const vh = window.innerHeight / 100;
      const top = root.current.getBoundingClientRect().top + window.scrollY;
      const into = ((window.scrollY - top) / vh - intro * LEAD) / panel - index;
      if (into >= 0.87 && (into < 1.1 || index === LAST)) return;
      const target = top + (intro * LEAD + (index + 0.92) * panel) * vh;
      if (lenis) lenis.scrollTo(target, { immediate, duration: 1.2, easing: glideEase });
      else window.scrollTo(0, target);
    },
    [lenis]
  );

  useGSAP(
    (context) => {
      const q = context.selector;
      const [intro, panel, rest] = readUnits(root.current, 'intro', 'panel', 'rest');
      const [stage] = q('.sstage');
      const [title] = q('.sstage__title');
      const [deck] = q('.sdeck');
      const panels = q('.spanel');
      const scrub = scrubAmount();

      // Arriving: the two words cross from opposite sides.
      const arrive = { trigger: root.current, start: 'top 95%', end: 'top top', scrub };
      gsap.from(q('.sstage__char'), { x: (i) => -260 - i * 60, opacity: 0, stagger: { each: 0.04, from: 'end' }, ease: 'power2.out', scrollTrigger: arrive });
      gsap.fromTo(q('.sstage__ghost'), { xPercent: 90 }, { xPercent: -110, ease: 'none', scrollTrigger: { ...arrive, start: 'top bottom', end: `top -${intro * 1.5}%` } });

      // Pinned: the oversized title contracts into its place as the section's heading.
      let from;
      let travel;
      const measure = () => {
        title.style.transform = '';
        let x = 0;
        let y = 0;
        for (let el = title; el && el !== stage; el = el.offsetParent) {
          x += el.offsetLeft;
          y += el.offsetTop;
        }
        const w = title.offsetWidth;
        const h = title.offsetHeight;
        const scale = Math.min((stage.clientWidth * 0.86) / w, (stage.clientHeight * 0.5) / h);
        travel = panels.map((el) => stage.clientHeight - deck.offsetTop - el.offsetTop + 60);
        from = { scale, x: (stage.clientWidth - w * scale) / 2 - x, y: (stage.clientHeight - h * scale) / 2 - y };
      };
      const contract = driver((p) => {
        if (!from) return;
        const t = smooth(p);
        title.style.transform =
          p >= 1 ? '' : `translate(${from.x * (1 - t)}px, ${from.y * (1 - t)}px) scale(${Math.exp(lerp(Math.log(from.scale), 0, t))})`;
      });
      const enters = panels.map((el, i) =>
        driver((p) => {
          el.style.transform = p >= 1 ? '' : `translateY(${travel[i] * (1 - p)}px) rotate(${(i % 2 ? -5 : 5) * (1 - p)}deg)`;
        })
      );
      const place = () => {
        measure();
        contract.p = contract.p;
        enters.forEach((enter) => (enter.p = enter.p));
      };
      place();

      const start = intro * LEAD;
      // Nothing may run past `end`, or the whole timeline would drift from its scroll distance.
      const end = start + panels.length * panel + rest;
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current, start: 'top top', end: 'bottom bottom', scrub,
          onRefresh: place,
        },
      });
      tl.fromTo(contract, { p: 0 }, { p: 1, duration: intro * 0.85 }, intro * 0.1);
      if (compact) tl.fromTo(q('.sstage__intro'), { opacity: 1, y: 0 }, { opacity: 0, y: -40, duration: intro * 0.35 }, intro * 0.1);
      else tl.from(q('.sstage__side > *:not(.sstage__title)'), { opacity: 0, x: -60, duration: intro * 0.4, stagger: intro * 0.12, ease: 'power2.out' }, intro * 0.55);
      if (compact) tl.from(q('.skill-detail'), { opacity: 0, y: 60, duration: intro * 0.4, ease: 'power2.out' }, intro * 0.7);

      panels.forEach((el, i) => {
        const at = start + i * panel;
        const side = i % 2 ? 1 : -1;
        const pick = gsap.utils.selector(el);
        // An even speed, so equal scrolls give equal movement in either direction.
        tl.fromTo(enters[i], { p: 0 }, { p: 1, duration: panel * 0.84, ease: evenEase }, at)
          .fromTo(pick('.spanel__ghost'), { xPercent: side * 45 }, { xPercent: side * -22, duration: Math.min(panel * 2, end - at) }, at)
          // Tiles slide out from behind their own edges, from alternating sides.
          .fromTo(pick('.spanel__tile'),
            { x: side * 90, clipPath: side > 0 ? 'inset(-15% 100% -15% -15%)' : 'inset(-15% -15% -15% 100%)' },
            { x: 0, clipPath: 'inset(-15% -15% -15% -15%)', duration: panel * 0.42, stagger: { amount: panel * 0.14, from: side > 0 ? 'start' : 'end' }, ease: 'sine.inOut' },
            at + panel * 0.3);
      });
      tl.set({}, {}, end);

      // Leaving: the tinted ground curves away to the page background that the next section
      // uses, while the stack fans apart. Runs as the stage scrolls off, so nothing is empty.
      const leave = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 'bottom bottom', end: 'bottom 15%', scrub } });
      leave
        .fromTo(q('.sstage__ground'), { clipPath: 'inset(0% 0% 0% 0% round 0% 0% 0% 0% / 0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 55% 0% round 0% 0% 50% 50% / 0% 0% 30% 30%)' }, 0)
        .fromTo(q('.spanel__fan'), { y: 0, rotation: 0 }, { y: (i) => (LAST - i) * -16, rotation: (i) => (i - LAST) * 0.9 }, 0);

      ScrollTrigger.create({
        trigger: root.current, start: 'top top', end: 'bottom bottom',
        onToggle: ({ isActive }) => coverBackdrop('skills', isActive),
      });

      // Time-driven: the category names keep a slow drift inside whatever scroll is doing.
      const names = q('.spanel__drift');
      let phase = 0;
      const stopIdle = startAmbient(stage, (seconds) => {
        phase = turn(phase, seconds * 0.6);
        names.forEach((name, i) => {
          // Only the panel on top and the one arriving over it can be seen.
          if (enters[i].p > 0 && !(enters[i + 1]?.p >= 1)) name.style.transform = `translate(${Math.sin(phase + i) * 7}px, ${Math.cos(phase * 2 + i) * 2}px)`;
        });
      });

      return () => {
        stopIdle();
        coverBackdrop('skills', false);
        [title, ...panels].forEach((el) => el.style.removeProperty('transform'));
      };
    },
    { scope: root, dependencies: [compact], revertOnUpdate: true }
  );

  // Tabbing to a tile that is covered or not yet on stage brings its category forward first.
  const onFocus = (index) => (event) => {
    if (event.target.matches(':focus-visible')) reach(index, true);
  };

  return (
    <section id="skills" ref={root} className="skills-scroll" aria-labelledby="skills-title">
      <div className="sstage">
        <div className="sstage__ground" aria-hidden="true"><SkillsDust compact={compact} /></div>
        <p className="sstage__ghost" aria-hidden="true">Toolkit</p>
        <div className="sstage__grid container">
          <div className="sstage__side">
            <p className="eyebrow">
              <span className="eyebrow__index">02</span>
              <span className="eyebrow__rule" aria-hidden="true" />
              Toolkit
            </p>
            <h2 id="skills-title" className="sstage__title">
              <span className="sr-only">Skills</span>
              <span aria-hidden="true">
                {[...'Skills'].map((char, i) => <span key={i} className="sstage__char">{char}</span>)}
              </span>
            </h2>
            <p className="sstage__intro">
              Technologies, techniques, and core concepts grouped by area. Select any tile to see where it was used.
            </p>
            <aside className="skill-detail">
              <SkillDetail detail={detail} />
            </aside>
          </div>

          <div className="sdeck">
            {SKILL_GROUPS.map((group, i) => (
              <div key={group.id} className={`spanel spanel--${i + 1}`} style={{ '--i': i }} onFocus={onFocus(i)}>
                <div className="spanel__fan">
                  <h3 className="spanel__label mono" id={`skill-group-${group.id}`}>
                    <button type="button" onClick={() => reach(i)}>
                      {group.label}
                      <span className="spanel__count">{String(group.skills.length).padStart(2, '0')}</span>
                    </button>
                  </h3>
                  <p className="spanel__ghost" aria-hidden="true"><span className="spanel__drift">{group.label}</span></p>
                  <ul className="spanel__tiles" aria-labelledby={`skill-group-${group.id}`} style={{ '--count': group.skills.length }}>
                    {group.skills.map((skill) => (
                      <li key={skill.name} className="spanel__tile">
                        <SkillTile
                          group={group}
                          skill={skill}
                          isActive={selected.group === group.id && selected.name === skill.name}
                          onSelect={select}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
