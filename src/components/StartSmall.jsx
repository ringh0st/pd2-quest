// "Start small": a pop-up right after the opening screen, once a day until you've studied. It offers one tiny first
// step that fits where you are: a 3-minute first lesson for someone new, a 3-question warm-up on a normal day, and a
// kind welcome after a break. Small starts beat big plans (and often turn into more), which matters most with ADHD.
// Close it with ×, Escape or a tap outside; it then stays away until tomorrow.
import { useState } from 'react';
import { Sheet } from './Sheet.jsx';
import { Icon } from './icons/Icon.jsx';
import { useStore } from '../state/store.js';
import { dayKey, daysBetween } from '../engine/dates.js';
import { liveStreak } from '../engine/streak.js';
import { continueLevel, routeForLevel } from '../state/gameSelectors.js';
import { go } from '../hooks/useRoute.js';
import { sfx } from '../audio/sfx.js';

const SEEN_KEY = 'devquest.startSmall.day';
const seenToday = () => { try { return localStorage.getItem(SEEN_KEY) === dayKey(); } catch { return false; } };
const markSeen = () => { try { localStorage.setItem(SEEN_KEY, dayKey()); } catch { /* storage blocked */ } };

/** Days since the last study day when the streak has lapsed (a comeback), else 0. */
export function awayDays(s) {
  if (!s.streak.lastDay || liveStreak(s.streak) > 0) return 0;
  return Math.max(0, daysBetween(s.streak.lastDay, dayKey()));
}

function stepFor(s) {
  const brandNew = s.xp === 0 && Object.keys(s.lessons ?? {}).length === 0;
  if (brandNew) {
    const next = continueLevel(s.stars, s.unlockedWorlds);
    return { icon: 'sparkles', title: 'Start small', text: 'One short lesson takes about 3 minutes. That counts as a real day of studying.', to: next ? routeForLevel(next) : '/map', cta: 'Start a 3-minute lesson' };
  }
  if (awayDays(s) >= 2) {
    return { icon: 'hand', title: 'Welcome back!', text: `Everything you learned is still here${s.streak.best ? `, and your best streak (${s.streak.best} days) is saved` : ''}. A tiny warm-up starts a fresh streak today.`, to: '/sprint?mode=review&n=3', cta: 'Start a 3-question warm-up' };
  }
  return { icon: 'hand', title: 'Start small today', text: 'Three questions are enough to keep your streak going. If you feel like more after that, great. If not, you still studied today.', to: '/sprint?mode=review&n=3', cta: 'Start a 3-question warm-up' };
}

export function StartSmall() {
  const s = useStore();
  const studiedToday = s.today.day === dayKey() && s.today.xp > 0;
  // Decided once, when the opening screen closes: not again today once closed or used
  const [open, setOpen] = useState(() => !studiedToday && !seenToday());
  const [step] = useState(() => stepFor(s));
  const close = () => { markSeen(); setOpen(false); };
  const start = () => { sfx.tap(); markSeen(); setOpen(false); go(step.to); };

  return (
    <Sheet open={open} onClose={close} labelledBy="start-small-title">
      <div className="spread">
        <h2 id="start-small-title" className="pq-head"><span className="pq-tile s" data-tone="gold"><Icon name={step.icon} /></span><span>{step.title}</span></h2>
        <button type="button" className="icon-btn" onClick={close} aria-label="Close"><Icon name="close" /></button>
      </div>
      <p>{step.text}</p>
      <button type="button" className="btn primary block" onClick={start} data-autofocus><Icon name="play" fill /> {step.cta}</button>
      <button type="button" className="btn block" onClick={close}>Not now</button>
    </Sheet>
  );
}
