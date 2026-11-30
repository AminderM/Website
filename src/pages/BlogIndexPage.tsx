import React from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { Container, Eyebrow } from '../components/marketing/Primitives';
import { blogIndex, blogSeo } from '../content/blog';
import { SITE_URL } from '../content/site';
import { ArticleSummary, formatDate, useBlogJson } from './blogData';

const BlogIndexPage: React.FC = () => {
  const state = useBlogJson<{ articles: ArticleSummary[] }>('/blog-data/index.json');
  const articles = state.status === 'ready' ? state.data.articles : [];

  return (
    <>
      <SEO
        title={blogSeo.title}
        description={blogSeo.description}
        canonical={`${SITE_URL}/blog`}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: 'Integra AI Blog',
          url: `${SITE_URL}/blog`,
          publisher: { '@id': `${SITE_URL}/#organization` },
        }}
      />

      <Container className="mk-section">
        <Eyebrow>{blogIndex.eyebrow}</Eyebrow>
        <h1 className="mk-h1 mk-h1--page">{blogIndex.headline}</h1>
        <p className="mk-lead" style={{ marginTop: 28, maxWidth: 680 }}>{blogIndex.lead}</p>

        <h2 className="mk-sr-only">Articles</h2>
        <div style={{ marginTop: 64 }} aria-busy={state.status === 'loading'}>
          {state.status === 'error' && <p className="mk-alert" role="alert">{blogIndex.error}</p>}
          {(state.status === 'missing' || (state.status === 'ready' && articles.length === 0)) && (
            <p className="mk-lead">{blogIndex.empty}</p>
          )}
          {articles.length > 0 && (
            <ol className="mk-grid-gap mk-posts" style={{ listStyle: 'none', margin: 0 }}>
              {articles.map(a => (
                <li key={a.slug}>
                  <Link to={`/blog/${a.slug}`} className="mk-postcard">
                    <span className="mk-postcard__meta mk-mono">
                      <time dateTime={a.date}>{formatDate(a.date)}</time> · {a.readingMinutes} {blogIndex.minRead}
                    </span>
                    <h3 className="mk-h3">{a.title}</h3>
                    <span className="mk-body mk-postcard__desc">{a.description}</span>
                    <span className="mk-toolcard__cta" aria-hidden="true">{blogIndex.readLabel}</span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </div>
      </Container>
    </>
  );
};

export default BlogIndexPage;
