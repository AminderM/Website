import React from 'react';
import SEO from '../components/SEO';
import { Button, Container, Eyebrow, Lines, SectionHeader } from '../components/marketing/Primitives';
import {
  AgentConsole, AudienceCard, ControlCards, CtaPanel, FactStrip, RouteFlow, ToolCard, WorkspaceTile,
} from '../components/marketing/Blocks';
import {
  agents, audiences, consoleData, ctaPanel, facts, freeTools, hero, homeSeo, tms, why,
} from '../content/home';
import { SITE_URL, toolHref, tools } from '../content/site';

const HomePage: React.FC = () => (
  <>
    <SEO title={homeSeo.title} description={homeSeo.description} canonical={`${SITE_URL}/`} />

    {/* Hero */}
    <Container className="mk-hero">
      <div className="mk-hero__text">
        <p className="mk-badge-outline">{hero.badge}</p>
        <h1 className="mk-h1">
          {hero.headline[0]}
          <br />
          <span className="mk-accent">{hero.headline[1]}</span>
        </h1>
        <p className="mk-lead" style={{ marginTop: 32, maxWidth: 560 }}>{hero.lead}</p>
        <div className="mk-btn-row" style={{ marginTop: 40 }}>
          <Button to={hero.primary.to}>{hero.primary.label}</Button>
          <Button to={hero.secondary.to} variant="secondary">{hero.secondary.label}</Button>
        </div>
        <p className="mk-note">{hero.note}</p>
      </div>
      <div className="mk-hero__console">
        <AgentConsole {...consoleData} />
      </div>
    </Container>

    <FactStrip facts={facts} />

    {/* 01 Free tools */}
    <section aria-labelledby="home-tools">
      <Container className="mk-section">
        <SectionHeader
          id="home-tools"
          eyebrow={freeTools.eyebrow}
          title={<Lines lines={freeTools.headline} />}
          lead={freeTools.lead}
          link={freeTools.allLink}
        />
        <div className="mk-grid-gap mk-tools">
          {tools.slice(0, freeTools.count).map(t => (
            <ToolCard key={t.name} n={t.n} name={t.name} copy={t.copy} access={t.access} to={toolHref(t)} cta={freeTools.cta} />
          ))}
        </div>
      </Container>
    </section>

    {/* 02 Agentic AI */}
    <section id="agents" className="mk-band" aria-labelledby="home-agents" style={{ scrollMarginTop: 72 }}>
      <Container className="mk-section">
        <SectionHeader
          id="home-agents"
          eyebrow={agents.eyebrow}
          title={<><Lines lines={agents.headline} /><br /><span className="mk-accent">{agents.headlineAccent}</span></>}
          lead={agents.lead}
          leadPlacement="right"
        />
        <p className="mk-mono" style={{ margin: '24px 0 24px' }}>{agents.flowLabel}</p>
        <RouteFlow steps={agents.flow} label={agents.flowLabel} />
        <div style={{ marginTop: 72 }}>
          <ControlCards items={agents.controls} />
        </div>
      </Container>
    </section>

    {/* 03 Who it's for */}
    <section aria-labelledby="home-audiences">
      <Container className="mk-section">
        <Eyebrow>{audiences.eyebrow}</Eyebrow>
        <h2 id="home-audiences" className="mk-h2" style={{ marginBottom: 48 }}>{audiences.headline}</h2>
        <div className="mk-audiences">
          {audiences.items.map(a => (
            <AudienceCard key={a.name} tag={a.tag} name={a.name}>
              <p className="mk-audience__copy">{a.copy}</p>
            </AudienceCard>
          ))}
        </div>
      </Container>
    </section>

    {/* 04 Integra TMS */}
    <section id="tms" className="mk-rule-top" aria-labelledby="home-tms">
      <Container className="mk-section mk-tms">
        <div className="mk-tms__text">
          <Eyebrow>{tms.eyebrow}</Eyebrow>
          <h2 id="home-tms" className="mk-h2">{tms.headline}</h2>
          <p className="mk-lead" style={{ marginTop: 24, fontSize: 19 }}>{tms.lead}</p>
          <div style={{ marginTop: 32 }}>
            <Button to={tms.button.to}>{tms.button.label}</Button>
          </div>
        </div>
        <div className="mk-grid-gap mk-tms__tiles">
          {tms.workspaces.map(w => <WorkspaceTile key={w.code} {...w} />)}
        </div>
      </Container>
    </section>

    {/* Why Integra */}
    <section className="mk-band" aria-labelledby="home-why">
      <Container className="mk-section--short">
        <h2 id="home-why" className="mk-sr-only">{why.heading}</h2>
        <div className="mk-why">
          {why.items.map((w, i) => (
            <div key={w.title}>
              <p className="mk-why__n">/{String(i + 1).padStart(2, '0')}</p>
              <h3 className="mk-h3">{w.title}</h3>
              <p className="mk-body" style={{ color: 'var(--soft)' }}>{w.copy}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>

    {/* Pricing + CTA */}
    <section aria-label="Pricing and get started">
      <Container className="mk-section">
        <CtaPanel pricing={ctaPanel.pricing} start={ctaPanel.start} />
      </Container>
    </section>
  </>
);

export default HomePage;
