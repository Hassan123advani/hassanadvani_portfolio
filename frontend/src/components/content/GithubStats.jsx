import Reveal from '../ui/Reveal.jsx';

/** Numbers computed from the public GitHub API response (nothing is typed in by hand). */
export function githubStats(data) {
  const repos = data?.repos || [];
  const langs = new Map();
  repos.forEach((r) => r.language && langs.set(r.language, (langs.get(r.language) || 0) + 1));
  const top = [...langs.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  return {
    repos: data?.profile?.publicRepos ?? repos.length,
    followers: data?.profile?.followers ?? 0,
    stars: repos.reduce((n, r) => n + (r.stars || 0), 0),
    languages: top.map(([name, count]) => ({ name, count, share: Math.round((count / Math.max(1, repos.filter((r) => r.language).length)) * 100) })),
  };
}

export default function GithubStats({ data }) {
  if (!data?.profile && !data?.repos?.length) return null;
  const s = githubStats(data);
  const cards = [
    ['Public repositories', s.repos],
    ['Followers', s.followers],
    ['Stars earned', s.stars],
  ];
  return (
    <Reveal className="gh-stats">
      <dl className="gh-stats__cards">
        {cards.map(([label, value]) => (
          <div key={label} className="gh-stat">
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {s.languages.length > 0 && (
        <div className="gh-langs">
          <p className="gh-langs__label">Top languages</p>
          <div className="gh-langs__bar" aria-hidden="true">
            {s.languages.map((l, i) => (
              <i key={l.name} style={{ flexGrow: l.count, '--i': i }} />
            ))}
          </div>
          <ul className="gh-langs__list">
            {s.languages.map((l, i) => (
              <li key={l.name} style={{ '--i': i }}>
                <span className="gh-langs__dot" aria-hidden="true" /> {l.name} <span className="muted">{l.share}%</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Reveal>
  );
}
