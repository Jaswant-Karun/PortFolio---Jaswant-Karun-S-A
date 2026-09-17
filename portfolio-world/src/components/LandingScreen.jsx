import { useState } from 'react';
import Settings from '../ui/Settings';

const COPY = {
  English: {
    title: "Jaswant Karun's PortFolio",
    subtitle: 'A city-based portfolio game experience',
    kicker: 'Cloud / AI / Frontend',
    heading: 'Choose how you want to explore the portfolio.',
    body: 'Professional mode is built for companies and hiring teams. Start Game mode is built for students and visitors who want a more playful portfolio journey.',
    primary: 'Professional Portfolio',
    secondary: 'Start Game',
    view: 'View',
    companies: 'Companies',
    mode: 'Mode',
    student: 'Student Play',
    settings: 'Settings',
  },
  Tamil: {
    title: 'ஜஸ்வந்த் கருண் போர்ட்ஃபோலியோ',
    subtitle: 'நகர அடிப்படையிலான போர்ட்ஃபோலியோ அனுபவம்',
    kicker: 'கிளவுட் / AI / ஃப்ரண்ட்எண்ட்',
    heading: 'போர்ட்ஃபோலியோவை எப்படி பார்க்க வேண்டும் என்பதைத் தேர்வு செய்யுங்கள்.',
    body: 'Professional mode நிறுவனம் மற்றும் hiring குழுக்களுக்கு. Start Game mode மாணவர்கள் மற்றும் பார்வையாளர்களுக்கான அனுபவம்.',
    primary: 'Professional Portfolio',
    secondary: 'Start Game',
    view: 'காட்சி',
    companies: 'நிறுவனங்கள்',
    mode: 'முறை',
    student: 'மாணவர்',
    settings: 'அமைப்புகள்',
  },
  Hindi: {
    title: 'जसवंत करुण पोर्टफोलियो',
    subtitle: 'सिटी-बेस्ड पोर्टफोलियो गेम अनुभव',
    kicker: 'क्लाउड / AI / फ्रंटएंड',
    heading: 'पोर्टफोलियो को कैसे एक्सप्लोर करना है, चुनें।',
    body: 'Professional mode कंपनियों और hiring टीम के लिए है। Start Game mode छात्रों और विज़िटर्स के लिए है।',
    primary: 'Professional Portfolio',
    secondary: 'Start Game',
    view: 'दृश्य',
    companies: 'कंपनियां',
    mode: 'मोड',
    student: 'स्टूडेंट प्ले',
    settings: 'सेटिंग्स',
  },
};

export default function LandingScreen({ onChooseMode, settings, onSettingsChange }) {
  const [showSettings, setShowSettings] = useState(false);
  const copy = COPY[settings?.language] ?? COPY.English;

  if (showSettings) {
    return (
      <Settings
        onClose={() => setShowSettings(false)}
        value={settings}
        onChange={(next) => onSettingsChange?.(next)}
      />
    );
  }

  return (
    <section className="landing-screen">
      <div className="landing-backdrop" />
      <div className="landing-glow landing-glow-left" />
      <div className="landing-glow landing-glow-right" />

      <div className="landing-shell">
        <header className="landing-topbar">
          <button type="button" className="landing-icon-button" aria-label="open menu">
            <span />
            <span />
            <span />
          </button>

          <div className="landing-title-block">
            <div className="landing-brand">{copy.title}</div>
            <div className="landing-subbrand">{copy.subtitle}</div>
          </div>

          <button
            type="button"
            className="landing-icon-button landing-icon-button-ghost"
            aria-label="settings"
            onClick={() => setShowSettings(true)}
          >
            <span />
            <span />
            <span />
          </button>
        </header>

        <div className="landing-hero">
          <div className="landing-hero-copy">
            <div className="landing-kicker">{copy.kicker}</div>
            <h1>{copy.heading}</h1>
            <p>{copy.body}</p>
          </div>

          <div className="landing-actions">
            <button type="button" className="landing-primary" onClick={() => onChooseMode('professional')}>
              {copy.primary}
            </button>
            <button type="button" className="landing-secondary" onClick={() => onChooseMode('student')}>
              {copy.secondary}
            </button>
            <button type="button" className="landing-settings-btn" onClick={() => setShowSettings(true)}>
              ⚙️ {copy.settings}
            </button>
          </div>

          <div className="landing-meta">
            <div className="landing-meta-card">
              <span>{copy.view}</span>
              <strong>{copy.companies}</strong>
            </div>
            <div className="landing-meta-card">
              <span>{copy.mode}</span>
              <strong>{copy.student}</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}