import { Link } from 'react-router-dom';
import Seo from '../components/ui/Seo.jsx';
import Icon, { socialIcon } from '../components/ui/Icon.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { loaders, localCertificates, localProjects } from '../content/data.js';
import { ROLES, TECH } from '../content/identity.js';

/**
 * Résumé. The PDF is the one uploaded in Admin → Profile & résumé
 * (falls back to the bundled /resume.pdf).
 */
export default function Resume() {
  const { profile } = useSite();
  const pdf = profile.resume?.url || '/resume.pdf';
  const projects = useApi(loaders.projects, [], { fallback: localProjects }).data || [];
  const certificates = useApi(loaders.certificates, [], { fallback: localCertificates }).data || [];

  return (
    <>
      <Seo title="Resume" description={`Résumé of ${profile.name} — ${ROLES.join(' | ')}.`} />
      <section className="page-hero">
        <div className="container resume-head">
          <div>
            <p className="kicker">Resume</p>
            <h1 className="page-title">{profile.name}</h1>
            <p className="page-lead">{ROLES.join(' | ')}</p>
          </div>
          <div className="hero__actions">
            <a href={pdf} className="btn btn--primary" download target="_blank" rel="noopener noreferrer">
              <Icon name="download" size={16} /> Download CV
            </a>
            <a href={pdf} className="btn btn--ghost" target="_blank" rel="noopener noreferrer">
              Open PDF <Icon name="external" size={15} />
            </a>
          </div>
        </div>
      </section>

      <section className="section section--flush">
        <div className="container resume">
          <aside className="resume__side">
            <Reveal className="card">
              <h2 className="h4">Contact</h2>
              <ul className="resume__list">
                <li>
                  <Icon name="pin" size={15} /> {profile.location}
                </li>
                {profile.socials.map((s) => (
                  <li key={s.url}>
                    <Icon name={socialIcon(s)} size={15} />{' '}
                    <a href={s.url} target={s.url.startsWith('mailto') ? undefined : '_blank'} rel="noopener noreferrer">
                      {s.url.replace(/^mailto:|^https?:\/\/(www\.)?/g, '').replace(/\/$/, '')}
                    </a>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal className="card" delay={80}>
              <h2 className="h4">Skills</h2>
              <ul className="chips">
                {TECH.map((t) => (
                  <li key={t} className="chip">
                    {t}
                  </li>
                ))}
              </ul>
            </Reveal>
          </aside>

          <div className="resume__main">
            <Reveal className="card">
              <h2 className="h4">Profile</h2>
              <p>{profile.intro}</p>
            </Reveal>
            <Reveal className="card">
              <h2 className="h4">Education</h2>
              <ul className="resume__entries">
                {profile.education.map((e) => (
                  <li key={e.institution}>
                    <strong>{e.credential}</strong>
                    <span className="muted"> · {e.institution}</span>
                    <span className="mono small muted">{[e.period, e.status].filter(Boolean).join(' · ')}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal className="card">
              <h2 className="h4">Experience</h2>
              {profile.experience?.length ? (
                <ul className="resume__entries">
                  {profile.experience.map((x) => (
                    <li key={`${x.role}-${x.organization}`}>
                      <strong>{x.role}</strong>
                      {x.organization && <span className="muted"> · {x.organization}</span>}
                      <span className="mono small muted">{x.period}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">No professional roles yet — focused on my BSCS degree and building projects.</p>
              )}
            </Reveal>
            {projects.length > 0 && (
              <Reveal className="card">
                <h2 className="h4">Projects</h2>
                <ul className="resume__entries">
                  {projects.map((p) => (
                    <li key={p.slug}>
                      <Link to={`/projects/${p.slug}`}>
                        <strong>{p.title}</strong>
                      </Link>
                      <span className="muted"> — {p.summary}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
            {certificates.length > 0 && (
              <Reveal className="card">
                <h2 className="h4">Certificates</h2>
                <ul className="resume__entries">
                  {certificates.map((c) => (
                    <li key={c.id || c.title}>
                      <strong>{c.title}</strong>
                      {c.issuer && <span className="muted"> · {c.issuer}</span>}
                    </li>
                  ))}
                </ul>
                <Link to="/certificates" className="link-arrow">
                  View certificates <Icon name="arrowRight" size={15} />
                </Link>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="h3">PDF preview</h2>
          <object className="resume__pdf" data={pdf} type="application/pdf" aria-label="Résumé PDF">
            <p className="muted">
              Your browser can’t show the PDF here.{' '}
              <a href={pdf} target="_blank" rel="noopener noreferrer">
                Open it in a new tab
              </a>
              .
            </p>
          </object>
        </div>
      </section>
    </>
  );
}
