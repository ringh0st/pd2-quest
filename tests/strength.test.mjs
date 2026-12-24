import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lessonStrength, evidenceCap, allAnswers, needsWork, recencyWeight } from '../src/engine/strength.js';

const DAY = 864e5, NOW = 1000 * DAY;
const a = (id, ok, src = 'm', daysAgo = 1, guess = 0) => [id, ok, src, NOW - daysAgo * DAY, guess];

test('reading a lesson is coverage, not strength', () => {
  const s = lessonStrength([], { done: true, now: NOW });
  assert.equal(s.band, 'covered'); assert.equal(s.percent, 0);
  assert.equal(lessonStrength([], { done: false, now: NOW }).band, 'new');
});

test('one lucky answer is capped; three different right answers make it strong', () => {
  assert.equal(lessonStrength([a('q1', 1)], { done: true, now: NOW }).percent, 40);
  const strong = lessonStrength([a('q1', 1, 'm', 20), a('q2', 1, 'm', 19), a('q3', 1, 'm', 18)], { done: true, now: NOW });
  assert.equal(strong.percent, 85); assert.equal(strong.band, 'strong');
  assert.deepEqual([1, 2, 3, 4, 5, 9].map(evidenceCap), [40, 60, 85, 92, 100, 100]);
});

test('guessing is corrected for: 1 right 1 wrong lands well below half', () => {
  const s = lessonStrength([a('q1', 1, 'm', 30), a('q2', 0, 'm', 30)], { done: true, now: NOW });
  assert.equal(s.percent, 33); // 50% right, minus the 25% a guess gets
});

test('a recent miss on a learned lesson means practice; old misses heal', () => {
  const answers = [a('q1', 1, 'm', 40), a('q2', 1, 'm', 40), a('q3', 1, 'm', 40), a('q4', 1, 'm', 20), a('q5', 0, 'm', 3)];
  assert.equal(lessonStrength(answers, { done: true, now: NOW }).band, 'practice');
  // weeks later, after two more right answers, the miss no longer holds it back
  const later = lessonStrength([...answers, [ 'q6', 1, 'm', NOW + 18 * DAY, 0], ['q7', 1, 'm', NOW + 19 * DAY, 0]], { done: true, now: NOW + 20 * DAY });
  assert.equal(later.band, 'strong');
});

test('repeating one question counts far less than new ones; flagged guesses count half', () => {
  const same = lessonStrength([a('q1', 1, 'p', 10), a('q1', 1, 'p', 9), a('q1', 1, 'p', 8)], { done: true, now: NOW });
  assert.equal(same.questions, 1); assert.equal(same.percent, 40); assert.notEqual(same.band, 'strong');
  // a wrong answer outweighs a right one marked as a guess
  const g = lessonStrength([a('q1', 1, 'm', 2, 1), a('q2', 0, 'm', 2)], { done: true, now: NOW });
  assert.ok(g.percent < 20);
});

test('right without the lesson is "knew it"; untouched evidence goes due', () => {
  const ans = [a('q1', 1, 'm', 2), a('q2', 1, 'm', 2), a('q3', 1, 'm', 2)];
  assert.equal(lessonStrength(ans, { done: false, now: NOW }).band, 'knew');
  assert.equal(lessonStrength(ans, { done: true, now: NOW + 40 * DAY }).band, 'due');
  assert.equal(recencyWeight(NOW - 52 * DAY, NOW), 0.5);
});

test('mocks come from saved exams; blanks are skipped; needs-work order', () => {
  const rows = allAnswers([['q9', 1, 'p', 5, 0]], [{ at: 3, qs: [['q1', 1, 1], ['q2', -1, 0]] }]);
  assert.deepEqual(rows, [['q1', 1, 'm', 3, 0], ['q9', 1, 'p', 5, 0]]);
  const list = needsWork({ a: { band: 'covered', percent: 0 }, b: { band: 'practice', percent: 50 }, c: { band: 'practice', percent: 20 }, d: { band: 'strong', percent: 90 }, e: { band: 'due', percent: 70 } });
  assert.deepEqual(list.map((x) => x.id), ['c', 'b', 'e', 'a']);
});
