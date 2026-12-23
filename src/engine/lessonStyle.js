// The learner's lesson style: which parts of a lesson they see, and whether the quick check comes before or after
// the cards. It's the learner's choice (a short quiz suggests one, Settings → Study profile changes it), and it only
// changes lessons: flashcards, sprints, mocks and Bosses stay the same for everyone. A world uses it once its lessons
// are checked for it (exam.json `worlds[id].lessonStyle: true`). Pure: no React, no DOM.

/** The parts a learner can switch on or off, in the order they show in Settings. */
export const PARTS = [
  { id: 'story', icon: 'sparkles', label: 'Story and pictures', hint: 'The “Picture it” scene that ties the idea to a story.' },
  { id: 'explain', icon: 'chat', label: 'Explanations', hint: 'How it works, step by step, with lists and examples.' },
  { id: 'visual', icon: 'glance', label: 'Tables and diagrams', hint: 'The idea at a glance, where a picture says it faster than words.' },
  { id: 'code', icon: 'code', label: 'Code to try', hint: 'Examples you can copy and run in your own org.' },
  { id: 'try', icon: 'hand', label: 'Try it yourself', hint: 'One tiny task per lesson to do in your own practice org.' },
  { id: 'traps', icon: 'warn', label: 'Exam traps and numbers', hint: 'The mistakes and the limits the exam likes to test.' },
  { id: 'summary', icon: 'idea', label: 'Remember it', hint: 'One line to keep in your head.' },
];
/** Parts that teach: at least one of them always stays on. */
export const TEACHING = ['story', 'explain', 'code'];

export const FULL_STYLE = { story: true, explain: true, visual: true, code: true, try: true, traps: true, summary: true, quizFirst: false };

/** A saved style, made safe: unknown keys dropped, missing ones full, never without a teaching part. */
export function normalizeStyle(saved) {
  const s = { ...FULL_STYLE };
  if (saved && typeof saved === 'object') {
    for (const k of Object.keys(FULL_STYLE)) if (typeof saved[k] === 'boolean') s[k] = saved[k];
    // Styles saved before Try it cards existed: tasks follow the learner's "Code to try" choice
    if (typeof saved.try !== 'boolean' && typeof saved.code === 'boolean') s.try = saved.code;
  }
  if (!TEACHING.some((k) => s[k])) s.explain = true;
  return s;
}

/** Switch one part, refusing to switch off the last teaching part. */
export function togglePart(style, id) {
  const next = { ...normalizeStyle(style), [id]: !normalizeStyle(style)[id] };
  return TEACHING.some((k) => next[k]) ? next : normalizeStyle(style);
}

/** True when switching `id` off would leave no teaching part. */
export const isLastTeaching = (style, id) => TEACHING.includes(id) && normalizeStyle(style)[id] && TEACHING.filter((k) => normalizeStyle(style)[k]).length === 1;

/** What a card is for. The lesson's key-idea card ("In plain words", else the first card) is 'core' and always shows. */
export function roleOf(card, index, cards) {
  const coreAt = Math.max(0, cards.findIndex((c) => c.title === 'In plain words'));
  if (index === coreAt) return 'core';
  const t = card.title ?? '';
  if (card.picture || t.startsWith('Think of it like')) return 'story';
  if (card.type === 'try') return 'try';
  if (card.type === 'diagram') return 'visual';
  if (card.type === 'code') return 'code';
  if (card.type === 'trap') return 'traps';
  // Lists of limits are exam facts: they go with the traps, so a short style still shows them
  if (card.type === 'list' && /\blimits\b|^the numbers\b/i.test(t)) return 'traps';
  if (t === 'Remember it') return 'summary';
  return 'explain';
}

/** Indexes of the cards this style shows, in lesson order. */
export function visibleCardIndexes(cards, style) {
  const s = normalizeStyle(style);
  // An "At a glance" card can stand in for a card that says the same in words (`replaces`: that card's title)
  const replaced = new Set(s.visual ? cards.filter((c) => c.type === 'diagram' && c.replaces).map((c) => c.replaces) : []);
  return cards.map((c, k) => [k, roleOf(c, k, cards)])
    .filter(([k, role]) => role === 'core' || (s[role] && (role === 'visual' || !replaced.has(cards[k].title))))
    .map(([k]) => k);
}

/** A short name for a style, for Settings and the lesson screen. */
export function styleName(style) {
  const s = normalizeStyle(style);
  const on = PARTS.filter((p) => s[p.id]).length;
  if (on === PARTS.length) return s.quizFirst ? 'Everything, questions first' : 'Everything';
  if (s.story && !s.code) return s.quizFirst ? 'Story, questions first' : 'Story';
  if (!s.story && on <= 3) return s.quizFirst ? 'Short, questions first' : 'Short and focused';
  return s.quizFirst ? 'My mix, questions first' : 'My mix';
}

/** The quiz that suggests a style. Each answer sets some parts; later answers win where they overlap. */
export const STYLE_QUIZ = [
  {
    id: 'helps', ask: 'When you learn something new, what helps most?',
    answers: [
      { id: 'story', icon: 'sparkles', text: 'A story or a picture', set: { story: true, visual: true } },
      { id: 'clear', icon: 'chat', text: 'A clear, short explanation', set: { story: false, explain: true, visual: true } },
      { id: 'doing', icon: 'code', text: 'Trying it myself', set: { code: true, try: true } },
    ],
  },
  {
    id: 'amount', ask: 'How much do you want to read?',
    answers: [
      { id: 'all', icon: 'book', text: 'Everything. I like the full picture', set: {} },
      { id: 'needed', icon: 'target', text: 'Just what I need to pass', set: { explain: false, visual: true, code: false, try: false, traps: true, summary: true } },
    ],
  },
  {
    id: 'order', ask: 'Questions before or after?',
    answers: [
      { id: 'after', icon: 'book', text: 'Explain first, then test me', set: { quizFirst: false } },
      { id: 'before', icon: 'bolt', text: 'Quiz me first, I learn from mistakes', set: { quizFirst: true } },
    ],
  },
  {
    id: 'known', ask: 'How well do you know this topic already?',
    answers: [
      { id: 'new', icon: 'leaf', text: 'It’s new to me', set: { explain: true } },
      { id: 'used', icon: 'muscle', text: 'I’ve used it before', set: {} },
    ],
  },
];

/** The suggested style for a set of answers ({ questionId: answerId }); unanswered questions change nothing. */
export function styleFromAnswers(answers) {
  let s = { ...FULL_STYLE };
  for (const q of STYLE_QUIZ) {
    const a = q.answers.find((x) => x.id === answers?.[q.id]);
    if (a) s = { ...s, ...a.set };
  }
  // "Just what I need" keeps code for people who learn by doing
  if (answers?.amount === 'needed' && answers?.helps === 'doing') s.code = true;
  // "I've used it before" drops the stories, unless a story or picture is what helps this learner most:
  // the first answer is the one about how they learn, so a later one never undoes it
  if (answers?.known === 'used' && answers?.helps !== 'story') s.story = false;
  return normalizeStyle(s);
}

/** What a style shows and hides, as part labels, for a plain sentence on the quiz result. */
export function styleSummary(style) {
  const s = normalizeStyle(style);
  return { shown: PARTS.filter((p) => s[p.id]).map((p) => p.label), hidden: PARTS.filter((p) => !s[p.id]).map((p) => p.label) };
}
