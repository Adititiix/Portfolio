import { SKILL_GROUPS } from '../data/content.js';
import Reveal from './Reveal.jsx';
import SectionHeader from './SectionHeader.jsx';
import { SkillDetail, SkillTile } from './SkillParts.jsx';

// The static layout, used for reduced motion and very short screens.
export default function SkillsGrid({ selected, select, detail }) {
  return (
    <section id="skills" className="section section--tint" aria-labelledby="skills-title">
      <div className="container">
        <SectionHeader
          id="skills-title"
          index="02"
          eyebrow="Toolkit"
          title="Skills"
          intro="Technologies, techniques, and core concepts grouped by area. Select any tile to see where it was used."
        />

        <div className="skills">
          <div className="skills__groups">
            {SKILL_GROUPS.map((group, i) => (
              <Reveal
                key={group.id}
                className={`skill-group ${group.concepts ? 'skill-group--concepts' : ''}`}
                delay={i * 40}
              >
                <h3 className="skill-group__label mono" id={`skill-group-${group.id}`}>
                  {group.label}
                  <span className="skill-group__count">{String(group.skills.length).padStart(2, '0')}</span>
                </h3>
                <ul
                  className="skill-grid"
                  aria-labelledby={`skill-group-${group.id}`}
                  style={{ '--count': group.skills.length }}
                >
                  {group.skills.map((skill) => {
                    const isActive = selected.group === group.id && selected.name === skill.name;
                    return (
                      <li key={skill.name}>
                        <SkillTile group={group} skill={skill} isActive={isActive} onSelect={select} />
                      </li>
                    );
                  })}
                </ul>
              </Reveal>
            ))}
          </div>

          <Reveal as="aside" className="skill-detail" delay={120}>
            <SkillDetail detail={detail} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
