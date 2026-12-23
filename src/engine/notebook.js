// The notebook: key terms and fact cards a learner saves to remember (not the story cards), kept in course order.
// Pure, so it can be unit tested.
// An entry points at the content (lesson id plus card index or term word) and keeps a short copy of its text,
// so a fixed typo reaches the notebook and a removed lesson still shows what was saved.

import { roleOf } from './lessonStyle.js';
import { diagramSpeech } from './diagram.js';

const SNAP_CHARS = 600;

/** Facts can be saved; the story parts can't (picture cards, and the "In plain words" card that opens with the story). */
export function canSaveCard(card, index, cards) {
  return card.title !== 'In plain words' && !['story', 'try'].includes(roleOf(card, index, cards));
}

const clip = (t) => (typeof t === 'string' ? t.slice(0, SNAP_CHARS) : '');

/** The entry for a lesson card (`ci` is its index in the lesson). */
export function cardEntry(lessonId, ci, card) {
  return { key: `card:${lessonId}:${ci}`, kind: 'card', lesson: lessonId, card: ci, title: clip(card.title), text: clip(card.body ?? (card.type === 'diagram' ? diagramSpeech(card).filter(Boolean).join(' · ') : (card.items ?? []).join(' · '))) };
}

/** The entry for a key term of a lesson. */
export function termEntry(lessonId, term) {
  return { key: `term:${lessonId}:${term.term}`, kind: 'term', lesson: lessonId, term: term.term, title: clip(term.term), text: clip(term.say) };
}

export function isNotebookEntry(e) {
  return !!e && typeof e === 'object' && typeof e.key === 'string' && (e.kind === 'card' || e.kind === 'term')
    && typeof e.lesson === 'string' && Number.isFinite(e.at);
}

export const isSaved = (notebook, key) => notebook.some((e) => e.key === key);

/** Newest first; saving something already saved keeps the original (and its note). */
export function saveEntry(notebook, entry, at) {
  if (isSaved(notebook, entry.key)) return notebook;
  return [{ ...entry, at, note: '', learned: false }, ...notebook];
}

export const withoutEntry = (notebook, key) => notebook.filter((e) => e.key !== key);

/** Only the learner's own fields can change: their note and the "Got it" mark. */
export function editEntry(notebook, key, { note, learned }) {
  return notebook.map((e) => (e.key !== key ? e : {
    ...e,
    ...(typeof note === 'string' ? { note: note.slice(0, 280) } : {}),
    ...(typeof learned === 'boolean' ? { learned } : {}),
  }));
}

/**
 * What an entry shows now: the live card or term when the lesson still has it, else the saved copy.
 * `lessonById` maps lesson id -> lesson (with its `section`).
 */
export function resolveEntry(entry, lessonById) {
  const lesson = lessonById[entry.lesson] ?? null;
  const base = { entry, lesson, section: lesson?.section ?? null };
  if (entry.kind === 'term') {
    const term = lesson?.terms?.find((t) => t.term === entry.term);
    return { ...base, title: term?.term ?? entry.title, text: term?.say ?? entry.text, card: null, live: !!term };
  }
  const cards = lesson?.cards ?? [];
  // the card at its saved place, or (if cards moved) the one with the same title
  const card = cards[entry.card]?.title === entry.title ? cards[entry.card] : cards.find((c) => c.title === entry.title) ?? null;
  return { ...base, title: card?.title ?? entry.title, text: card?.body ?? entry.text, card, cardIndex: card ? cards.indexOf(card) : null, live: !!card };
}

/** Entries to show: by world (null = all), kind (null = all) and a search over titles, text and notes. */
export function filterNotebook(resolved, { world = null, kind = null, query = '' } = {}) {
  const q = query.trim().toLowerCase();
  return resolved.filter((r) => (!world || r.section === world) && (!kind || r.entry.kind === kind)
    && (!q || [r.title, r.text, r.entry.note].some((t) => (t ?? '').toLowerCase().includes(q))));
}

/**
 * Course order: world by world (`sectionOrder` = section ids in order), lesson by lesson, and inside a lesson its
 * terms first, then its cards in lesson order. Entries whose lesson is gone come last, newest first.
 */
export function sortNotebook(resolved, sectionOrder) {
  const place = (r) => {
    if (!r.lesson) return [Number.MAX_SAFE_INTEGER, 0, 0, -r.entry.at];
    const termAt = r.entry.kind === 'term' ? (r.lesson.terms ?? []).findIndex((t) => t.term === r.title) : -1;
    return [sectionOrder.indexOf(r.section), r.lesson.index ?? 0, r.entry.kind === 'term' ? 0 : 1, r.entry.kind === 'term' ? termAt : r.cardIndex ?? 0];
  };
  const byPlace = ([a], [b]) => {
    const k = a.findIndex((v, i) => v !== b[i]);
    return k === -1 ? 0 : a[k] - b[k];
  };
  return resolved.map((r) => [place(r), r]).sort(byPlace).map(([, r]) => r);
}

/** Splits sorted entries into lessons: [{ lesson (or null), section, items }]. */
export function groupByLesson(sorted) {
  const groups = [];
  for (const r of sorted) {
    const last = groups[groups.length - 1];
    const id = r.lesson?.id ?? null;
    if (last && (last.lesson?.id ?? null) === id) last.items.push(r);
    else groups.push({ lesson: r.lesson, section: r.section, items: [r] });
  }
  return groups;
}
