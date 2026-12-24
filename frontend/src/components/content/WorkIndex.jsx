import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../ui/Icon.jsx';
import Reveal from '../ui/Reveal.jsx';
import { ProjectVisual } from './ProjectCard.jsx';

/** Links to the running app and the source, shared by the list and the preview. */
function ProjectLinks({ project: p }) {
  if (!p.liveUrl && !p.githubUrl) return null;
  return (
    <p className="work__links">
      {p.liveUrl && (
        <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.title} live site`}>
          Live site <Icon name="external" size={15} />
        </a>
      )}
      {p.githubUrl && (
        <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" aria-label={`${p.title} source code`}>
          Code <Icon name="github" size={15} />
        </a>
      )}
    </p>
  );
}

/**
 * Every project as one large list. On wide screens, pointing at or tabbing to a name
 * shows that project beside the list; on small screens each row carries its own image.
 */
export default function WorkIndex({ projects }) {
  const [active, setActive] = useState(projects[0]?.slug);
  const current = projects.find((p) => p.slug === active) || projects[0];
  // The outgoing screenshot stays underneath while the new one wipes over it.
  const seen = useRef({ now: current, before: null });
  if (seen.current.now.slug !== current.slug) seen.current = { now: current, before: seen.current.now };
  const { before } = seen.current;
  return (
    <div className="work">
      <ul className="work__list">
        {projects.map((p, i) => (
          <Reveal as="li" delay={Math.min(i, 8) * 55} key={p.slug} className={`work__row ${p === current ? 'is-active' : ''}`} onPointerEnter={() => setActive(p.slug)}>
            <Link to={`/projects/${p.slug}`} className="work__link" onFocus={() => setActive(p.slug)}>
              <span className="work__thumb">
                <ProjectVisual project={p} />
              </span>
              <span className="work__name">{p.title}</span>
              <span className="work__cat">{p.category}</span>
            </Link>
            <div className="work__inline">
              <p>{p.summary}</p>
              <ProjectLinks project={p} />
            </div>
          </Reveal>
        ))}
      </ul>
      <div className="work__preview">
        <div className="work__sticky">
          <Link to={`/projects/${current.slug}`} className="work__image" tabIndex={-1} aria-hidden="true">
            {before && (
              <span className="work__shot">
                <ProjectVisual project={before} eager />
              </span>
            )}
            <span key={current.slug} className={`work__shot ${before ? 'work__shot--in' : ''}`}>
              <ProjectVisual project={current} eager />
            </span>
          </Link>
          <div key={current.slug} className="work__text">
            <p className="work__summary">{current.summary}</p>
            <p className="work__stack">{(current.techStack || []).join(', ')}</p>
            <ProjectLinks project={current} />
          </div>
        </div>
      </div>
    </div>
  );
}
