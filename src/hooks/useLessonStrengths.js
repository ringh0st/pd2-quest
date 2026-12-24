// Every lesson's strength (engine/strength.js), recomputed when answers, exams or finished lessons change.
import { useMemo } from 'react';
import { useStore } from '../state/store.js';
import { sections, questionById } from '../data/index.js';
import { allAnswers, strengthByLesson } from '../engine/strength.js';

const lessons = sections.flatMap((s) => s.lessons);
const lessonOf = (id) => questionById[id]?.lesson;

export function useLessonStrengths() {
  const log = useStore((s) => s.answerLog);
  const exams = useStore((s) => s.exams);
  const done = useStore((s) => s.lessons);
  return useMemo(() => strengthByLesson(lessons, allAnswers(log, exams), lessonOf, done), [log, exams, done]);
}
