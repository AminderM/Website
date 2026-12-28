import React, { useEffect, useRef, useState } from 'react';
import { ThemeSwitch } from '../../contexts/ThemeContext';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { nav, footer } from '../../content/site';
import { AI_ENABLED } from '../../ai/flags';
import { chatCopy } from '../../content/chat';
import { isEnterpriseUser, isPaidUser } from '../../types/auth';
import { Button } from './Primitives';
import './marketing.css';
import './app-shell.css';
import './blog.css';

export const Brand: React.FC<{ to?: string }> = ({ to = '/' }) => (
  <Link to={to} className="mk-brand" aria-label="Integra AI home">
    <span className="mk-brand__mark" aria-hidden="true">IA</span>
    <span className="mk-brand__name">Integra AI</span>
  </Link>
);

/** Menu for signed-in users: same items and actions as the previous app navbar. */
const UserMenu: React.FC = () => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const tierLabel = isEnterpriseUser(user) ? 'Enterprise' : isPaidUser(user) ? 'Pro' : 'Free';
  const initials = (() => {
    const name = user?.full_name || user?.name || user?.email || '?';
    const parts = name.split(/[\s@]/);
    return (parts[0][0] + (parts[1]?.[0] || '')).toUpperCase();
  })();
  const go = (to: string) => { setOpen(false); navigate(to); };

  return (
    <div className="mk-usermenu" ref={ref}>
      <button
        type="button"
        className="mk-usermenu__btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${user?.full_name || user?.name || user?.email || 'your account'}`}
        onClick={() => setOpen(v => !v)}
      >
        {initials}
      </button>
      {open && (
        <div className="mk-usermenu__panel" role="menu">
          <div className="mk-usermenu__who">
            <p className="mk-mono" style={{ margin: 0 }}>Signed in as</p>
            <p className="mk-usermenu__email">{user?.email}</p>
            <span className={`mk-status ${tierLabel === 'Free' ? 'mk-status--soon' : 'mk-status--beta'}`}>{tierLabel}</span>
          </div>
          <button type="button" role="menuitem" className="mk-usermenu__item" onClick={() => go('/tools')}>My tools</button>
          {AI_ENABLED && (
            <button type="button" role="menuitem" className="mk-usermenu__item" onClick={() => go('/chat')}>{chatCopy.navLink}</button>
          )}
          <button type="button" role="menuitem" className="mk-usermenu__item" onClick={() => go('/account?tab=history')}>History</button>
          <button type="button" role="menuitem" className="mk-usermenu__item" onClick={() => go('/account')}>Settings</button>
          <button
            type="button"
            role="menuitem"
            className="mk-usermenu__item mk-usermenu__item--danger"
            onClick={() => { logout(); setOpen(false); navigate('/'); }}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
};

export const MarketingNavbar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const { pathname, hash } = useLocation();
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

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
          <ThemeSwitch className="theme-switch--desktop" />
          {isAuthenticated ? (
            <>
              <Link
                to="/tools"
                className="mk-nav__signin mk-nav__signin--desktop"
                aria-current={pathname === '/tools' ? 'page' : undefined}
              >
                {nav.myTools}
              </Link>
              <UserMenu />
            </>
          ) : (
            <>
              <Link to="/login" className="mk-nav__signin mk-nav__signin--desktop">{nav.signIn}</Link>
              <Button to="/contact" size="sm">{nav.bookDemo}</Button>
            </>
          )}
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
        <div className="mk-nav__theme"><span>Theme</span><ThemeSwitch /></div>
        {isAuthenticated ? (
          <>
            <Link to="/tools" className="mk-nav__link">{nav.myTools}</Link>
            {AI_ENABLED && <Link to="/chat" className="mk-nav__link">{chatCopy.navLink}</Link>}
            <Link to="/account" className="mk-nav__link">Account settings</Link>
            <button
              type="button"
              className="mk-nav__link mk-nav__link--button"
              onClick={() => { logout(); setOpen(false); navigate('/'); }}
            >
              Sign out
            </button>
          </>
        ) : (
          <Link to="/login" className="mk-nav__link">{nav.signIn}</Link>
        )}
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

/** Shell for the app pages (tools, account, sign-in): same navbar and footer as the public site. */
export const AppShell: React.FC<{ children: React.ReactNode; extra?: React.ReactNode }> = ({ children, extra }) => (
  <div className="mk-appshell">
    <div className="mk mk--bare mk--sticky">
      <a href="#main" className="mk-sr-only">Skip to content</a>
      <MarketingNavbar />
    </div>
    <main id="main" className="mk-appshell__main">{children}</main>
    {extra}
    <div className="mk mk--bare">
      <MarketingFooter />
    </div>
  </div>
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
