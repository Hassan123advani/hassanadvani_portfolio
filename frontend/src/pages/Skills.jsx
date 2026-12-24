import { Link } from 'react-router-dom';
import Seo from '../components/ui/Seo.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import { SkillGroups, TechUsage } from '../components/content/ProfileBlocks.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { loaders, localProjects } from '../content/data.js';
import { TECH } from '../content/identity.js';

export default function Skills() {
  const { profile } = useSite();
  const { data } = useApi(loaders.projects, [], { fallback: localProjects });
  return (
    <>
      <Seo title="Skills" description={`Languages, tools and computer-science foundations ${profile.shortName || profile.name} works with: ${TECH.join(', ')}.`} />
      <section className="page-hero">
        <div className="container">
          <h1 className="page-title">Skills</h1>
          <p className="page-lead">What I use, and the projects where I used it.</p>
        </div>
      </section>

      <section className="section section--flush">
        <div className="container">
          <TechUsage projects={data || []} />
          <SkillGroups skills={profile.skills} />
        </div>
      </section>

      {profile.learning?.length > 0 && (
        <section className="section section--tint">
          <div className="container">
            <SectionHeading title="What I’m learning" />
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
              Certificates
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
