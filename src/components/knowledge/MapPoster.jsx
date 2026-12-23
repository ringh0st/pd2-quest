// "See everything": the whole knowledge map as one big round poster to scroll around.
import { useLayoutEffect, useMemo, useRef } from 'react';
import { posterLayout, shortTitle, wrapLabel } from '../../engine/knowledgeMap.js';
import { themeOf } from '../../data/index.js';
import { MapLabel } from './MapLabel.jsx';

const at = (c, r, a) => [c + r * Math.cos(a), c + r * Math.sin(a)];

function Curve({ c, r1, a1, r2, a2, className, width }) {
  const [x1, y1] = at(c, r1, a1), [x2, y2] = at(c, r2, a2), [xm, ym] = at(c, (r1 + r2) / 2, a2);
  return <path className={className} d={`M${x1},${y1} Q${xm},${ym} ${x2},${y2}`} strokeWidth={width} />;
}

/** Text that runs outward along its angle, turned so it never reads upside down. */
function RadialText({ c, r, a, children, size, className, middle }) {
  const [x, y] = at(c, r, a);
  const left = Math.cos(a) < 0;
  const deg = (a * 180) / Math.PI + (left ? 180 : 0);
  return <text className={className} x={x} y={y} transform={`rotate(${deg} ${x} ${y})`} textAnchor={middle ? 'middle' : left ? 'end' : 'start'} dominantBaseline="central" fontSize={size}>{children}</text>;
}

export function MapPoster({ sections, progress, isDone, examName }) {
  const map = useMemo(() => posterLayout(sections), [sections]);
  const box = useRef(null);
  const { center: c, radii } = map;
  useLayoutEffect(() => {
    const el = box.current;
    if (el) { el.scrollLeft = c - el.clientWidth / 2; el.scrollTop = c - el.clientHeight / 2; }
  }, [c]);
  return (
    <div className="km-poster" ref={box} tabIndex={0} aria-label="The whole map. Scroll to look around.">
      <svg width={c * 2} height={c * 2} viewBox={`0 0 ${c * 2} ${c * 2}`} role="img" aria-label={`${examName}: ${progress.ideas} of ${progress.total} ideas on your map`}>
        {map.worlds.map((w, wi) => {
          const lit = progress.worlds[wi].done > 0;
          return (
            <g key={w.id} style={{ '--km-c': `var(--km-${wi % 7})` }}>
              <Curve c={c} r1={80} a1={w.angle} r2={radii.world - 60} a2={w.angle} width={14} className={`km-branch${lit ? '' : ' faded'}`} />
              {w.lessons.map((l) => {
                const done = isDone(l.id);
                const [x1, y1] = at(c, radii.lesson, l.angle), [x2, y2] = at(c, radii.lesson + 150, l.angle);
                return (
                  <g key={l.id}>
                    <Curve c={c} r1={radii.world + 60} a1={w.angle} r2={radii.lesson} a2={l.angle} width={5} className={`km-branch${done ? '' : ' faded'}`} />
                    {l.terms.map((t) => <Curve key={t.term} c={c} r1={radii.lesson + 150} a1={l.angle} r2={radii.term - 8} a2={t.angle} width={1.5} className={`km-twig${done ? '' : ' faded'}`} />)}
                    {l.terms.map((t) => <RadialText key={t.term} c={c} r={radii.term} a={t.angle} size={10} className={`km-poster-term${done ? '' : ' faded'}`}>{t.term}</RadialText>)}
                    <line className={`km-pill${done ? '' : ' faded'}`} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={26} strokeLinecap="round" />
                    <RadialText c={c} r={radii.lesson + 75} a={l.angle} size={10.5} middle className={`km-pill-text${done ? '' : ' faded'}`}>{wrapLabel(shortTitle(l.title), 22, 1)[0]}</RadialText>
                  </g>
                );
              })}
              <g className={`km-node${lit ? ' lit' : ' faded'}`}>
                <circle className="km-shape" cx={at(c, radii.world, w.angle)[0]} cy={at(c, radii.world, w.angle)[1]} r={62} />
                <MapLabel x={at(c, radii.world, w.angle)[0]} y={at(c, radii.world, w.angle)[1]} lines={wrapLabel(themeOf(w.id).name, 9, 3)} size={17} />
              </g>
            </g>
          );
        })}
        <g className="km-center">
          <circle className="km-center-face" cx={c} cy={c} r={84} />
          <MapLabel x={c} y={c - 6} lines={wrapLabel(examName, 8, 2)} size={36} />
          <text className="km-center-sub" x={c} y={c + 32} textAnchor="middle" fontSize={15} fontWeight={800}>{progress.ideas} of {progress.total} ideas</text>
        </g>
      </svg>
    </div>
  );
}
