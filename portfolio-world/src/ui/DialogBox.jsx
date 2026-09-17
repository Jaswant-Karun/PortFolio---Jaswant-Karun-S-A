export default function DialogBox({ speaker = 'Guide', message, detail, onClose }) {
  if (!message) {
    return null;
  }

  return (
    <section className="info-panel dialog-box">
      <div className="info-header">
        <div>
          <span className="info-tag">{speaker}</span>
          <h3>Dialogue</h3>
        </div>
        <button type="button" className="close-button" onClick={onClose}>
          Close
        </button>
      </div>
      <p>{message}</p>
      {detail ? <p>{detail}</p> : null}
      <div className="info-actions">
        <button type="button" className="secondary-button" onClick={onClose}>
          Continue
        </button>
      </div>
    </section>
  );
}
