// How well one lesson is known, with the next step: a few questions first, reading again second.
import { BANDS, evidenceLine } from '../../engine/strength.js';
import { Icon } from '../icons/Icon.jsx';
import { sfx } from '../../audio/sfx.js';

export function StrengthMeter({ percent, band }) {
  return (
    <span className={`st-meter ${band}`} role="img" aria-label={`${percent}% strength`}>
      <span style={{ width: `${Math.max(percent, band === 'covered' ? 0 : 3)}%` }} />
    </span>
  );
}

export function BandMark({ band }) {
  const mark = BANDS[band]?.mark;
  return mark ? <span className={`st-mark ${band}`} aria-hidden="true">{mark}</span> : null;
}

export function StrengthCard({ lesson, s, compact = false }) {
  const fix = `#/sprint?lesson=${lesson.id}&n=5`;
  const fixFirst = ['practice', 'due', 'covered'].includes(s.band);
  return (
    <div className={`card stack-s st-card ${s.band}`}>
      <div className="spread">
        <strong className="ic-label"><BandMark band={s.band} />{BANDS[s.band].label}</strong>
        {s.questions > 0 && <strong className="st-pct">{s.percent}%</strong>}
      </div>
      {s.questions > 0 && <StrengthMeter percent={s.percent} band={s.band} />}
      <p className="small muted" style={{ margin: 0 }}>{evidenceLine(s)}</p>
      {s.band === 'covered' && !compact && <p className="small" style={{ margin: 0 }}>You've read it. A few questions show whether it stuck.</p>}
      {s.band === 'practice' && !compact && <p className="small" style={{ margin: 0 }}>Something here hasn't stuck yet. A few questions, with their explanations, fix it fastest.</p>}
      {s.band === 'due' && !compact && <p className="small" style={{ margin: 0 }}>It's been a while. A quick check keeps it fresh.</p>}
      <div className="row wrap st-actions">
        {s.band === 'knew' ? (
          <a className="btn primary grow" href={`#/placement/lesson/${lesson.id}`} onClick={() => sfx.tap()}>Test out <Icon name="next" /></a>
        ) : s.done ? (
          <>
            <a className={`btn grow${fixFirst ? ' primary' : ''}`} href={fix} onClick={() => sfx.tap()}><Icon name="bolt" /> {fixFirst ? 'Fix it with 5 questions' : 'Keep it fresh: 5 questions'}</a>
            {!compact && <a className="btn grow" href={`#/lesson/${lesson.id}`} onClick={() => sfx.tap()}><Icon name="book" /> Read the lesson again</a>}
          </>
        ) : null}
      </div>
    </div>
  );
}
