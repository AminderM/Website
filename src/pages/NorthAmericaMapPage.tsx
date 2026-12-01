import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { SITE_URL } from '../content/site';
import rowsData from '../content/north-america/na-data.json';
import pathsData from '../content/north-america/na-paths.json';
import bordersData from '../content/north-america/na-borders.json';
import {
  baselines, card, compare, copy, Country, COUNTRY_NAME, COUNTRY_VAR, cuts, disclaimer, hero, layers, NaLayer,
  NaRow, naSeo, related, table, unlabelled,
} from '../content/north-america/page';
import '../components/marketing/na-map.css';

const ROWS = rowsData as unknown as NaRow[];
const PATHS = pathsData as Record<string, { n: string; d: string; c: number[] }>;
const BORDERS = Object.values(bordersData as Record<string, string>);
const BY: Record<string, NaRow> = Object.fromEntries(ROWS.map(r => [r.code, r]));
const COUNTRIES: Country[] = ['US', 'CA', 'MX'];
const RAMP = ['--na-r0', '--na-r1', '--na-r2', '--na-r3'];
const NO_VALUE = 'var(--none)';
const STORE = 'na-osow';
type Unit = 'm' | 'i';

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const fmtLen = (m: number | null, unit: Unit) => {
  if (m == null) return copy.perPermit;
  if (unit === 'm') return `${m.toFixed(2)} m`;
  const t = Math.round(m / 0.0254);
  return `${Math.floor(t / 12)}'${t % 12}"`;
};

/** Fill colour (CSS var name or hex) for a row under the current layer. */
const binOf = (r: NaRow, mode: NaLayer): string | null => {
  if (mode === 'c') return COUNTRY_VAR[r.country];
  if (mode === 's') return r.limiter === 'Yes' ? '--na-r3' : r.limiter === 'No' ? '--na-r1' : null;
  const v = mode === 'h' ? r.hM : r.eM;
  if (v == null) return null;
  let i = 0;
  while (i < cuts[mode].length && v >= cuts[mode][i]) i++;
  return RAMP[i];
};
const fill = (b: string | null) => (b ? `var(${b})` : NO_VALUE);

const formatVerified = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-CA', { month: 'short', year: 'numeric', timeZone: 'UTC' });

const Swatch: React.FC<{ c: Country }> = ({ c }) => (
  <i className="n-sw" style={{ background: `var(${COUNTRY_VAR[c]})` }} aria-hidden="true" />
);

const loadStore = (): { unit: Unit; cmp: string[] } => {
  try {
    const s = JSON.parse(window.localStorage.getItem(STORE) || '{}');
    return {
      unit: s.unit === 'i' ? 'i' : 'm',
      cmp: Array.isArray(s.cmp) ? s.cmp.filter((c: string) => BY[c]).slice(0, compare.max) : [],
    };
  } catch {
    return { unit: 'm', cmp: [] };
  }
};

/* ── Rules card ───────────────────────────────────────────────── */
const RulesCard: React.FC<{
  r: NaRow | null; unit: Unit; inCmp: boolean; full: boolean; onToggle: () => void;
}> = ({ r, unit, inCmp, full, onToggle }) => {
  if (!r) return <div className="n-empty">{copy.empty}</div>;
  const row = (label: string, value: string | null | undefined) =>
    value ? (
      <React.Fragment key={label}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </React.Fragment>
    ) : null;
  return (
    <>
      <div className="n-card__hd">
        <h3>{r.name}</h3>
        <small><Swatch c={r.country} />{r.ab} · {COUNTRY_NAME[r.country]}</small>
      </div>
      <dl>
        <div className="n-sec">{card.legal}</div>
        {row(card.maxHeight, fmtLen(r.hM, unit))}
        {row(card.maxWidth, fmtLen(r.wM, unit))}
        {row(card.size, r.size)}
        <div className="n-sec">{card.osow}</div>
        {row(card.firstEscort, fmtLen(r.eM, unit))}
        {row(card.escorts, r.escorts)}
        {row(card.travel, r.travel)}
        {row(card.superload, r.superload)}
        {row(card.issuer, r.issuer)}
        <div className="n-sec">{card.ops}</div>
        {row(card.hos, r.hos)}
        {row(card.eld, r.eld)}
        {row(card.limiter, r.limiter)}
        {row(card.carrier, r.carrier)}
        {row(card.notes, r.notes)}
      </dl>
      <div className="n-acts">
        <a className="n-btn" href={r.url} target="_blank" rel="noopener noreferrer">{card.permit}</a>
        <button type="button" className="n-btn ghost" disabled={full} onClick={onToggle}>
          {inCmp ? card.remove : full ? card.full : card.add}
        </button>
      </div>
      <p className="n-verified">{r.verifiedOn ? card.verified(formatVerified(r.verifiedOn)) : card.unverified}</p>
    </>
  );
};

/* ── Page ─────────────────────────────────────────────────────── */
const NorthAmericaMapPage: React.FC = () => {
  const [mode, setMode] = useState<NaLayer>('c');
  const [unit, setUnit] = useState<Unit>('m');
  const [country, setCountry] = useState<Country | ''>('');
  const [sel, setSel] = useState<string | null>(null);
  const [cmp, setCmp] = useState<string[]>([]);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<{ key: keyof NaRow; dir: 1 | -1 }>({ key: 'name', dir: 1 });
  const [loaded, setLoaded] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);

  // Saved units and compare list (after mount, so the prerendered HTML matches the first render).
  useEffect(() => {
    const s = loadStore();
    setUnit(s.unit);
    setCmp(s.cmp);
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { window.localStorage.setItem(STORE, JSON.stringify({ unit, cmp })); } catch {}
  }, [unit, cmp, loaded]);

  const select = useCallback((code: string) => {
    if (!BY[code]) return;
    setSel(code);
    try { window.history.replaceState(window.history.state, '', `#${code}`); } catch {}
  }, []);

  // Deep links: #US-TX on load and on hashchange.
  useEffect(() => {
    const fromHash = () => {
      const code = window.location.hash.slice(1).toUpperCase();
      if (BY[code]) setSel(code);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);

  const toggleCmp = (code: string) =>
    setCmp(prev => (prev.includes(code) ? prev.filter(c => c !== code) : prev.length < compare.max ? [...prev, code] : prev));

  /* Tooltip: updated directly on the DOM so mouse moves don't re-render the map. */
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
    const sw = document.createElement('i');
    sw.className = 'n-sw';
    sw.style.background = `var(${COUNTRY_VAR[r.country]})`;
    tip.append(
      b, sw, COUNTRY_NAME[r.country], document.createElement('br'),
      `Height ${fmtLen(r.hM, unit)}`, document.createElement('br'),
      `First escort ${fmtLen(r.eM, unit)}`, document.createElement('br'),
      `Speed limiter: ${r.limiter}`,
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

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const filtered = ROWS.filter(r =>
      (!country || r.country === country) &&
      (!needle || Object.values(r).some(v => v != null && String(v).toLowerCase().includes(needle))));
    return [...filtered].sort((a, b) => {
      const x = a[sort.key] ?? -1;
      const y = b[sort.key] ?? -1;
      return (x > y ? 1 : x < y ? -1 : 0) * sort.dir;
    });
  }, [q, sort, country]);

  const sortBy = (key: keyof NaRow) =>
    setSort(prev => ({ key, dir: prev.key === key ? (prev.dir === 1 ? -1 : 1) : 1 }));

  const pickFromTable = (code: string) => {
    select(code);
    mapRef.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  };

  const legend = useMemo(() => {
    if (mode === 'c') return COUNTRIES.map(c => ({ v: COUNTRY_VAR[c], l: COUNTRY_NAME[c] }));
    if (mode === 's') return [{ v: '--na-r1', l: 'No' }, { v: '--na-r3', l: 'Yes' }];
    const c = cuts[mode];
    return [
      { v: RAMP[0], l: `Under ${fmtLen(c[0], unit)}` },
      { v: RAMP[1], l: `${fmtLen(c[0], unit)} – ${fmtLen(c[1], unit)}` },
      { v: RAMP[2], l: `${fmtLen(c[1], unit)} – ${fmtLen(c[2], unit)}` },
      { v: RAMP[3], l: `${fmtLen(c[2], unit)} and up` },
    ];
  }, [mode, unit]);

  const current = sel ? BY[sel] : null;
  const cmpRows = cmp.map(c => BY[c]).filter(Boolean);
  const compareRows: [string, (r: NaRow) => string][] = [
    ['Country', r => COUNTRY_NAME[r.country]],
    ['Legal height', r => fmtLen(r.hM, unit)],
    ['Legal width', r => fmtLen(r.wM, unit)],
    ['First escort at', r => fmtLen(r.eM, unit)],
    ['Escorts', r => r.escorts],
    ['Travel restrictions', r => r.travel],
    ['Superload', r => r.superload],
    ['Size and weight', r => r.size],
    ['Permit issued by', r => r.issuer],
    ['Speed limiter', r => r.limiter],
    ['Hours of service', r => r.hos],
    ['Logging', r => r.eld],
    ['Carrier registration', r => r.carrier],
    ['Watch for', r => r.notes],
  ];
  const url = `${SITE_URL}${naSeo.path}`;

  return (
    <div className="na">
      <SEO
        title={naSeo.title}
        description={naSeo.description}
        canonical={url}
        ogImage={naSeo.ogImage}
        ogImageAlt="Map of the United States, Canada and Mexico shaded by country, with Ontario selected and its rules card open"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'North America Truck Rules Map',
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Web',
          url,
          description: naSeo.description,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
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

      {/* Country baselines */}
      <section className="n-base" aria-label="Federal baselines by country">
        <div className="n-wrap n-baserow">
          {baselines.map(b => (
            <div key={b.country}>
              <h3><Swatch c={b.country} />{b.title}<small>{b.source}</small></h3>
              <ul>
                {b.rows.map(([k, v]) => <li key={k}><span>{k}</span><b>{v}</b></li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Map + card */}
      <section className="n-band" aria-label="Map and rules card">
        <div className="n-wrap n-main">
          <div>
            <div className="n-ctrl">
              <div className="n-seg" role="group" aria-label={copy.shadeBy}>
                {(Object.keys(layers) as NaLayer[]).map(id => (
                  <button key={id} type="button" aria-pressed={mode === id} onClick={() => setMode(id)}>
                    {layers[id].button}
                  </button>
                ))}
              </div>
              <div className="n-seg alt" role="group" aria-label={copy.units}>
                <button type="button" aria-pressed={unit === 'm'} onClick={() => setUnit('m')}>{copy.metric}</button>
                <button type="button" aria-pressed={unit === 'i'} onClick={() => setUnit('i')}>{copy.imperial}</button>
              </div>
            </div>
            <div className="n-ctrl">
              <div className="n-seg alt" role="group" aria-label={copy.countryGroup}>
                <button type="button" aria-pressed={country === ''} onClick={() => setCountry('')}>{copy.all}</button>
                {COUNTRIES.map(c => (
                  <button key={c} type="button" aria-pressed={country === c} onClick={() => setCountry(c)}>
                    <Swatch c={c} />{c === 'US' ? 'USA' : COUNTRY_NAME[c]}
                  </button>
                ))}
              </div>
              <label className="n-sr" htmlFor="na-pick">{copy.pickLabel}</label>
              <select id="na-pick" value={sel || ''} onChange={e => e.target.value && select(e.target.value)}>
                <option value="">{copy.pick}</option>
                {COUNTRIES.map(c => (
                  <optgroup key={c} label={COUNTRY_NAME[c]}>
                    {ROWS.filter(r => r.country === c).sort((a, b) => a.name.localeCompare(b.name)).map(r => (
                      <option key={r.code} value={r.code}>{r.name}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div className="n-map" ref={mapRef}>
              <svg viewBox="0 0 1000 860" role="group" aria-label={copy.mapLabel} onMouseMove={onMove} onMouseLeave={hideTip}>
                {ROWS.map(r => {
                  const p = PATHS[r.code];
                  if (!p) return null;
                  const cls = ['n-st'];
                  if (sel === r.code) cls.push('on');
                  else if (cmp.includes(r.code)) cls.push('cmp');
                  if (country && r.country !== country) cls.push('dim');
                  return (
                    <path
                      key={r.code}
                      id={`s-${r.code}`}
                      data-a={r.code}
                      className={cls.join(' ')}
                      d={p.d}
                      style={{ fill: fill(binOf(r, mode)) }}
                      tabIndex={0}
                      role="button"
                      aria-label={r.name}
                      aria-pressed={sel === r.code}
                      onMouseDown={e => e.preventDefault() /* mouse clicks don't take keyboard focus, so no focus box */}
                      onClick={() => onMapClick(r.code)}
                      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(r.code); } }}
                    />
                  );
                })}
                {BORDERS.map((d, i) => <path key={i} className="n-border" d={d} aria-hidden="true" />)}
                {ROWS.filter(r => PATHS[r.code] && !unlabelled.has(r.code)).map(r => (
                  <text
                    key={r.code}
                    className={`n-lab${country && r.country !== country ? ' dim' : ''}`}
                    x={PATHS[r.code].c[0]}
                    y={PATHS[r.code].c[1]}
                    textAnchor="middle"
                    dy="3"
                    aria-hidden="true"
                  >
                    {r.ab}
                  </text>
                ))}
                <g aria-hidden="true">
                  <text className="n-cname" x="655" y="345" textAnchor="middle">CANADA</text>
                  <path className="n-lead" d="M352 571H388" />
                  <text className="n-cname" x="250" y="583" textAnchor="middle">UNITED STATES</text>
                  <path className="n-lead" d="M392 796H505" />
                  <text className="n-cname" x="335" y="808" textAnchor="middle">MEXICO</text>
                  <text className="n-cname sm" x="318" y="252" textAnchor="middle">ALASKA · USA</text>
                  <rect x="30" y="704" width="190" height="112" fill="none" style={{ stroke: 'var(--line)' }} strokeDasharray="4 4" />
                  <text className="n-cname sm" x="40" y="722">HAWAII · USA</text>
                </g>
              </svg>
              <div className="n-tip" ref={tipRef} aria-hidden="true" />
            </div>

            <div className="n-legend" aria-label={`${layers[mode].legend} legend`}>
              <span>{layers[mode].legend}:</span>
              {legend.map(i => (
                <span key={i.l}><i style={{ background: `var(${i.v})` }} aria-hidden="true" />{i.l}</span>
              ))}
              {(mode === 'h' || mode === 'e') && (
                <span><i style={{ background: NO_VALUE }} aria-hidden="true" />{copy.perPermit}</span>
              )}
            </div>
          </div>

          <aside className="n-card" aria-live="polite" aria-label="Jurisdiction rules card">
            <RulesCard
              r={current}
              unit={unit}
              inCmp={!!sel && cmp.includes(sel)}
              full={!!sel && !cmp.includes(sel) && cmp.length >= compare.max}
              onToggle={() => sel && toggleCmp(sel)}
            />
          </aside>
        </div>
      </section>

      {/* Compare */}
      <section className="n-band n-pt0" aria-labelledby="na-compare">
        <div className="n-wrap">
          <span className="n-eyebrow" id="na-compare">{compare.eyebrow}</span>
          <div className="n-tray">
            <div className="n-tray__top">
              <div className="n-chips">
                {cmpRows.length ? cmpRows.map(r => (
                  <span key={r.code} className="n-chip">
                    {r.name}
                    <button type="button" aria-label={`Remove ${r.name}`} onClick={() => toggleCmp(r.code)}>×</button>
                  </span>
                )) : <span className="n-note" style={{ margin: 0 }}>{compare.hint}</span>}
              </div>
              {cmpRows.length > 0 && (
                <button type="button" className="n-btn ghost" style={{ minHeight: 44, fontSize: 15 }} onClick={() => setCmp([])}>
                  {compare.clear}
                </button>
              )}
            </div>
            {cmpRows.length > 0 && (
              <div className="n-scroll">
                <table className="n-cmp">
                  <thead>
                    <tr>
                      <td />
                      {cmpRows.map(r => (
                        <th key={r.code} scope="col"><Swatch c={r.country} />{r.ab} · {r.country}<b>{r.name}</b></th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {compareRows.map(([k, g]) => {
                      const v = cmpRows.map(g);
                      const diff = v.length > 1 && new Set(v).size > 1;
                      return (
                        <tr key={k} className={diff ? 'diff' : undefined}>
                          <th scope="row" className="k">{k}</th>
                          {v.map((x, i) => <td key={cmpRows[i].code}>{x || '—'}</td>)}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {cmpRows.length > 1 && <p className="n-note" style={{ padding: '0 18px' }}>{compare.diffNote}</p>}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* All jurisdictions */}
      <section className="n-band n-pt0" aria-labelledby="na-table">
        <div className="n-wrap">
          <div className="n-ctrl n-ctrl--between">
            <h2 id="na-table" className="n-h2" style={{ margin: 0 }}>{table.headline}</h2>
            <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={table.filter} aria-label={table.filterLabel} />
          </div>
          <div className="n-scroll">
            <table className="n-all n-stack">
              <thead>
                <tr>
                  {table.columns.map(c => (
                    <th
                      key={c.key}
                      scope="col"
                      className="sort"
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
                {rows.length ? rows.map(r => (
                  <tr key={r.code} onClick={() => pickFromTable(r.code)} className={sel === r.code ? 'on' : undefined}>
                    <td data-l={table.columns[0].label}>
                      <button type="button" className="n-rowbtn" onClick={e => { e.stopPropagation(); pickFromTable(r.code); }}>
                        {r.name}
                      </button>
                    </td>
                    <td data-l={table.columns[1].label} className="n"><Swatch c={r.country} />{r.country}</td>
                    <td data-l={table.columns[2].label} className="n">{fmtLen(r.hM, unit)}</td>
                    <td data-l={table.columns[3].label} className="n">{fmtLen(r.eM, unit)}</td>
                    <td data-l={table.columns[4].label}>{r.limiter}</td>
                    <td data-l={table.columns[5].label}>{r.issuer}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={6}>{table.none}</td></tr>
                )}
              </tbody>
            </table>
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

export default NorthAmericaMapPage;
