// How well each lesson is known, from the questions answered on it. Reading a lesson is coverage, not proof:
// strength only grows from answers. Pure (no React, no DOM), so the rules below are tested in tests/strength.test.mjs.
//
// Each answer gets a weight: where it came from (a mock counts most), whether it repeats a question already answered
// (recognising a question isn't knowing the topic), how recent it is, and whether the learner said it was a guess.
// Strength = weighted accuracy, corrected for guessing on 4 options, then capped by how many different questions
// back it up, so one lucky answer can never make a lesson look strong.

const DAY = 864e5;

/** Where an answer came from: m = mock exam, p = practice (sprints, boss levels, test-outs), c = lesson check, w = warm-up. */
export const SOURCE_WEIGHT = { m: 1, p: 0.7, c: 0.4, w: 0.2 };
const REPEAT = 0.25, REPEAT_SAME_DAY = 0.1, GUESS = 0.5;
const FRESH_DAYS = 7, HALF_LIFE_DAYS = 45;
const CHANCE = 0.25;
const RECENT_MISS_DAYS = 14, DUE_DAYS = 30;
const STRONG = 75, STRONG_DISTINCT = 3;

/** The most a lesson can show with n different questions behind it. */
export function evidenceCap(n) {
  return n <= 0 ? 0 : n === 1 ? 40 : n === 2 ? 60 : n === 3 ? 85 : n === 4 ? 92 : 100;
}

export function recencyWeight(at, now) {
  const days = (now - at) / DAY;
  return days <= FRESH_DAYS ? 1 : 0.5 ** ((days - FRESH_DAYS) / HALF_LIFE_DAYS);
}

/**
 * Every answer as one list, oldest first: [questionId, right 1|0, source, at, guess 1|0].
 * Mocks come from the saved exams (their per-question rows), everything else from the answer log.
 */
export function allAnswers(log = [], exams = []) {
  const mocks = exams.flatMap((e) => (e.qs ?? []).filter(([, r]) => r >= 0).map(([id, r]) => [id, r, 'm', e.at, 0]));
  return [...log, ...mocks].sort((a, b) => a[3] - b[3]);
}

/** One lesson's strength from its answers (already filtered to that lesson, oldest first). */
export function lessonStrength(answers, { done = false, now = Date.now() } = {}) {
  let sum = 0, rightSum = 0, lastMiss = null, last = null, mockRight = 0, mockTotal = 0;
  const lastSeen = new Map(), rightIds = new Set(), ids = new Set();
  for (const [id, ok, src, at, guess] of answers) {
    const prev = lastSeen.get(id);
    const repeat = prev == null ? 1 : at - prev < DAY ? REPEAT_SAME_DAY : REPEAT;
    lastSeen.set(id, at);
    const w = (SOURCE_WEIGHT[src] ?? 0.5) * repeat * recencyWeight(at, now) * (guess ? GUESS : 1);
    sum += w; rightSum += w * ok;
    ids.add(id);
    if (ok) rightIds.add(id); else lastMiss = at;
    if (src === 'm') { mockTotal++; mockRight += ok; }
    last = at;
  }
  const accuracy = sum ? rightSum / sum : 0;
  const corrected = Math.min(1, Math.max(0, (accuracy - CHANCE) / (1 - CHANCE)));
  const percent = Math.round(Math.min(100 * corrected, evidenceCap(ids.size)));
  const recentMiss = lastMiss != null && now - lastMiss < RECENT_MISS_DAYS * DAY;
  const stale = last != null && now - last > DUE_DAYS * DAY;
  const proven = percent >= STRONG && rightIds.size >= STRONG_DISTINCT;

  let band;
  if (!answers.length) band = done ? 'covered' : 'new';
  else if (!done) band = proven && !recentMiss ? 'knew' : 'new';
  else if (recentMiss) band = 'practice';
  else if (proven) band = stale ? 'due' : 'strong';
  else band = stale && percent >= 50 ? 'due' : 'practice';

  return { band, percent, done, questions: ids.size, right: rightIds.size, mockRight, mockTotal, lastMiss, last, recentMiss };
}

/** Strength of every lesson: { lessonId: lessonStrength }. */
export function strengthByLesson(lessons, answers, lessonOf, lessonsDone = {}, now = Date.now()) {
  const per = Object.fromEntries(lessons.map((l) => [l.id, []]));
  for (const a of answers) { const l = lessonOf(a[0]); if (per[l]) per[l].push(a); }
  return Object.fromEntries(lessons.map((l) => [l.id, lessonStrength(per[l.id], { done: !!lessonsDone[l.id], now })]));
}

/** What each band means, in words (shown next to its mark, so color is never the only signal). */
export const BANDS = {
  new: { label: 'Not started', mark: '' },
  covered: { label: 'Covered, not proven', mark: '✓' },
  practice: { label: 'Needs practice', mark: '!' },
  due: { label: 'Due for a check', mark: '↻' },
  strong: { label: 'Strong', mark: '✓' },
  knew: { label: 'Knew it already', mark: '✓' },
};

/** Lessons to work on, most urgent first: needs practice, then due, then covered but unproven; weakest first in each. */
export function needsWork(strengths) {
  const rank = { practice: 0, due: 1, covered: 2 };
  return Object.entries(strengths)
    .filter(([, s]) => s.band in rank)
    .sort(([, a], [, b]) => rank[a.band] - rank[b.band] || a.percent - b.percent)
    .map(([id, s]) => ({ id, ...s }));
}

/** One line of evidence: "3 of 4 questions right · last miss 2 days ago". */
export function evidenceLine(s, now = Date.now()) {
  if (!s.questions) return s.done ? 'No questions answered since the lesson yet' : 'No questions answered yet';
  const parts = [`${s.right} of ${s.questions} question${s.questions === 1 ? '' : 's'} right`];
  if (s.mockTotal) parts.push(`${s.mockRight}/${s.mockTotal} in mocks`);
  if (s.lastMiss != null) {
    const d = Math.floor((now - s.lastMiss) / DAY);
    parts.push(`last miss ${d === 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`}`);
  }
  return parts.join(' · ');
}
