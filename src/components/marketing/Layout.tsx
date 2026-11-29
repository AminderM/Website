import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { nav, footer } from '../../content/site';
import { Button } from './Primitives';
import './marketing.css';

export const Brand: React.FC<{ to?: string }> = ({ to = '/' }) => (
  <Link to={to} className="mk-brand" aria-label="Integra AI home">
    <span className="mk-brand__mark" aria-hidden="true">IA</span>
    <span className="mk-brand__name">Integra AI</span>
  </Link>
);

export const MarketingNavbar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const { pathname, hash } = useLocation();
  const { isAuthenticated } = useAuth();

  useEffect(() => { setOpen(false); }, [pathname, hash]);

  const isCurrent = (to: string) => {
    const [p, h] = to.split('#');
    return h ? pathname === p && hash === `#${h}` : pathname === p || pathname.startsWith(`${p}/`);
  };

  const links = nav.links.map(l => (
    <Link key={l.to} to={l.to} className="mk-nav__link" aria-current={isCurrent(l.to) ? 'page' : undefined}>
      {l.label}
    </Link>
  ));

  return (
    <header className="mk-nav">
      <nav className="mk-nav__inner" aria-label="Main">
        <Brand />
        <div className="mk-nav__links">{links}</div>
        <div className="mk-nav__actions">
          <Link to={isAuthenticated ? '/tools' : '/login'} className="mk-nav__signin mk-nav__signin--desktop">
            {isAuthenticated ? nav.myTools : nav.signIn}
          </Link>
          <Button to="/contact" size="sm">{nav.bookDemo}</Button>
          <button
            type="button"
            className="mk-nav__toggle"
            aria-expanded={open}
            aria-controls="mk-nav-drawer"
            aria-label={nav.menu}
            onClick={() => setOpen(v => !v)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </nav>
      <div id="mk-nav-drawer" className="mk-nav__drawer" data-open={open}>
        {links}
        <Link to={isAuthenticated ? '/tools' : '/login'} className="mk-nav__link">
          {isAuthenticated ? nav.myTools : nav.signIn}
        </Link>
      </div>
    </header>
  );
};

export const MarketingFooter: React.FC = () => (
  <footer className="mk-footer">
    <div className="mk-container mk-footer__top">
      <div className="mk-footer__brand">
        <Brand />
        <p className="mk-footer__tagline">{footer.tagline}</p>
      </div>
      <div className="mk-footer__cols">
        {footer.columns.map(col => (
          <nav key={col.title} className="mk-footer__col" aria-label={col.title}>
            <h2>{col.title}</h2>
            {col.links.map(l => (
              <Link key={l.to} to={l.to}>{l.label}</Link>
            ))}
          </nav>
        ))}
      </div>
    </div>
    <div className="mk-container mk-footer__bottom">
      © {new Date().getFullYear()} {footer.legalName} · {footer.domain}
    </div>
  </footer>
);

/** Wraps every public page: sticky navbar, grain background, footer. */
export const MarketingLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="mk">
    <a href="#main" className="mk-sr-only">Skip to content</a>
    <MarketingNavbar />
    <main id="main">{children}</main>
    <MarketingFooter />
  </div>
);
