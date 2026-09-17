import React from 'react';

export default function CharacterCustomizer({ settings, onChange, onClose }) {
  const colors = ['#ffb04a', '#f6e27a', '#d9e6f5', '#ffd2d2', '#bde7ff', '#c6ffda'];
  const shirts = ['#1f6fb9', '#2f9dff', '#ff6b6b', '#4ac29a', '#7d5cff'];

  function update(part, value) {
    onChange({ ...settings, [part]: value });
  }

  return (
    <div className="customizer">
      <div className="customizer-panel">
        <header>
          <h3>Character Customization</h3>
          <button className="ghost-button" onClick={onClose}>Close</button>
        </header>

        <div className="form-row">
          <label>Skin</label>
          <div className="swatches">
            {colors.map((c) => (
              <button key={c} style={{ background: c }} className={`swatch ${settings.color === c ? 'active' : ''}`} onClick={() => update('color', c)} />
            ))}
          </div>
        </div>

        <div className="form-row">
          <label>Shirt</label>
          <div className="swatches">
            {shirts.map((c) => (
              <button key={c} style={{ background: c }} className={`swatch ${settings.shirt === c ? 'active' : ''}`} onClick={() => update('shirt', c)} />
            ))}
          </div>
        </div>

        <div className="form-row">
          <label>Scale</label>
          <input type="range" min="0.7" max="1.6" step="0.05" value={settings.scale} onChange={(e) => update('scale', parseFloat(e.target.value))} />
        </div>
      </div>
    </div>
  );
}
