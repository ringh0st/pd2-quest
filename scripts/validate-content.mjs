import { readFileSync, existsSync } from 'node:fs';
import { TRACKS } from '../src/lib/track.js';
import { termMatcher, firstMentions } from '../src/lib/terms.js';
import { isTryCard, tryProblems } from '../src/engine/tryIt.js';
import { isDiagramCard, diagramProblems } from '../src/engine/diagram.js';
// A key term that is an abbreviation (SOQL, DML, GMT…) must say what its letters stand for: the letters show up, in
// order, as the first letters of words in its meaning ("Salesforce Object Query Language"), small words allowed between.
// Code keywords written in capitals are not abbreviations.
const CODE_KEYWORDS = new Set(['COUNT', 'SUM', 'MIN', 'MAX', 'AVG', 'FIND', 'FINEST', 'TYPEOF', 'JSENCODE', 'ISNEW()']);
const SMALL = new Set(['a', 'an', 'and', 'of', 'the', 'to', 'for', 'in', 'on']);
const isAbbreviation = (term) => !CODE_KEYWORDS.has(term) && /^[A-Za-z/]{2,6}$/.test(term) && (term.match(/[A-Z]/g) ?? []).length >= 2 && (term.match(/[a-z]/g) ?? []).length <= 1;
function spellsOut(term, say) {
  const letters = term.replace(/[^A-Za-z]/g, '').toLowerCase();
  const words = say.replace(/\([^)]*\)/g, ' ').split(/[^A-Za-z]+/).filter(Boolean);
  // How far a word moves along the letters: its capitals in a camelCase word ("JavaScript" = js), else its first letter
  const step = (w, k) => {
    const caps = /^[A-Z][a-z]+[A-Z]/.test(w) ? w.replace(/[^A-Z]/g, '').toLowerCase() : '';
    if (caps && letters.startsWith(caps, k)) return caps.length;
    const first = w.toLowerCase() === 'cross' ? 'x' : w[0].toLowerCase(); // XSS = cross-site scripting
    return letters[k] === first || w[0].toLowerCase() === letters[k] ? 1 : 0;
  };
  for (let start = 0; start < words.length; start++) {
    let k = 0;
    for (let j = start; j < words.length && k < letters.length; j++) {
      const n = step(words[j], k);
      if (n) k += n;
      else if (!SMALL.has(words[j].toLowerCase()) || j === start) break;
    }
    if (k === letters.length) return true;
  }
  return false;
}

// Validates section content files (all of them when no path is given). Exits 1 on any error.
// Every exam's section files (src/data/<exam>/<section>.json; exam.json holds the exam facts, not a section).
const allSectionFiles = () => Object.values(TRACKS)
  .flatMap((t) => t.sections.map((id) => `src/data/${t.id}/${id}.json`))
  .filter((file) => existsSync(file));
const files = process.argv.slice(2).length ? process.argv.slice(2) : allSectionFiles();
let failed = false;
const itemText = (it) => (typeof it === 'string' ? it : [it?.fi, it?.en].filter(Boolean).join(' '));
for (const file of files) {
const d = JSON.parse(readFileSync(file));
const err = [];
const qids = new Set(d.questions.map(q => q.id));
const lids = new Set(d.lessons.map(l => l.id));
if (qids.size !== d.questions.length) err.push('dup qid');
for (const l of d.lessons) {
  // 4–9 teaching cards; a Try it card (engine/tryIt.js) and an "At a glance" card (engine/diagram.js) are optional
  // extras: at most one of each, never counted
  const teach = l.cards.filter((c) => !isTryCard(c) && !isDiagramCard(c)).length;
  if (teach < 4 || teach > 9) err.push(l.id + ' cards ' + teach);
  if (l.cards.filter(isTryCard).length > 1) err.push(l.id + ' has more than one Try it card');
  if (l.cards.filter(isDiagramCard).length > 1) err.push(l.id + ' has more than one At a glance card');
  if (l.check.length < 2 || l.check.length > 3) err.push(l.id + ' check count');
  for (const c of l.check) { if (!qids.has(c)) err.push('missing check ' + c); else if (d.questions.find(q=>q.id===c).lesson!==l.id) err.push('check lesson mismatch '+c); }
  if (l.terms) {
    // key terms: well formed, short and simple, unique, and each one really shows up (highlighted) on a card
    const seenT = new Set();
    for (const t of l.terms) {
      if (typeof t.term !== 'string' || !t.term || typeof t.say !== 'string' || !t.say) { err.push(`${l.id} bad term ${JSON.stringify(t).slice(0, 40)}`); continue; }
      if (t.match && !Array.isArray(t.match)) err.push(`${l.id} term match not a list: ${t.term}`);
      for (const m of [t.term, ...(t.match ?? [])]) { if (seenT.has(m.toLowerCase())) err.push(`${l.id} term listed twice: ${m}`); seenT.add(m.toLowerCase()); }
      if (isAbbreviation(t.term) && !spellsOut(t.term, t.say)) err.push(`${l.id} term "${t.term}" is an abbreviation: its meaning must say what the letters stand for`);
      const words = t.say.split(/\s+/).length; if (words > 45) err.push(`${l.id} term "${t.term}" meaning ${words} words (max 45)`);
    }
    const matcher = termMatcher(l.terms);
    const texts = l.cards.flatMap((c) => [c.body, ...(c.items ?? []).filter((it) => typeof it === 'string')]); // as the app highlights them
    const hit = new Set(); texts.forEach((t) => firstMentions([t], matcher).forEach((_, k) => hit.add(k)));
    l.terms.forEach((t, k) => { if (!hit.has(k)) err.push(`${l.id} term never appears in the cards: ${t.term}`); });
  }
  for (const c of l.cards) {
    if (isTryCard(c)) { tryProblems(c).forEach((p) => err.push(`${l.id} try card: ${p}`)); continue; }
    if (isDiagramCard(c)) {
      diagramProblems(c).forEach((p) => err.push(`${l.id} At a glance card: ${p}`));
      if (c.replaces !== undefined && !l.cards.some((o, k) => k > 0 && o !== c && o.title === c.replaces && o.title !== 'In plain words')) err.push(`${l.id} At a glance card replaces a card that isn't there: ${c.replaces}`);
      continue;
    }
    const w = ((c.body||'')+' '+(c.items||[]).map(itemText).join(' ')).split(/\s+/).length; if (w > 65 + (c.type === 'examples' ? 40 : 0)) err.push(`${l.id} card words ${w}: ${(c.title||c.body||'').slice(0,30)}`);
    const artFile = (ext) => typeof c.art === 'string' && existsSync(new URL(`../src/assets/art/${c.art}.${ext}`, import.meta.url));
    if (c.art !== undefined && !artFile('svg') && !artFile('webp')) err.push(`${l.id} art not found: ${c.art}`);
    if (c.art && !artFile('webp') && artFile('svg')) err.push(...svgProblems(c.art)); // a picture (webp) replaces the drawing
    if (c.art && !(typeof c.alt === 'string' && c.alt.split(/\s+/).length >= 4 && c.alt.split(/\s+/).length <= 35)) err.push(`${l.id} art needs an alt text of 4–35 words`);
    if (c.picture !== undefined && !(c.picture === true && typeof c.title === 'string' && c.title.split(/\s+/).length <= 7 && !/^Think of it like/.test(c.title))) err.push(`${l.id} picture card needs its own short title (max 7 words)`);
    if (c.type === 'examples' && !(c.items?.length >= 1 && c.items.every((it) => it?.fi && it?.en))) err.push(`${l.id} examples need items with fi and en`);
    if (c.type === 'table' && !(Array.isArray(c.rows) && c.rows.length >= 1 && c.rows.length <= 8 && c.rows.every((r) => Array.isArray(r) && r.length <= 6))) err.push(`${l.id} table rows`);
  }
}
const diff = {1:0,2:0,3:0}, pos=[0,0,0,0,0]; let multi=0;
const kinds = { choose: 0, type: 0, order: 0, listen: 0 };
for (const q of d.questions) {
  if (!lids.has(q.lesson)) err.push('bad lesson ' + q.id);
  if (!q.explain) err.push('no explain ' + q.id);
  // language tasks (YKI): typed form in context, and sentence building
  if (q.kind === 'type') {
    if ((q.q.match(/___/g) || []).length !== 1) err.push('type needs one ___ gap ' + q.id);
    if (!Array.isArray(q.answer) || !q.answer.length || q.answer.some((a) => typeof a !== 'string' || !a.trim())) err.push('type answers ' + q.id);
    diff[q.difficulty]++; kinds.type++; continue;
  }
  if (q.kind === 'order') {
    const norm = (x) => x.replace(/[.!?]$/, '').trim().toLowerCase();
    if (!Array.isArray(q.tiles) || q.tiles.length < 3 || q.tiles.length > 8) err.push('order tiles ' + q.id);
    else if (!Array.isArray(q.answer) || !q.answer.length) err.push('order answers ' + q.id);
    else for (const a of q.answer) { if (norm(a).split(/\s+/).sort().join(' ') !== q.tiles.map(norm).sort().join(' ')) err.push(`order answer must use exactly the tiles ${q.id}: ${a}`); }
    diff[q.difficulty]++; kinds.order++; continue;
  }
  if (q.kind === 'listen') { if (typeof q.audio !== 'string' || !q.audio.trim() || q.audio.split(/\s+/).length > 60) err.push('listen audio ' + q.id); kinds.listen++; }
  else if (q.kind) err.push('unknown kind ' + q.kind + ' ' + q.id);
  else kinds.choose++;
  if (q.options.length !== q.wrong.length) err.push('wrong len ' + q.id);
  if (q.answer.length > 1) { multi++; if (q.options.length !== 5) err.push('multi 5 opts ' + q.id); } else if (q.options.length !== 4) err.push('4 opts '+q.id);
  for (const a of q.answer) { if (a < 0 || a >= q.options.length) err.push('range ' + q.id); pos[a]++; }
  q.wrong.forEach((w, i) => { if (q.answer.includes(i) !== (w === '')) err.push('wrong align ' + q.id + ' ' + i); });
  if (q.code && !q.lang) err.push('lang '+q.id);
  diff[q.difficulty]++;
}
const fids=new Set(d.flashcards.map(f=>f.id)); if (fids.size!==d.flashcards.length) err.push('dup fid');
for (const f of d.flashcards) if (f.back.split(/\s+/).length>40) err.push('fc long '+f.id+' '+f.back.split(/\s+/).length);
// writing tasks (YKI): guided writing with model answer and self-check
for (const w of d.writing ?? []) {
  if (!w.id || !lids.has(w.lesson)) err.push('writing lesson ' + w.id);
  if (!['informal', 'formal', 'opinion'].includes(w.type)) err.push('writing type ' + w.id);
  if (!w.situation || !w.model || !(w.points?.length >= 2) || !(w.checklist?.length >= 2)) err.push('writing incomplete ' + w.id);
}
console.log({lessons:d.lessons.length, flashcards:d.flashcards.length, questions:d.questions.length, writing: d.writing?.length ?? 0, diff, multi, pos, ...(kinds.type + kinds.order + kinds.listen ? { kinds } : {})});
console.log(file, err.length ? err : 'OK');
if (err.length) failed = true;
}
process.exit(failed ? 1 : 0);

// Browsers show nothing for an SVG that isn't valid XML (an <img> is strict, unlike inline SVG in HTML), so catch it here.
function svgProblems(id) {
  const svg = readFileSync(new URL(`../src/assets/art/${id}.svg`, import.meta.url), 'utf8');
  const out = [];
  if (!/^<svg [^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(svg.trimStart())) out.push(`art ${id}: must start with <svg xmlns="http://www.w3.org/2000/svg">`);
  for (const [tag] of svg.matchAll(/<[a-zA-Z][^>]*>/g)) {
    const names = [...tag.matchAll(/\s([\w:-]+)=/g)].map((m) => m[1]);
    const twice = names.find((n, k) => names.indexOf(n) !== k);
    if (twice) { out.push(`art ${id}: attribute "${twice}" twice in ${tag.slice(0, 60)}`); break; }
  }
  if (/<(script|style|image|foreignObject)\b/.test(svg)) out.push(`art ${id}: no scripts, styles or images inside`);
  return out;
}
