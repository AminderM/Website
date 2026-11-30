import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title: string;
  description: string;
  canonical: string;
  ogImage?: string;
  noIndex?: boolean;
  /** Open Graph type: "website" (default) or "article". */
  ogType?: 'website' | 'article';
  /** Alt text for the social preview image. */
  ogImageAlt?: string;
  /** Structured data (schema.org) objects, rendered as JSON-LD. */
  jsonLd?: object | object[];
}

const DEFAULT_OG_IMAGE = 'https://integratedtech.ca/og-image.png';

const SEO: React.FC<SEOProps> = ({
  title,
  description,
  canonical,
  ogImage = DEFAULT_OG_IMAGE,
  noIndex = false,
  ogType = 'website',
  ogImageAlt,
  jsonLd,
}) => (
  <Helmet>
    {jsonLd && (Array.isArray(jsonLd) ? jsonLd : [jsonLd]).map((d, i) => (
      <script key={i} type="application/ld+json">{JSON.stringify(d)}</script>
    ))}
    <title>{title}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={canonical} />
    {noIndex && <meta name="robots" content="noindex, nofollow" />}
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:url" content={canonical} />
    <meta property="og:image" content={ogImage} />
    <meta property="og:type" content={ogType} />
    {ogImageAlt && <meta property="og:image:alt" content={ogImageAlt} />}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={title} />
    <meta name="twitter:description" content={description} />
    <meta name="twitter:image" content={ogImage} />
  </Helmet>
);

export default SEO;
