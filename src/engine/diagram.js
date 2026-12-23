// "At a glance" cards: one small table or diagram that shows a lesson's idea without a paragraph.
// Only where it truly helps (2–4 options side by side, a fixed order, a decision), at most one per lesson, and
// an optional extra like a Try it card: it never counts toward the lesson's 4–9 cards. Shown to learners whose
// study style includes "Tables and diagrams". Pure: no React, no DOM.
//
// Shapes:
//   compare: { head: ['', 'A', 'B'], rows: [['Row label', 'yes', 'no'], …], note? }   cells: 'yes' | 'no' | short text
//   ladder:  { steps: [{ label, say?, value? }, …], between: 'if blank', body? }   checked top to bottom; `hit` marks the answer
//   steps:   { steps: ['…', …], key?: [indexes to highlight], body? }               a fixed order
//   chooser: { steps: [{ ask, yes }, …], last, body? }                               yes → that answer, no → next question

export const DIAGRAM_SHAPES = ['compare', 'ladder', 'steps', 'chooser'];
export const DIAGRAM_WORDS = 70;

export const isDiagramCard = (card) => card?.type === 'diagram';

const words = (t) => (typeof t === 'string' && t.trim() ? t.trim().split(/\s+/).length : 0);
const str = (t) => typeof t === 'string' && t.trim().length > 0;

/** Every piece of text on a diagram card, in reading order. */
export function diagramTexts(card) {
  const s = card.steps ?? [];
  switch (card.shape) {
    case 'compare': return [...(card.head ?? []), ...(card.rows ?? []).flat(), card.note, card.body];
    case 'ladder': return [...s.flatMap((x) => [x.label, x.say, x.value]), card.between, card.body];
    case 'chooser': return [...s.flatMap((x) => [x.ask, x.yes]), card.last, card.body];
    default: return [...s, card.body];
  }
}

/** What is wrong with a diagram card, as short messages (empty when it is fine). Used by the content checker. */
export function diagramProblems(card) {
  const out = [];
  if (!str(card.title) || words(card.title) > 8) out.push('needs a short title (max 8 words)');
  if (!DIAGRAM_SHAPES.includes(card.shape)) out.push(`shape must be one of ${DIAGRAM_SHAPES.join(', ')}`);
  const s = card.steps;
  if (card.shape === 'compare') {
    const cols = card.head?.length;
    if (!(Array.isArray(card.head) && cols >= 3 && cols <= 4)) out.push('compare: head of 3–4 cells (the first one is the row labels)');
    if (!(Array.isArray(card.rows) && card.rows.length >= 2 && card.rows.length <= 7 && card.rows.every((r) => Array.isArray(r) && r.length === cols && r.every(str))))
      out.push('compare: 2–7 rows, each as long as the head');
  }
  if (card.shape === 'ladder') {
    if (!(Array.isArray(s) && s.length >= 2 && s.length <= 4 && s.every((x) => str(x?.label)))) out.push('ladder: 2–4 steps with a label');
    if (!str(card.between)) out.push('ladder: needs "between", what sends you down a step');
  }
  if (card.shape === 'steps' && !(Array.isArray(s) && s.length >= 3 && s.length <= 10 && s.every(str))) out.push('steps: 3–10 steps');
  if (card.shape === 'chooser') {
    if (!(Array.isArray(s) && s.length >= 1 && s.length <= 4 && s.every((x) => str(x?.ask) && str(x?.yes)))) out.push('chooser: 1–4 questions with ask and yes');
    if (!str(card.last)) out.push('chooser: needs "last", the answer when every question is no');
  }
  const total = diagramTexts(card).reduce((n, t) => n + words(t), 0);
  if (total > DIAGRAM_WORDS) out.push(`${total} words (max ${DIAGRAM_WORDS})`);
  return out;
}

const cell = (t) => (t === 'yes' ? 'yes' : t === 'no' ? 'no' : t);

/** The table or diagram read aloud (the card's title and body are read separately), as sentences a listener can follow. */
export function diagramSpeech(card) {
  const s = card.steps ?? [];
  switch (card.shape) {
    case 'compare': {
      const [, ...cols] = card.head;
      return [...card.rows.map(([label, ...cells]) => `${label}: ${cells.map((c, i) => `${cols[i]}, ${cell(c)}`).join('; ')}`), card.note];
    }
    case 'ladder': return [...s.map((x, i) => `${i ? `${card.between}, ` : ''}${x.label}${x.value ? `: ${x.value}` : ''}${x.say ? `, ${x.say}` : ''}`)];
    case 'chooser': return [...s.map((x) => `${x.ask} If yes: ${x.yes}. If not, go on.`), `Otherwise: ${card.last}`];
    default: return [...s.map((x, i) => `Step ${i + 1}: ${x}`)];
  }
}
