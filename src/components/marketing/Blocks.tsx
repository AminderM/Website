import React from 'react';
import { Link } from 'react-router-dom';
import { Button, StatusBadge } from './Primitives';
import type { ChipKind } from '../../content/home';
import type { Access } from '../../content/site';

/* ── AgentConsole ── */
export const AgentConsole: React.FC<{
  title: string;
  running: string;
  rows: { t: string; agent: string; msg: string; status: string; chip: ChipKind }[];
  footer: string;
  review: string;
  caption: string;
}> = ({ title, running, rows, footer, review, caption }) => (
  <figure style={{ margin: 0 }}>
    <div className="mk-console" role="group" aria-label={`${title}, ${caption}`}>
      <div className="mk-console__head">
        <span>{title}</span>
        <span className="mk-console__running">{running}</span>
      </div>
      <ol className="mk-console__rows">
        {rows.map((r, i) => (
          <li key={i} className="mk-console__row">
            <span className="mk-console__time">{r.t}</span>
            <span className="mk-console__agent">{r.agent}</span>
            <span className="mk-console__msg">{r.msg}</span>
            <span className={`mk-chip mk-chip--${r.chip}`}>{r.status}</span>
          </li>
        ))}
      </ol>
      <div className="mk-console__foot">
        <span>{footer}</span>
        <span className="mk-console__review" aria-hidden="true">{review}</span>
      </div>
    </div>
    <figcaption className="mk-console__caption">{caption}</figcaption>
  </figure>
);

/* ── FactStrip ── */
export const FactStrip: React.FC<{ facts: { value: string; label: string }[] }> = ({ facts }) => (
  <section className="mk-facts" aria-label="Facts">
    <div className="mk-container">
      <dl className="mk-facts__grid" style={{ margin: 0 }}>
        {facts.map(f => (
          <div key={f.label} className="mk-fact">
            <dt className="mk-fact__value">{f.value}</dt>
            <dd className="mk-fact__label mk-mono" style={{ marginLeft: 0 }}>{f.label}</dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
);

/* ── ToolCard ── */
export const ToolCard: React.FC<{ n: string; name: string; copy: string; access: Access; to: string; cta: string }> = ({
  n, name, copy, access, to, cta,
}) => (
  <Link to={to} className="mk-toolcard">
    <div className="mk-toolcard__top">
      <span className="mk-toolcard__n" aria-hidden="true">{n}</span>
      <StatusBadge value={access} />
    </div>
    <h3 className="mk-h3">{name}</h3>
    <p className="mk-body mk-toolcard__copy">{copy}</p>
    <span className="mk-toolcard__cta" aria-hidden="true">{cta}</span>
  </Link>
);

/* ── RouteFlow ── */
export const RouteFlow: React.FC<{ steps: { agent: string; title: string; copy: string }[]; label: string }> = ({ steps, label }) => (
  <ol className="mk-route" aria-label={label}>
    {steps.map((s, i) => (
      <li key={i} className="mk-route__step">
        <div className="mk-route__rail" aria-hidden="true">
          <span className="mk-route__node">{i + 1}</span>
          <span className="mk-route__line" />
        </div>
        <p className="mk-route__agent">{s.agent}</p>
        <h3 className="mk-route__title">{s.title}</h3>
        <p className="mk-route__copy">{s.copy}</p>
      </li>
    ))}
  </ol>
);

/* ── ControlCards ── */
export const ControlCards: React.FC<{ items: { title: string; copy: string }[] }> = ({ items }) => (
  <div className="mk-grid-gap mk-cards mk-cards--dark">
    {items.map(c => (
      <div key={c.title} className="mk-card">
        <h3 className="mk-card__title">{c.title}</h3>
        <p className="mk-card__copy">{c.copy}</p>
      </div>
    ))}
  </div>
);

/* ── AudienceCard ── */
export const AudienceCard: React.FC<{ tag: string; name: string; children: React.ReactNode }> = ({ tag, name, children }) => (
  <div className="mk-audience">
    <p className="mk-audience__tag mk-mono">{tag}</p>
    <h3 className="mk-h3 mk-h3--lg">{name}</h3>
    {children}
  </div>
);

/* ── WorkspaceTile ── */
export const WorkspaceTile: React.FC<{ code: string; name: string; copy: string }> = ({ code, name, copy }) => (
  <div className="mk-tile">
    <p className="mk-tile__code">{code}</p>
    <h3 className="mk-h3 mk-h3--sm">{name}</h3>
    <p className="mk-tile__copy">{copy}</p>
  </div>
);

/* ── CtaPanel ── */
export const CtaPanel: React.FC<{
  pricing: { eyebrow: string; headline: string; body: string; button: { label: string; to: string } };
  start?: {
    eyebrow: string; headline: string; body: string;
    primary: { label: string; to: string }; secondary: { label: string; to: string };
  };
  note?: string;
}> = ({ pricing, start, note }) => (
  <div className="mk-cta">
    <div className="mk-cta__outline">
      <p className="mk-eyebrow">{pricing.eyebrow}</p>
      <h2 className="mk-h2">{pricing.headline}</h2>
      <p className="mk-body" style={{ marginTop: 20, color: 'var(--text-muted)', fontSize: 17 }}>{pricing.body}</p>
      <div style={{ marginTop: 28 }}>
        <Button to={pricing.button.to} variant="secondary">{pricing.button.label}</Button>
      </div>
      {note && <p className="mk-note">{note}</p>}
    </div>
    {start && (
      <div className="mk-cta__solid">
        <div>
          <p className="mk-eyebrow">{start.eyebrow}</p>
          <h2 className="mk-h2">{start.headline}</h2>
          <p className="mk-lead" style={{ marginTop: 20, fontSize: 18, maxWidth: 520 }}>{start.body}</p>
        </div>
        <div className="mk-btn-row">
          <Button to={start.primary.to} variant="inverse">{start.primary.label}</Button>
          <Button to={start.secondary.to} variant="outline-light">{start.secondary.label}</Button>
        </div>
      </div>
    )}
  </div>
);
