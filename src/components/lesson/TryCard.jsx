// A "Try it" card: one small hands-on task (code to run, or a place in Setup to look at), for learners who learn by
// doing. "I tried it" pays a little XP once and asks one quick question; "No org? Show me" tells what they'd see.
import { useState } from 'react';
import { useStore, markTried } from '../../state/store.js';
import { tryKey, TRY_XP } from '../../engine/tryIt.js';
import { CodeBlock } from '../CodeBlock.jsx';
import { Rich } from '../../lib/rich.jsx';
import { Icon } from '../icons/Icon.jsx';
import { useFeedback } from '../Feedback.jsx';
import { sfx } from '../../audio/sfx.js';
import { haptic } from '../../audio/haptics.js';

export function TryCard({ card, lessonId, cardIndex }) {
  const key = tryKey(lessonId, cardIndex);
  const done = useStore((s) => !!s.tried[key]);
  const [open, setOpen] = useState(null); // 'hint' | 'show' | null
  const [checking, setChecking] = useState(false);
  const [picked, setPicked] = useState(null);
  const { showToast } = useFeedback();
  const code = card.mode === 'code';

  const tried = () => {
    if (markTried(key)) { sfx.done(); haptic('success'); showToast({ text: `Nice, you did it yourself! +${TRY_XP} XP`, icon: 'hand' }); }
    else sfx.tap();
    setChecking(true);
  };
  const toggle = (what) => { sfx.tap(); setOpen((o) => (o === what ? null : what)); };

  if (checking) {
    const right = picked === card.check.answer;
    return (
      <div className="try-body">
        <p><strong>Quick check:</strong> <Rich text={card.check.q} /></p>
        <div className="try-options" role="group" aria-label="Choose an answer">
          {card.check.options.map((o, k) => (
            <button
              key={o} type="button" aria-pressed={picked === k}
              className={`btn${picked === null ? '' : k === card.check.answer ? ' try-right' : picked === k ? ' try-wrong' : ''}`}
              disabled={picked !== null}
              onClick={() => { setPicked(k); if (k === card.check.answer) { sfx.correct(); haptic('success'); } else { sfx.wrong(); haptic('light'); } }}
            ><Rich text={o} />{picked !== null && k === card.check.answer && <Icon name="check" label="right answer" />}</button>
          ))}
        </div>
        {picked !== null && (
          <div className="try-note" role="status">
            <small>{right ? 'That’s it' : 'Not quite'}</small>
            <span><Rich text={card.why ?? card.see} /></span>
          </div>
        )}
        {picked === null && <button type="button" className="btn small" onClick={() => { sfx.tap(); setChecking(false); }}><Icon name="back" /> Back to the task</button>}
      </div>
    );
  }

  return (
    <div className="try-body">
      <div className="try-meta">
        <span><Icon name="hand" /> Your turn</span>
        <span><Icon name="timer" /> {card.minutes} min</span>
        <span>{code ? (card.changes ? 'Undoes itself' : 'Read-only, safe') : 'No code'}</span>
        {done && <span className="try-done-chip"><Icon name="ok" /> Done</span>}
      </div>
      {card.path && (
        <p className="try-path" aria-label={`Where: ${card.path.join(', then ')}`}>
          {card.path.map((p, k) => <span key={p} className={k === card.path.length - 1 ? 'here' : ''}>{k === 0 && <Icon name="settings" />}{p}{k < card.path.length - 1 && <Icon name="chevron" />}</span>)}
        </p>
      )}
      <ol className="try-steps">{card.steps.map((s) => <li key={s}><span><Rich text={s} /></span></li>)}</ol>
      {code && <CodeBlock code={card.code} lang={card.lang} />}
      <div className="try-note"><small>{code ? 'You should see' : 'Look for'}</small><span><Rich text={card.see} /></span></div>
      {open === 'hint' && card.hint && <div className="try-note hint" role="status"><small>Hint</small><span><Rich text={card.hint} /></span></div>}
      {open === 'show' && <div className="try-note show" role="status"><small>What you’d see</small><span><Rich text={card.show} /></span></div>}
      <div className="try-actions">
        <button type="button" className="btn primary try-main" onClick={tried}><Icon name="check" /> {code ? 'I tried it' : 'I found it'}</button>
        {card.hint && <button type="button" className="btn small" aria-expanded={open === 'hint'} onClick={() => toggle('hint')}><Icon name="idea" /> Hint</button>}
        <button type="button" className="btn small" aria-expanded={open === 'show'} onClick={() => toggle('show')}><Icon name="eye" /> No org? Show me</button>
      </div>
      <p className="try-safe"><Icon name="test" /> <span>Use a free Developer Edition org or a Trailhead Playground, never a work org.</span></p>
    </div>
  );
}
