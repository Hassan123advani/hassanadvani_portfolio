import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import portfolio from '../content/portfolio.json';

const SiteContext = createContext(null);

const merge = (base, remote) => (remote ? { ...base, ...remote } : base);

/**
 * The saved profile may still point at the first intro video, which no longer ships
 * with the site. In that case use the bundled one. Any other saved video is kept.
 */
const RETIRED_VIDEO = /^\/video\/intro-(en|ur)\.mp4$/;
const mergeProfile = (remote) => {
  const profile = merge(portfolio.profile, remote);
  return RETIRED_VIDEO.test(profile.video?.url || '') ? { ...profile, video: portfolio.profile.video } : profile;
};

/**
 * Loads profile / site / SEO settings from the API once. Until it answers
 * (or if the API is unreachable) the bundled real content is shown.
 */
export function SiteProvider({ children }) {
  const [state, setState] = useState({
    profile: portfolio.profile,
    site: portfolio.site,
    seo: portfolio.seo,
    source: 'loading',
  });

  useEffect(() => {
    let alive = true;
    api
      .get('/public/settings')
      .then((r) => {
        if (!alive) return;
        setState({
          profile: mergeProfile(r.profile),
          site: merge(portfolio.site, r.site),
          seo: merge(portfolio.seo, r.seo),
          source: r.profile ? 'live' : 'fallback',
        });
      })
      .catch(() => alive && setState((s) => ({ ...s, source: 'fallback' })));
    return () => {
      alive = false;
    };
  }, []);

  return <SiteContext.Provider value={state}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);
