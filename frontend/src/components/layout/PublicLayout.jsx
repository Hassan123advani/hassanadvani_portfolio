import { Suspense, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import { PageLoader } from '../ui/States.jsx';
import Icon from '../ui/Icon.jsx';
import { useSite } from '../../context/SiteContext.jsx';

function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(scrollY > innerHeight * 0.8);
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <button
      type="button"
      className={`to-top ${show ? 'is-visible' : ''}`}
      onClick={() => {
        window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
        document.getElementById('main')?.focus({ preventScroll: true });
      }}
      aria-label="Back to top"
      tabIndex={show ? 0 : -1}
    >
      <Icon name="arrowUp" size={20} />
    </button>
  );
}

export default function PublicLayout() {
  const { pathname, hash } = useLocation();
  const { site } = useSite();
  // Every page after the first opens through a diamond, like the scenes in the intro video.
  const first = useRef(pathname);
  if (first.current !== pathname) first.current = null;

  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [pathname, hash]);

  return (
    <div className={`site ${pathname === '/' ? 'site--home' : ''}`}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {site.announcement && <div className="announcement">{site.announcement}</div>}
      <Header />
      <main id="main" className={`page ${first.current ? '' : 'page--opens'}`} key={pathname} tabIndex={-1}>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
}
