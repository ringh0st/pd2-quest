import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { termMatcher, firstMentions, cardTextsOf } from '../src/lib/terms.js';
import { mapProgress, wrapLabel, sidesLayout, trunkLayout, ringLayout, cardForTerm, shortTitle, posterLayout } from '../src/engine/knowledgeMap.js';

const pd2 = readdirSync('src/data/pd2').filter((f) => f.endsWith('.json') && f !== 'exam.json')
  .map((f) => ({ id: f.replace('.json', ''), ...JSON.parse(readFileSync(`src/data/pd2/${f}`, 'utf8')) }))
  .filter((s) => Array.isArray(s.lessons));

test('progress counts finished lessons and their ideas', () => {
  const sec = [{ id: 'a', lessons: [{ id: 'a1', terms: [{}, {}] }, { id: 'a2', terms: [{}] }] }];
  assert.deepEqual(mapProgress(sec, {}), { worlds: [{ id: 'a', lessons: 2, done: 0, ideas: 0 }], ideas: 0, total: 3 });
  assert.equal(mapProgress(sec, { a1: 1 }).ideas, 2);
  assert.equal(mapProgress(sec, { a1: 1, a2: 5 }).worlds[0].done, 2);
});

test('labels wrap and long code words split after the dot', () => {
  assert.deepEqual(wrapLabel('Sharing Shrine', 9), ['Sharing', 'Shrine']);
  assert.deepEqual(wrapLabel('Schema.getGlobalDescribe', 15), ['Schema.', 'getGlobalDescribe']);
  assert.ok(wrapLabel('one two three four five six seven', 5, 3).length <= 3);
  assert.equal(shortTitle('Sharing keywords: with, without'), 'Sharing keywords');
});

test('layouts keep every node apart', () => {
  for (const n of [5, 9, 10, 13]) {
    const { nodes } = sidesLayout(n);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const [a, b] = [nodes[i], nodes[j]];
      assert.ok(a.x !== b.x || Math.abs(a.y - b.y) >= 60, `terms ${i} and ${j} of ${n} overlap`);
    }
  }
  assert.equal(trunkLayout(4).filter((s) => s.left).length, 2);
  assert.equal(ringLayout(5).length, 5);
});

test('every PD2 key term opens on a card where it can be tapped', () => {
  let missing = [];
  for (const sec of pd2) for (const lesson of sec.lessons) {
    const matcher = termMatcher(lesson.terms);
    (lesson.terms ?? []).forEach((term, k) => {
      const i = cardForTerm(lesson, k);
      if (!firstMentions(cardTextsOf(lesson.cards[i]), matcher).has(k)) missing.push(`${lesson.id}: ${term.term}`);
    });
  }
  assert.deepEqual(missing, []);
});

test('the poster places every term once', () => {
  const map = posterLayout(pd2);
  const placed = map.worlds.flatMap((w) => w.lessons.flatMap((l) => l.terms)).length;
  assert.equal(placed, pd2.reduce((n, s) => n + s.lessons.reduce((m, l) => m + (l.terms?.length ?? 0), 0), 0));
});
