import React from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { Button, Container, Eyebrow } from '../components/marketing/Primitives';
import { ToolCard } from '../components/marketing/Blocks';
import { hub, hubSeo } from '../content/freeTools';
import { SITE_URL, toolHref, tools } from '../content/site';

const FreeToolsPage: React.FC = () => (
  <>
    <SEO title={hubSeo.title} description={hubSeo.description} canonical={`${SITE_URL}/free-tools`} />

    <Container className="mk-section">
      <Eyebrow>{hub.eyebrow}</Eyebrow>
      <h1 className="mk-h1 mk-h1--page">{hub.headline}</h1>
      <p className="mk-lead" style={{ marginTop: 28, maxWidth: 680 }}>{hub.lead}</p>

      {/* Public lookup tool: no account, so it sits apart from the nine account tools. */}
      <div className="mk-maprow" style={{ marginTop: 56 }}>
        {hub.maps.map(m => (
          <Link key={m.to} to={m.to} className="mk-panel mk-maptile">
            <span className="mk-status mk-status--free">{m.tag}</span>
            <h2 className="mk-h3 mk-h3--lg" style={{ margin: '14px 0 10px' }}>{m.title}</h2>
            <span className="mk-body" style={{ display: 'block' }}>{m.copy}</span>
            <span className="mk-toolcard__cta" style={{ display: 'block', marginTop: 16 }}>{m.cta}</span>
          </Link>
        ))}
      </div>

      <h2 className="mk-sr-only">All nine tools</h2>
      <div className="mk-grid-gap mk-tools" style={{ marginTop: 32 }}>
        {tools.map(t => (
          <ToolCard
            key={t.name}
            n={t.n}
            name={t.name}
            copy={t.copy}
            access={t.access}
            to={toolHref(t)}
            cta={t.access === 'Contact us' ? hub.contactCta : hub.cardCta}
          />
        ))}
      </div>
    </Container>

    <section className="mk-band" aria-labelledby="hub-next">
      <Container className="mk-section--short">
        <h2 id="hub-next" className="mk-h2">{hub.next.headline}</h2>
        <p className="mk-lead" style={{ marginTop: 20, maxWidth: 640 }}>{hub.next.body}</p>
        <div className="mk-btn-row" style={{ marginTop: 32 }}>
          <Button to={hub.next.primary.to}>{hub.next.primary.label}</Button>
          <Button to={hub.next.secondary.to} variant="secondary">{hub.next.secondary.label}</Button>
        </div>
      </Container>
    </section>
  </>
);

export default FreeToolsPage;
