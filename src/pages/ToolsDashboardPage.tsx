import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText, Fuel, Calculator, Receipt,
  FileType, FileDown, PenTool, Truck, LayoutTemplate, Lock,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import SEO from '../components/SEO';
import { isPaidUser } from '../types/auth';
import { Button, Container, Eyebrow, SmartLink } from '../components/marketing/Primitives';

/* ── Tool definitions (access rules unchanged) ─────────────────── */
const tools = [
  { id: 'bol', name: 'BOL Generator', desc: 'Create professional Bills of Lading instantly', path: '/bol-generator', icon: FileText, pro: false, badge: '10/mo on Free' },
  { id: 'fuel', name: 'Fuel Surcharge', desc: 'Calculate fuel surcharges in seconds', path: '/fuel-surcharge', icon: Fuel, pro: false, badge: null },
  { id: 'ifta', name: 'IFTA Calculator', desc: 'Multi-jurisdiction IFTA tax calculation', path: '/ifta-calculator', icon: Calculator, pro: false, badge: null },
  { id: 'invoice', name: 'Invoice Generator', desc: 'Professional freight invoices with PDF export', path: '/invoice-generator', icon: Receipt, pro: true, badge: null },
  { id: 'pdf-to-word', name: 'PDF to Word', desc: 'Convert PDF documents to editable Word files', path: '/pdf-to-word', icon: FileType, pro: true, badge: null },
  { id: 'word-to-pdf', name: 'Word to PDF', desc: 'Convert Word documents to PDF format', path: '/word-to-pdf', icon: FileDown, pro: true, badge: null },
  { id: 'esign', name: 'e-Signature', desc: 'Sign and annotate PDF documents digitally', path: '/e-signature', icon: PenTool, pro: true, badge: null },
  { id: 'freight-calculator', name: 'Freight Calculator', desc: 'Estimate freight costs across the USA and Canada', path: '/freight-calculator', icon: Truck, pro: false, badge: null },
  { id: 'letterhead', name: 'Letterhead', desc: 'Design and download your company letterhead', path: '/letterhead', icon: LayoutTemplate, pro: false, badge: null },
];

const quickLinks = [
  { label: 'My account', path: '/account' },
  { label: 'History', path: '/account?tab=history' },
  { label: 'Product', path: '/product' },
  { label: 'Contact support', path: '/contact' },
];

/* ── Component ────────────────────────────────────────────────── */
const ToolsDashboardPage: React.FC = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const paid = isPaidUser(user);
  const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || '';

  const [profileName, setProfileName] = useState('');
  useEffect(() => {
    if (!token) return;
    fetch(`${BACKEND_URL}/api/user/profile`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d?.full_name) setProfileName(d.full_name); })
      .catch(() => {});
  }, [token, BACKEND_URL]);

  const displayName = profileName || user?.full_name || user?.name || '';
  const firstName = displayName.split(' ').find((p: string) => p.length > 0) || user?.email?.split('@')[0] || 'there';

  const handleToolClick = (tool: typeof tools[0]) => {
    if (tool.pro && !paid) {
      navigate('/contact');
      return;
    }
    navigate(tool.path);
  };

  return (
    <div className="mk mk-page">
      <SEO
        title="My Tools | Integra AI"
        description="Access your Integra AI logistics tools — BOL Generator, IFTA Calculator, Invoice Generator, and more."
        canonical="https://integratedtech.ca/tools"
        noIndex={true}
      />

      <Container>
        <div className="mk-apphead">
          <div>
            <Eyebrow>Your tool box</Eyebrow>
            <h1 className="mk-h1">Hey, <span className="mk-accent">{firstName}</span></h1>
          </div>
          <SmartLink to="/account" className="mk-link-arrow">Account settings →</SmartLink>
        </div>

        {/* Tier banner for free users */}
        {!paid && (
          <div className="mk-panel mk-panel--raised" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '20px 24px', marginBottom: 32 }}>
            <p className="mk-body" style={{ color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 12 }}>
              <span aria-hidden="true" style={{ width: 8, height: 8, background: 'var(--red)', flex: 'none' }} />
              <span>You’re on the <strong style={{ color: 'var(--ink)' }}>Free</strong> plan. Talk to us to unlock all 9 tools.</span>
            </p>
            <Button to="/contact" size="sm" variant="secondary">Talk to us to unlock</Button>
          </div>
        )}

        {/* Tools grid */}
        <h2 className="mk-sr-only">Tools</h2>
        <div className="mk-grid-gap mk-tools">
          {tools.map((tool, i) => {
            const locked = tool.pro && !paid;
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => handleToolClick(tool)}
                className="mk-toolcard"
                style={{ border: 0, textAlign: 'left', cursor: 'pointer', font: 'inherit', minHeight: 240, opacity: locked ? 0.75 : 1 }}
                aria-label={locked ? `${tool.name}, locked. Talk to us to unlock` : tool.name}
              >
                <span className="mk-toolcard__top">
                  <span style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <span className="mk-toolcard__n">{String(i + 1).padStart(2, '0')}</span>
                    <Icon aria-hidden="true" style={{ width: 22, height: 22, color: locked ? 'var(--text-subtle)' : 'var(--red-text)' }} strokeWidth={1.75} />
                  </span>
                  {locked ? (
                    <span className="mk-status mk-status--contact" style={{ gap: 6 }}>
                      <Lock aria-hidden="true" style={{ width: 11, height: 11 }} /> Talk to us to unlock
                    </span>
                  ) : tool.badge ? (
                    <span className="mk-status mk-status--soon">{tool.badge}</span>
                  ) : !paid ? (
                    <span className="mk-status mk-status--free">Free</span>
                  ) : null}
                </span>
                <span className="mk-h3 mk-h3--sm" style={{ display: 'block' }}>{tool.name}</span>
                <span className="mk-body mk-toolcard__copy" style={{ display: 'block' }}>{tool.desc}</span>
                <span className="mk-toolcard__cta">{locked ? 'Talk to us to unlock →' : 'Open tool →'}</span>
              </button>
            );
          })}
        </div>

        {/* Quick links */}
        <nav aria-label="Quick links" style={{ marginTop: 56, paddingTop: 32, paddingBottom: 96, borderTop: '1px solid var(--line)' }}>
          <p className="mk-mono" style={{ margin: '0 0 12px' }}>Quick links</p>
          <div className="mk-btn-row">
            {quickLinks.map(link => (
              <Button key={link.path} to={link.path} variant="secondary" size="sm">{link.label}</Button>
            ))}
          </div>
        </nav>
      </Container>
    </div>
  );
};

export default ToolsDashboardPage;
