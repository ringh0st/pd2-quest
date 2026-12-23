import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { diagramProblems, diagramSpeech, isDiagramCard } from '../src/engine/diagram.js';
import { visibleCardIndexes, FULL_STYLE } from '../src/engine/lessonStyle.js';

const ladder = { type: 'diagram', shape: 'ladder', title: 'Which value?', between: 'if blank', steps: [{ label: 'User', value: 'none' }, { label: 'Profile', value: '25%', hit: true }] };

test('a well-formed diagram has no problems, a broken one says why', () => {
  assert.deepEqual(diagramProblems(ladder), []);
  assert.match(diagramProblems({ ...ladder, between: '' }).join(), /between/);
  assert.match(diagramProblems({ type: 'diagram', shape: 'compare', title: 'X', head: ['', 'A', 'B'], rows: [['r', 'yes']] }).join(), /rows/);
  assert.match(diagramProblems({ ...ladder, shape: 'pie' }).join(), /shape/);
});

test('every diagram reads aloud as sentences', () => {
  assert.deepEqual(diagramSpeech(ladder), ['User: none', 'if blank, Profile: 25%']);
  const cmp = { shape: 'compare', head: ['', 'A', 'B'], rows: [['Ids', 'yes', 'no']] };
  assert.deepEqual(diagramSpeech(cmp), ['Ids: A, yes; B, no', undefined]);
});

test('diagrams show only with the visual part, and stand in for the card they replace', () => {
  const cards = [{ title: 'In plain words', type: 'text' }, { title: 'List', type: 'list' }, { ...ladder, replaces: 'List' }];
  assert.deepEqual(visibleCardIndexes(cards, FULL_STYLE), [0, 2]);
  assert.deepEqual(visibleCardIndexes(cards, { ...FULL_STYLE, visual: false }), [0, 1]);
  // a diagram titled like the card it replaces still shows
  const same = [{ title: 'In plain words', type: 'text' }, { title: 'List', type: 'list' }, { ...ladder, title: 'List', replaces: 'List' }];
  assert.deepEqual(visibleCardIndexes(same, FULL_STYLE), [0, 2]);
});

test('every PD2 diagram is visible with the full style', () => {
  for (const f of readdirSync('src/data/pd2').filter((f) => f.endsWith('.json'))) {
    for (const l of JSON.parse(readFileSync(`src/data/pd2/${f}`)).lessons ?? []) {
      const at = l.cards.findIndex(isDiagramCard);
      if (at >= 0) assert.ok(visibleCardIndexes(l.cards, FULL_STYLE).includes(at), l.id);
    }
  }
});

test('every lesson has at most one At a glance card, and every one is well formed', () => {
  for (const dir of readdirSync('src/data', { withFileTypes: true }).filter((d) => d.isDirectory())) {
    for (const f of readdirSync(`src/data/${dir.name}`).filter((f) => f.endsWith('.json'))) {
      const d = JSON.parse(readFileSync(`src/data/${dir.name}/${f}`));
      for (const l of d.lessons ?? []) {
        const dg = l.cards.filter(isDiagramCard);
        assert.ok(dg.length <= 1, l.id);
        dg.forEach((c) => assert.deepEqual(diagramProblems(c), [], l.id));
      }
    }
  }
});
