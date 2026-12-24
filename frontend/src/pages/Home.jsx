import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/ui/Seo.jsx';
import SectionHeading from '../components/ui/SectionHeading.jsx';
import { CardSkeletons, EmptyState, ErrorState } from '../components/ui/States.jsx';
import HeroLattice from '../components/content/HeroLattice.jsx';
import TechBand from '../components/content/TechBand.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { techUsage } from '../lib/projects.js';
import WorkIndex from '../components/content/WorkIndex.jsx';
import PostCard from '../components/content/PostCard.jsx';
import VideoSection from '../components/content/VideoSection.jsx';
import { SkillGroups, EducationTimeline, TechUsage, Testimonials } from '../components/content/ProfileBlocks.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { loaders, localCertificates, localProjects } from '../content/data.js';
import { cdn } from '../lib/format.js';
import { SITE_URL } from '../lib/config.js';

function Hero() {
  const { profile } = useSite();
  // The display line is “Hassan Advani”; any leading names stay in the h1 for screen readers & SEO.
  const words = profile.name.split(' ').filter(Boolean);
  const start = Math.max(0, words.indexOf(profile.shortName));
  const current = profile.education.find((e) => /progress/i.test(e.status)) || profile.education[0];
  const study = current ? `${current.credential?.match(/\((\w+)\)/)?.[1] || current.credential} at ${current.institution}` : '';
  const photo = profile.avatar?.url;

  return (
    <section className="hero" aria-labelledby="hero-title">
      <HeroLattice />
      <div className="container hero__grid">
        <h1 className="hero__title" id="hero-title">
          {start > 0 && <span className="sr-only">{words.slice(0, start).join(' ')} </span>}
          {words.slice(start).map((w, i) => (
            <Fragment key={w}>
              {i > 0 && ' '}
              <span className="hero__word" style={{ '--i': i }}>
                <span>{w}</span>
              </span>
            </Fragment>
          ))}
        </h1>
        <div className="hero__copy">
          <p className="hero__tagline">{profile.tagline || profile.headline}</p>
          <p className="hero__intro">{profile.intro}</p>
          <div className="hero__actions">
            <a href="#work" className="btn btn--primary">
              See my projects
            </a>
            <Link to="/contact" className="btn btn--ghost">
              Contact me
            </Link>
          </div>
          <ul className="hero__links" aria-label="Find me online">
            <li>
              <a href={profile.resume?.url || '/resume.pdf'} target="_blank" rel="noopener noreferrer">
                Résumé (PDF)
              </a>
            </li>
            {(profile.socials || []).map((s) => (
              <li key={s.url}>
                <a href={s.url} target={s.url.startsWith('mailto') ? undefined : '_blank'} rel="noopener noreferrer">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        {photo && (
          <figure className="hero__photo">
            <img src={cdn(photo, { w: 960, h: 960 })} alt={profile.avatar?.alt || profile.name} width="960" height="960" fetchpriority="high" />
          </figure>
        )}
        <dl className="hero__facts">
          {study && (
            <div>
              <dt>Studying</dt>
              <dd>{study}</dd>
            </div>
          )}
          <div>
            <dt>Based in</dt>
            <dd>{profile.location}</dd>
          </div>
          <div>
            <dt>Available for</dt>
            <dd>{profile.availability?.replace(/^open to /i, '').replace(/^./, (c) => c.toUpperCase())}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

function Work({ projects, loading, error, reload }) {
  return (
    <section className="section" id="work">
      <div className="container">
        <SectionHeading
          title="Projects"
          lead="Marketplaces, study platforms and small tools. Most are live, so you can open one and try it."
          action={
            <Link to="/projects" className="link-arrow">
              Search and filter projects
            </Link>
          }
        />
        {loading && <CardSkeletons count={2} className="projects-grid" />}
        {error && <ErrorState error={error} onRetry={reload} />}
        {!loading && !error && projects.length === 0 && <EmptyState icon="code" title="Projects are on the way" />}
        {projects.length > 0 && <WorkIndex projects={projects} />}
      </div>
    </section>
  );
}

function About() {
  const { profile } = useSite();
  return (
    <section className="section section--tint" id="about">
      <div className="container two-col">
        <SectionHeading
          title="About me"
          action={
            <Link to="/about" className="link-arrow">
              Read more about me
            </Link>
          }
        />
        <div>
          {profile.bio.slice(0, 2).map((p, i) => (
            <p key={p.slice(0, 24)} className={i === 0 ? 'lead' : 'muted'}>
              {p}
            </p>
          ))}
          <div id="education" className="about-education">
            <EducationTimeline education={profile.education} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Skills({ projects }) {
  const { profile } = useSite();
  return (
    <section className="section" id="skills">
      <div className="container">
        <SectionHeading title="Skills" lead="What I use, and the projects where I used it." />
        <TechUsage projects={projects} limit={6} />
        <SkillGroups skills={profile.skills} />
      </div>
    </section>
  );
}

function CertificatesPreview() {
  const { data, loading } = useApi(loaders.certificates, [], { fallback: localCertificates });
  if (loading || !data?.length) return null;
  const issuers = [...new Set(data.map((c) => c.issuer).filter(Boolean))].join(' and ');
  return (
    <section className="section" id="certificates">
      <div className="container">
        <SectionHeading
          title="Certificates"
          lead={`${data.length} completed${issuers ? `, issued by ${issuers}` : ''}.`}
          action={
            <Link to="/certificates" className="link-arrow">
              View all certificates
            </Link>
          }
        />
        <div className="cert-strip">
          {data.slice(0, 4).map((c, i) => (
            <Reveal as={Link} to="/certificates" key={c.id || c.title} className="cert-strip__item" delay={i * 90}>
              {c.image?.url && <img src={cdn(c.image.url, { w: 520 })} alt="" loading="lazy" />}
              <span>{c.title}</span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function LatestWriting() {
  const { site } = useSite();
  const { data, loading } = useApi(() => loaders.posts({ limit: 3 }), []);
  if (site.blogEnabled === false || loading || !data?.items?.length) return null;
  return (
    <section className="section section--tint">
      <div className="container">
        <SectionHeading
          title="Writing"
          action={
            <Link to="/writing" className="link-arrow">
              All articles
            </Link>
          }
        />
        <div className="posts-grid">
          {data.items.map((p, i) => (
            <PostCard key={p.id} post={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function TestimonialsSection() {
  const { site } = useSite();
  const { data } = useApi(loaders.testimonials, []);
  if (site.showTestimonials === false || !data?.length) return null;
  return (
    <section className="section">
      <div className="container">
        <SectionHeading title="What people say" />
        <Testimonials items={data} />
      </div>
    </section>
  );
}

function ServicesTeaser() {
  const { profile } = useSite();
  if (!profile.services?.length) return null;
  return (
    <section className="section">
      <div className="container two-col">
        <SectionHeading
          title="How I can help"
          action={
            <Link to="/services" className="link-arrow">
              Services and process
            </Link>
          }
        />
        <ul className="service-list">
          {profile.services.map((s, i) => (
            <Reveal as="li" key={s.title} className="service-row" delay={i * 90}>
              <h3>{s.title}</h3>
              <p className="muted">{s.description}</p>
              <Link to={`/contact?type=${encodeURIComponent(s.title)}`} className="link-arrow" aria-label={`Ask about ${s.title}`}>
                Ask about this
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

// Profile links that may appear in structured data: LinkedIn and GitHub only.
const SAME_AS_HOSTS = /^https:\/\/(www\.)?(github\.com|linkedin\.com)\//i;

function personJsonLd(profile) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    jobTitle: profile.headline,
    description: profile.intro,
    email: profile.email ? `mailto:${profile.email.toLowerCase()}` : undefined,
    address: profile.location ? { '@type': 'PostalAddress', addressLocality: profile.location } : undefined,
    url: SITE_URL || undefined,
    image: profile.avatar?.url ? (/^https?:/.test(profile.avatar.url) ? profile.avatar.url : `${SITE_URL}${profile.avatar.url}`) : undefined,
    sameAs: (profile.socials || []).map((s) => s.url).filter((u) => SAME_AS_HOSTS.test(u || '')),
  };
  // `<` is escaped so profile text can never close the script element.
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export default function Home() {
  const { profile } = useSite();
  const { data, loading, error, reload } = useApi(loaders.projects, [], { fallback: localProjects });
  const projects = data || [];
  return (
    <>
      <Seo>
        <script type="application/ld+json">{personJsonLd(profile)}</script>
      </Seo>
      <Hero />
      <Work projects={projects} loading={loading} error={error} reload={reload} />
      <About />
      {projects.length > 0 && <TechBand names={techUsage(projects).slice(0, 14).map((t) => t.name)} />}
      <Skills projects={projects} />
      <VideoSection />
      <CertificatesPreview />
      <LatestWriting />
      <TestimonialsSection />
      <ServicesTeaser />
    </>
  );
}
