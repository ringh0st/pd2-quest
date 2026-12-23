// Placement: skip what you already know. Pure rules, no React (unit tested).
import { seeded } from './random.js';
import { shuffle } from '../engine/session.js';
import { freshFirst, seenRecently } from '../engine/freshness.js';

export const PLACEMENT_UNLOCK = 0.7; // world placement score that unlocks the world
export const TEST_OUT_SIZE = 4;

/** One question per lesson (medium first, else hard, else any), the same set for a given seed. Questions the
 * lesson asks itself and ones answered recently (`items`) are used only when nothing else is left. */
export function placementQuestions(section, seed = 'placement', items = {}, now = Date.now()) {
  const rand = seeded(`${seed}-${section.id}`);
  return section.lessons.map((l) => {
    const all = section.questions.filter((q) => q.lesson === l.id && !q.mockOnly);
    const notCheck = all.filter((q) => !l.check?.includes(q.id));
    const pool = notCheck.length ? notCheck : all;
    const fresh = pool.filter((q) => !seenRecently(items, q.id, now));
    const from = fresh.length ? fresh : pool;
    const pick = (d) => shuffle(from.filter((q) => (q.difficulty ?? 2) === d), rand)[0];
    return pick(2) || pick(3) || from[0];
  }).filter(Boolean);
}

/** A lesson test-out: medium/hard questions from the lesson that its own quick check doesn't ask (so a test-out
 * right after the warm-up isn't the same questions again), fresh ones first; topped up with the check questions. */
export function testOutQuestions(section, lesson, rand = Math.random, items = {}, now = Date.now()) {
  const own = section.questions.filter((q) => q.lesson === lesson.id && !q.mockOnly);
  const check = lesson.check.map((id) => own.find((q) => q.id === id)).filter(Boolean);
  const others = own.filter((q) => !lesson.check.includes(q.id));
  const extra = freshFirst(shuffle([...others.filter((q) => (q.difficulty ?? 2) >= 2), ...others.filter((q) => (q.difficulty ?? 2) < 2)], rand), items, now);
  return [...extra, ...freshFirst(check, items, now)].slice(0, TEST_OUT_SIZE);
}

/** A test-out passes with at most one miss on first try (and at least 3 questions answered). */
export function testOutPassed(firstAnswers) {
  const v = Object.values(firstAnswers);
  return v.length >= 3 && v.filter((x) => !x).length <= 1;
}

/** Placement result: lessons proven (right on first try) and whether the world unlocks. */
export function placementResult(questions, firstAnswers) {
  const proven = questions.filter((q) => firstAnswers[q.id] === true).map((q) => q.lesson);
  const score = questions.length ? proven.length / questions.length : 0;
  return { proven: [...new Set(proven)], score, unlocks: score >= PLACEMENT_UNLOCK };
}
