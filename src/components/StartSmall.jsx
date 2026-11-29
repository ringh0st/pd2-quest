// The day's first nudge on Home: start small. Shown until you earn your first XP today, with a tiny first step that
// fits where you are: a first lesson for someone new, a 3-question warm-up for everyone else, and a kind welcome after
// a break. Small starts beat big plans (and often turn into more), which matters most for ADHD brains.
import { motion } from 'motion/react';
import { Icon } from './icons/Icon.jsx';
import { sfx } from '../audio/sfx.js';

export function StartSmall({ s, away, firstStep, motionProps }) {
  const brandNew = s.xp === 0 && Object.keys(s.lessons ?? {}).length === 0;
  const card = brandNew
    ? { icon: 'sparkles', title: 'Start small', text: 'One short lesson takes about 3 minutes. That counts as a real day of studying.', href: `#${firstStep}`, cta: 'Start a 3-minute lesson' }
    : away >= 2
      ? { icon: 'hand', title: 'Welcome back!', text: `Everything you learned is still here${s.streak.best ? `, and your best streak (${s.streak.best} days) is saved` : ''}. A tiny warm-up starts a fresh streak today.`, href: '#/sprint?mode=review&n=3', cta: 'Start a 3-question warm-up' }
      : { icon: 'hand', title: 'Start small today', text: 'Three questions are enough to keep your streak going. If you feel like more after that, great. If not, you still studied today.', href: '#/sprint?mode=review&n=3', cta: 'Start a 3-question warm-up' };
  return (
    <motion.section className="card stack-s comeback" {...motionProps} aria-labelledby="start-small-title">
      <strong id="start-small-title" className="ic-label"><span className="ic-tile sm gold" aria-hidden="true"><Icon name={card.icon} /></span>{card.title}</strong>
      <p className="small">{card.text}</p>
      <a className="btn block" href={card.href} onClick={() => sfx.tap()}><Icon name="play" fill /> {card.cta}</a>
    </motion.section>
  );
}
