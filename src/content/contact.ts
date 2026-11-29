// Contact page copy. Source: copy doc "Contact".
import { contact } from './site';

export const contactSeo = {
  title: 'Contact Integra AI | Book a TMS Demo',
  description: `Book a 30-minute demo of Integra AI's trucking TMS, or get help with the free tools. ${contact.responseTime}`,
};

export const header = {
  eyebrow: 'Contact',
  headline: 'Let’s talk about your operation',
  lead: 'Book a 30-minute demo. We’ll show you the TMS on a manifest like yours, or help you get started with the free tools.',
};

export const details = {
  heading: 'Get in touch',
  emailLabel: 'Email',
  phoneLabel: 'Phone',
  officeLabel: 'Office',
  hoursLabel: 'Human support',
  hours: [
    { day: 'Monday to Friday', time: '9am to 5pm ET' },
    { day: 'Saturday', time: '10am to 2pm ET' },
    { day: 'Sunday', time: 'Closed' },
  ],
  aiLabel: 'AI support',
  aiValue: 'Around the clock',
};

export const form = {
  heading: 'Book a demo',
  intro: `Tell us a little about your operation. ${contact.responseTime}`,
  fields: {
    firstName: { label: 'First name', placeholder: 'John' },
    lastName: { label: 'Last name', placeholder: 'Doe' },
    email: { label: 'Work email', placeholder: 'john@company.com' },
    phone: { label: 'Phone number', placeholder: '(555) 123-4567' },
    company: { label: 'Company name', placeholder: 'Acme Logistics' },
    role: { label: 'Your role', placeholder: 'Select your role' },
    fleetSize: { label: 'Fleet size', placeholder: 'Select fleet size' },
    message: { label: 'How can we help?', placeholder: 'Tell us about your current challenges...' },
  },
  // Values are sent to the backend as-is; existing ones keep their original spelling.
  roles: ['Owner-operator', 'Fleet Owner', 'Last-mile contractor', 'Freight Broker', 'Independent Dispatcher', 'Operations Manager', 'Other'],
  fleetSizes: ['1-10 trucks', '11-50 trucks', '51-100 trucks', '100+ trucks', 'Not applicable'],
  required: 'Required',
  submit: 'Request demo',
  submitting: 'Sending…',
  successTitle: 'Thank you',
  successBody: `We’ve received your request. ${contact.responseTime}`,
  again: 'Send another request',
  errorFailed: 'Failed to submit. Please try again.',
  errorNetwork: 'Network error. Please try again.',
};
