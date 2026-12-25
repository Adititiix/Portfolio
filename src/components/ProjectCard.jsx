import { useState } from 'react';
import { ArrowUpRight, Clock } from 'lucide-react';
import ExternalLink from './ExternalLink.jsx';
import { ProjectCarousel } from './ProjectMedia.jsx';

export default function ProjectCard({ project, onOpen }) {
  const titleId = `project-${project.id}-title`;
  // The screenshot carousel holds still while the pointer is over the card or focus is inside it.
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  return (
    <article
      className="project-card"
      aria-labelledby={titleId}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <ProjectCarousel project={project} paused={hovered || focused} />

      <div className="project-card__body">
        <div className="project-card__meta mono">
          <span>{project.index}</span>
          <span className="project-card__category">{project.subtitle}</span>
        </div>
        {project.label && <p className="project-card__label mono">{project.label}</p>}

        <h3 id={titleId} className="project-card__title">
          {/* The button stretches over the whole card so the card itself is clickable. */}
          <button type="button" className="project-card__open" onClick={(event) => onOpen(project, event.currentTarget)}>
            {project.title}
            <span className="sr-only">, view project details</span>
          </button>
        </h3>

        <p className="project-card__desc">{project.description}</p>

        <ul className="tag-row" aria-label={`${project.title} technologies`}>
          {project.tech.map((tech) => (
            <li key={tech} className="tag">{tech}</li>
          ))}
        </ul>

        <div className="project-card__foot">
          {project.highlight && (
            <p className="metric-pill">
              <span className="metric-pill__value">{project.highlight.value}</span>
              <span className="metric-pill__label">{project.highlight.label}</span>
            </p>
          )}

          <div className="project-card__links">
            {project.status && (
              <span className="status-badge">
                <Clock size={14} strokeWidth={1.75} aria-hidden="true" />
                {project.status}
              </span>
            )}
            {project.links.map((link) => (
              <ExternalLink key={link.href} {...link} variant="mini" className="project-card__link" />
            ))}
          </div>
        </div>

        <span className="project-card__cue mono" aria-hidden="true">
          Details <ArrowUpRight size={14} strokeWidth={1.75} />
        </span>
      </div>
    </article>
  );
}
