import React, { useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { Button } from '../components/marketing/Primitives';
import { Alert, AuthLayout, Field } from '../components/marketing/AuthLayout';

const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address');
      return;
    }
    // Backend endpoint for password reset will be wired here once available
    setSubmitted(true);
  };

  return (
    <>
      <SEO
        title="Reset Password | Integra AI"
        description="Reset your Integra AI account password."
        canonical="https://integratedtech.ca/forgot-password"
        noIndex={true}
      />
      <AuthLayout
        eyebrow="Reset password"
        title={<>Forgot your<br /><span className="mk-accent">password?</span></>}
        lead="Enter your email and we’ll send you a reset link."
      >
        {submitted ? (
          <div role="status">
            <h2 className="mk-h3" style={{ marginBottom: 12 }}>Check your inbox</h2>
            <p className="mk-body" style={{ marginBottom: 24 }}>
              If <strong style={{ color: 'var(--ink)' }}>{email}</strong> has an account, you’ll receive a reset link shortly.
            </p>
            <Button to="/login" variant="secondary">Back to sign in</Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mk-form">
            {error && <Alert>{error}</Alert>}
            <Field
              id="email"
              label="Email address"
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(''); }}
              placeholder="you@example.com"
              autoComplete="email"
            />
            <Button type="submit" className="mk-btn--block">Send reset link</Button>
            <div style={{ textAlign: 'center' }}>
              <Link to="/login" className="mk-textlink">← Back to sign in</Link>
            </div>
          </form>
        )}
      </AuthLayout>
    </>
  );
};

export default ForgotPasswordPage;
