import { api } from '../lib/api.js';
import { completeProjects, neighbours, sortProjects } from '../lib/projects.js';
import portfolio from './portfolio.json';

/** Bundled real content, used only when the API is unreachable. */
const published = (list) => list.filter((x) => x.status === 'published').map((x, i) => ({ id: x.slug || `local-${i}`, ...x }));
export const localProjects = () => sortProjects(published(portfolio.projects));
export const localCertificates = () => published(portfolio.certificates).sort((a, b) => a.order - b.order);

/**
 * Projects that ship with the site and appear even before they are added in the admin
 * panel. Once the CMS has a project with the same slug, the CMS version wins.
 * To take one off the site, remove its slug here.
 */
const BUNDLED = ['souqly', 'hamjamaat', 'student-task-tracker', 'portfolio-website', 'master-web-workspace'];
const complete = (items) => completeProjects(items, localProjects(), BUNDLED);

async function loadProject(slug) {
  const [one, list] = await Promise.allSettled([
    api.get(`/public/projects/${encodeURIComponent(slug)}`),
    loaders.projects(),
  ]);
  const all = list.status === 'fulfilled' ? list.value : localProjects();
  if (one.status === 'fulfilled') {
    const item = complete([one.value.item]).find((p) => p.slug === slug);
    return { item, ...neighbours(all, slug) };
  }
  if (one.reason?.status === 404 && BUNDLED.includes(slug)) return localProject(slug, all);
  throw one.reason;
}

export const loaders = {
  projects: () => api.get('/public/projects').then((r) => complete(r.items)),
  project: loadProject,
  certificates: () => api.get('/public/certificates').then((r) => r.items),
  testimonials: () => api.get('/public/testimonials').then((r) => r.items),
  posts: (params) => api.get(`/public/posts?${new URLSearchParams(params)}`),
  post: (slug) => api.get(`/public/posts/${encodeURIComponent(slug)}`),
  postView: (slug) => api.post(`/public/posts/${encodeURIComponent(slug)}/view`, {}),
  subscribe: (body) => api.post('/public/newsletter', body),
  github: async () => {
    try {
      return await api.get('/public/github');
    } catch (err) {
      if (!err.offline) throw err;
      return githubDirect();
    }
  },
};

export function localProject(slug, all = localProjects()) {
  const item = localProjects().find((p) => p.slug === slug);
  return item ? { item, ...neighbours(all, slug) } : null;
}

/** Browser fallback straight to GitHub's public API (60 req/hour per visitor). */
async function githubDirect() {
  const user = 'Hassan123advani';
  const [p, r] = await Promise.all([
    fetch(`https://api.github.com/users/${user}`).then((x) => (x.ok ? x.json() : Promise.reject(new Error('GitHub unavailable')))),
    fetch(`https://api.github.com/users/${user}/repos?sort=updated&per_page=100`).then((x) =>
      x.ok ? x.json() : Promise.reject(new Error('GitHub unavailable')),
    ),
  ]);
  return {
    profile: { login: p.login, name: p.name, avatarUrl: p.avatar_url, url: p.html_url, publicRepos: p.public_repos, followers: p.followers },
    repos: r
      .filter((x) => !x.fork && !x.archived)
      .map((x) => ({
        id: x.id,
        name: x.name,
        description: x.description,
        url: x.html_url,
        homepage: x.homepage,
        language: x.language,
        stars: x.stargazers_count,
        forks: x.forks_count,
        topics: x.topics || [],
        updatedAt: x.pushed_at || x.updated_at,
      })),
    fetchedAt: new Date().toISOString(),
  };
}

export { portfolio };
