import React from 'react';
import { Link, useParams } from 'react-router-dom';
import SEO from '../components/SEO';
import { Button, Container, Eyebrow } from '../components/marketing/Primitives';
import { blogPost } from '../content/blog';
import { SITE_URL } from '../content/site';
import NotFoundPage from './NotFoundPage';
import { Article, formatDate, useBlogJson } from './blogData';

const BlogPostPage: React.FC = () => {
  const { slug = '' } = useParams();
  const safeSlug = /^[a-z0-9-]+$/.test(slug) ? slug : '__invalid__';
  const state = useBlogJson<Article>(`/blog-data/posts/${safeSlug}.json`);

  if (state.status === 'missing') return <NotFoundPage />;
  if (state.status !== 'ready') {
    return (
      <Container className="mk-section">
        <p className="mk-mono" aria-busy={state.status === 'loading'}>
          {state.status === 'error' ? 'The article couldn’t be loaded. Please refresh the page.' : 'Loading…'}
        </p>
      </Container>
    );
  }

  const a = state.data;
  const url = `${SITE_URL}/blog/${a.slug}`;

  return (
    <>
      <SEO
        title={`${a.title} | Integra AI`}
        description={a.description}
        canonical={url}
        ogType="article"
        ogImage={a.image || undefined}
        ogImageAlt={a.imageAlt || undefined}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: a.title,
          description: a.description,
          datePublished: a.date,
          dateModified: a.updated || a.date,
          author: { '@type': 'Organization', name: a.author },
          publisher: { '@id': `${SITE_URL}/#organization` },
          mainEntityOfPage: url,
          ...(a.image ? { image: a.image } : {}),
        }}
      />

      <article>
        <Container className="mk-section">
          <div className="mk-article">
            <Link to="/blog" className="mk-textlink mk-mono" style={{ display: 'inline-flex', marginBottom: 24 }}>{blogPost.back}</Link>
            <Eyebrow>{a.tags[0] || 'Blog'}</Eyebrow>
            <h1 className="mk-h1 mk-h1--page mk-article__title">{a.title}</h1>
            <p className="mk-lead" style={{ marginTop: 24 }}>{a.description}</p>
            <p className="mk-mono mk-article__meta">
              {blogPost.by} {a.author} · <time dateTime={a.date}>{formatDate(a.date)}</time>
              {a.updated && <> · {blogPost.updated} <time dateTime={a.updated}>{formatDate(a.updated)}</time></>}
              {' '}· {a.readingMinutes} {blogPost.minRead}
            </p>
            {a.image && <img className="mk-article__image" src={a.image} alt={a.imageAlt || ''} />}
            {/* Article HTML is generated at build time from Markdown with raw HTML escaped (scripts/blog-lib.js). */}
            <div className="mk-prose" data-article-body dangerouslySetInnerHTML={{ __html: a.html }} />
          </div>
        </Container>
      </article>

      <section className="mk-band" aria-labelledby="post-cta">
        <Container className="mk-section--short">
          <Eyebrow>{blogPost.cta.eyebrow}</Eyebrow>
          <h2 id="post-cta" className="mk-h2">{blogPost.cta.headline}</h2>
          <p className="mk-lead" style={{ marginTop: 20, maxWidth: 640 }}>{blogPost.cta.body}</p>
          <div className="mk-btn-row" style={{ marginTop: 32 }}>
            <Button to={blogPost.cta.primary.to}>{blogPost.cta.primary.label}</Button>
            <Button to={blogPost.cta.secondary.to} variant="secondary">{blogPost.cta.secondary.label}</Button>
          </div>
        </Container>
      </section>
    </>
  );
};

export default BlogPostPage;
