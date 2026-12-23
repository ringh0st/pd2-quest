// A lesson that isn't finished yet: its words stay hidden until it is.
import { shortTitle, wrapLabel } from '../../engine/knowledgeMap.js';
import { MapLabel } from './MapLabel.jsx';
import { Icon } from '../icons/Icon.jsx';

export function NotYetLesson({ lesson }) {
  const n = lesson.terms?.length ?? 0;
  return (
    <div className="stack km-notyet">
      <svg className="km-svg" viewBox="0 0 400 380" aria-hidden="true">
        {Array.from({ length: n }, (_, i) => {
          const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
          return <circle key={i} className="km-ghost" cx={200 + 150 * Math.cos(a)} cy={190 + 150 * Math.sin(a)} r={9} />;
        })}
        <g className="km-node faded">
          <circle className="km-shape" cx={200} cy={190} r={72} />
          <MapLabel x={200} y={190} lines={wrapLabel(shortTitle(lesson.title), 14, 4)} size={14} />
        </g>
      </svg>
      <p className="center">{n} ideas wait here. Finish the lesson and they grow onto your map.</p>
      <a className="btn primary block big" href={`#/lesson/${lesson.id}`}><Icon name="play" /> Start this lesson</a>
    </div>
  );
}
