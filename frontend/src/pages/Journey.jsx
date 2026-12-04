import { Link } from 'react-router-dom';
import Seo from '../components/ui/Seo.jsx';
import Icon from '../components/ui/Icon.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import { EducationTimeline, ExperienceList } from '../components/content/ProfileBlocks.jsx';
import { useSite } from '../context/SiteContext.jsx';

export default function Journey() {
  const { profile } = useSite();
  return (
    <>
      <Seo title="Journey" description={`Education and experience of ${profile.name}.`} />
      <section className="page-hero">
        <div className="container">
          <p className="kicker">Journey</p>
          <h1 className="page-title">
            How I got <em>here.</em>
          </h1>
          <p className="page-lead">The steps that brought me to computer science, and where I’m heading next.</p>
        </div>
      </section>

      <section className="section section--flush">
        <div className="container two-col">
          <SectionHeading kicker="Education" title="Where I’ve studied" />
          <EducationTimeline education={profile.education} />
        </div>
      </section>

      <section className="section section--tint">
        <div className="container two-col">
          <SectionHeading kicker="Experience" title="Work & roles" />
          <ExperienceList experience={profile.experience} />
        </div>
      </section>

      <section className="section">
        <div className="container cta-band">
          <h2 className="h3">Want the one-page version?</h2>
          <div className="hero__actions">
            <Link to="/resume" className="btn btn--primary">
              <Icon name="file" size={16} /> View Resume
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
