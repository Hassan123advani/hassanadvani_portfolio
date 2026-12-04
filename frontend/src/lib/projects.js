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
