import React, { useState, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../contexts/AuthContext';
import SEO from '../components/SEO';
import { Button } from '../components/marketing/Primitives';
import { Alert, AuthLayout, Field, PasswordField } from '../components/marketing/AuthLayout';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, googleLogin } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    if (!email || !password) {
      setError('Email and password are required');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address');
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
      await login({ email, password });
      navigate('/tools');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed. Please try again.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: { credential?: string }) => {
    if (!credentialResponse.credential) return;
    setError('');
    try {
      await googleLogin(credentialResponse.credential);
      navigate('/tools');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed');
    }
  };

  return (
    <>
      <SEO
        title="Log In | Integra AI"
        description="Sign in to your Integra AI account to access your TMS dashboard and logistics tools."
        canonical="https://integratedtech.ca/login"
        noIndex={true}
      />
      <AuthLayout
        eyebrow="Sign in"
        title={<>Welcome<br /><span className="mk-accent">back.</span></>}
        lead="Sign in to your free tools: IFTA, BOLs, invoices and fuel surcharges, all in one place."
      >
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

          <div>
            <PasswordField
              id="password"
              label="Password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(''); }}
              placeholder="••••••••"
              autoComplete="current-password"
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Link to="/forgot-password" className="mk-textlink" style={{ fontSize: 15 }}>Forgot password?</Link>
            </div>
          </div>

          <Button type="submit" disabled={isLoading} className="mk-btn--block">
            {isLoading ? <><span className="mk-spinner" aria-hidden="true" />Signing in…</> : 'Sign in'}
          </Button>
        </form>

        <div className="mk-divider">or</div>

        {/* Google sign-in: unchanged */}
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setError('Google sign-in failed')}
            theme="filled_black"
            text="signin_with"
            shape="rectangular"
            width="100%"
          />
        </div>

        <p className="mk-body" style={{ marginTop: 24, textAlign: 'center', color: 'var(--text-subtle)' }}>
          Don’t have an account?{' '}
          <Link to="/signup" className="mk-textlink">Sign up free</Link>
        </p>
      </AuthLayout>
    </>
  );
};

export default LoginPage;
