import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Icon from '../ui/Icon.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useSite } from '../../context/SiteContext.jsx';

/**
 * Every public page. `primary` items sit in the desktop bar (as in the design);
 * the rest live under “More” on desktop and are listed flat in the mobile menu
 * and the footer, so no existing page loses its link.
 */
export const NAV = [
  { to: '/about', label: 'About', primary: true },
  { to: '/skills', label: 'Skills', primary: true },
  { to: '/projects', label: 'Projects', primary: true },
  { to: '/journey', label: 'Journey', primary: true },
  { to: '/writing', label: 'Blog', flag: 'blogEnabled' },
  { to: '/certificates', label: 'Certificates' },
  { to: '/github', label: 'GitHub', flag: 'showGithub' },
  { to: '/services', label: 'Services' },
  { to: '/resume', label: 'Resume' },
];

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  return (
    <button
      type="button"
      className="icon-btn theme-toggle"
      onClick={toggle}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
      title="Toggle theme"
    >
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
    </button>
  );
}

function MoreMenu({ items }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { pathname } = useLocation();
  const active = items.some((n) => pathname.startsWith(n.to));

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        ref.current?.querySelector('button')?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!items.length) return null;
  return (
    <li className="nav__more" ref={ref}>
      <button
        type="button"
        className={`nav__link nav__more-btn ${active ? 'is-active' : ''}`}
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls="nav-more"
        onClick={() => setOpen((o) => !o)}
      >
        More <Icon name="chevronDown" size={14} />
      </button>
      <ul id="nav-more" className={`nav__menu ${open ? 'is-open' : ''}`}>
        {items.map((n) => (
          <li key={n.to}>
            <NavLink to={n.to} className={({ isActive }) => `nav__menu-link ${isActive ? 'is-active' : ''}`}>
              {n.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </li>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const { site, profile } = useSite();
  const items = NAV.filter((n) => !n.flag || site[n.flag] !== false);
  const primary = items.filter((n) => n.primary);
  const secondary = items.filter((n) => !n.primary);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const on = () => setScrolled(scrollY > 12);
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    document.body.classList.toggle('nav-open', open);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [open]);

  // “Muhammad Hassan Advani” → “HA”: initials of the short name + surname, as in the design.
  const words = profile.name.split(' ').filter(Boolean);
  const first = profile.shortName || words[0] || '';
  const last = words.length > 1 ? words[words.length - 1] : '';
  const initials = `${first[0] || ''}${last[0] || ''}`.toUpperCase();
  const display = [first, last].filter(Boolean).join(' ');

  return (
    <header className={`header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="container header__bar">
        <Link to="/" className="brand" aria-label={`${profile.name} — home`}>
          <span className="brand__mark" aria-hidden="true">
            {initials}
          </span>
          <span className="brand__name">{display}</span>
        </Link>

        <nav className={`nav ${open ? 'is-open' : ''}`} aria-label="Main">
          <ul>
            <li style={{ '--i': 0 }}>
              <NavLink to="/" end className={({ isActive }) => `nav__link ${isActive ? 'is-active' : ''}`}>
                Home
              </NavLink>
            </li>
            {primary.map((n, i) => (
              <li key={n.to} style={{ '--i': i + 1 }}>
                <NavLink to={n.to} className={({ isActive }) => `nav__link ${isActive ? 'is-active' : ''}`}>
                  {n.label}
                </NavLink>
              </li>
            ))}
            {/* Mobile: every other page, listed flat */}
            {secondary.map((n, i) => (
              <li key={n.to} className="nav__mobile-only" style={{ '--i': primary.length + i + 1 }}>
                <NavLink to={n.to} className={({ isActive }) => `nav__link ${isActive ? 'is-active' : ''}`}>
                  {n.label}
                </NavLink>
              </li>
            ))}
            {/* Desktop: the same pages under “More” */}
            <MoreMenu items={secondary} />
            <li className="nav__mobile-cta" style={{ '--i': items.length + 1 }}>
              <Link to="/contact" className="btn btn--primary">
                Contact <Icon name="arrow" size={16} />
              </Link>
            </li>
          </ul>
        </nav>

        <div className="header__actions">
          <ThemeToggle />
          <Link to="/contact" className="btn btn--primary btn--sm header__cta">
            Contact
          </Link>
          <button
            type="button"
            className="icon-btn menu-btn"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </div>
    </header>
  );
}
