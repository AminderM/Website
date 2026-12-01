import React, { useState } from 'react';
import SEO from '../components/SEO';
import { Button, Container, Eyebrow } from '../components/marketing/Primitives';
import { BACKEND_URL } from '../config/api';
import { contactSeo, details, form, header } from '../content/contact';
import { contact, SITE_URL } from '../content/site';

interface FormData {
  firstName: string; lastName: string; email: string; company: string; phone: string; role: string; fleetSize: string; message: string;
}

const EMPTY: FormData = { firstName: '', lastName: '', email: '', company: '', phone: '', role: '', fleetSize: '', message: '' };

const AUTOCOMPLETE: Partial<Record<keyof FormData, string>> = {
  firstName: 'given-name', lastName: 'family-name', email: 'email', phone: 'tel', company: 'organization',
};

const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState<FormData>(EMPTY);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');
    try {
      const response = await fetch(`${BACKEND_URL}/api/marketing/demo-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          first_name: formData.firstName, last_name: formData.lastName, email: formData.email, company: formData.company,
          phone: formData.phone, role: formData.role, fleet_size: formData.fleetSize, message: formData.message,
        }),
      });
      if (response.ok) {
        setSubmitStatus('success');
        setFormData(EMPTY);
        fetch(`${BACKEND_URL}/api/customer-analytics/track/conversion`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event_name: 'demo_request',
            event_category: 'demo_request',
            page_url: window.location.href,
            session_id: localStorage.getItem('_sid'),
            visitor_id: localStorage.getItem('_vid'),
            metadata: { form_id: 'contact-demo-form' },
          }),
        }).catch(() => {});
      } else {
        const contentType = response.headers.get('content-type') || '';
        const errorData = contentType.includes('application/json') ? await response.json() : {};
        setSubmitStatus('error');
        setErrorMessage(errorData.detail || form.errorFailed);
      }
    } catch {
      setSubmitStatus('error');
      setErrorMessage(form.errorNetwork);
    } finally {
      setIsSubmitting(false);
    }
  };

  const f = form.fields;
  const field = (name: keyof FormData, type: string, required = false) => (
    <div>
      <label htmlFor={name} className="mk-label">
        {f[name].label}{required && <span aria-hidden="true"> *</span>}
      </label>
      <input
        id={name} name={name} type={type} value={formData[name]} onChange={handleChange} required={required}
        className="mk-input" placeholder={f[name].placeholder}
        data-testid={`contact-${name.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)}`}
        autoComplete={AUTOCOMPLETE[name]}
      />
    </div>
  );

  return (
    <>
      <SEO title={contactSeo.title} description={contactSeo.description} canonical={`${SITE_URL}/contact`} />

      <Container className="mk-section">
        <Eyebrow>{header.eyebrow}</Eyebrow>
        <h1 className="mk-h1 mk-h1--page" style={{ maxWidth: 1000 }}>{header.headline}</h1>
        <p className="mk-lead" style={{ marginTop: 28, maxWidth: 680 }}>{header.lead}</p>
      </Container>

      <section className="mk-band" aria-label="Contact">
        <Container className="mk-section mk-tms">
          {/* Details */}
          <div className="mk-tms__text" style={{ flex: '1 1 320px' }}>
            <h2 className="mk-h3" style={{ marginBottom: 24 }}>{details.heading}</h2>
            <dl style={{ margin: 0, display: 'grid', gap: 24 }}>
              <div>
                <dt className="mk-mono">{details.emailLabel}</dt>
                <dd style={{ margin: '6px 0 0' }}>
                  <a href={`mailto:${contact.demoEmail}`} style={{ display: 'block', padding: '4px 0' }} data-testid="contact-email-demo">{contact.demoEmail}</a>
                  <a href={`mailto:${contact.feedbackEmail}`} style={{ display: 'block', padding: '4px 0' }} data-testid="contact-email-feedback">{contact.feedbackEmail}</a>
                </dd>
              </div>
              <div>
                <dt className="mk-mono">{details.phoneLabel}</dt>
                <dd style={{ margin: '6px 0 0' }}><a href={contact.phoneHref} style={{ display: 'inline-block', padding: '4px 0' }} data-testid="contact-phone-number">{contact.phone}</a></dd>
              </div>
              <div>
                <dt className="mk-mono">{details.officeLabel}</dt>
                <dd style={{ margin: '6px 0 0', color: 'var(--ink)' }}>{contact.office.join(', ')}</dd>
              </div>
              <div>
                <dt className="mk-mono">{details.hoursLabel}</dt>
                <dd style={{ margin: '6px 0 0' }}>
                  {details.hours.map(h => (
                    <span key={h.day} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, maxWidth: 320, color: 'var(--mut)' }}>
                      <span>{h.day}</span><span style={{ color: 'var(--ink)' }}>{h.time}</span>
                    </span>
                  ))}
                </dd>
              </div>
              <div>
                <dt className="mk-mono">{details.aiLabel}</dt>
                <dd style={{ margin: '6px 0 0', color: 'var(--ink)' }}>{details.aiValue}</dd>
              </div>
            </dl>
          </div>

          {/* Form */}
          <div style={{ flex: '1.6 1 520px', minWidth: 0, background: 'var(--bg)', border: '1px solid var(--line)', padding: 'clamp(24px, 4vw, 40px)', borderRadius: 2 }}>
            <h2 className="mk-h2" style={{ fontSize: 48 }}>{form.heading}</h2>
            <p className="mk-body" style={{ margin: '12px 0 32px', color: 'var(--text-muted)' }}>{form.intro}</p>

            {submitStatus === 'success' ? (
              <div role="status" style={{ padding: '24px 0' }}>
                <h3 className="mk-h3" style={{ marginBottom: 12 }}>{form.successTitle}</h3>
                <p className="mk-body" style={{ marginBottom: 24 }}>{form.successBody}</p>
                <Button variant="secondary" size="sm" onClick={() => setSubmitStatus('idle')}>{form.again}</Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mk-form" id="contact-demo-form">
                {submitStatus === 'error' && <div className="mk-alert" role="alert">{errorMessage}</div>}
                <div className="mk-form__row">
                  {field('firstName', 'text', true)}
                  {field('lastName', 'text', true)}
                </div>
                <div className="mk-form__row">
                  {field('email', 'email', true)}
                  {field('phone', 'tel')}
                </div>
                {field('company', 'text', true)}
                <div className="mk-form__row">
                  <div>
                    <label htmlFor="role" className="mk-label">{f.role.label}</label>
                    <select id="role" name="role" value={formData.role} onChange={handleChange} className="mk-input" data-testid="contact-role">
                      <option value="">{f.role.placeholder}</option>
                      {form.roles.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="fleetSize" className="mk-label">{f.fleetSize.label}</label>
                    <select id="fleetSize" name="fleetSize" value={formData.fleetSize} onChange={handleChange} className="mk-input" data-testid="contact-fleet-size">
                      <option value="">{f.fleetSize.placeholder}</option>
                      {form.fleetSizes.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="message" className="mk-label">{f.message.label}</label>
                  <textarea id="message" name="message" value={formData.message} onChange={handleChange} rows={4}
                    className="mk-input" style={{ resize: 'vertical' }} placeholder={f.message.placeholder} data-testid="contact-message" />
                </div>
                <div>
                  <Button type="submit" disabled={isSubmitting}>{isSubmitting ? form.submitting : form.submit}</Button>
                </div>
              </form>
            )}
          </div>
        </Container>
      </section>
    </>
  );
};

export default ContactPage;
