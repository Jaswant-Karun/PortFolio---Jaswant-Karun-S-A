import { questLog, stats } from '../data/portfolio';

export default function Hud({ activeQuest, onSelectQuest, onResetView, heroName }) {
  return (
    <div className="hud">
      <header className="hud-topbar">
        <div>
          <div className="hud-kicker">Player Profile</div>
          <h2>{heroName}</h2>
          <div className="hud-subtitle">Generative AI Practitioner · Cloud Explorer</div>
        </div>
        <button type="button" className="ghost-button" onClick={onResetView}>
          Recenter Map
        </button>
      </header>

      <aside className="hud-panel quest-panel">
        <div className="panel-title">Quest Log</div>
        <div className="quest-list">
          {questLog.map((quest) => (
            <button
              key={quest.id}
              type="button"
              className={`quest-entry ${activeQuest?.id === quest.id ? 'is-active' : ''}`}
              onClick={() => onSelectQuest(quest)}
            >
              <span className="quest-entry-tag">{quest.tag}</span>
              <strong>{quest.title}</strong>
              <span>{quest.summary}</span>
            </button>
          ))}
        </div>
      </aside>

      <aside className="hud-panel stats-panel">
        <div className="panel-title">Dashboard</div>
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