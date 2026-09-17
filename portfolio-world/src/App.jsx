import { useEffect, useMemo, useRef, useState } from 'react';
import LoginScreen from './components/LoginScreen';
import Hud from './components/Hud';
import InfoPanel from './components/InfoPanel';
import WorldSceneIslands from './components/WorldSceneIslands';
import LoadingScreen from './ui/LoadingScreen';
import LandingScreen from './components/LandingScreen';
import { districts, questLog, landmarks } from './data/portfolio';
import { QuestProvider } from './core/QuestManager';
import MinimapIslands from './components/MinimapIslands';
import CharacterCustomizer from './components/CharacterCustomizer';
import DialogBox from './ui/DialogBox';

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
  const [discovered, setDiscovered] = useState([]);
  const [hintRevealed, setHintRevealed] = useState(false);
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

  function handleDiscover(id) {
    setDiscovered((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setHintRevealed(false);
    const landmark = landmarks.find((item) => item.id === id);
    if (landmark) {
      setSelectedQuest({ id: landmark.id, title: landmark.title, tag: 'Discovered', detail: landmark.hint });
    }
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
            setSelectedQuest(questLog.find((q) => q.id === 'projects') ?? questLog[0]);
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
      setSelectedQuest(questLog.find((quest) => quest.id === 'projects') ?? questLog[0]);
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
          <div className="professional-card">
            <div className="professional-tag">MY PortFolio · Professional</div>
            <h1>Professional portfolio view</h1>
            <p>
              This mode stays clean on purpose for companies and hiring teams. Switch to
              Start Game to explore the full portfolio city world.
            </p>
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
              onHint={handleRevealHint}
              hintRevealed={hintRevealed}
            />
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