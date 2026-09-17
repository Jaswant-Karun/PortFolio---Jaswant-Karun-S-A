import React, { createContext, useContext, useMemo, useState } from 'react';
import { questLog as initialQuests } from '../data/portfolio';

const QuestContext = createContext(null);

export function QuestProvider({ children }) {
  const [quests, setQuests] = useState(() => initialQuests.map((q) => ({ ...q, completed: false })));
  const [xp, setXp] = useState(0);

  function complete(id) {
    setQuests((prev) => prev.map((q) => (q.id === id ? { ...q, completed: true } : q)));
    setXp((prev) => prev + 25);
  }

  function awardXp(amount = 0) {
    setXp((prev) => Math.max(0, prev + amount));
  }

  function isCompleted(id) {
    return quests.find((q) => q.id === id)?.completed ?? false;
  }

  function getAll() {
    return quests;
  }

  const completedCount = quests.filter((quest) => quest.completed).length;
  const level = Math.floor(xp / 50) + 1;
  const achievements = useMemo(() => {
    const earned = [];

    if (completedCount >= 1) {
      earned.push({ id: 'first-quest', title: 'First Quest', detail: 'Complete your first portfolio mission.' });
    }

    if (completedCount >= 3) {
      earned.push({ id: 'mission-runner', title: 'Mission Runner', detail: 'Complete three portfolio missions.' });
    }

    if (xp >= 50) {
      earned.push({ id: 'first-contact', title: 'First Contact', detail: 'Earn 50 XP through exploration.' });
    }

    if (level >= 3) {
      earned.push({ id: 'architect-core', title: 'Architect Core', detail: 'Reach level 3 in the portfolio world.' });
    }

    return earned;
  }, [completedCount, level, xp]);

  return (
    <QuestContext.Provider value={{ quests, complete, awardXp, isCompleted, getAll, xp, level, achievements, completedCount }}>
      {children}
    </QuestContext.Provider>
  );
}

export function useQuest() {
  const ctx = useContext(QuestContext);
  if (!ctx) throw new Error('useQuest must be used inside QuestProvider');
  return ctx;
}

export default QuestProvider;
