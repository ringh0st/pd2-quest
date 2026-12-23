// The knowledge map: a mind map of the exam that fills in as lessons are finished.
// Pure helpers (no React): what is on the map, where each node sits, and which card teaches a word.
import { termMatcher, firstMentions, cardTextsOf } from '../lib/terms.js';

/** A lesson's short name for the map: its title up to the first colon. */
export const shortTitle = (title) => title.split(':')[0].trim();

const finished = (lessonsDone, id) => !!lessonsDone[id];

/** How much of each world, and of the whole exam, is on the map. */
export function mapProgress(sections, lessonsDone = {}) {
  const worlds = sections.map((sec) => {
    const lessons = sec.lessons.length;
    const done = sec.lessons.filter((l) => finished(lessonsDone, l.id)).length;
    const ideas = sec.lessons.filter((l) => finished(lessonsDone, l.id)).reduce((n, l) => n + (l.terms?.length ?? 0), 0);
    return { id: sec.id, lessons, done, ideas };
  });
  const ideas = worlds.reduce((n, w) => n + w.ideas, 0);
  const total = sections.reduce((n, sec) => n + sec.lessons.reduce((m, l) => m + (l.terms?.length ?? 0), 0), 0);
  return { worlds, ideas, total };
}

/** Breaks a label into lines of about `max` letters (at most `limit` lines); a long code word splits after its dot. */
export function wrapLabel(text, max = 15, limit = 3) {
  const lines = [];
  let cur = '';
  for (const word of String(text).split(/\s+/)) {
    if (cur && (cur + ' ' + word).length > max) { lines.push(cur); cur = word; } else cur = cur ? `${cur} ${word}` : word;
  }
  if (cur) lines.push(cur);
  const out = lines.flatMap((l) => {
    const dot = l.indexOf('.');
    return l.length > max + 1 && dot > 0 && !l.includes(' ') ? [l.slice(0, dot + 1), l.slice(dot + 1)] : [l];
  });
  return out.length > limit ? [...out.slice(0, limit - 1), `${out[limit - 1]}…`] : out;
}

/** Level 1: the worlds in a ring around the exam. */
export function ringLayout(count, { cx = 200, cy = 280, r = 145 } = {}) {
  return Array.from({ length: count }, (_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / count;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  });
}

/** Level 2: one world's lessons hang left and right off a trunk that runs down the screen. */
export function trunkLayout(count, { x = 200, top = 130, step = 82, side = 100 } = {}) {
  return Array.from({ length: count }, (_, i) => ({ x: i % 2 === 0 ? x - side : x + side, y: top + i * step, left: i % 2 === 0 }));
}

/** Level 3: a lesson's words branch out to its left and right, half on each side. */
export function sidesLayout(count, { cx = 200, gap = 62, side = 122 } = {}) {
  const half = Math.ceil(count / 2);
  const height = Math.max(480, half * gap + 80);
  const cy = height / 2;
  const nodes = Array.from({ length: count }, (_, i) => {
    const left = i < half;
    const k = left ? i : i - half;
    const rows = left ? half : count - half;
    return { x: left ? cx - side : cx + side, y: cy - ((rows - 1) * gap) / 2 + k * gap, left };
  });
  return { nodes, cy, height };
}

/** The first card where a lesson's term `index` can be tapped, so "Open the lesson card" lands on it (0 when none). */
export function cardForTerm(lesson, index) {
  const matcher = termMatcher(lesson.terms);
  if (!matcher) return 0;
  const i = lesson.cards.findIndex((card) => firstMentions(cardTextsOf(card), matcher).has(index));
  return Math.max(0, i);
}

/**
 * The whole map as one round poster: worlds near the middle, lessons on a ring, every word around the edge.
 * Angles leave a wider gap between worlds than between lessons so each family reads as one group.
 */
export function posterLayout(sections, { center = 1250, world = 300, lesson = 640, term = 1000 } = {}) {
  const slots = [];
  for (const sec of sections) {
    slots.push({ gap: 6 });
    sec.lessons.forEach((l, li) => {
      if (li) slots.push({ gap: 1.2 });
      for (const t of l.terms ?? []) slots.push({ world: sec.id, lesson: l.id, term: t.term });
    });
  }
  const total = slots.reduce((n, s) => n + (s.gap ?? 1), 0);
  let acc = 0;
  for (const s of slots) { const u = s.gap ?? 1; s.angle = -Math.PI / 2 + (2 * Math.PI * (acc + u / 2)) / total; acc += u; }
  const terms = slots.filter((s) => s.term);
  const mean = (xs) => xs.reduce((a, b) => a + b, 0) / (xs.length || 1);
  return {
    center, radii: { world, lesson, term },
    worlds: sections.map((sec) => {
      const lessons = sec.lessons.map((l) => ({ id: l.id, title: l.title, angle: mean(terms.filter((s) => s.lesson === l.id).map((s) => s.angle)), terms: terms.filter((s) => s.lesson === l.id) }));
      return { id: sec.id, angle: mean(lessons.map((l) => l.angle)), lessons };
    }),
  };
}
