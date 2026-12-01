import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { SITE_URL } from '../content/site';
import rowsData from '../content/canada/canada.json';
import pathsData from '../content/canada/ca-paths.json';
import {
  card, CaRow, caSeo, copy, disclaimer, federal, hero, HOS, oneRule, related, stats, Topic, TopicKey, topics,
} from '../content/canada/page';
import '../components/marketing/na-map.css';

const ROWS = rowsData as unknown as CaRow[];
const PATHS = pathsData as Record<string, { n: string; d: string; c: number[] }>;
const BY: Record<string, CaRow> = Object.fromEntries(ROWS.map(r => [r.code, r]));
const ALPHA = [...ROWS].sort((a, b) => a.name.localeCompare(b.name));
const TK = Object.fromEntries(topics.map(t => [t.k, t])) as Record<TopicKey, Topic>;
const MAP_TOPICS = topics.filter(t => t.cats);
const NO_VALUE = 'var(--none)';

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Colour for a category under a topic: CSS var name → var(), hex as is, unknown → no-value grey. */
const col = (t: Topic, v: string) => {
  const c = t.cats?.[v];
  return c ? (c.startsWith('--') ? `var(${c})` : c) : NO_VALUE;
};

const formatVerified = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-CA', { month: 'short', year: 'numeric', timeZone: 'UTC' });

/* ── Province card ────────────────────────────────────────────── */
const ProvinceCard: React.FC<{ r: CaRow | null; layer: TopicKey; topic: TopicKey }> = ({ r, layer, topic }) => {
  if (!r) return <div className="n-empty">{copy.empty}</div>;
  const H = (k: TopicKey) => k === topic || k === layer;
  const row = (label: string, value: string | null | undefined, hi = false) =>
    value ? (
      <React.Fragment key={label}>
        <dt>{label}</dt>
        <dd className={hi ? 'hi' : undefined}>{value}</dd>
      </React.Fragment>
    ) : null;
  const pair = (a: string, b: string) => (b ? `${a} — ${b}` : a);
  return (
    <>
      <div className="n-card__hd">
        <h3>{r.name}</h3>
        <small>{r.ab} · {r.zone}</small>
      </div>
      <div className="n-stat">
        {MAP_TOPICS.map(t => {
          const v = t.s(r);
          return (
            <span key={t.k} className={t.cats?.[v] === '--na-r3' ? 'y' : undefined}>
              {t.l}: <b>{v}</b>
            </span>
          );
        })}
      </div>
      <dl>
        <div className="n-sec">{card.sizeGroup}</div>
        {row(card.size, r.size, H('size'))}
        {row(card.escorts, r.escorts, H('osow'))}
        {row(card.travel, r.travel, H('osow'))}
        {row(card.issuer, r.issuer)}
        <div className="n-sec">{card.carrierGroup}</div>
        {row(card.carrier, r.carrier, H('carrier'))}
        {row(card.hos, HOS[r.zone], H('zone'))}
        {row(card.eld, pair(r.eld, r.eldNote), H('eld'))}
        {row(card.limiter, pair(r.limiter, r.limiterNote), H('limiter'))}
        {row(card.melt, pair(r.melt, r.meltNote), H('melt'))}
        <div className="n-sec">{card.roadGroup}</div>
        {row(card.winter, r.winterNote, H('winter'))}
        {row(card.spring, r.spring, H('spring'))}
        {row(card.lcv, r.lcv, H('lcv'))}
        {row(card.tolls, r.tolls, H('tolls'))}
        {row(card.lang, r.lang, H('lang'))}
        {row(card.notes, r.notes)}
      </dl>
      <div className="n-acts n-acts--one">
        <a className="n-btn" href={r.url} target="_blank" rel="noopener noreferrer">{card.button(r.ab)}</a>
      </div>
      <p className="n-verified">{r.verifiedOn ? card.verified(formatVerified(r.verifiedOn)) : card.unverified}</p>
    </>
  );
};

/* ── Page ─────────────────────────────────────────────────────── */
const CanadaRulesPage: React.FC = () => {
  const [layer, setLayer] = useState<TopicKey>('limiter');
  const [topic, setTopic] = useState<TopicKey>('limiter');
  const [sel, setSel] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);

  const select = useCallback((code: string) => {
    if (!BY[code]) return;
    setSel(code);
    try { window.history.replaceState(window.history.state, '', `#${code}`); } catch {}
  }, []);

  // Deep links: #CA-ON on load and on hashchange.
  useEffect(() => {
    const fromHash = () => {
      const code = window.location.hash.slice(1).toUpperCase();
      if (BY[code]) setSel(code);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);

  const L = TK[layer];

  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const tip = tipRef.current;
    const box = mapRef.current?.getBoundingClientRect();
    const p = (e.target as Element).closest?.('.n-st') as SVGPathElement | null;
    if (!tip || !box) return;
    if (!p) { tip.style.opacity = '0'; return; }
    const r = BY[p.dataset.a || ''];
    if (!r) return;
    tip.replaceChildren();
    const b = document.createElement('b');
    b.textContent = r.name;
    tip.append(
      b, `${L.l}: ${L.s(r)}`, document.createElement('br'),
      `Speed limiter: ${r.limiter}`, document.createElement('br'),
      `Training: ${r.melt}`, document.createElement('br'),
      `Winter rule: ${r.winter}`,
    );
    let x = e.clientX - box.left + 14;
    let y = e.clientY - box.top + 14;
    if (x > box.width - 270) x -= 290;
    if (y > box.height - 120) y -= 130;
    tip.style.left = `${Math.max(4, x)}px`;
    tip.style.top = `${Math.max(4, y)}px`;
    tip.style.opacity = '1';
  };
  const hideTip = () => { if (tipRef.current) tipRef.current.style.opacity = '0'; };
  const onMapClick = (code: string) => {
    if (window.matchMedia?.('(hover: none)').matches) hideTip();
    select(code);
  };

  const pickTopic = (k: TopicKey) => {
    setTopic(k);
    if (TK[k].cats) setLayer(k);
  };

  const pickFromTable = (code: string) => {
    select(code);
    mapRef.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  };

  const legend = useMemo(
    () => Object.keys(L.cats || {}).filter(v => ROWS.some(r => L.s(r) === v)),
    [L],
  );

  const T = TK[topic];
  const current = sel ? BY[sel] : null;
  const url = `${SITE_URL}${caSeo.path}`;

  return (
    <div className="na">
      <SEO
        title={caSeo.title}
        description={caSeo.description}
        canonical={url}
        ogImage={caSeo.ogImage}
        ogImageAlt="Map of Canadian provinces shaded by speed limiter rule, with Ontario selected and its compliance card open"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Canada Trucking Rules by Province',
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Web',
          url,
          description: caSeo.description,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'CAD' },
          publisher: { '@id': `${SITE_URL}/#organization` },
        }}
      />

      {/* Hero */}
      <header className="n-band">
        <div className="n-wrap">
          <span className="n-eyebrow">{hero.eyebrow}</span>
          <h1 className="n-h1">{hero.headline[0]}<em>{hero.headline[1]}</em></h1>
          <p className="n-lede">{hero.lede}</p>
        </div>
      </header>

      {/* Stat strip */}
      <section className="n-base" aria-label="National limits">
        <div className="n-wrap n-baserow n-baserow--stats">
          {stats.map(s => (
            <div key={s.label}>
              <b className="n-stat-v">{s.value}</b>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Map + card */}
      <section className="n-band" aria-label="Map and province compliance card">
        <div className="n-wrap n-main">
          <div>
            <div className="n-ctrl">
              <div className="n-seg" role="group" aria-label={copy.shadeBy}>
                {MAP_TOPICS.map(t => (
                  <button key={t.k} type="button" aria-pressed={layer === t.k} onClick={() => setLayer(t.k)}>
                    {t.l}
                  </button>
                ))}
              </div>
              <label className="n-sr" htmlFor="ca-pick">{copy.pickLabel}</label>
              <select id="ca-pick" value={sel || ''} onChange={e => e.target.value && select(e.target.value)}>
                <option value="">{copy.pick}</option>
                {ALPHA.map(r => <option key={r.code} value={r.code}>{r.name}</option>)}
              </select>
            </div>

            <div className="n-map" ref={mapRef}>
              <svg viewBox="0 0 1000 850" role="group" aria-label={copy.mapLabel} onMouseMove={onMove} onMouseLeave={hideTip}>
                {ROWS.map(r => {
                  const p = PATHS[r.code];
                  return p ? (
                    <path
                      key={r.code}
                      id={`s-${r.code}`}
                      data-a={r.code}
                      className={`n-st${sel === r.code ? ' on' : ''}`}
                      d={p.d}
                      style={{ fill: col(L, L.s(r)) }}
                      tabIndex={0}
                      role="button"
                      aria-label={r.name}
                      aria-pressed={sel === r.code}
                      onMouseDown={e => e.preventDefault() /* mouse clicks don't take keyboard focus, so no focus box */}
                      onClick={() => onMapClick(r.code)}
                      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(r.code); } }}
                    />
                  ) : null;
                })}
                {ROWS.filter(r => PATHS[r.code]).map(r => (
                  <text key={r.code} className="n-lab big" x={PATHS[r.code].c[0]} y={PATHS[r.code].c[1]} textAnchor="middle" dy="4" aria-hidden="true">
                    {r.ab}
                  </text>
                ))}
              </svg>
              <div className="n-tip" ref={tipRef} aria-hidden="true" />
            </div>

            <div className="n-legend" aria-label={`${L.l} legend`}>
              <span>{L.l}:</span>
              {legend.map(v => (
                <span key={v}><i style={{ background: col(L, v) }} aria-hidden="true" />{v}</span>
              ))}
            </div>
          </div>

          <aside className="n-card" aria-live="polite" aria-label="Province compliance card">
            <ProvinceCard r={current} layer={layer} topic={topic} />
          </aside>
        </div>
      </section>

      {/* One rule across Canada */}
      <section className="n-band n-pt0" aria-labelledby="ca-onerule">
        <div className="n-wrap">
          <span className="n-eyebrow">{oneRule.eyebrow}</span>
          <h2 id="ca-onerule" className="n-h2">{oneRule.headline}</h2>
          <div className="n-topics" role="group" aria-label={oneRule.group}>
            {topics.map(t => (
              <button key={t.k} type="button" aria-pressed={topic === t.k} onClick={() => pickTopic(t.k)}>{t.l}</button>
            ))}
          </div>
          <div className="n-scroll">
            <table className="n-all n-stack">
              <thead>
                <tr>{oneRule.columns.map(c => <th key={c} scope="col">{c}</th>)}</tr>
              </thead>
              <tbody>
                {ROWS.map(r => {
                  const v = T.s(r);
                  return (
                    <tr key={r.code} onClick={() => pickFromTable(r.code)} className={sel === r.code ? 'on' : undefined}>
                      <td data-l={oneRule.columns[0]}>
                        <button type="button" className="n-rowbtn" onClick={e => { e.stopPropagation(); pickFromTable(r.code); }}>
                          {r.name}
                        </button>
                      </td>
                      <td data-l={oneRule.columns[1]}>
                        <span className="n-pill" style={{ borderColor: T.cats ? col(T, v) : 'var(--na-line)' }}>{v}</span>
                      </td>
                      <td data-l={oneRule.columns[2]}>{T.d(r)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Federal baseline */}
      <section className="n-band n-pt0" aria-labelledby="ca-fed">
        <div className="n-wrap">
          <span className="n-eyebrow">{federal.eyebrow}</span>
          <h2 id="ca-fed" className="n-h2">{federal.headline}</h2>
          <div className="n-fedgrid">
            {federal.boxes.map(b => (
              <div key={b.title}>
                <h3>{b.title}</h3>
                <p>{b.text}</p>
              </div>
            ))}
          </div>
          <p className="n-note">{disclaimer}</p>
          <nav className="n-related" aria-label="Related tools">
            {related.map(l => <Link key={l.to} to={l.to}>{l.label} →</Link>)}
          </nav>
        </div>
      </section>
    </div>
  );
};

export default CanadaRulesPage;
