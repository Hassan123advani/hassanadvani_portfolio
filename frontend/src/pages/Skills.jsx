import { Link } from 'react-router-dom';
import Seo from '../components/ui/Seo.jsx';
import Icon from '../components/ui/Icon.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import { SkillGroups } from '../components/content/ProfileBlocks.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { TECH } from '../content/identity.js';

export default function Skills() {
  const { profile } = useSite();
  return (
    <>
      <Seo title="Skills" description={`Languages, tools and computer-science foundations ${profile.shortName || profile.name} is building: ${TECH.join(', ')}.`} />
      <section className="page-hero">
        <div className="container">
          <p className="kicker">Skills</p>
          <h1 className="page-title">
            Tools I build <em>with.</em>
          </h1>
          <p className="page-lead">Levels are honest self-assessments and change as I learn.</p>
          <ul className="tech-pills" aria-label="Core technologies">
            {TECH.map((t) => (
              <li key={t} className="chip chip--accent">
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--flush">
        <div className="container">
          <SkillGroups skills={profile.skills} />
        </div>
      </section>

      {profile.learning?.length > 0 && (
        <section className="section section--tint">
          <div className="container">
            <SectionHeading kicker="Right now" title="What I’m learning" />
            <div className="learning-grid">
              {profile.learning.map((l, i) => (
                <Reveal key={l.title} className="learning-card" delay={i * 60}>
                  <span className="mono">{l.status}</span>
                  <h3>{l.title}</h3>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container cta-band">
          <h2 className="h3">See these skills in real projects.</h2>
          <div className="hero__actions">
            <Link to="/projects" className="btn btn--primary">
              View Projects
            </Link>
            <Link to="/certificates" className="btn btn--ghost">
              Certificates <Icon name="arrowRight" size={16} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
