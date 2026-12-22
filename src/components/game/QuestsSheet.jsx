// Today's quests in a slide-up panel (from Home's Quests shortcut and the map's Reward tile).
import { Sheet } from '../Sheet.jsx';
import { DailyQuests } from './DailyQuests.jsx';
import { Icon } from '../icons/Icon.jsx';

export function QuestsSheet({ open, onClose }) {
  return (
    <Sheet open={open} onClose={onClose} labelledBy="quests-title">
      <div className="stack">
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close quests"><Icon name="close" /></button>
        </div>
        <DailyQuests />
      </div>
    </Sheet>
  );
}
