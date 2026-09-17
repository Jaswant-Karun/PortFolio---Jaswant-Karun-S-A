import { useMemo, useState } from 'react';

const CONTROL_TABS = [
  { id: 'street', label: 'Street View' },
  { id: 'drone', label: 'Drone View' },
  { id: 'capture', label: 'Drone Capture' },
  { id: 'role', label: 'Role Map' },
];

const SETTINGS_TABS = [
  { id: 'accessibility', label: 'Accessibility' },
  { id: 'language', label: 'Language' },
  { id: 'preferences', label: 'Game Preferences' },
];

const DEFAULT_SETTINGS = {
  fpsCap: true,
  petFootprints: true,
  vehicleAutoEquip: false,
  language: 'English',
  highContrast: false,
  cameraShake: true,
};

export default function Settings({ onClose, value, onChange }) {
  const [mainTab, setMainTab] = useState('controls');
  const [controlTab, setControlTab] = useState('street');
  const [settingsTab, setSettingsTab] = useState('preferences');
  const settings = { ...DEFAULT_SETTINGS, ...(value ?? {}) };

  function update(key, nextValue) {
    onChange?.({ ...settings, [key]: nextValue });
  }

  const sideTabs = useMemo(() => {
    if (mainTab === 'controls') return CONTROL_TABS;
    if (mainTab === 'settings') return SETTINGS_TABS;
    return [];
  }, [mainTab]);

  const activeSubTab = mainTab === 'controls' ? controlTab : settingsTab;

  function renderControls() {
    if (controlTab === 'street') {
      return (
        <div className="settings-content-grid">
          <div className="settings-tip-card">
            <h3>Street View</h3>
            <p>W / A / S / D to move the player.</p>
            <p>Shift to equip vehicle quickly.</p>
          </div>
          <div className="settings-tip-card">
            <h3>Camera</h3>
            <p>Mouse drag to rotate camera.</p>
            <p>Mouse wheel to zoom camera.</p>
            <p>On mobile: one-finger drag rotates, two-finger pinch zooms.</p>
          </div>
        </div>
      );
    }

    if (controlTab === 'drone') {
      return (
        <div className="settings-content-grid">
          <div className="settings-tip-card">
            <h3>Drone View</h3>
            <p>Use mouse drag to inspect city from top-down angle.</p>
            <p>Use scroll or pinch gesture to zoom in and out.</p>
          </div>
          <div className="settings-tip-card">
            <h3>Navigation</h3>
            <p>Drag left/right to pan perspective.</p>
            <p>Use role map to jump to districts.</p>
          </div>
        </div>
      );
    }

    if (controlTab === 'capture') {
      return (
        <div className="settings-content-grid">
          <div className="settings-tip-card">
            <h3>Drone Capture</h3>
            <p>W / A / S / D to adjust aim and frame.</p>
            <p>Click to interact and scan highlighted drones.</p>
          </div>
          <div className="settings-tip-card">
            <h3>Exit</h3>
            <p>Press Esc to leave capture mode.</p>
            <p>Use this mode to collect cinematic shots of your portfolio world.</p>
          </div>
        </div>
      );
    }

    return (
      <div className="settings-content-grid">
        <div className="settings-tip-card">
          <h3>Role Map</h3>
          <p>Open district map to view quest hotspots and landmarks.</p>
          <p>Use map to plan your exploration path.</p>
        </div>
        <div className="settings-tip-card">
          <h3>Quick Tip</h3>
          <p>Visit projects, skills, experience, and contact zones to finish all quests.</p>
        </div>
      </div>
    );
  }

  function renderSettings() {
    if (settingsTab === 'accessibility') {
      return (
        <div className="settings-content-grid">
          <label className="settings-toggle-row">
            <span>High Contrast UI</span>
            <input type="checkbox" checked={settings.highContrast} onChange={() => update('highContrast', !settings.highContrast)} />
          </label>
          <label className="settings-toggle-row">
            <span>Camera Shake</span>
            <input type="checkbox" checked={settings.cameraShake} onChange={() => update('cameraShake', !settings.cameraShake)} />
          </label>
          <p className="settings-note">Accessibility options are applied live and can be changed anytime.</p>
        </div>
      );
    }

    if (settingsTab === 'language') {
      return (
        <div className="settings-content-grid">
          <label className="settings-select-row">
            <span>Language</span>
            <select value={settings.language} onChange={(e) => update('language', e.target.value)}>
              <option>English</option>
              <option>Tamil</option>
              <option>Hindi</option>
            </select>
          </label>
          <p className="settings-note">Menu language setting is saved for this session.</p>
        </div>
      );
    }

    return (
      <div className="settings-content-grid">
        <label className="settings-toggle-row">
          <span>FPS Cap (30 FPS)</span>
          <input type="checkbox" checked={settings.fpsCap} onChange={() => update('fpsCap', !settings.fpsCap)} />
        </label>
        <label className="settings-toggle-row">
          <span>Pet Footprints</span>
          <input type="checkbox" checked={settings.petFootprints} onChange={() => update('petFootprints', !settings.petFootprints)} />
        </label>
        <label className="settings-toggle-row">
          <span>Vehicle Auto-Equip</span>
          <input type="checkbox" checked={settings.vehicleAutoEquip} onChange={() => update('vehicleAutoEquip', !settings.vehicleAutoEquip)} />
        </label>
      </div>
    );
  }

  function renderSystemRequirements() {
    return (
      <div className="settings-system-grid">
        <p><strong>OS:</strong> 64-bit Windows, macOS or Linux</p>
        <p><strong>Storage:</strong> 1 GB available space</p>
        <p><strong>Graphics:</strong> Integrated or dedicated GPU with WebGL support</p>
        <p><strong>Browser:</strong> Chrome, Edge, or Firefox (latest stable)</p>
        <p><strong>Network:</strong> Broadband internet connection</p>
        <p><strong>Input:</strong> Keyboard and mouse recommended</p>
      </div>
    );
  }

  function renderHelp() {
    return (
      <div className="settings-content-grid">
        <div className="settings-tip-card">
          <h3>How to Start</h3>
          <p>Choose Professional Portfolio or Start Game from the home page.</p>
          <p>Follow terminals and district markers to complete quests.</p>
        </div>
        <div className="settings-tip-card">
          <h3>Troubleshooting</h3>
          <p>If the scene looks blank, refresh once and wait for loading to complete.</p>
          <p>Lower graphics effects from Game Preferences for better FPS.</p>
        </div>
      </div>
    );
  }

  function renderContact() {
    return (
      <div className="settings-content-grid">
        <div className="settings-tip-card">
          <h3>Contact Support</h3>
          <p>Email: jaswantkarun@example.com</p>
          <p>LinkedIn: /in/jaswantkarun</p>
          <p>GitHub: /Jaswant-Karun</p>
        </div>
      </div>
    );
  }

  let heading = 'Controls';
  let body = renderControls();

  if (mainTab === 'settings') {
    heading = 'Settings';
    body = renderSettings();
  }
  if (mainTab === 'system') {
    heading = 'System Requirements';
    body = renderSystemRequirements();
  }
  if (mainTab === 'help') {
    heading = 'Help';
    body = renderHelp();
  }
  if (mainTab === 'contact') {
    heading = 'Contact Support';
    body = renderContact();
  }

  return (
    <section className="home-settings" role="dialog" aria-modal="true" aria-label="Home Settings">
      <header className="home-settings-topbar">
        <button type="button" className="home-settings-navbtn" onClick={onClose}>Exit</button>
        <button type="button" className={`home-settings-navbtn ${mainTab === 'contact' ? 'active' : ''}`} onClick={() => setMainTab('contact')}>Contact Support</button>
        <button type="button" className={`home-settings-navbtn ${mainTab === 'system' ? 'active' : ''}`} onClick={() => setMainTab('system')}>System Requirements</button>
        <button type="button" className={`home-settings-navbtn ${mainTab === 'help' ? 'active' : ''}`} onClick={() => setMainTab('help')}>Help</button>
        <button type="button" className={`home-settings-navbtn ${mainTab === 'controls' ? 'active' : ''}`} onClick={() => setMainTab('controls')}>Controls</button>
        <button type="button" className={`home-settings-navbtn ${mainTab === 'settings' ? 'active' : ''}`} onClick={() => setMainTab('settings')}>Settings</button>
      </header>

      <div className="home-settings-shell">
        <aside className="home-settings-side">
          {sideTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`home-settings-side-tab ${activeSubTab === tab.id ? 'active' : ''}`}
              onClick={() => {
                if (mainTab === 'controls') setControlTab(tab.id);
                if (mainTab === 'settings') setSettingsTab(tab.id);
              }}
            >
              {tab.label}
            </button>
          ))}
        </aside>

        <main className="home-settings-content">
          <h2>{heading}</h2>
          {body}
        </main>
      </div>
    </section>
  );
}
