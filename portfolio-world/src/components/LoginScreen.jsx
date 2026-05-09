export default function LoginScreen({ onEnter }) {
  return (
    <section className="login-screen">
      <div className="login-backdrop" />
      <div className="login-card">
        <div className="login-badge">Cloud Quest Portfolio</div>
        <h1>Enter the portfolio world</h1>
        <p>
          A game-style, cloud-inspired portfolio built like a mission hub. Walk the city,
          open quest panels, and explore the work.
        </p>
        <div className="login-fields">
          <label>
            Hero Name
            <input defaultValue="Jaswant Karun" />
          </label>
          <label>
            Access Code
            <input defaultValue="GEN-AI-2026" />
          </label>
        </div>
        <button type="button" className="primary-button" onClick={onEnter}>
          Start Game
        </button>
        <div className="login-footnote">Tip: use WASD or arrow keys once inside the world.</div>
      </div>
    </section>
  );
}