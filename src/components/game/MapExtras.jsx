// A small column beside the world map, like the side tiles in other learning apps, kept calm on purpose:
// at most two tiles, each only while it has something (saved notes, a quest reward ready), no countdowns, no red dots.
import { useState } from 'react';
import { useStore } from '../../state/store.js';
import { questsToClaim } from '../../game/quests.js';
import { dayKey } from '../../engine/dates.js';
import { QuestsSheet } from './QuestsSheet.jsx';
import { Icon } from '../icons/Icon.jsx';
import { sfx } from '../../audio/sfx.js';

/** What the column has to show now, so the map makes room for it only when there is something. */
export function useMapExtras() {
  const open = useStore((s) => s.notebook.filter((e) => !e.learned).length);
  const rewards = useStore((s) => questsToClaim(s.day, dayKey()).length);
  return { open, rewards, any: open > 0 || rewards > 0 };
}

export function MapExtras({ open, rewards }) {
  const [quests, setQuests] = useState(false);
  return (
    <nav className="map-extras" aria-label="Notebook and rewards">
      {open > 0 && (
        <a className="map-tile" href="#/notebook" onClick={() => sfx.tap()} aria-label={`Notebook, ${open} saved`}>
          <Icon name="notebook" size="1.5em" />
          <span aria-hidden="true">Notebook</span>
          <span className="map-tile-n" aria-hidden="true">{open}</span>
        </a>
      )}
      {rewards > 0 && (
        <button type="button" className="map-tile reward" onClick={() => { sfx.tap(); setQuests(true); }} aria-haspopup="dialog" aria-label={`Reward ready: ${rewards} quest${rewards === 1 ? '' : 's'} to claim`}>
          <Icon name="gift" size="1.5em" />
          <span aria-hidden="true">Reward</span>
        </button>
      )}
      <QuestsSheet open={quests} onClose={() => setQuests(false)} />
    </nav>
  );
}
