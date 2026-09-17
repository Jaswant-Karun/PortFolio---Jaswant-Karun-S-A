import { questLog, stats, landmarks } from '../data/portfolio';
import { useQuest } from '../core/QuestManager';
import { useState, useEffect } from 'react';

const VIEW_MODES = [
  { id: 'close', label: 'Close View' },
  { id: 'player', label: 'Player View' },
  { id: 'drone', label: 'Drone View' },
  { id: 'airplane', label: 'Airplane View' },
];

export default function Hud({ activeQuest, onSelectQuest, onResetView, heroName, modeLabel, cameraMode, onSetCameraMode, onOpenCustomizer, onToggleVehicle, isMounted, discovered = [], currentHint, currentTitle, currentNumber, totalLandmarks = 8, onHint, hintRevealed, onResetProgress }) {
  const { isCompleted, xp, level, achievements, completedCount, getAll } = useQuest();
  const [showControls, setShowControls] = useState(false);
  const [showControlsTooltip, setShowControlsTooltip] = useState(false);

  useEffect(() => {
    try {
      const shown = window.localStorage.getItem('pf_controls_tooltip_shown');
      if (!shown) setShowControlsTooltip(true);
    } catch {
      setShowControlsTooltip(true);
    }
  }, []);

  const visited = getAll().filter((q) => q.completed).map((q) => q.title);

  return (
    <div className="hud">
      <header className="hud-topbar hud-top-left">
        <div>
          <div className="hud-kicker">{heroName}</div>
          <h2 style={{ margin: 0 }}>Level {level}</h2>
          <div className="hud-subtitle">{modeLabel} · XP {xp}</div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'flex-end' }}>
          <button type="button" className="ghost-button" onClick={onOpenCustomizer} title="Customize">
            Customize
          </button>
          <button type="button" className="ghost-button" onClick={onToggleVehicle} title="Ride a boat across the islands">
            {isMounted ? 'Leave Boat' : 'Ride Boat'}
          </button>
          <button type="button" className="ghost-button" onClick={onResetView}>
            Recenter
          </button>
        </div>
      </header>

      <div className="view-mode-strip" aria-label="Camera view modes">
        {VIEW_MODES.map((mode) => (
          <button
            key={mode.id}
            type="button"
            className={`view-mode-button ${cameraMode === mode.id ? 'is-active' : ''}`}
            onClick={() => onSetCameraMode?.(mode.id)}
          >
            {mode.label}
          </button>
        ))}
      </div>

      {/* small controls toggle button to keep world visible */}
      <button
        className="controls-toggle-button"
        type="button"
        aria-label="Open controls"
        onClick={() => {
          setShowControls((v) => !v);
          setShowControlsTooltip(false);
          try { window.localStorage.setItem('pf_controls_tooltip_shown', '1'); } catch {}
        }}
      >
        ☰
      </button>

      {showControlsTooltip && (
        <div className="controls-tooltip" role="dialog" aria-label="controls hint">
          <div className="controls-tooltip-title">Controls</div>
          <div className="controls-tooltip-body">Open controls to see movement and camera hints. You can also press <strong>W/A/S/D</strong> or use two-finger pinch to zoom.</div>
          <div style={{ textAlign: 'right', marginTop: 8 }}>
            <button className="ghost-button" onClick={() => { setShowControlsTooltip(false); try { window.localStorage.setItem('pf_controls_tooltip_shown', '1'); } catch {} }}>Got it</button>
          </div>
        </div>
      )}

      {showControls && (
        <aside className="hud-panel controls-panel">
          <div className="panel-title">Controls</div>
          <ul className="controls-list">
            <li>W/A/S/D: Move · Shift: Sprint</li>
            <li>Drag: Look around (360°) · Wheel: Zoom</li>
            <li>V: Cycle Close / Player / Drone / Airplane view</li>
            <li>Space: Jump</li>
            <li>Ride Boat: sail between islands (fast on water)</li>
          </ul>
          <div className="controls-views">
            {VIEW_MODES.map((mode) => (
              <button key={mode.id} type="button" className={`ghost-button ${cameraMode === mode.id ? 'is-active' : ''}`} onClick={() => onSetCameraMode?.(mode.id)}>
                {mode.label}
              </button>
            ))}
          </div>
          <div style={{ textAlign: 'right', marginTop: 8 }}>
            <button className="ghost-button" onClick={() => setShowControls(false)}>Close</button>
          </div>
        </aside>
      )}

      {/* visited panel removed from default UI to keep scene clear */}

      {/* Hidden-object quest objectives */}
      <aside className="hud-panel objectives-panel">
        <div className="panel-title">Hidden Portfolio Quest</div>
        <div className="objective-count">
          {discovered.length} / {landmarks.length} landmarks discovered
        </div>
        {currentTitle ? (
          <>
            <div className="objective-next">
              Objective {currentNumber} of {totalLandmarks}: {currentTitle}
            </div>
            <div className="objective-hint">{currentHint}</div>
            <div className="objective-actions">
              <button type="button" className="ghost-button" onClick={onHint}>
                {hintRevealed ? 'Hint shown on map' : 'Reveal on map'}
              </button>
              <button type="button" className="ghost-button subtle" onClick={onResetProgress} title="Reset all discovered landmarks">
                Reset
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="objective-next">All landmarks discovered. Well done! 🏆</div>
            <div className="objective-actions">
              <button type="button" className="ghost-button subtle" onClick={onResetProgress} title="Play the quest again">
                Play again
              </button>
            </div>
          </>
        )}
      </aside>

      <aside className="hud-panel stats-panel">
        <div className="panel-title">Dashboard</div>
        <div className="stats-grid" style={{ marginBottom: '0.9rem' }}>
          <div className="stat-card">
            <span>Level</span>
            <strong>{level}</strong>
          </div>
          <div className="stat-card">
            <span>XP</span>
            <strong>{xp}</strong>
          </div>
          <div className="stat-card">
            <span>Completed</span>
            <strong>{completedCount}</strong>
          </div>
          <div className="stat-card">
            <span>Achievements</span>
            <strong>{achievements.length}</strong>
          </div>
        </div>
        <div className="stats-grid">
          {stats.map((stat) => (
            <div key={stat.label} className="stat-card">
              <span>{stat.label}</span>
              <strong>{stat.value}</strong>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}