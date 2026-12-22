// "Your progress": opened from the streak chip, so progress is one tap away instead of filling Home.
import { Sheet } from '../Sheet.jsx';
import { TodayProgress } from './TodayProgress.jsx';
import { MemoryCard } from './MemoryCard.jsx';
import { Icon } from '../icons/Icon.jsx';

export function ProgressSheet({ open, onClose }) {
  return (
    <Sheet open={open} onClose={onClose} labelledBy="progress-title">
      <div className="stack">
        <div className="spread">
          <h2 id="progress-title" className="grow" style={{ margin: 0 }}>Your progress</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        </div>
        <TodayProgress />
        <MemoryCard />
        <a className="btn block" href="#/me" onClick={onClose}>Everything in Me <Icon name="next" /></a>
      </div>
    </Sheet>
  );
}
