// "Try it" cards: one small hands-on task per lesson, for learners who learn by doing. Either a bit of code to run
// in a practice org (Anonymous Apex or SOQL), or a place in Setup to go and look at. Always optional: skipping costs
// nothing, and doing it pays a little XP once. Pure: no React, no DOM.

/** XP for doing a task (once per task). */
export const TRY_XP = 5;

/** Word limits: the visible steps and "you should see" together, and each extra (hint, "no org", why). */
export const TRY_WORDS = 95;
export const TRY_EXTRA_WORDS = 50;

export const isTryCard = (card) => card?.type === 'try';

/** The key a done task is remembered by. */
export const tryKey = (lessonId, cardIndex) => `${lessonId}:${cardIndex}`;

const words = (t) => (typeof t === 'string' && t.trim() ? t.trim().split(/\s+/).length : 0);

/** What is wrong with a try card, as short messages (empty when it is fine). Used by the content checker. */
export function tryProblems(card) {
  const out = [];
  if (!card.title || words(card.title) > 7) out.push('needs a short title (max 7 words)');
  if (!['code', 'setup'].includes(card.mode)) out.push('mode must be code or setup');
  if (!(Number.isInteger(card.minutes) && card.minutes >= 1 && card.minutes <= 10)) out.push('minutes 1–10');
  if (!(Array.isArray(card.steps) && card.steps.length >= 1 && card.steps.length <= 4 && card.steps.every((s) => typeof s === 'string' && s.trim()))) out.push('1–4 steps');
  if (card.mode === 'code' && !(card.code && card.lang)) out.push('a code task needs code and lang');
  if (card.mode === 'setup' && !(Array.isArray(card.path) && card.path.length >= 2 && card.path.length <= 5)) out.push('a setup task needs a path of 2–5 places');
  if (!card.see) out.push('needs "see": what the learner should find');
  if (!card.show) out.push('needs "show": what they would see, for learners with no org');
  const main = words([...(card.steps ?? []), card.see].join(' '));
  if (main > TRY_WORDS) out.push(`steps and see are ${main} words (max ${TRY_WORDS})`);
  for (const k of ['hint', 'show', 'why']) if (words(card[k]) > TRY_EXTRA_WORDS) out.push(`${k} is ${words(card[k])} words (max ${TRY_EXTRA_WORDS})`);
  const c = card.check;
  if (!(c && c.q && Array.isArray(c.options) && c.options.length >= 2 && c.options.length <= 4 && Number.isInteger(c.answer) && c.answer >= 0 && c.answer < c.options.length)) out.push('needs a check: q, 2–4 options and the answer index');
  return out;
}
