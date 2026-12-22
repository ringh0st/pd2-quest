// Daily quests: three small goals, the same all day, chosen from a pool by date.
import { seeded } from './random.js';

export const QUEST_POOL = [
  { id: 'answer10', text: 'Answer 10 questions', icon: 'pen', stat: 'answered', goal: 10 },
  { id: 'answer20', text: 'Answer 20 questions', icon: 'checklist', stat: 'answered', goal: 20 },
  { id: 'right8', text: 'Get 8 answers right', icon: 'ok', stat: 'right', goal: 8 },
  { id: 'combo5', text: 'Hit a 5× combo', icon: 'flame', stat: 'bestCombo', goal: 5 },
  { id: 'lesson1', text: 'Finish a lesson (new or replay)', icon: 'book', stat: 'lessons', goal: 1 },
  { id: 'lesson2', text: 'Finish 2 lessons', icon: 'library', stat: 'lessons', goal: 2 },
  { id: 'cards8', text: 'Review 8 flashcards', icon: 'cards', stat: 'cards', goal: 8 },
  { id: 'stars3', text: 'Collect 3 stars (replays count)', icon: 'star', stat: 'stars', goal: 3 },
  { id: 'bolt', text: 'Play the Daily Bolt', icon: 'bolt', stat: 'bolt', goal: 1 },
];

export function questsFor(dayKey) {
  const rand = seeded('quests-' + dayKey);
  const pool = [...QUEST_POOL];
  const picked = [];
  const usedStats = new Set();
  while (picked.length < 3 && pool.length) {
    const q = pool.splice(Math.floor(rand() * pool.length), 1)[0];
    if (usedStats.has(q.stat)) continue;
    usedStats.add(q.stat);
    picked.push(q);
  }
  return picked;
}

export function emptyDayStats() {
  return { answered: 0, right: 0, bestCombo: 0, lessons: 0, cards: 0, stars: 0, bolt: 0 };
}

export function questProgress(quest, stats) {
  return Math.min(quest.goal, stats[quest.stat] ?? 0);
}

export function isQuestDone(quest, stats) {
  return questProgress(quest, stats) >= quest.goal;
}

/** Quests finished today but not claimed yet (the map's "Reward" tile shows while there are any). */
export function questsToClaim(day, today) {
  if (day?.key !== today) return [];
  return questsFor(today).filter((q) => isQuestDone(q, day.stats) && !day.claimed.includes(q.id));
}
