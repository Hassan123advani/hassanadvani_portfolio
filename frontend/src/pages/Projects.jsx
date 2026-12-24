import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import Seo from '../components/ui/Seo.jsx';
import Icon from '../components/ui/Icon.jsx';
import { CardSkeletons, EmptyState, ErrorState } from '../components/ui/States.jsx';
import ProjectWall from '../components/content/ProjectWall.jsx';
import ProjectCard from '../components/content/ProjectCard.jsx';
import { useApi } from '../hooks/useApi.js';
import { loaders, localProjects } from '../content/data.js';
import { filterProjects } from '../lib/projects.js';


export default function Projects() {
  const { data, loading, error, reload } = useApi(loaders.projects, [], { fallback: localProjects });
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const tech = params.get('tech') || '';
  const category = params.get('category') || '';
  const all = data || [];

  const categories = useMemo(() => [...new Set(all.map((p) => p.category).filter(Boolean))], [all]);
  const techs = useMemo(() => {
    const count = new Map();
    all.forEach((p) => (p.techStack || []).forEach((t) => count.set(t, (count.get(t) || 0) + 1)));
    return [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);
  }, [all]);
  const list = filterProjects(all, { q, tech, category });

  const update = (next) => {
    const merged = { q, tech, category, ...next };
    setParams(Object.fromEntries(Object.entries(merged).filter(([, v]) => v)), { replace: true });
  };
  const filtered = Boolean(q || tech || category);

  return (
    <>
      <Seo title="Projects" description="Full-stack web apps and browser tools built by Muhammad Hassan Advani." />
      <section className="page-hero page-hero--wall">
        <ProjectWall projects={all} />
        <div className="container">
          <h1 className="page-title">Projects</h1>
          <p className="page-lead">From full-stack marketplaces to single-page tools. Open one, try it, or read the code.</p>

          <div className="project-tools">
            <label className="search-field">
              <Icon name="search" size={18} />
              <span className="sr-only">Search projects</span>
              <input type="search" placeholder="Search projects…" value={q} onChange={(e) => update({ q: e.target.value })} maxLength={80} />
            </label>
            {categories.length > 1 && (
              <label className="select-inline">
                <span className="sr-only">Category</span>
                <select value={category} onChange={(e) => update({ category: e.target.value })}>
                  <option value="">All categories</option>
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
          {/* Always rendered (just “All” while loading) so the grid below doesn't jump */}
          {(
            <div className="filters" role="toolbar" aria-label="Filter projects by technology">
              <button type="button" className={`filter ${!tech ? 'is-active' : ''}`} aria-pressed={!tech} onClick={() => update({ tech: '' })}>
                All
              </button>
              {techs.map((t) => (
                <button key={t} type="button" className={`filter ${tech === t ? 'is-active' : ''}`} aria-pressed={tech === t} onClick={() => update({ tech: tech === t ? '' : t })}>
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
      <section className="section section--flush">
        <div className="container">
          {!error && (
            <p className="results-line muted small" aria-live="polite">
              {loading ? 'Loading projects…' : `${list.length} of ${all.length} project${all.length === 1 ? '' : 's'}`}
              {filtered && (
                <button type="button" className="btn btn--text btn--sm" onClick={() => setParams({}, { replace: true })}>
                  Clear filters
                </button>
              )}
            </p>
          )}
          {loading && <CardSkeletons count={3} className="projects-grid" />}
          {error && <ErrorState error={error} onRetry={reload} />}
          {!loading && !error && all.length === 0 && <EmptyState icon="code" title="No projects here yet">New work will appear here as soon as it’s published.</EmptyState>}
          {!loading && !error && all.length > 0 && list.length === 0 && (
            <EmptyState icon="search" title="No matching projects" action={<button type="button" className="btn btn--ghost btn--sm" onClick={() => setParams({}, { replace: true })}>Clear filters</button>}>
              Try another search term or technology.
            </EmptyState>
          )}
          {list.length > 0 && (
            <div className="projects-grid">
              {list.map((p, i) => (
                <ProjectCard key={p.id || p.slug} project={p} index={i} priority={i === 0} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
