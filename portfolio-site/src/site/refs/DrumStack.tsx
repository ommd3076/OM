import { Link } from 'react-router-dom';
import type { ShowcaseProject } from '../../data/portfolio';

export function ExpandedDrumCard({
  project,
  className = '',
}: {
  project: ShowcaseProject;
  className?: string;
}) {
  return (
    <article className={`drum-card-expanded ${className}`.trim()}>
      <h3 className="drum-card-title">{project.title}</h3>
      <p className="drum-card-subtitle">{project.subtitle}</p>
      <p className="drum-card-summary">{project.previewSummary}</p>
      <ul className="stack-list">
        {project.stack.map((tech) => (
          <li key={tech} className="stack-pill">
            {tech}
          </li>
        ))}
      </ul>
      <div className="drum-card-links">
        <Link className="inline-link label-caps" to={`/projects/${project.slug}`}>
          View project
        </Link>
        {project.repoUrl ? (
          <a
            className="inline-link label-caps"
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
          >
            Repository
          </a>
        ) : null}
      </div>
    </article>
  );
}

interface DrumStackProps {
  projects: readonly ShowcaseProject[];
  activeIndex: number;
  direction: 1 | -1;
  hasInteracted: boolean;
}

export default function DrumStack({
  projects,
  activeIndex,
  direction,
  hasInteracted,
}: DrumStackProps) {
  const prevProject = activeIndex > 0 ? projects[activeIndex - 1] : null;
  const activeProject = projects[activeIndex];
  const nextProject = activeIndex < projects.length - 1 ? projects[activeIndex + 1] : null;

  const cardAnim = hasInteracted
    ? direction === 1
      ? 'drum-anim-down'
      : 'drum-anim-up'
    : '';
  const pillAnim = hasInteracted
    ? direction === 1
      ? 'drum-pill-anim-down'
      : 'drum-pill-anim-up'
    : '';

  return (
    <div className="drum-stack">
      {prevProject ? (
        <div
          key={`prev-${prevProject.slug}-${activeIndex}`}
          className={`drum-pill-collapsed ${pillAnim}`.trim()}
        >
          {prevProject.title}
        </div>
      ) : null}

      {activeProject ? (
        <ExpandedDrumCard
          key={`active-${activeProject.slug}`}
          project={activeProject}
          className={cardAnim}
        />
      ) : null}

      {nextProject ? (
        <div
          key={`next-${nextProject.slug}-${activeIndex}`}
          className={`drum-pill-collapsed ${pillAnim}`.trim()}
        >
          {nextProject.title}
        </div>
      ) : null}
    </div>
  );
}
