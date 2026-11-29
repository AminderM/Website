import React from 'react';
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

      <h2 className="mk-sr-only">All nine tools</h2>
      <div className="mk-grid-gap mk-tools" style={{ marginTop: 64 }}>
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
