// Level 3: one lesson in the middle, its key terms branching out to both sides.
import { sidesLayout, wrapLabel, shortTitle } from '../../engine/knowledgeMap.js';
import { MapLabel, SavedStar } from './MapLabel.jsx';

const CX = 200, BOX = 136;

export function LessonBranches({ lesson, color, isSaved, onTerm }) {
  const terms = lesson.terms ?? [];
  const { nodes, cy, height } = sidesLayout(terms.length, { cx: CX });
  return (
    <svg className="km-svg" viewBox={`0 0 400 ${height}`} role="group" aria-label={`${shortTitle(lesson.title)}: key terms`} style={{ '--km-c': color }}>
      {nodes.map(({ x, y, left }, i) => (
        <path key={i} className="km-branch grow" strokeWidth={3.5} d={`M${CX},${cy} C${CX + (left ? -60 : 60)},${cy} ${x + (left ? 90 : -90)},${y} ${x + (left ? BOX / 2 : -BOX / 2)},${y}`} />
      ))}
      {terms.map((term, i) => {
        const { x, y } = nodes[i];
        const lines = wrapLabel(term.term, 15, 3);
        const long = Math.max(...lines.map((l) => l.length)) > 15;
        const h = lines.length > 2 ? 60 : lines.length > 1 ? 48 : 36;
        const saved = isSaved(term);
        return (
          <g key={term.term} role="button" tabIndex={0} className="km-node km-term pop" style={{ animationDelay: `${150 + i * 40}ms` }}
            aria-label={`${term.term}${saved ? ', in your Notebook' : ''}`} aria-haspopup="dialog"
            onClick={() => onTerm(term)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTerm(term); } }}>
            <rect className="km-shape" x={x - BOX / 2} y={y - h / 2} width={BOX} height={h} rx={Math.min(h / 2, 22)} />
            <MapLabel x={x} y={y} lines={lines} size={long ? 11 : 12.5} />
            {saved && <SavedStar x={x + BOX / 2 - 6} y={y - h / 2 + 2} />}
          </g>
        );
      })}
      <g className="km-center pop" aria-hidden="true">
        <circle className="km-shadow" cx={CX} cy={cy + 5} r={54} />
        <circle className="km-world-face" cx={CX} cy={cy} r={54} />
        <MapLabel x={CX} y={cy} lines={wrapLabel(shortTitle(lesson.title), 11, 4)} size={12} />
      </g>
    </svg>
  );
}
