import { useEffect, useMemo, useRef, useState } from 'react';
import LoginScreen from './components/LoginScreen';
import Hud from './components/Hud';
import InfoPanel from './components/InfoPanel';
import WorldSceneIslands from './components/WorldSceneIslands';
import LoadingScreen from './ui/LoadingScreen';
import LandingScreen from './components/LandingScreen';
import { districts, questLog, landmarks, resume, projects, skills, stats, achievements, leadership, certifications } from './data/portfolio';
import { QuestProvider, useQuest } from './core/QuestManager';
import MinimapIslands from './components/MinimapIslands';
import CharacterCustomizer from './components/CharacterCustomizer';
import DialogBox from './ui/DialogBox';

const DISCOVERED_KEY = 'pf_discovered_landmarks';

function loadDiscovered() {
  try {
    const raw = window.localStorage.getItem(DISCOVERED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((id) => landmarks.some((l) => l.id === id)) : [];
  } catch {
    return [];
  }
}

// Small celebratory chime via WebAudio (no assets needed).
function playChime() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t0 = ctx.currentTime + i * 0.12;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.22, t0 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.5);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.55);
    });
    window.setTimeout(() => ctx.close().catch(() => {}), 1600);
  } catch {
    // audio unavailable - ignore
  }
}

// Bridge so App (which renders QuestProvider) can award XP through the context.
function QuestBridge({ awardXpRef }) {
  const { awardXp } = useQuest();
  useEffect(() => {
    awardXpRef.current = awardXp;
  }, [awardXp, awardXpRef]);
  return null;
}

const DEFAULT_GAME_SETTINGS = {
  fpsCap: true,
  petFootprints: false,
  vehicleAutoEquip: false,
  language: 'English',
  highContrast: false,
  cameraShake: true,
};

function loadGameSettings() {
  try {
    const raw = window.localStorage.getItem('cloudquest.settings');
    if (!raw) return DEFAULT_GAME_SETTINGS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_GAME_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_GAME_SETTINGS;
  }
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isBooting, setIsBooting] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [entryMode, setEntryMode] = useState(null);
  const [cameraMode, setCameraMode] = useState('close');
  const [activeQuestId, setActiveQuestId] = useState('about');
  const [selectedQuest, setSelectedQuest] = useState(questLog[0]);
  const [heroName] = useState('Jaswant Karun');
  const [playerPos, setPlayerPos] = useState({ x: 0, z: 60 });
  const [discovered, setDiscovered] = useState(loadDiscovered);
  const [hintRevealed, setHintRevealed] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const awardXpRef = useRef(null);
  const welcomedRef = useRef(false);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [avatarCustomization, setAvatarCustomization] = useState({ color: '#ffb04a', shirt: '#1f6fb9', scale: 1 });
  const [playerMounted, setPlayerMounted] = useState(false);
  const [dialogue, setDialogue] = useState(null);
  const [gameSettings, setGameSettings] = useState(loadGameSettings);
  const bootOptions = useRef({});
  const [bootDuration, setBootDuration] = useState(2600);
  const [fastEntryActive, setFastEntryActive] = useState(false);

  const activeQuest = useMemo(
    () => questLog.find((quest) => quest.id === activeQuestId) ?? questLog[0],
    [activeQuestId],
  );

  const currentTarget = useMemo(
    () => landmarks.find((landmark) => !discovered.includes(landmark.id)) ?? null,
    [discovered],
  );

  function showToast(title, message) {
    setToast({ title, message, id: Date.now() });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 9000);
  }

  // Persist quest progress across sessions.
  useEffect(() => {
    try {
      window.localStorage.setItem(DISCOVERED_KEY, JSON.stringify(discovered));
    } catch {
      // storage unavailable - ignore
    }
  }, [discovered]);

  // Greet the player with the first objective when the world loads.
  useEffect(() => {
    if (entryMode !== 'student' || !isReady || welcomedRef.current) return;
    welcomedRef.current = true;
    const first = landmarks.find((l) => !discovered.includes(l.id));
    if (first) {
      showToast(
        `🎯 Objective ${discovered.length + 1} of ${landmarks.length}: ${first.title}`,
        `${first.hint} Follow the pulsing beacon - other towers stay locked until this one is found.`,
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entryMode, isReady]);

  function handleDiscover(id) {
    if (discovered.includes(id)) return;
    const next = [...discovered, id];
    setDiscovered(next);
    setHintRevealed(false);
    const landmark = landmarks.find((item) => item.id === id);
    if (landmark) {
      setSelectedQuest({ id: landmark.id, title: landmark.title, tag: 'Discovered', detail: landmark.hint });
    }
    if (awardXpRef.current) awardXpRef.current(100);
    playChime();
    const following = landmarks.find((item) => !next.includes(item.id));
    if (landmark && following) {
      showToast(
        `🎉 ${landmark.title} discovered!  (+100 XP)`,
        `Next objective ${next.length + 1} of ${landmarks.length}: find ${following.title}. ${following.hint}`,
      );
    } else if (landmark) {
      showToast(
        '🏆 Archipelago fully explored!',
        `All ${landmarks.length} portfolio landmarks discovered. Every building is unlocked - sail around and revisit any of them.`,
      );
    }
  }

  function handleResetProgress() {
    setDiscovered([]);
    setHintRevealed(false);
    try {
      window.localStorage.removeItem(DISCOVERED_KEY);
    } catch {
      // ignore
    }
    const first = landmarks[0];
    showToast('🔄 Progress reset', `Objective 1 of ${landmarks.length}: find ${first.title}. ${first.hint}`);
  }

  function handleRevealHint() {
    setHintRevealed(true);
  }

  function handleSelectQuest(quest) {
    setActiveQuestId(quest.id);
    setSelectedQuest(quest);
  }

  function handleSelectDistrict(name) {
    const district = districts.find((item) => item.name === name);
    const quest = questLog.find((item) => item.id === district?.questId);
    if (quest) {
      handleSelectQuest(quest);
      return;
    }
    setSelectedQuest(activeQuest);
  }

  function resetView() {
    setActiveQuestId('about');
    setSelectedQuest(questLog[0]);
  }

  useEffect(() => {
    window.localStorage.setItem('cloudquest.settings', JSON.stringify(gameSettings));
    document.body.classList.toggle('app-high-contrast', Boolean(gameSettings.highContrast));

    return () => {
      document.body.classList.remove('app-high-contrast');
    };
  }, [gameSettings]);

  useEffect(() => {
    if (!isBooting) {
      return undefined;
    }

    setLoadingProgress(8);
    const start = Date.now();
    const duration = bootDuration;
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - start;
      const progress = Math.min(100, 8 + (elapsed / duration) * 92);
      setLoadingProgress(progress);

      if (progress >= 100) {
        window.clearInterval(timer);
        setIsBooting(false);
        setIsLoggedIn(true);
        setIsReady(true);

        // Apply any pending boot options (fast entry / camera mode / initial mode)
        const opts = bootOptions.current || {};
        if (opts.mode) {
          setEntryMode(opts.mode);
          if (opts.mode === 'student') {
            setActiveQuestId('projects');
            // keep the world clean so the first objective toast is visible
            setSelectedQuest(null);
          } else {
            setActiveQuestId('about');
            setSelectedQuest(questLog[0]);
          }
        }

        if (opts.camera) {
          setCameraMode(opts.camera);
        }

        // reset boot options/duration after applying
        bootOptions.current = {};
        setBootDuration(2600);
        // Note: Keep fastEntryActive true so progressive detail timer can upgrade it
      }
    }, 90);

    return () => window.clearInterval(timer);
  }, [isBooting, bootDuration]);

  // Progressive detail upgrade: if fastEntryActive, after 3.5s upgrade to full detail
  useEffect(() => {
    if (!fastEntryActive || !isReady || !entryMode) {
      return undefined;
    }

    const detailTimer = window.setTimeout(() => {
      setFastEntryActive(false);
    }, 3500);

    return () => window.clearTimeout(detailTimer);
  }, [fastEntryActive, isReady, entryMode]);

  function handleEnterWorld(options = {}) {
    // options: { fast: boolean, mode: 'student'|'professional', camera: 'drone'|'player'|... }
    bootOptions.current = options || {};
    setBootDuration(options.fast ? 600 : 2600);
    setFastEntryActive(Boolean(options.fast));
    setIsBooting(true);
  }

  function handleChooseMode(mode) {
    setEntryMode(mode);
    setPlayerMounted(Boolean(gameSettings.vehicleAutoEquip));
    setCameraMode(mode === 'student' ? 'player' : 'close');
    if (mode === 'student') {
      setActiveQuestId('projects');
      // keep the world clean so the first objective toast is visible
      setSelectedQuest(null);
      return;
    }

    setActiveQuestId('about');
    setSelectedQuest(questLog[0]);
  }

  function handleResetJourney() {
    setEntryMode(null);
    setCameraMode('close');
    setActiveQuestId('about');
    setSelectedQuest(questLog[0]);
  }

  function handleCameraModeChange(nextMode) {
    setCameraMode(nextMode);
  }

  const loadingStage =
    loadingProgress < 30
      ? 'Initializing Engine'
      : loadingProgress < 65
        ? 'Loading Scene Data'
        : loadingProgress < 90
          ? 'Calibrating Mission Grid'
          : 'Launching Portfolio';

  return (
    <QuestProvider>
      <QuestBridge awardXpRef={awardXpRef} />
      {!isLoggedIn ? (
        isBooting ? (
          <LoadingScreen progress={loadingProgress} stage={loadingStage} />
        ) : (
          <LoginScreen onEnter={handleEnterWorld} />
        )
      ) : isReady && !entryMode ? (
        <LandingScreen onChooseMode={handleChooseMode} settings={gameSettings} onSettingsChange={setGameSettings} />
      ) : isReady && entryMode === 'professional' ? (
        <section className="professional-shell">
          <div className="professional-resume">
            <header className="pr-header">
              <div className="professional-tag">MY PORTFOLIO · PROFESSIONAL</div>
              <h1>{resume.name}</h1>
              <p className="pr-title">{resume.title}</p>
              <p className="pr-contact">
                {resume.location} · {resume.contact.Email} · {resume.contact.Phone}
              </p>
              <div className="pr-links">
                {['LinkedIn', 'GitHub', 'LeetCode', 'HackerRank', 'CodeChef', 'Kaggle', 'Medium'].map((link) => (
                  <a
                    key={link}
                    className="pr-chip"
                    href={resume.contact[link]}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {link}
                  </a>
                ))}
              </div>
            </header>

            <section className="pr-block">
              <h2>Executive Summary</h2>
              <p>{resume.summary}</p>
            </section>

            <div className="pr-stats">
              {stats.map((stat) => (
                <div key={stat.label} className="pr-stat">
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>

            <div className="pr-columns">
              <div className="pr-col">
                <section className="pr-block">
                  <h2>Professional Experience</h2>
                  {resume.sections.find((s) => s.id === 'experience')?.items.map((job) => (
                    <article key={`${job.role}-${job.start}`} className="pr-item">
                      <h3>{job.role} · {job.company}</h3>
                      <div className="pr-dates">{job.start} - {job.end}</div>
                      <ul>
                        {job.bullets.map((bullet, i) => (
                          <li key={i}>{bullet}</li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </section>

                <section className="pr-block">
                  <h2>Technical Projects</h2>
                  {projects.map((project) => (
                    <article key={project.id} className="pr-item">
                      <h3>{project.title}</h3>
                      <div className="pr-tags">
                        {project.tags.map((tag) => (
                          <span key={tag} className="pr-chip small">{tag}</span>
                        ))}
                      </div>
                      <p>{project.description}</p>
                    </article>
                  ))}
                </section>

                <section className="pr-block">
                  <h2>Leadership & Responsibilities</h2>
                  {leadership.map((item) => (
                    <article key={item.title} className="pr-item">
                      <h3>{item.title}</h3>
                      <p>{item.detail}</p>
                    </article>
                  ))}
                </section>
              </div>

              <div className="pr-col">
                <section className="pr-block">
                  <h2>Education</h2>
                  {resume.sections.find((s) => s.id === 'education')?.items.map((edu) => (
                    <article key={edu.school} className="pr-item">
                      <h3>{edu.school}</h3>
                      <div className="pr-dates">{edu.year}</div>
                      <p>{edu.degree}</p>
                    </article>
                  ))}
                </section>

                <section className="pr-block">
                  <h2>Technical Skills</h2>
                  {skills.map((skill) => (
                    <article key={skill.name} className="pr-item">
                      <h3>{skill.name}</h3>
                      <p>{skill.level}</p>
                    </article>
                  ))}
                </section>

                <section className="pr-block">
                  <h2>Certifications</h2>
                  {certifications.map((cert) => (
                    <article key={cert.title} className="pr-item">
                      <h3>{cert.title}</h3>
                      <div className="pr-dates">{cert.detail}</div>
                    </article>
                  ))}
                </section>

                <section className="pr-block">
                  <h2>Achievements</h2>
                  {achievements.map((item) => (
                    <article key={item.title} className="pr-item">
                      <h3>{item.title}</h3>
                      <div className="pr-dates">{item.detail}</div>
                    </article>
                  ))}
                </section>
              </div>
            </div>

            <div className="professional-actions">
              <button type="button" className="landing-primary" onClick={() => handleChooseMode('student')}>
                Start Game
              </button>
              <button type="button" className="landing-secondary" onClick={handleResetJourney}>
                Back
              </button>
            </div>
          </div>
        </section>
      ) : (
        <div className={`app-shell app-shell--${entryMode || 'professional'}`}>
          <div className="sky-glow sky-glow-left" />
          <div className="sky-glow sky-glow-right" />
          <WorldSceneIslands
            onPlayerMove={(pos) => setPlayerPos({ x: pos.x, z: pos.z })}
            discovered={discovered}
            onDiscover={handleDiscover}
            currentTargetId={currentTarget?.id}
            cameraMode={cameraMode}
            onSetCameraMode={handleCameraModeChange}
            mounted={playerMounted}
          />
          <div className="overlay">
            <div className="postprocess">
              <div className="vignette" />
              <div className="color-wash" />
              <div className="grain" />
            </div>
            <Hud
              activeQuest={activeQuest}
              onSelectQuest={handleSelectQuest}
              onResetView={handleResetJourney}
              heroName={heroName}
              modeLabel={entryMode === 'student' ? 'Start Game' : 'Professional Portfolio'}
              cameraMode={cameraMode}
              onSetCameraMode={handleCameraModeChange}
              onOpenCustomizer={() => setShowCustomizer(true)}
              onToggleVehicle={() => setPlayerMounted((v) => !v)}
              isMounted={playerMounted}
              discovered={discovered}
              currentHint={currentTarget?.hint}
              currentTitle={currentTarget?.title}
              currentNumber={discovered.length + 1}
              totalLandmarks={landmarks.length}
              onHint={handleRevealHint}
              hintRevealed={hintRevealed}
              onResetProgress={handleResetProgress}
            />
            {toast && (
              <div className="quest-toast" key={toast.id} role="status">
                <div className="quest-toast-title">{toast.title}</div>
                <div className="quest-toast-body">{toast.message}</div>
                <button type="button" className="quest-toast-close" aria-label="Dismiss" onClick={() => setToast(null)}>
                  ×
                </button>
              </div>
            )}
            {showCustomizer && (
              <CharacterCustomizer
                settings={avatarCustomization}
                onChange={(s) => setAvatarCustomization(s)}
                onClose={() => setShowCustomizer(false)}
              />
            )}
            {dialogue && <DialogBox speaker={dialogue.speaker} message={dialogue.message} detail={dialogue.detail} onClose={() => setDialogue(null)} />}
            <InfoPanel quest={selectedQuest} onClose={() => setSelectedQuest(null)} />
             <MinimapIslands
               playerPos={playerPos}
               districts={districts}
               discovered={discovered}
               hintTargetId={currentTarget?.id}
               hintRevealed={hintRevealed}
             />
            <div className="mobile-hint">
              {entryMode === 'student'
                ? 'Tap a quest node to explore the game portfolio.'
                : 'Tap a quest node to review company-focused portfolio details.'}
            </div>
          </div>
        </div>
      )}
    </QuestProvider>
  );
}