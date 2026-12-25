import { CornerDownRight } from 'lucide-react';
import SkillLogo from './SkillLogo.jsx';

// The selectable tile and the "Used in" panel, shared by both Skills layouts.
export function SkillTile({ group, skill, isActive, onSelect }) {
  return (
    <button
      type="button"
      className={`skill-tile ${isActive ? 'is-active' : ''}`}
      aria-pressed={isActive}
      aria-controls="skill-detail"
      onClick={() => onSelect({ group: group.id, name: skill.name })}
    >
      <span className="skill-tile__logo">
        <SkillLogo logo={skill.logo} name={skill.name} />
      </span>
      <span className="skill-tile__label">{skill.name}</span>
    </button>
  );
}

function Usage({ group, skill }) {
  if (group.concepts) return <p className="skill-detail__empty">A core computer science concept.</p>;
  return (
    <>
      <p className="skill-detail__label mono">Used in</p>
      {skill.usedIn.length > 0 ? (
        <ul className="skill-detail__list">
          {skill.usedIn.map((place) => (
            <li key={place}>
              <CornerDownRight size={16} strokeWidth={1.75} aria-hidden="true" />
              {place}
            </li>
          ))}
        </ul>
      ) : (
        <p className="skill-detail__empty">Not yet featured in a project on this page.</p>
      )}
    </>
  );
}

export function SkillDetail({ detail }) {
  return (
    <div id="skill-detail" aria-live="polite">
      {detail && (
        <>
          <div className="skill-detail__head">
            <span className="skill-detail__logo">
              <SkillLogo logo={detail.skill.logo} name={detail.skill.name} />
            </span>
            <div>
              <p className="mono skill-detail__kicker">{detail.group.label}</p>
              <p className="skill-detail__name">{detail.skill.name}</p>
            </div>
          </div>
          <Usage {...detail} />
        </>
      )}
    </div>
  );
}
