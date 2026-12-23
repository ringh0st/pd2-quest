// Level 2: one world at the top, its lessons hanging left and right off a trunk.
import { trunkLayout, wrapLabel, shortTitle } from '../../engine/knowledgeMap.js';
import { MapLabel, SavedStar } from './MapLabel.jsx';

const TX = 200, STEP = 82, TOP = 130;

export function WorldTrunk({ section, name, color, isDone, hasSaved }) {
  const lessons = section.lessons;
  const spots = trunkLayout(lessons.length, { x: TX, top: TOP, step: STEP });
  const height = TOP + lessons.length * STEP;
  const lastDone = lessons.reduce((last, l, i) => (isDone(l.id) ? i : last), -1);
  return (
    <svg className="km-svg" viewBox={`0 0 400 ${height}`} role="group" aria-label={`${name} lessons`} style={{ '--km-c': color }}>
      <line className="km-trunk faded" x1={TX} y1={60} x2={TX} y2={height - 30} strokeWidth={9} />
      {lastDone >= 0 && <line className="km-trunk grow" x1={TX} y1={60} x2={TX} y2={TOP + lastDone * STEP} strokeWidth={9} />}
      {lessons.map((lesson, i) => {
        const { x, y, left } = spots[i];
        const lit = isDone(lesson.id);
        const label = shortTitle(lesson.title);
        const ideas = lesson.terms?.length ?? 0;
        return (
          <g key={lesson.id}>
            <line className={`km-branch${lit ? '' : ' faded'}`} x1={TX} y1={y} x2={left ? x + 70 : x - 70} y2={y} strokeWidth={5} />
            <a href={`#/knowledge/${section.id}/${lesson.id}`} className={`km-node pop${lit ? ' lit' : ' faded'}`} style={{ animationDelay: `${i * 35}ms` }} aria-label={`${label}: ${lit ? `${ideas} ideas` : 'not on your map yet'}${hasSaved(lesson) ? ', in your Notebook' : ''}`}>
              <rect className="km-shape" x={x - 86} y={y - 31} width={172} height={62} rx={24} />
              <MapLabel x={x} y={y - 8} lines={wrapLabel(label, 20, 2)} size={13} />
              <text className="km-count" x={x} y={y + 19} textAnchor="middle" fontSize={11.5} fontWeight={800}>{lit ? `${ideas} ideas` : 'not yet'}</text>
              {hasSaved(lesson) && <SavedStar x={x + 80} y={y - 27} />}
            </a>
          </g>
        );
      })}
      <g className="km-center pop" aria-hidden="true">
        <circle className="km-world-face" cx={TX} cy={56} r={46} />
        <MapLabel x={TX} y={56} lines={wrapLabel(name, 9, 3)} size={14} />
      </g>
    </svg>
  );
}
