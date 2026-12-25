// One quiet line on Home, only while a lesson needs practice or is due for a check: a way into #/knowledge/work.
import { useLessonStrengths } from '../../hooks/useLessonStrengths.js';
import { needsWork } from '../../engine/strength.js';
import { Icon } from '../icons/Icon.jsx';
import { sfx } from '../../audio/sfx.js';

export function NeedsWorkLine() {
  const list = needsWork(useLessonStrengths());
  const practice = list.filter((s) => s.band === 'practice').length;
  const due = list.filter((s) => s.band === 'due').length;
  if (!practice && !due) return null;
  const words = [practice && `${practice} topic${practice === 1 ? '' : 's'} need${practice === 1 ? 's' : ''} practice`, due && `${due} due for a check`].filter(Boolean).join(' · ');
  return (
    <a className={`card link needs-work-line${practice ? ' practice' : ''}`} href="#/knowledge/work" onClick={() => sfx.tap()}>
      <span className={`st-mark ${practice ? 'practice' : 'due'}`} aria-hidden="true">{practice ? '!' : '↻'}</span>
      <span className="grow small"><strong>{words}</strong></span>
      <Icon name="chevron" />
    </a>
  );
}
