// Fresh questions first: so the same question doesn't come back in a placement, a test-out, a Hard level and
// a Boss within minutes. Pure: no React, no DOM.

/** How long a question counts as just seen. */
export const RECENT_MS = 12 * 60 * 60 * 1000;

/** True if this question was answered within the recent window. */
export const seenRecently = (items, id, now = Date.now()) => (items?.[id]?.last ?? 0) > now - RECENT_MS;

/** The same questions, the ones not answered recently first (order kept within each group). */
export function freshFirst(questions, items, now = Date.now()) {
  const fresh = []; const recent = [];
  for (const q of questions) (seenRecently(items, q.id, now) ? recent : fresh).push(q);
  return [...fresh, ...recent];
}
