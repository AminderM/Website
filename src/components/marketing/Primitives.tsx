import React from 'react';
import { Link } from 'react-router-dom';
import type { Access, Status } from '../../content/site';

type ButtonVariant = 'primary' | 'secondary' | 'inverse' | 'outline-light';

const isExternal = (to: string) => /^(https?:|mailto:|tel:)/.test(to);

export const SmartLink: React.FC<React.AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }> = ({ to, children, ...rest }) =>
  isExternal(to) ? (
    <a href={to} {...rest}>{children}</a>
  ) : (
    <Link to={to} {...rest}>{children}</Link>
  );

export const Button: React.FC<{
  to?: string;
  variant?: ButtonVariant;
  size?: 'md' | 'sm';
  children: React.ReactNode;
  className?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
  onClick?: () => void;
}> = ({ to, variant = 'primary', size = 'md', children, className = '', type = 'button', disabled, onClick }) => {
  const cls = `mk-btn mk-btn--${variant}${size === 'sm' ? ' mk-btn--sm' : ''} ${className}`.trim();
  if (to) return <SmartLink to={to} className={cls}>{children}</SmartLink>;
  return (
    <button type={type} className={cls} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
};

export const Container: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`mk-container ${className}`.trim()}>{children}</div>
);

export const Eyebrow: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <p className={`mk-eyebrow ${className}`.trim()}>{children}</p>
);

/** Eyebrow + h2 + optional lead, with an optional link (or lead) aligned right. */
export const SectionHeader: React.FC<{
  eyebrow: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  /** "right": lead sits in the right column (headline left, lead right) */
  leadPlacement?: 'below' | 'right';
  link?: { label: string; to: string };
  id?: string;
}> = ({ eyebrow, title, lead, leadPlacement = 'below', link, id }) => (
  <div className={`mk-sh${leadPlacement === 'right' ? ' mk-sh--split' : ''}`}>
    <div className="mk-sh__main">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mk-h2" id={id}>{title}</h2>
      {lead && leadPlacement === 'below' && <p className="mk-lead">{lead}</p>}
    </div>
    {lead && leadPlacement === 'right' && (
      <div className="mk-sh__aside">
        <p className="mk-lead">{lead}</p>
      </div>
    )}
    {link && (
      <SmartLink to={link.to} className="mk-link-arrow">{link.label}</SmartLink>
    )}
  </div>
);

const statusClass: Record<Status | Access, string> = {
  Live: 'live',
  Beta: 'beta',
  'Coming soon': 'soon',
  Free: 'free',
  'Free, 10 a month': 'free',
  'Contact us': 'contact',
};

export const StatusBadge: React.FC<{ value: Status | Access }> = ({ value }) => (
  <span className={`mk-status mk-status--${statusClass[value]}`}>{value}</span>
);

/** Two-line headline helper: renders lines separated by <br>. */
export const Lines: React.FC<{ lines: string[] }> = ({ lines }) => (
  <>
    {lines.map((l, i) => (
      <React.Fragment key={i}>
        {i > 0 && <br />}
        {l}
      </React.Fragment>
    ))}
  </>
);
