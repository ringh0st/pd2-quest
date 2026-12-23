import { test } from 'node:test';
import assert from 'node:assert/strict';
import { packAnswers, examInsight, studiedBefore, scoreTrend } from '../src/engine/examInsight.js';

const lessonOf = (id) => id.split(':')[0];

test('a question counts as studied only if its lesson was done before the exam began', () => {
  assert.equal(studiedBefore({ a: 100 }, 'a', 200), true);
  assert.equal(studiedBefore({ a: 300 }, 'a', 200), false); // finished after the exam started
  assert.equal(studiedBefore({}, 'a', 200), false);
  const rows = packAnswers([
    { q: { id: 'a:1', lesson: 'a' }, chosen: [0], ok: true },
    { q: { id: 'b:1', lesson: 'b' }, chosen: [], ok: false },
  ], { a: 1 }, 10);
  assert.deepEqual(rows, [['a:1', 1, 1], ['b:1', -1, 0]]);
});

test('the four groups, the studied-only score, and what to revisit or test out', () => {
  const rows = [
    ['a:1', 1, 1], ['a:2', 0, 1], // studied lesson a: one right, one missed
    ['b:1', 1, 1],                // studied b: right
    ['c:1', 1, 0], ['c:2', 1, 0], // not studied c, both right: test out
    ['d:1', 1, 0], ['d:2', 0, 0], // not studied d, one missed: not a test-out
    ['e:1', -1, 1],               // blank: not counted
  ];
  const r = examInsight(rows, lessonOf);
  assert.deepEqual(r.groups.slipping, ['a:2']);
  assert.deepEqual(r.groups.solid, ['a:1', 'b:1']);
  assert.deepEqual(r.groups.knew, ['c:1', 'c:2', 'd:1']);
  assert.deepEqual(r.groups.new, ['d:2']);
  assert.equal(r.blanks, 1);
  assert.equal(r.studiedScore, 67); // 2 of 3 studied questions right; the new ones don't count
  assert.deepEqual(r.revisit, ['a']);
  assert.deepEqual(r.testOut, ['c']);
});

test('no studied questions gives no studied score; trend needs two exams', () => {
  assert.equal(examInsight([['x:1', 0, 0]], lessonOf).studiedScore, null);
  assert.equal(scoreTrend([{ score: 50 }]), null);
  assert.deepEqual(scoreTrend([{ score: 50 }, { score: 62 }]), { delta: 12, from: 50, to: 62 });
});
