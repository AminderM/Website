import React from 'react';
import SEO from '../components/SEO';
import { Button, Container, Eyebrow, SmartLink } from '../components/marketing/Primitives';
import { AudienceCard } from '../components/marketing/Blocks';
import { cta, header, labels, stories, useCasesSeo } from '../content/useCases';
import { SITE_URL } from '../content/site';

const UseCasesPage: React.FC = () => (
  <>
    <SEO title={useCasesSeo.title} description={useCasesSeo.description} canonical={`${SITE_URL}/use-cases`} />

    <Container className="mk-section">
      <Eyebrow>{header.eyebrow}</Eyebrow>
      <h1 className="mk-h1 mk-h1--page">{header.headline}</h1>
      <p className="mk-lead" style={{ marginTop: 28 }}>{header.lead}</p>

      <h2 className="mk-sr-only">{header.lead}</h2>
      <div className="mk-audiences" style={{ marginTop: 64 }}>
        {stories.map(s => (
          <AudienceCard key={s.name} tag={s.tag} name={s.name}>
            <div className="mk-ba">
              <div>
                <p className="mk-ba__label mk-mono">{labels.before}</p>
                <p className="mk-audience__copy">{s.before}</p>
              </div>
              <div>
                <p className="mk-ba__label mk-ba__label--after mk-mono">{labels.after}</p>
                <p className="mk-audience__copy" style={{ color: 'var(--ink)' }}>{s.after}</p>
              </div>
            </div>
            <div style={{ marginTop: 24 }}>
              <SmartLink to={s.link.to} className="mk-link-arrow">{s.link.label}</SmartLink>
            </div>
          </AudienceCard>
        ))}
      </div>
    </Container>

    <section className="mk-band" aria-labelledby="uc-cta">
      <Container className="mk-section--short">
        <h2 id="uc-cta" className="mk-h2">{cta.headline}</h2>
        <p className="mk-lead" style={{ marginTop: 20, maxWidth: 640 }}>{cta.body}</p>
        <div className="mk-btn-row" style={{ marginTop: 32 }}>
          <Button to={cta.primary.to}>{cta.primary.label}</Button>
          <Button to={cta.secondary.to} variant="secondary">{cta.secondary.label}</Button>
        </div>
      </Container>
    </section>
  </>
);

export default UseCasesPage;
