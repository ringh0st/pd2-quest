// Level 2: one world at the top, its lessons hanging left and right off a trunk.
import { trunkLayout, wrapLabel, shortTitle } from '../../engine/knowledgeMap.js';
import { MapLabel, SavedStar } from './MapLabel.jsx';
import { BANDS } from '../../engine/strength.js';

const TX = 200, STEP = 82, TOP = 130;

export function WorldTrunk({ section, name, color, isDone, hasSaved, strengths = {} }) {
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
        const st = strengths[lesson.id];
        const band = st?.band ?? (isDone(lesson.id) ? 'covered' : 'new');
        const lit = isDone(lesson.id) || band === 'knew';
        const label = shortTitle(lesson.title);
        const ideas = lesson.terms?.length ?? 0;
        const word = lit ? BANDS[band].label : 'not yet';
        const mark = band === 'practice' || band === 'due' ? BANDS[band].mark : null;
        const fill = st?.questions ? st.percent : 0;
        return (
          <g key={lesson.id}>
            <line className={`km-branch${lit ? '' : ' faded'}`} x1={TX} y1={y} x2={left ? x + 70 : x - 70} y2={y} strokeWidth={5} />
            <a href={`#/knowledge/${section.id}/${lesson.id}`} className={`km-node pop${lit ? ' lit' : ' faded'} st-${band}`} style={{ animationDelay: `${i * 35}ms` }} aria-label={`${label}: ${lit ? `${word}${st?.questions ? `, ${st.percent}%` : ''}, ${ideas} ideas` : 'not on your map yet'}${hasSaved(lesson) ? ', in your Notebook' : ''}`}>
              <rect className="km-shape" x={x - 86} y={y - 35} width={172} height={70} rx={24} />
              <MapLabel x={x} y={wrapLabel(label, 20, 2).length > 1 ? y - 16 : y - 10} lines={wrapLabel(label, 20, 2)} size={13} />
              <text className="km-count" x={x} y={y + 11} textAnchor="middle" fontSize={11.5} fontWeight={800}>{word}</text>
              {lit && <rect className="st-track" x={x - 60} y={y + 21} width={120} height={6} rx={3} />}
              {lit && fill > 0 && <rect className="st-fill" x={x - 60} y={y + 21} width={Math.max(6, 120 * fill / 100)} height={6} rx={3} />}
              {mark && <g className={`st-badge ${band}`} aria-hidden="true"><circle cx={x - 80} cy={y - 31} r={10} /><text x={x - 80} y={y - 30.5} textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={900}>{mark}</text></g>}
              {hasSaved(lesson) && <SavedStar x={x + 80} y={y - 31} />}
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
