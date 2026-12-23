// What a mock exam says about the learner, beyond the score. Each question is sorted by two facts: was its
// lesson already done when the exam started, and was it answered right?
//   studied + right   → solid: the lesson stuck
//   studied + missed  → slipping: learned but not held; this is what the "on what you've studied" level measures
//   new + right       → already knew it: worth a test-out instead of the cards
//   new + missed      → not studied yet: expected, never counted against the learner
// Blanks are no evidence either way and sit in their own count. Pure: no React, no DOM.

export const GROUPS = ['slipping', 'knew', 'solid', 'new'];

/** One exam's questions as compact rows for storage: [questionId, result, studied]. result: 1 right, 0 missed, -1 blank. */
export function packAnswers(review, lessonsDone, startedAt) {
  return review.map(({ q, chosen, ok }) => [q.id, chosen.length ? (ok ? 1 : 0) : -1, studiedBefore(lessonsDone, q.lesson, startedAt) ? 1 : 0]);
}

/** True if the lesson was finished (or tested out) before the exam began. */
export function studiedBefore(lessonsDone, lessonId, startedAt) {
  const t = lessonsDone?.[lessonId];
  return typeof t === 'number' && t > 0 && t <= startedAt;
}

/** Sort packed rows into the four groups, with the lessons behind each; and the score on studied questions only. */
export function examInsight(rows, lessonOf) {
  const groups = Object.fromEntries(GROUPS.map((g) => [g, []]));
  let blanks = 0;
  for (const [id, result, studied] of rows ?? []) {
    if (result < 0) { blanks++; continue; }
    const g = studied ? (result ? 'solid' : 'slipping') : (result ? 'knew' : 'new');
    groups[g].push(id);
  }
  const studiedTotal = groups.solid.length + groups.slipping.length;
  const lessons = (ids) => [...new Set(ids.map(lessonOf).filter(Boolean))];
  return {
    groups,
    blanks,
    studiedTotal,
    studiedScore: studiedTotal ? Math.round((groups.solid.length / studiedTotal) * 100) : null,
    // Lessons to go back to (learned but missed), and lessons that could be tested out (right without the lesson).
    revisit: lessons(groups.slipping),
    // A lesson only counts as "already known" if none of its questions in this exam was missed
    testOut: lessons(groups.knew).filter((l) => !groups.new.some((id) => lessonOf(id) === l)),
  };
}

/** Change between the last two exams (scores), or null with fewer than two. */
export function scoreTrend(exams) {
  if (!exams || exams.length < 2) return null;
  const a = exams[exams.length - 2], b = exams[exams.length - 1];
  return { delta: b.score - a.score, from: a.score, to: b.score };
}
