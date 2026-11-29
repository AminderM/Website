import React from 'react';
import SEO from '../components/SEO';
import { Button, Container, Eyebrow, SectionHeader } from '../components/marketing/Primitives';
import { FactStrip } from '../components/marketing/Blocks';
import { aboutSeo, cta, facts, header, journey, story, values } from '../content/about';
import { contact, SITE_URL } from '../content/site';

const AboutPage: React.FC = () => (
  <>
    <SEO title={aboutSeo.title} description={aboutSeo.description} canonical={`${SITE_URL}/about`} />

    <Container className="mk-section">
      <Eyebrow>{header.eyebrow}</Eyebrow>
      <h1 className="mk-h1 mk-h1--page" style={{ maxWidth: 1000 }}>{header.headline}</h1>
      <div style={{ marginTop: 40, maxWidth: 760, display: 'grid', gap: 20 }}>
        {story.map((p, i) => <p key={i} className="mk-lead">{p}</p>)}
      </div>
    </Container>

    <FactStrip facts={facts} />

    <section aria-labelledby="about-values">
      <Container className="mk-section">
        <SectionHeader id="about-values" eyebrow={values.eyebrow} title={values.headline} lead={values.lead} />
        <div className="mk-grid-gap mk-cards">
          {values.items.map(v => (
            <div key={v.title} className="mk-card">
              <h3 className="mk-card__title">{v.title}</h3>
              <p className="mk-card__copy">{v.copy}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>

    <section className="mk-band" aria-labelledby="about-journey">
      <Container className="mk-section">
        <SectionHeader id="about-journey" eyebrow={journey.eyebrow} title={journey.headline} />
        <ol className="mk-timeline">
          {journey.items.map(m => (
            <li key={m.title}>
              <p className="mk-why__n" style={{ fontSize: 14 }}>{m.date}</p>
              <h3 className="mk-h3" style={{ marginBottom: 10 }}>{m.title}</h3>
              <p className="mk-body">{m.copy}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>

    <section aria-labelledby="about-cta">
      <Container className="mk-section--short">
        <h2 id="about-cta" className="mk-h2">{cta.headline}</h2>
        <p className="mk-lead" style={{ marginTop: 20, maxWidth: 640 }}>{cta.body}</p>
        <div className="mk-btn-row" style={{ marginTop: 32 }}>
          <Button to={cta.primary.to}>{cta.primary.label}</Button>
          <Button to={`mailto:${contact.careersEmail}`} variant="secondary">{cta.careersLabel}</Button>
        </div>
      </Container>
    </section>
  </>
);

export default AboutPage;
