import { useMemo, useState } from 'react';
import LoginScreen from './components/LoginScreen';
import Hud from './components/Hud';
import InfoPanel from './components/InfoPanel';
import WorldScene from './components/WorldScene';
import { districts, questLog } from './data/portfolio';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeQuestId, setActiveQuestId] = useState('about');
  const [selectedQuest, setSelectedQuest] = useState(questLog[0]);
  const [heroName] = useState('Jaswant Karun');

  const activeQuest = useMemo(
    () => questLog.find((quest) => quest.id === activeQuestId) ?? questLog[0],
    [activeQuestId],
  );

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

  if (!isLoggedIn) {
    return <LoginScreen onEnter={() => setIsLoggedIn(true)} />;
  }

  return (
    <div className="app-shell">
      <div className="sky-glow sky-glow-left" />
      <div className="sky-glow sky-glow-right" />
      <WorldScene onSelectDistrict={handleSelectDistrict} />
      <div className="overlay">
        <Hud activeQuest={activeQuest} onSelectQuest={handleSelectQuest} onResetView={resetView} heroName={heroName} />
        <InfoPanel quest={selectedQuest} onClose={() => setSelectedQuest(null)} />
        <div className="mobile-hint">Tap a quest node to open its portfolio entry.</div>
      </div>
    </div>
  );
}