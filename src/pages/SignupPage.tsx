import React, { useState, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import SEO from '../components/SEO';
import { BACKEND_URL } from '../config/api';
import { Button } from '../components/marketing/Primitives';
import { Alert, AuthLayout, Field, PasswordField } from '../components/marketing/AuthLayout';

const SignupPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { signup } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    if (!name || !email || !password || !confirmPassword) {
      setError('All fields are required');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address');
      return false;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return false;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const result = await signup({ full_name: name, email, password, phone: phone || undefined });
      fetch(`${BACKEND_URL}/api/customer-analytics/track/conversion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_name: 'signup',
          event_category: 'signup',
          page_url: window.location.href,
          session_id: localStorage.getItem('_sid'),
          visitor_id: localStorage.getItem('_vid'),
        }),
      }).catch(() => {});
      if (result.needsVerification) {
        navigate('/verify-otp', { state: { email: result.email } });
      } else {
        navigate('/tools');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Signup failed. Please try again.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <SEO
        title="Create Account | Integra AI"
        description="Sign up for Integra AI and start managing your freight operations with AI-powered tools."
        canonical="https://integratedtech.ca/signup"
        noIndex={true}
      />
      <AuthLayout
        eyebrow="Create account"
        title={<>Start<br /><span className="mk-accent">free.</span></>}
        lead="Free IFTA, BOL, invoice and fuel surcharge tools. No credit card."
        aside={
          <ul className="mk-body" style={{ margin: '32px 0 0', padding: 0, listStyle: 'none', display: 'grid', gap: 12, color: 'var(--text-muted)' }}>
            {['Quarterly IFTA by jurisdiction', 'Straight BOLs with live preview', 'Fuel surcharges by percentage or per mile', 'Canada and the US'].map(item => (
              <li key={item} style={{ display: 'flex', gap: 12, alignItems: 'baseline' }}>
                <span aria-hidden="true" style={{ width: 8, height: 8, background: 'var(--red)', flex: 'none' }} />
                {item}
              </li>
            ))}
          </ul>
        }
      >
        <form onSubmit={handleSubmit} className="mk-form">
          {error && <Alert>{error}</Alert>}

          <Field
            id="name"
            label="Full name"
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); setError(''); }}
            placeholder="John Doe"
            autoComplete="name"
          />
          <Field
            id="email"
            label="Email address"
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(''); }}
            placeholder="you@example.com"
            autoComplete="email"
          />
          <Field
            id="phone"
            label={<>Phone <span style={{ textTransform: 'none', letterSpacing: 0 }}>(optional)</span></>}
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="4165550000"
            autoComplete="tel"
          />
          <PasswordField
            id="password"
            label="Password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(''); }}
            placeholder="••••••••"
            autoComplete="new-password"
            hint="At least 8 characters"
          />
          <PasswordField
            id="confirmPassword"
            label="Confirm password"
            value={confirmPassword}
            onChange={(e) => { setConfirmPassword(e.target.value); setError(''); }}
            placeholder="••••••••"
            autoComplete="new-password"
          />

          <Button type="submit" disabled={isLoading} className="mk-btn--block">
            {isLoading ? <><span className="mk-spinner" aria-hidden="true" />Creating account…</> : 'Create account'}
          </Button>
        </form>

        <p className="mk-body" style={{ marginTop: 24, textAlign: 'center', color: 'var(--text-subtle)' }}>
          Already have an account?{' '}
          <Link to="/login" className="mk-textlink">Sign in</Link>
        </p>
      </AuthLayout>
    </>
  );
};

export default SignupPage;
