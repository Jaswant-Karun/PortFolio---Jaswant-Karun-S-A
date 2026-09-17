import { useEffect, useRef } from 'react';
import { useState } from 'react';

export default function LoginScreen({ onEnter }) {
  const [isPilotMode, setIsPilotMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const audioRef = useRef({ context: null, ambientNodes: null, initialized: false });

  useEffect(() => {
    return () => {
      const { context } = audioRef.current;
      if (context && context.state !== 'closed') {
        context.close();
      }
    };
  }, []);

  function ensureAudio() {
    const state = audioRef.current;
    if (state.initialized) {
      return state.context;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return null;
    }

    const context = new AudioContextClass();
    const ambientGain = context.createGain();
    ambientGain.gain.value = 0.015;
    ambientGain.connect(context.destination);

    const bassOsc = context.createOscillator();
    bassOsc.type = 'sine';
    bassOsc.frequency.value = 52;
    const bassGain = context.createGain();
    bassGain.gain.value = 0.28;
    bassOsc.connect(bassGain).connect(ambientGain);

    const shimmerOsc = context.createOscillator();
    shimmerOsc.type = 'triangle';
    shimmerOsc.frequency.value = 104;
    const shimmerGain = context.createGain();
    shimmerGain.gain.value = 0.12;
    shimmerOsc.connect(shimmerGain).connect(ambientGain);

    bassOsc.start();
    shimmerOsc.start();

    state.context = context;
    state.ambientNodes = { ambientGain, bassOsc, bassGain, shimmerOsc, shimmerGain };
    state.initialized = true;

    return context;
  }

  function playPulse({ frequency, duration, gain }) {
    const context = ensureAudio();
    if (!context) {
      return;
    }

    const now = context.currentTime;
    const osc = context.createOscillator();
    const nodeGain = context.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(frequency, now);
    osc.frequency.exponentialRampToValueAtTime(frequency * 1.4, now + duration);
    nodeGain.gain.setValueAtTime(0.0001, now);
    nodeGain.gain.exponentialRampToValueAtTime(gain, now + 0.02);
    nodeGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(nodeGain).connect(context.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function handleTogglePilotMode() {
    const nextMode = !isPilotMode;
    setIsPilotMode(nextMode);
    playPulse({ frequency: nextMode ? 286 : 196, duration: 0.22, gain: 0.05 });

    if (nextMode) {
      setEmail('pilot@infinitum.dev');
      setPassword('demo-access');
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    playPulse({ frequency: 220, duration: 0.45, gain: 0.08 });
    // If pilot mode is active, fast-start into the city in drone view
    if (isPilotMode && typeof onEnter === 'function') {
      onEnter({ fast: true, mode: 'student', camera: 'drone' });
      return;
    }

    onEnter();
  }

  function handleSocialLogin() {
    playPulse({ frequency: 330, duration: 0.16, gain: 0.05 });
  }

  function handleForgotPassword() {
    playPulse({ frequency: 180, duration: 0.2, gain: 0.045 });
  }

  return (
    <section className={`auth-screen ${isPilotMode ? 'is-pilot-mode' : ''}`} onPointerDown={ensureAudio} onKeyDown={ensureAudio}>
      <div className="auth-grid" />
      <div className="auth-orbit auth-orbit-1" />
      <div className="auth-orbit auth-orbit-2" />
      <div className="auth-orbit auth-orbit-3" />
      <div className="auth-lines auth-lines-left" />
      <div className="auth-lines auth-lines-right" />

      <div className="auth-shell">
        <header className="auth-header">
          <div className="auth-brand">
            <div className="auth-brand-mark" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <span className="auth-brand-word">aws<em>quest</em></span>
          </div>
          <button type="button" className={`auth-outline ${isPilotMode ? 'is-active' : ''}`} onClick={handleTogglePilotMode}>
            Pilot Mode
          </button>
        </header>

        <div className="auth-card">
          <div className="auth-chip">AWS Quest Access</div>
          <h1>AWS QUEST PORTAL</h1>
          <p className="auth-subtitle">
            Sign in to the AWS Quest control deck and launch your portfolio mission.
          </p>

          <div className="auth-status-strip">
            <span>{isPilotMode ? 'Pilot mode active' : 'Pilot mode ready'}</span>
            <span>{isPilotMode ? 'Demo credentials loaded' : 'Click Pilot Mode for quick access'}</span>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label>
              Email
              <input
                type="email"
                name="email"
                placeholder="pilot@domain.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                name="password"
                placeholder="Enter secure key"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>

            <div className="auth-row auth-row-single">
              <button type="button" className="auth-link" onClick={handleForgotPassword}>Forgot password?</button>
            </div>

            <button type="submit" className="auth-primary">
              Launch AWS Quest
            </button>
          </form>

          <div className="auth-divider">or continue with</div>

          <div className="auth-socials">
            <button type="button" className="auth-social auth-google" onClick={handleSocialLogin}>Google Login</button>
            <button type="button" className="auth-social auth-github" onClick={handleSocialLogin}>GitHub Login</button>
          </div>
        </div>
      </div>
    </section>
  );
}