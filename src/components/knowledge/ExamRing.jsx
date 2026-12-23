// Level 1 of the knowledge map: the exam in the middle, its worlds around it.
import { ringLayout, wrapLabel } from '../../engine/knowledgeMap.js';
import { themeOf } from '../../data/index.js';
import { MapLabel } from './MapLabel.jsx';

const CX = 200, CY = 280;

export function ExamRing({ sections, progress, examName }) {
  const spots = ringLayout(sections.length, { cx: CX, cy: CY });
  return (
    <svg className="km-svg" viewBox="0 0 400 560" role="group" aria-label={`${examName} knowledge map`}>
      {sections.map((sec, i) => {
        const lit = progress.worlds[i].done > 0;
        const { x, y } = spots[i];
        return <path key={sec.id} className={`km-branch grow${lit ? '' : ' faded'}`} style={{ '--km-c': `var(--km-${i % 7})` }} d={`M${CX},${CY} Q${(CX + x) / 2 + (y - CY) * 0.12},${(CY + y) / 2 - (x - CX) * 0.12} ${x},${y}`} strokeWidth={9} />;
      })}
      {sections.map((sec, i) => {
        const w = progress.worlds[i];
        const lit = w.done > 0;
        const { x, y } = spots[i];
        const r = lit ? 52 : 46;
        const name = themeOf(sec.id).name;
        return (
          <a key={sec.id} href={`#/knowledge/${sec.id}`} className={`km-node pop${lit ? ' lit' : ' faded'}`} style={{ '--km-c': `var(--km-${i % 7})`, animationDelay: `${i * 60}ms` }} aria-label={`${name}: ${w.done} of ${w.lessons} lessons`}>
            {lit && <circle className="km-shadow" cx={x} cy={y + 5} r={r} />}
            <circle className="km-shape" cx={x} cy={y} r={r} />
            <MapLabel x={x} y={y - (lit ? 8 : 0)} lines={wrapLabel(name, 9, 3)} size={14} />
            {lit && <text className="km-count" x={x} y={y + 26} textAnchor="middle" fontSize={12.5} fontWeight={800}>{w.done} of {w.lessons}</text>}
          </a>
        );
      })}
      <g className="km-center pop" aria-hidden="true">
        <circle className="km-center-ledge" cx={CX} cy={CY + 6} r={62} />
        <circle className="km-center-face" cx={CX} cy={CY} r={62} />
        <MapLabel x={CX} y={CY - 6} lines={wrapLabel(examName, 8, 2)} size={examName.length > 4 ? 20 : 32} />
        <text className="km-center-sub" x={CX} y={CY + 22} textAnchor="middle" fontSize={13} fontWeight={800}>your map</text>
      </g>
    </svg>
  );
}
