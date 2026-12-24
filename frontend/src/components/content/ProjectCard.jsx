import { Link } from 'react-router-dom';
import Icon from '../ui/Icon.jsx';
import Reveal from '../ui/Reveal.jsx';
import { cdn } from '../../lib/format.js';

const isLocalDemo = (url = '') => url.startsWith('/demos/');

/**
 * Visual for a project: uploaded cover image, else a live miniature of the
 * bundled demo, else a typographic poster.
 */
export function ProjectVisual({ project, eager = false }) {
  const cover = project.coverImage?.url || project.images?.[0]?.url;
  if (cover) {
    return (
      <img
        className="project-visual__img"
        src={cdn(cover, { w: 900, h: 600 })}
        alt={project.coverImage?.alt || `${project.title} preview`}
        loading={eager ? 'eager' : 'lazy'}
        fetchpriority={eager ? 'high' : undefined}
        decoding="async"
      />
    );
  }
  if (isLocalDemo(project.liveUrl)) {
    return (
      <div className="project-visual__frame" aria-hidden="true">
        <iframe src={project.liveUrl} title={`${project.title} preview`} tabIndex={-1} loading="lazy" sandbox="allow-scripts allow-same-origin" />
      </div>
    );
  }
  return (
    <div className="project-visual__poster" aria-hidden="true">
      <span>{project.title}</span>
    </div>
  );
}

export default function ProjectCard({ project, index = 0, large = false, priority = false }) {
  return (
    <Reveal as="article" className={`project-card ${large ? 'project-card--large' : ''}`} delay={(index % 2) * 110}>
      <Link to={`/projects/${project.slug}`} className="project-card__visual" aria-label={`${project.title} details`}>
        <ProjectVisual project={project} eager={priority} />
      </Link>
      <div className="project-card__body">
        <p className="project-card__meta">{project.category}</p>
        <h3>
          <Link to={`/projects/${project.slug}`}>{project.title}</Link>
        </h3>
        <p className="project-card__summary">{project.summary}</p>
        <ul className="chips" aria-label="Technologies">
          {project.techStack?.slice(0, 6).map((t) => (
            <li key={t} className="chip">
              {t}
            </li>
          ))}
        </ul>
        <div className="project-card__links">
          <Link to={`/projects/${project.slug}`} className="link-arrow">
            Read more
          </Link>
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="link-arrow">
              Live site <Icon name="external" size={15} />
            </a>
          )}
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="link-arrow">
              Code <Icon name="github" size={14} />
            </a>
          )}
        </div>
      </div>
    </Reveal>
  );
}
