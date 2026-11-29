import React, { useState } from 'react';
import { Container, Eyebrow } from './Primitives';

/**
 * Two-column layout for sign-in, sign-up, verification and password reset:
 * headline on the left, the form panel on the right (stacked on phones).
 */
export const AuthLayout: React.FC<{
  eyebrow: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  aside?: React.ReactNode;
  children: React.ReactNode;
}> = ({ eyebrow, title, lead, aside, children }) => (
  <div className="mk mk-page">
    <Container className="mk-auth">
      <div className="mk-auth__intro">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mk-h1 mk-h1--page">{title}</h1>
        {lead && <p className="mk-lead" style={{ marginTop: 28, maxWidth: 520 }}>{lead}</p>}
        {aside}
      </div>
      <div className="mk-auth__panel">
        <div className="mk-panel">{children}</div>
      </div>
    </Container>
  </div>
);

export const Alert: React.FC<{ kind?: 'error' | 'ok'; children: React.ReactNode }> = ({ kind = 'error', children }) => (
  <div className={`mk-alert${kind === 'ok' ? ' mk-alert--ok' : ''}`} role={kind === 'error' ? 'alert' : 'status'} style={{ marginBottom: 24 }}>
    {children}
  </div>
);

/** Labelled text input in the design system. */
export const Field: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: React.ReactNode; hint?: string }> = ({
  label, hint, id, ...input
}) => (
  <div>
    <label htmlFor={id} className="mk-label">{label}</label>
    <input id={id} className="mk-input" {...input} />
    {hint && <p className="mk-hint">{hint}</p>}
  </div>
);

/** Password input with a show/hide button. */
export const PasswordField: React.FC<
  Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> & { label: React.ReactNode; hint?: string }
> = ({ label, hint, id, ...input }) => {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="mk-label">{label}</label>
      <div className="mk-field">
        <input id={id} type={show ? 'text' : 'password'} className="mk-input" {...input} />
        <button
          type="button"
          className="mk-field__toggle"
          onClick={() => setShow(s => !s)}
          aria-label={show ? 'Hide password' : 'Show password'}
          aria-pressed={show}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
            {show && <path d="M3 3l18 18" />}
          </svg>
        </button>
      </div>
      {hint && <p className="mk-hint">{hint}</p>}
    </div>
  );
};
