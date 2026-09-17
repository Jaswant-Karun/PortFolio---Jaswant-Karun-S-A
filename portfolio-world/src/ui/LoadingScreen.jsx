export default function LoadingScreen({ progress = 0, stage = 'Initializing Engine' }) {
  const clamped = Math.max(0, Math.min(100, progress));

  return (
    <section className="loading-screen" role="status" aria-live="polite">
      <div className="loading-shell">
        <div className="loading-rig" aria-hidden="true">
          <div className="loading-rig-top" />
          <div className="loading-rig-side" />
          <div className="loading-rig-front" />
          <span className="loading-rig-led" />
        </div>

        <div className="loading-copy">
          <h2>LOADING...</h2>
          <div className="loading-stage">{stage}</div>
          <div className="loading-bar">
            <div className="loading-fill" style={{ width: `${clamped}%` }} />
          </div>
          <div className="loading-footnote">Your portfolio progress is saved automatically.</div>
        </div>
      </div>
    </section>
  );
}
