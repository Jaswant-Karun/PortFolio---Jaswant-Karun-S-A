export default function InfoPanel({ quest, onClose }) {
  if (!quest) {
    return null;
  }

  return (
    <section className="info-panel">
      <div className="info-header">
        <div>
          <span className="info-tag">{quest.tag}</span>
          <h3>{quest.title}</h3>
        </div>
        <button type="button" className="close-button" onClick={onClose}>
          Close
        </button>
      </div>
      <p>{quest.detail}</p>
      <div className="info-actions">
        <button type="button" className="secondary-button" onClick={onClose}>
          Return to World
        </button>
        <button type="button" className="primary-button compact">
          Deploy Quest
        </button>
      </div>
    </section>
  );
}