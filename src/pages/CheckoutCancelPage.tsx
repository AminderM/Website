import React from 'react';
import { useNavigate } from 'react-router-dom';
import SEO from '../components/SEO';
import { Button, Container, Eyebrow } from '../components/marketing/Primitives';

const CheckoutCancelPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="mk mk-page">
      <SEO
        title="Payment Cancelled | Integra AI"
        description="Your payment was cancelled. No charge was made."
        canonical="https://integratedtech.ca/checkout/cancel"
        noIndex={true}
      />
      <Container className="mk-section">
        <Eyebrow>Payment cancelled</Eyebrow>
        <h1 className="mk-h1 mk-h1--page">No charge<br /><span className="mk-accent">was made.</span></h1>
        <p className="mk-lead" style={{ marginTop: 28, maxWidth: 600 }}>
          You can come back whenever you’re ready. Questions about plans? Talk to us.
        </p>
        <div className="mk-btn-row" style={{ marginTop: 40 }}>
          <Button to="/contact">Contact us</Button>
          <Button variant="secondary" onClick={() => navigate(-1)}>Go back</Button>
        </div>
      </Container>
    </div>
  );
};

export default CheckoutCancelPage;
