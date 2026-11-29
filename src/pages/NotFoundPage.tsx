import React from 'react';
import SEO from '../components/SEO';
import { Button, Container, Eyebrow } from '../components/marketing/Primitives';

const NotFoundPage: React.FC = () => (
  <div className="mk mk-page">
    <SEO
      title="Page Not Found | Integra AI"
      description="This page doesn't exist."
      canonical="https://integratedtech.ca/"
      noIndex={true}
    />
    <Container className="mk-section">
      <Eyebrow>404</Eyebrow>
      <h1 className="mk-h1 mk-h1--page">Wrong<br /><span className="mk-accent">exit.</span></h1>
      <p className="mk-lead" style={{ marginTop: 28, maxWidth: 560 }}>
        This page doesn’t exist. Head back home, or jump straight to the free tools.
      </p>
      <div className="mk-btn-row" style={{ marginTop: 40 }}>
        <Button to="/">Go home</Button>
        <Button to="/free-tools" variant="secondary">Free tools</Button>
      </div>
    </Container>
  </div>
);

export default NotFoundPage;
