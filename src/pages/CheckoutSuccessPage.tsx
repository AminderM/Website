import React, { useEffect } from 'react';
import SEO from '../components/SEO';
import { useAuth } from '../contexts/AuthContext';
import { Button, Container, Eyebrow } from '../components/marketing/Primitives';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || '';

const CheckoutSuccessPage: React.FC = () => {
  const { token, user } = useAuth();

  // Re-fetch the user so the tier updates in context after payment
  useEffect(() => {
    if (!token) return;
    const refresh = async () => {
      try {
        await fetch(`${BACKEND_URL}/api/auth/user`, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {}
    };
    // Give the webhook a moment to process before re-fetching
    const timer = setTimeout(refresh, 2000);
    return () => clearTimeout(timer);
  }, [token]);

  return (
    <div className="mk mk-page">
      <SEO
        title="Payment Successful | Integra AI"
        description="Your Integra AI subscription is confirmed."
        canonical="https://integratedtech.ca/checkout/success"
        noIndex={true}
      />
      <Container className="mk-section">
        <Eyebrow>Payment successful</Eyebrow>
        <h1 className="mk-h1 mk-h1--page">Subscription<br /><span className="mk-accent">activated.</span></h1>
        <p className="mk-lead" style={{ marginTop: 28, maxWidth: 600 }}>
          Welcome to Integra AI {user?.tier === 'enterprise' ? 'Enterprise' : 'Pro'}. Your account has been upgraded and all features are now unlocked.
        </p>
        <p className="mk-note">A receipt has been sent to your email address.</p>
        <div className="mk-btn-row" style={{ marginTop: 40 }}>
          <Button to="/fuel-surcharge">Go to tools</Button>
          <Button to="/account" variant="secondary">View account</Button>
        </div>
      </Container>
    </div>
  );
};

export default CheckoutSuccessPage;
