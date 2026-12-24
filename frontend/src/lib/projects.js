/** Filters live in the URL (?q=&tech=&category=) so a filtered view can be shared. */
export function filterProjects(list, { q = '', tech = '', category = '' }) {
  const needle = q.trim().toLowerCase();
  return list.filter((p) => {
    if (category && p.category !== category) return false;
    if (tech && !(p.techStack || []).includes(tech)) return false;
    if (!needle) return true;
    return [p.title, p.summary, p.category, ...(p.techStack || [])].filter(Boolean).join(' ').toLowerCase().includes(needle);
  });
}

const LEVELS = ['advanced', 'intermediate', 'beginner'];
const rank = (p) => {
  const i = LEVELS.indexOf(String(p.level || '').toLowerCase());
  return i === -1 ? LEVELS.length : i;
};

/** Strongest work first: by level, then by the order set in the admin panel. */
export const sortProjects = (list) => [...list].sort((a, b) => rank(a) - rank(b) || (a.order ?? 0) - (b.order ?? 0));

/**
 * CMS projects plus the bundled ones the CMS doesn't have yet (only slugs in `extra`).
 * A CMS project without a cover borrows the bundled screenshot.
 */
export function completeProjects(items = [], bundled = [], extra = []) {
  const local = new Map(bundled.map((p) => [p.slug, p]));
  const have = new Set(items.map((p) => p.slug));
  const filled = items.map((p) => (p.coverImage?.url || p.images?.length ? p : { ...p, coverImage: local.get(p.slug)?.coverImage || null }));
  return sortProjects([...filled, ...bundled.filter((p) => extra.includes(p.slug) && !have.has(p.slug))]);
}

export function neighbours(list, slug) {
  const i = list.findIndex((p) => p.slug === slug);
  const pick = (p) => (p ? { slug: p.slug, title: p.title } : null);
  return i === -1 ? { prev: null, next: null } : { prev: pick(list[i - 1]), next: pick(list[i + 1]) };
}

/** Which projects use each technology, most used first: [{ name, projects }]. */
export function techUsage(list = []) {
  const map = new Map();
  list.forEach((p) => (p.techStack || []).forEach((t) => map.set(t, [...(map.get(t) || []), { slug: p.slug, title: p.title }])));
  return [...map.entries()].map(([name, projects]) => ({ name, projects })).sort((a, b) => b.projects.length - a.projects.length || a.name.localeCompare(b.name));
}
