// ---------------------------------------------------------------------------
// Contact page — professional contact options + a client-side contact form.
// No backend/credentials are exposed and nothing pretends to send: submission
// composes a mailto draft and plays a success animation (spec §18).
// ---------------------------------------------------------------------------

import { useEffect, useState } from 'react';
import { personal, socialLinks } from '../data';
import { Button, Card, Icon, SectionHeader, SocialLinks } from '../components/primitives';

const FIELDS = [
  { id: 'name', label: 'Name', type: 'text', required: true },
  { id: 'email', label: 'Email', type: 'email', required: true },
  { id: 'subject', label: 'Subject', type: 'text', required: true },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  // Auto-dismiss the success animation after a short, non-intrusive delay.
  useEffect(() => {
    if (!sent) return undefined;
    const id = window.setTimeout(() => setSent(false), 4200);
    return () => window.clearTimeout(id);
  }, [sent]);

  function update(id, value) {
    setForm((f) => ({ ...f, [id]: value }));
    setErrors((e) => (e[id] ? { ...e, [id]: null } : e));
  }

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = 'Please enter your name.';
    if (!form.email.trim()) next.email = 'Please enter your email.';
    else if (!EMAIL_RE.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (!form.subject.trim()) next.subject = 'Please add a subject.';
    if (!form.message.trim()) next.message = 'Please write a message.';
    return next;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length) return;
    const subject = encodeURIComponent(form.subject || `Portfolio enquiry from ${form.name}`);
    const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`);
    window.location.href = `mailto:${personal.email}?subject=${subject}&body=${body}`;
    setSent(true);
  }

  return (
    <div className="pp-page-stack">
      <Card className="pp-contact-hero" hover={false}>
        <div className="pp-eyebrow">Contact</div>
        <h2 className="pp-contact-title">Let&apos;s Build Something Meaningful.</h2>
        <p className="pp-contact-desc">
          I&apos;m interested in opportunities involving software engineering, AI, full-stack development and
          cloud technologies.
        </p>
        <SocialLinks links={socialLinks.filter((l) => l.id !== 'phone')} />
      </Card>

      <div className="pp-contact-grid">
        <Card className="pp-contact-channels" hover={false}>
          <SectionHeader eyebrow="Direct" title="Reach Out" />
          <ul className="pp-channel-list">
            <li>
              <Icon name="mail" size={18} />
              <div>
                <span>Email</span>
                <a href={`mailto:${personal.email}`}>{personal.email}</a>
              </div>
            </li>
            <li>
              <Icon name="phone" size={18} />
              <div>
                <span>Phone</span>
                <a href={`tel:${personal.phone.replace(/\s/g, '')}`}>{personal.phone}</a>
              </div>
            </li>
            <li>
              <Icon name="pin" size={18} />
              <div>
                <span>Location</span>
                <strong>{personal.location}</strong>
              </div>
            </li>
          </ul>
        </Card>

        <Card className="pp-contact-form-card" hover={false}>
          <SectionHeader eyebrow="Message" title="Send a Message" />
          <form className="pp-form" onSubmit={handleSubmit} noValidate>
            {FIELDS.map((field) => (
              <label className="pp-field" key={field.id}>
                <span>{field.label}</span>
                <input
                  type={field.type}
                  value={form[field.id]}
                  required={field.required}
                  aria-invalid={errors[field.id] ? 'true' : undefined}
                  className={errors[field.id] ? 'pp-field--error' : undefined}
                  onChange={(e) => update(field.id, e.target.value)}
                  autoComplete={field.id === 'email' ? 'email' : field.id === 'name' ? 'name' : 'off'}
                />
                {errors[field.id] ? <span className="pp-field-msg">{errors[field.id]}</span> : null}
              </label>
            ))}
            <label className="pp-field">
              <span>Message</span>
              <textarea
                rows={5}
                value={form.message}
                required
                aria-invalid={errors.message ? 'true' : undefined}
                className={errors.message ? 'pp-field--error' : undefined}
                onChange={(e) => update('message', e.target.value)}
              />
              {errors.message ? <span className="pp-field-msg">{errors.message}</span> : null}
            </label>
            <div className="pp-form-actions">
              <Button type="submit" variant="primary" icon="mail">Send Message</Button>
              <span className="pp-form-hint">Opens your mail client with a ready-to-send draft.</span>
            </div>
          </form>

          {sent ? (
            <div className="pp-form-success" role="status" aria-live="polite">
              <svg className="pp-form-success-check" viewBox="0 0 52 52" aria-hidden="true">
                <circle className="pp-form-success-circle" cx="26" cy="26" r="24" fill="none" />
                <path className="pp-form-success-tick" fill="none" d="M14 27l8 8 16-16" />
              </svg>
              <div className="pp-form-success-text">
                <strong>Draft ready!</strong>
                <span>Your mail client should have opened. If not, email {personal.email} directly.</span>
              </div>
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  );
}
