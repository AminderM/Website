import React from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { Button, Container, Eyebrow, Lines, SmartLink } from '../components/marketing/Primitives';
import { cta, guides, header, mapFeatures, note, REGULATIONS_TAG, regulationsSeo } from '../content/regulations';
import { SITE_URL } from '../content/site';
import { ArticleSummary, formatDate, useBlogJson } from './blogData';

const RegulationsPage: React.FC = () => {
  const state = useBlogJson<{ articles: ArticleSummary[] }>('/blog-data/index.json');
  const articles =
    state.status === 'ready'
      ? state.data.articles.filter(a => a.tags.some(t => t.toLowerCase() === REGULATIONS_TAG))
      : [];

  return (
    <>
      <SEO
        title={regulationsSeo.title}
        description={regulationsSeo.description}
        canonical={`${SITE_URL}/regulations`}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Trucking regulations',
          url: `${SITE_URL}/regulations`,
          publisher: { '@id': `${SITE_URL}/#organization` },
        }}
      />

      <Container className="mk-section">
        <Eyebrow>{header.eyebrow}</Eyebrow>
        <h1 className="mk-h1 mk-h1--page">
          {header.headline[0]}
          <br />
          <span className="mk-accent">{header.headline[1]}</span>
        </h1>
        <p className="mk-lead" style={{ marginTop: 28, maxWidth: 680 }}>{header.lead}</p>

        {/* The interactive maps */}
        <div className="mk-maprow" style={{ marginTop: 56 }}>
          {mapFeatures.map(m => (
            <Link key={m.to} to={m.to} className="mk-panel mk-maptile">
              <span className="mk-status mk-status--free">{m.tag}</span>
              <h2 className="mk-h3 mk-h3--lg" style={{ margin: '14px 0 10px' }}>{m.title}</h2>
              <span className="mk-body" style={{ display: 'block' }}>{m.copy}</span>
              <span className="mk-toolcard__cta" style={{ display: 'block', marginTop: 16 }}>{m.cta}</span>
            </Link>
          ))}
        </div>
      </Container>

      {/* Guides: every article tagged Regulations */}
      <section className="mk-band" aria-labelledby="reg-guides">
        <Container className="mk-section--short">
          <div className="mk-sh">
            <div className="mk-sh__main">
              <Eyebrow>{guides.eyebrow}</Eyebrow>
              <h2 id="reg-guides" className="mk-h2">{guides.headline}</h2>
            </div>
            <SmartLink to={guides.allArticles.to} className="mk-link-arrow">{guides.allArticles.label}</SmartLink>
          </div>
          <div aria-busy={state.status === 'loading'}>
            {state.status !== 'loading' && articles.length === 0 && <p className="mk-lead">{guides.empty}</p>}
            {articles.length > 0 && (
              <ol className="mk-grid-gap mk-posts" style={{ listStyle: 'none', margin: 0 }}>
                {articles.map(a => (
                  <li key={a.slug}>
                    <Link to={`/blog/${a.slug}`} className="mk-postcard">
                      <span className="mk-postcard__meta mk-mono">
                        <time dateTime={a.date}>{formatDate(a.date)}</time> · {a.readingMinutes} {guides.minRead}
                      </span>
                      <h3 className="mk-h3">{a.title}</h3>
                      <span className="mk-body mk-postcard__desc">{a.description}</span>
                      <span className="mk-toolcard__cta" aria-hidden="true">{guides.readLabel}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </div>
          <p className="mk-note" style={{ marginTop: 24 }}>{note}</p>
        </Container>
      </section>

      {/* Onward to the tools */}
      <section aria-labelledby="reg-cta">
        <Container className="mk-section--short">
          <Eyebrow>{cta.eyebrow}</Eyebrow>
          <h2 id="reg-cta" className="mk-h2"><Lines lines={[cta.headline]} /></h2>
          <p className="mk-lead" style={{ marginTop: 20, maxWidth: 640 }}>{cta.body}</p>
          <div className="mk-btn-row" style={{ marginTop: 32 }}>
            <Button to={cta.primary.to}>{cta.primary.label}</Button>
            <Button to={cta.secondary.to} variant="secondary">{cta.secondary.label}</Button>
          </div>
        </Container>
      </section>
    </>
  );
};

export default RegulationsPage;
