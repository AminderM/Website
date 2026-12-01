import React, { useState, useEffect, useRef, KeyboardEvent, ClipboardEvent } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import SEO from '../components/SEO';
import { Button } from '../components/marketing/Primitives';
import { Alert, AuthLayout } from '../components/marketing/AuthLayout';

const RESEND_COOLDOWN = 60;

const VerifyOTPPage: React.FC = () => {
  const { verifyOtp, resendOtp, pendingEmail } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Email comes from navigation state (from SignupPage) or pendingEmail in context
  const emailFromState = (location.state as { email?: string } | null)?.email;
  const email = emailFromState || pendingEmail || '';

  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState('');
  const [resendSuccess, setResendSuccess] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Redirect if no email context
  useEffect(() => {
    if (!email) {
      navigate('/signup', { replace: true });
    }
  }, [email, navigate]);

  // Cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleDigitChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return; // digits only
    const newDigits = [...digits];
    newDigits[index] = value.slice(-1); // take last character
    setDigits(newDigits);
    setError('');
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const newDigits = [...digits];
    for (let i = 0; i < 6; i++) {
      newDigits[i] = pasted[i] || '';
    }
    setDigits(newDigits);
    setError('');
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const otp = digits.join('');
    if (otp.length < 6) {
      setError('Please enter the full 6-digit code.');
      return;
    }
    setIsVerifying(true);
    setError('');
    try {
      await verifyOtp(email, otp);
      navigate('/bol-generator', { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Verification failed';
      // "Email already verified" → send to login
      if (msg.toLowerCase().includes('already verified')) {
        navigate('/login', { replace: true });
        return;
      }
      setError(msg);
      // Clear boxes on failure
      setDigits(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    setResendSuccess(false);
    setError('');
    try {
      await resendOtp(email);
      setResendSuccess(true);
      setCooldown(RESEND_COOLDOWN);
      setDigits(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
      setTimeout(() => setResendSuccess(false), 4000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to resend code');
    } finally {
      setIsResending(false);
    }
  };

  if (!email) return null;

  return (
    <>
      <SEO
        title="Verify Your Account | Integra AI"
        description="Enter your verification code to complete your Integra AI account setup."
        canonical="https://integratedtech.ca/verify-otp"
        noIndex={true}
      />
      <AuthLayout
        eyebrow="Verify your email"
        title={<>Check your<br /><span className="mk-accent">inbox.</span></>}
        lead={<>We sent a 6-digit code to <strong style={{ color: 'var(--ink)' }}>{email}</strong>.</>}
      >
        <form onSubmit={handleSubmit}>
          {error && <Alert>{error}</Alert>}
          {resendSuccess && <Alert kind="ok">New code sent. Check your email.</Alert>}

          <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
            <legend className="mk-label" style={{ marginBottom: 12 }}>6-digit code</legend>
            <div className="mk-otp">
              {digits.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => { inputRefs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleDigitChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  onPaste={handlePaste}
                  aria-label={`Digit ${i + 1}`}
                  autoComplete={i === 0 ? 'one-time-code' : 'off'}
                  data-testid={`otp-digit-${i}`}
                  autoFocus={i === 0}
                />
              ))}
            </div>
          </fieldset>

          <Button type="submit" disabled={isVerifying || digits.join('').length < 6} className="mk-btn--block">
            <span data-testid="verify-otp-btn">{isVerifying ? 'Verifying…' : 'Verify code'}</span>
          </Button>

          <div style={{ textAlign: 'center', marginTop: 16 }}>
            {cooldown > 0 ? (
              <p className="mk-body" style={{ color: 'var(--text-subtle)', padding: '10px 0' }}>
                Resend code in <span style={{ color: 'var(--ink)' }}>{cooldown}s</span>
              </p>
            ) : (
              <button type="button" onClick={handleResend} disabled={isResending} className="mk-textlink" data-testid="resend-otp-btn">
                {isResending ? 'Sending…' : 'Didn’t receive a code? Resend'}
              </button>
            )}
          </div>
        </form>

        <p className="mk-body" style={{ marginTop: 16, textAlign: 'center', color: 'var(--text-subtle)' }}>
          Wrong email? <Link to="/signup" className="mk-textlink">Go back</Link>
        </p>
      </AuthLayout>
    </>
  );
};

export default VerifyOTPPage;
