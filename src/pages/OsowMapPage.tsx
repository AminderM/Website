import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { SITE_URL } from '../content/site';
import statesData from '../content/osow/states.json';
import pathsData from '../content/osow/paths.json';
import {
  card, disclaimer, federal, hero, layers, LayerId, mapCopy, OsowState, osowSeo, related, stats, table, unlabelled,
} from '../content/osow/page';
import '../components/marketing/osow-map.css';

const STATES = statesData as OsowState[];
const PATHS = pathsData as Record<string, { d: string; c: number[] }>;
const BY_CODE: Record<string, OsowState> = Object.fromEntries(STATES.map(s => [s.code, s]));
const ALPHA = [...STATES].sort((a, b) => a.name.localeCompare(b.name));
const BIN_VARS = ['--o-r0', '--o-r1', '--o-r2', '--o-r3'];

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const fillFor = (s: OsowState, layer: LayerId) => {
  const v = s[layers[layer].field] as number | null;
  if (v == null) return 'var(--o-line)';
  const bins = layers[layer].bins;
  const i = bins.findIndex(b => v < b.max);
  return `var(${BIN_VARS[i < 0 ? bins.length - 1 : i]})`;
};

const shown = (v: string | null | undefined) => (v && v !== '—' ? v : null);

const formatVerified = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-CA', { month: 'short', year: 'numeric', timeZone: 'UTC' });

/* ── State card ───────────────────────────────────────────────── */
const StateCard: React.FC<{ s: OsowState | null }> = ({ s }) => {
  if (!s) return <div className="o-empty">{mapCopy.empty}</div>;
  const row = (label: string, value: string | null) =>
    shown(value) ? (
      <React.Fragment key={label}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </React.Fragment>
    ) : null;
  return (
    <>
      <div className="o-card__hd">
        <h3>{s.name}</h3>
        <small>{s.code} · OSOW</small>
      </div>
      <dl>
        <div className="o-sec">{card.legalGroup}</div>
        {row(card.maxHeight, s.legalHeight)}
        {row(card.maxWidth, card.maxWidthValue)}
        {row(card.maxGross, card.maxGrossValue)}
        {row(card.semitrailer, s.maxSemitrailer)}
        {row(card.kpra, s.kpra)}
        <div className="o-sec">{card.permitGroup}</div>
        {row(card.escorts, s.escorts)}
        {row(card.heightPole, s.heightPole)}
        {row(card.travel, s.travel)}
        {row(card.superload, s.superload)}
        {row(card.notes, s.notes)}
        {row(card.issuer, s.permitIssuer)}
      </dl>
      <a className="o-go" href={s.permitUrl} target="_blank" rel="noopener noreferrer">{card.button(s.code)}</a>
      <p className="o-verified">{s.verifiedOn ? card.verified(formatVerified(s.verifiedOn)) : card.unverified}</p>
    </>
  );
};

/* ── Page ─────────────────────────────────────────────────────── */
const OsowMapPage: React.FC = () => {
  const [layer, setLayer] = useState<LayerId>('h');
  const [sel, setSel] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<{ key: keyof OsowState; dir: 1 | -1 }>({ key: 'name', dir: 1 });
  const mapRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);

  const select = useCallback((code: string) => {
    if (!BY_CODE[code]) return;
    setSel(code);
    try { window.history.replaceState(window.history.state, '', `#${code}`); } catch {}
  }, []);

  // Deep links: #TX on load and on hashchange.
  useEffect(() => {
    const fromHash = () => {
      const code = window.location.hash.slice(1).toUpperCase();
      if (BY_CODE[code]) setSel(code);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);

  /* Tooltip: updated directly on the DOM so mouse moves don't re-render the map. */
  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const tip = tipRef.current;
    const box = mapRef.current?.getBoundingClientRect();
    const p = (e.target as Element).closest?.('.o-st') as SVGPathElement | null;
    if (!tip || !box) return;
    if (!p) { tip.style.opacity = '0'; return; }
    const s = BY_CODE[p.dataset.a || ''];
    if (!s) return;
    tip.replaceChildren();
    const b = document.createElement('b');
    b.textContent = s.name;
    tip.append(b, `${mapCopy.tipHeight} ${s.legalHeight}`, document.createElement('br'),
      `${mapCopy.tipTrailer} ${s.maxSemitrailer}`, document.createElement('br'), s.escorts);
    let x = e.clientX - box.left + 14;
    const y = e.clientY - box.top + 14;
    if (x > box.width - 250) x -= 270;
    tip.style.left = `${Math.max(4, x)}px`;
    tip.style.top = `${y}px`;
    tip.style.opacity = '1';
  };
  const onLeave = () => { if (tipRef.current) tipRef.current.style.opacity = '0'; };

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const filtered = needle
      ? STATES.filter(s => Object.values(s).some(v => v != null && String(v).toLowerCase().includes(needle)))
      : STATES;
    const key = sort.key === 'legalHeight' ? 'legalHeightFt' : sort.key;
    return [...filtered].sort((a, b) => {
      const x = a[key] ?? '';
      const y = b[key] ?? '';
      return (x > y ? 1 : x < y ? -1 : 0) * sort.dir;
    });
  }, [q, sort]);

  const sortBy = (key: keyof OsowState) =>
    setSort(prev => ({ key, dir: prev.key === key ? (prev.dir === 1 ? -1 : 1) : 1 }));

  const pickFromTable = (code: string) => {
    select(code);
    mapRef.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  };

  const current = sel ? BY_CODE[sel] : null;
  const L = layers[layer];
  const url = `${SITE_URL}${osowSeo.path}`;

  return (
    <div className="osow">
      <SEO
        title={osowSeo.title}
        description={osowSeo.description}
        canonical={url}
        ogImage={osowSeo.ogImage}
        ogImageAlt="Map of US states shaded by legal truck height, with Texas selected and its permit card open"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'OSOW State Rules Map',
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Web',
          url,
          description: osowSeo.description,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          publisher: { '@id': `${SITE_URL}/#organization` },
        }}
      />

      {/* Hero */}
      <header className="o-band">
        <div className="o-wrap">
          <span className="o-eyebrow">{hero.eyebrow}</span>
          <h1 className="o-h1">{hero.headline[0]}<em>{hero.headline[1]}</em></h1>
          <p className="o-lede">{hero.lede}</p>
        </div>
      </header>

      {/* Stat strip */}
      <section className="o-band o-fed" aria-label="Federal limits">
        <div className="o-wrap">
          <div className="o-fedrow">
            {stats.map(s => (
              <div key={s.label}>
                <b className="o-num">{s.value}</b>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Map + card */}
      <section className="o-band" aria-label="Map and state permit card">
        <div className="o-wrap o-main">
          <div>
            <div className="o-ctrl">
              <div className="o-seg" role="group" aria-label={mapCopy.shadeBy}>
                {(Object.keys(layers) as LayerId[]).map(id => (
                  <button key={id} type="button" aria-pressed={layer === id} onClick={() => setLayer(id)}>
                    {layers[id].button}
                  </button>
                ))}
              </div>
              <label className="o-sr" htmlFor="osow-pick">{mapCopy.pickLabel}</label>
              <select id="osow-pick" value={sel || ''} onChange={e => e.target.value && select(e.target.value)}>
                <option value="">{mapCopy.pick}</option>
                {ALPHA.map(s => <option key={s.code} value={s.code}>{s.name}</option>)}
              </select>
            </div>

            <div className="o-map" id="osow-map" ref={mapRef}>
              <svg viewBox="0 0 975 610" role="group" aria-label={mapCopy.mapLabel} onMouseMove={onMove} onMouseLeave={onLeave}>
                {STATES.map(s => {
                  const p = PATHS[s.name];
                  return p ? (
                    <path
                      key={s.code}
                      id={`s-${s.code}`}
                      data-a={s.code}
                      className={`o-st${sel === s.code ? ' on' : ''}`}
                      d={p.d}
                      style={{ fill: fillFor(s, layer) }}
                      tabIndex={0}
                      role="button"
                      aria-label={s.name}
                      aria-pressed={sel === s.code}
                      onMouseDown={e => e.preventDefault() /* mouse clicks don't take keyboard focus, so no focus box */}
                      onClick={() => select(s.code)}
                      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(s.code); } }}
                    />
                  ) : null;
                })}
                {STATES.filter(s => PATHS[s.name] && !unlabelled.has(s.code)).map(s => (
                  <text key={s.code} className="o-lab" x={PATHS[s.name].c[0]} y={PATHS[s.name].c[1]} textAnchor="middle" dy="4" aria-hidden="true">
                    {s.code}
                  </text>
                ))}
              </svg>
              <div className="o-tip" ref={tipRef} aria-hidden="true" />
            </div>

            <div className="o-legend" aria-label={`${L.legend} legend`}>
              <span>{L.legend}:</span>
              {L.bins.map((b, i) => (
                <span key={b.label}><i style={{ background: `var(${BIN_VARS[i]})` }} aria-hidden="true" />{b.label}</span>
              ))}
              <span><i style={{ background: 'var(--o-line)' }} aria-hidden="true" />{mapCopy.noValue}</span>
            </div>
          </div>

          <aside className="o-card" aria-live="polite" aria-label="State permit card">
            <StateCard s={current} />
          </aside>
        </div>
      </section>

      {/* Federal rules */}
      <section className="o-band o-pt0" aria-labelledby="osow-fed">
        <div className="o-wrap">
          <span className="o-eyebrow">{federal.eyebrow}</span>
          <h2 id="osow-fed" className="o-h2">{federal.headline}</h2>
          <div className="o-grid3">
            {federal.boxes.map(b => (
              <div key={b.title} className="o-box">
                <h3>{b.title}</h3>
                <ul>{b.items.map(item => <li key={item}>{item}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* All states table */}
      <section className="o-band o-pt0" aria-labelledby="osow-table">
        <div className="o-wrap">
          <div className="o-ctrl o-ctrl--between">
            <h2 id="osow-table" className="o-h2" style={{ margin: 0 }}>{table.headline}</h2>
            <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={table.filter} aria-label={table.filter} />
          </div>
          <div className="o-scroll">
            <table className="o-table">
              <thead>
                <tr>
                  {table.columns.map(c => (
                    <th
                      key={c.key}
                      scope="col"
                      aria-sort={sort.key === c.key ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}
                    >
                      <button type="button" onClick={() => sortBy(c.key)}>
                        {c.label}
                        <span aria-hidden="true">{sort.key === c.key ? (sort.dir === 1 ? ' ↑' : ' ↓') : ''}</span>
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.length ? rows.map(s => (
                  <tr key={s.code} onClick={() => pickFromTable(s.code)} className={sel === s.code ? 'on' : undefined}>
                    <td data-l={table.columns[0].label}>
                      <button type="button" className="o-rowbtn" onClick={e => { e.stopPropagation(); pickFromTable(s.code); }}>
                        {s.name}
                      </button>
                    </td>
                    <td data-l={table.columns[1].label} className="o-n">{s.legalHeight}</td>
                    <td data-l={table.columns[2].label} className="o-n">{s.maxSemitrailer}</td>
                    <td data-l={table.columns[3].label}>{s.escorts}</td>
                    <td data-l={table.columns[4].label}>{s.travel}</td>
                    <td data-l={table.columns[5].label}>{s.superload}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={6}>{table.none}</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="o-note">{disclaimer}</p>
          <nav className="o-related" aria-label="Related tools">
            {related.map(l => <Link key={l.to} to={l.to}>{l.label} →</Link>)}
          </nav>
        </div>
      </section>
    </div>
  );
};

export default OsowMapPage;
