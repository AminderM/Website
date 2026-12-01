import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import SEO from '../components/SEO';
import { Button, Container, Eyebrow, Lines, SectionHeader, StatusBadge } from '../components/marketing/Primitives';
import { ControlCards, CtaPanel, RouteFlow } from '../components/marketing/Blocks';
import {
  agenticSection, appsSection, header, integrationsSection, pricing, productSeo, ProductTab, switcher, tmsSection, toolsSection,
} from '../content/product';
import { SITE_URL, toolHref, tools } from '../content/site';

const TABS = switcher.map(s => s.id);

const ProductPage: React.FC = () => {
  const { hash } = useLocation();
  const fromHash = hash.slice(1) as ProductTab;
  const [tab, setTab] = useState<ProductTab>(TABS.includes(fromHash) ? fromHash : 'tms');

  useEffect(() => {
    if (TABS.includes(fromHash)) setTab(fromHash);
  }, [fromHash]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + TABS.length) % TABS.length;
    setTab(TABS[next]);
    document.getElementById(`tab-${TABS[next]}`)?.focus();
  };

  return (
    <>
      <SEO title={productSeo.title} description={productSeo.description} canonical={`${SITE_URL}/product`} />

      {/* Header */}
      <Container className="mk-section" >
        <Eyebrow>{header.eyebrow}</Eyebrow>
        <h1 className="mk-h1 mk-h1--page" style={{ maxWidth: 1000 }}>{header.headline}</h1>
        <p className="mk-lead" style={{ marginTop: 28, maxWidth: 640 }}>{header.lead}</p>
      </Container>

      {/* Switchable sections: TMS, Free tools, Mobile apps, Integrations */}
      <section className="mk-band" aria-label="Products">
        <Container className="mk-section" >
          <div role="tablist" aria-label="Products" className="mk-tabs">
            {switcher.map((s, i) => (
              <button
                key={s.id}
                id={`tab-${s.id}`}
                role="tab"
                type="button"
                className="mk-tab"
                aria-selected={tab === s.id}
                aria-controls={`panel-${s.id}`}
                tabIndex={tab === s.id ? 0 : -1}
                onClick={() => setTab(s.id)}
                onKeyDown={e => onKeyDown(e, i)}
              >
                {String(i + 1).padStart(2, '0')} / {s.label}
              </button>
            ))}
          </div>

          {/* All panels stay in the HTML (hidden when inactive) so search engines can read them. */}
          <div id="panel-tms" role="tabpanel" aria-labelledby="tab-tms" hidden={tab !== 'tms'}>
            <SectionHeader eyebrow="Integra TMS" title={tmsSection.headline} lead={tmsSection.lead} />
            <div className="mk-grid-gap mk-features">
              {tmsSection.features.map(f => (
                <div key={f.name} className="mk-feature">
                  <div className="mk-feature__head">
                    <h3 className="mk-h3 mk-h3--sm">{f.name}</h3>
                    <StatusBadge value={f.status} />
                  </div>
                  <p className="mk-body">{f.copy}</p>
                </div>
              ))}
            </div>
            <div className="mk-btn-row" style={{ marginTop: 40, alignItems: 'center' }}>
              <p className="mk-lead" style={{ fontSize: 19, flex: '1 1 320px' }}>{tmsSection.cta.text}</p>
              <Button to={tmsSection.cta.to}>{tmsSection.cta.label}</Button>
            </div>
          </div>

          <div id="panel-tools" role="tabpanel" aria-labelledby="tab-tools" hidden={tab !== 'tools'}>
            <SectionHeader eyebrow="Free tools" title={toolsSection.headline} lead={toolsSection.lead} link={toolsSection.link} />
            <div className="mk-table-wrap">
              <table className="mk-table">
                <thead>
                  <tr>{toolsSection.columns.map(c => <th key={c} scope="col">{c}</th>)}</tr>
                </thead>
                <tbody>
                  {tools.map(t => (
                    <tr key={t.name}>
                      <td>
                        {t.slug ? <Link to={toolHref(t)} style={{ color: 'var(--ink)' }}>{t.name}</Link> : t.name}
                      </td>
                      <td><StatusBadge value={t.access} /></td>
                      <td>{toolsSection.details[t.name]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div id="panel-apps" role="tabpanel" aria-labelledby="tab-apps" hidden={tab !== 'apps'}>
            <SectionHeader eyebrow="Mobile apps" title={appsSection.headline} />
            <div className="mk-grid-gap mk-features">
              {appsSection.apps.map(a => (
                <div key={a.name} className="mk-feature">
                  <div className="mk-feature__head">
                    <p className="mk-tile__code" style={{ margin: 0 }}>{a.code} · {a.audience}</p>
                    <StatusBadge value={a.status} />
                  </div>
                  <h3 className="mk-h3 mk-h3--lg">{a.name}</h3>
                  <p className="mk-body">{a.copy}</p>
                </div>
              ))}
            </div>
          </div>

          <div id="panel-integrations" role="tabpanel" aria-labelledby="tab-integrations" hidden={tab !== 'integrations'}>
            <SectionHeader eyebrow="Integrations" title={integrationsSection.headline} lead={integrationsSection.lead} />
            <div className="mk-grid-gap mk-tms__tiles" style={{ display: 'grid' }}>
              {integrationsSection.items.map(it => (
                <div key={it.name} className="mk-tile">
                  <div className="mk-feature__head" style={{ marginBottom: 12 }}>
                    <p className="mk-tile__code" style={{ margin: 0 }}>{it.kind}</p>
                    <StatusBadge value={it.status} />
                  </div>
                  <h3 className="mk-h3 mk-h3--sm">{it.name}</h3>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* Agentic AI */}
      <section id="agents" aria-labelledby="product-agents" style={{ scrollMarginTop: 72 }}>
        <Container className="mk-section">
          <SectionHeader
            id="product-agents"
            eyebrow={agenticSection.eyebrow}
            title={<><Lines lines={agenticSection.headline} /><br /><span className="mk-accent">{agenticSection.headlineAccent}</span></>}
            lead={agenticSection.lead}
            leadPlacement="right"
          />
          <p className="mk-mono" style={{ margin: '24px 0' }}>{agenticSection.flowLabel}</p>
          <RouteFlow steps={agenticSection.flow} label={agenticSection.flowLabel} />

          <h3 className="mk-h3" style={{ margin: '72px 0 24px' }}>{agenticSection.agentsCaption}</h3>
          <div className="mk-table-wrap">
            <table className="mk-table">
              <thead>
                <tr>{agenticSection.agentColumns.map(c => <th key={c} scope="col">{c}</th>)}</tr>
              </thead>
              <tbody>
                {agenticSection.agents.map(a => (
                  <tr key={a.name}>
                    <td>{a.name}</td>
                    <td>{a.workspace}</td>
                    <td>{a.does}</td>
                    <td>
                      <StatusBadge value={a.status} />
                      {a.note && <span className="mk-mono" style={{ display: 'block', marginTop: 6, fontSize: 11 }}>{a.note}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: 48 }}>
            <ControlCards items={agenticSection.controls} />
          </div>
          <div className="mk-btn-row" style={{ marginTop: 40, alignItems: 'center' }}>
            <p className="mk-lead" style={{ fontSize: 19, flex: '1 1 320px' }}>{agenticSection.cta.text}</p>
            <Button to={agenticSection.cta.to}>{agenticSection.cta.label}</Button>
          </div>
        </Container>
      </section>

      {/* Pricing: no prices on the site; contact instead */}
      <section id="pricing" className="mk-rule-top" aria-label="Pricing" style={{ scrollMarginTop: 72 }}>
        <Container className="mk-section">
          <CtaPanel pricing={pricing} note={pricing.note} />
        </Container>
      </section>
    </>
  );
};

export default ProductPage;
