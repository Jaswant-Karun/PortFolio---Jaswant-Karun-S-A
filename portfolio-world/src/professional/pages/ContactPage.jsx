// ---------------------------------------------------------------------------
// Contact page — professional contact options + a client-side contact form.
// No backend/credentials are exposed; submission composes a mailto draft.
// ---------------------------------------------------------------------------

import { useState } from 'react';
import { personal, socialLinks } from '../data';
import { Button, Card, Icon, SectionHeader, SocialLinks } from '../components/primitives';

const FIELDS = [
  { id: 'name', label: 'Name', type: 'text', required: true },
  { id: 'email', label: 'Email', type: 'email', required: true },
  { id: 'subject', label: 'Subject', type: 'text', required: true },
];

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);

  function update(id, value) {
    setForm((f) => ({ ...f, [id]: value }));
    setSent(false);
  }

  function handleSubmit(e) {
    e.preventDefault();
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
          <form className="pp-form" onSubmit={handleSubmit} noValidate={false}>
            {FIELDS.map((field) => (
              <label className="pp-field" key={field.id}>
                <span>{field.label}</span>
                <input
                  type={field.type}
                  value={form[field.id]}
                  required={field.required}
                  onChange={(e) => update(field.id, e.target.value)}
                  autoComplete={field.id === 'email' ? 'email' : field.id === 'name' ? 'name' : 'off'}
                />
              </label>
            ))}
            <label className="pp-field">
              <span>Message</span>
              <textarea
                rows={5}
                value={form.message}
                required
                onChange={(e) => update('message', e.target.value)}
              />
            </label>
            <div className="pp-form-actions">
              <Button type="submit" variant="primary" icon="mail">Send Message</Button>
              {sent ? <span className="pp-form-note">Opening your mail client…</span> : null}
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
