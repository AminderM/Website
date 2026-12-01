import React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import SEO from '../components/SEO';
import { Button, Container, Eyebrow, SmartLink } from '../components/marketing/Primitives';
import { useAuth } from '../contexts/AuthContext';
import { findToolPage, labels } from '../content/freeTools';
import { SITE_URL, tools } from '../content/site';

/** One public, indexable landing page per free tool. The tool itself stays behind login. */
const FreeToolPage: React.FC = () => {
  const { slug = '' } = useParams();
  const { isAuthenticated } = useAuth();
  const page = findToolPage(slug);
  if (!page) return <Navigate to="/free-tools" replace />;

  const tool = tools.find(t => t.slug === page.slug)!;
  const useHref = isAuthenticated ? tool.appPath : '/signup';
  const url = `${SITE_URL}/free-tools/${page.slug}`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: `${tool.name} by Integra AI`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      url,
      description: page.seo.description,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'CAD' },
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: page.faq.map(f => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a.join(' ') },
      })),
    },
  ];

  return (
    <>
      <SEO title={page.seo.title} description={page.seo.description} canonical={url} jsonLd={jsonLd} />

      {/* Intro */}
      <Container className="mk-section">
        <nav aria-label="Breadcrumb" className="mk-mono" style={{ marginBottom: 28 }}>
          <Link to="/free-tools" style={{ color: 'var(--text-subtle)', textDecoration: 'none' }}>Free tools</Link>
          <span aria-hidden="true"> / </span>
          <span style={{ color: 'var(--text)' }}>{tool.name}</span>
        </nav>
        <Eyebrow>{page.eyebrow}</Eyebrow>
        <h1 className="mk-h1 mk-h1--page" style={{ maxWidth: 1040 }}>{page.h1}</h1>
        <p className="mk-lead" style={{ marginTop: 28, maxWidth: 680 }}>{page.intro}</p>
        <div style={{ marginTop: 36 }}>
          <Button to={useHref}>{page.button}</Button>
        </div>
        <p className="mk-note">{labels.signupNote}</p>
      </Container>

      {/* How it works */}
      <section className="mk-band" aria-labelledby="tool-steps">
        <Container className="mk-section--short">
          <h2 id="tool-steps" className="mk-h2" style={{ marginBottom: 40 }}>{labels.stepsHeading}</h2>
          <ol className="mk-grid-gap mk-steps">
            {page.steps.map((s, i) => (
              <li key={s.title} className="mk-step">
                <span className="mk-step__n" aria-hidden="true">{i + 1}</span>
                <h3 className="mk-h3 mk-h3--sm" style={{ marginBottom: 10 }}>{s.title}</h3>
                <p className="mk-body">{s.copy}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* What you get */}
      <section aria-labelledby="tool-get">
        <Container className="mk-section--short mk-tms">
          <div className="mk-tms__text">
            <h2 id="tool-get" className="mk-h2">{page.getHeading}</h2>
            {page.upgrade && <p className="mk-lead" style={{ marginTop: 20, fontSize: 18 }}>{page.upgrade}</p>}
            {page.note && <p className="mk-note" style={{ marginTop: 20 }}>{page.note}</p>}
          </div>
          <ul className="mk-grid-gap mk-tms__tiles" style={{ display: 'grid', listStyle: 'none', margin: 0, padding: 0 }}>
            {page.get.map((g, i) => (
              <li key={g} className="mk-tile" style={{ minHeight: 0 }}>
                <p className="mk-tile__code">{String(i + 1).padStart(2, '0')}</p>
                <p className="mk-body" style={{ color: 'var(--ink)', fontSize: 17 }}>{g}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* FAQ */}
      <section className="mk-band" aria-labelledby="tool-faq">
        <Container className="mk-section--short">
          <h2 id="tool-faq" className="mk-h2" style={{ marginBottom: 32 }}>{labels.faqHeading}</h2>
          <div className="mk-faq">
            {page.faq.map(f => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <div className="mk-faq__a">
                  {f.a.map((p, i) => <p key={i}>{p}</p>)}
                </div>
              </details>
            ))}
          </div>
        </Container>
      </section>

      {/* Onward */}
      <section aria-label="More tools">
        <Container className="mk-section--short">
          <div className="mk-btn-row" style={{ justifyContent: 'space-between', alignItems: 'center', gap: 24 }}>
            <div>
              <p className="mk-mono" style={{ margin: '0 0 8px' }}>{labels.nextTool}</p>
              <Link to={`/free-tools/${page.next.slug}`} className="mk-h3" style={{ textDecoration: 'none' }}>
                {page.next.label} →
              </Link>
            </div>
            <div className="mk-btn-row">
              <SmartLink to={labels.allTools.to} className="mk-link-arrow">{labels.allTools.label}</SmartLink>
              <SmartLink to={labels.tmsLink.to} className="mk-link-arrow">{labels.tmsLink.label}</SmartLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
};

export default FreeToolPage;
