// Home's two everyday extras: the notebook and today's quests. Everything else lives in Me.
import { useState } from 'react';
import { useStore } from '../../state/store.js';
import { questsFor } from '../../game/quests.js';
import { dayKey } from '../../engine/dates.js';
import { QuestsSheet } from '../game/QuestsSheet.jsx';
import { Icon } from '../icons/Icon.jsx';
import { sfx } from '../../audio/sfx.js';

export function HomeShortcuts() {
  const notebook = useStore((s) => s.notebook);
  const day = useStore((s) => s.day);
  const [quests, setQuests] = useState(false);
  const today = dayKey();
  const claimed = day?.key === today ? day.claimed.length : 0;
  const total = questsFor(today).length;
  const open = notebook.filter((e) => !e.learned).length;
  return (
    <nav className="home-shortcuts" aria-label="Notebook and quests">
      <a className="home-shortcut" href="#/notebook" onClick={() => sfx.tap()}>
        <span className="home-shortcut-ic" aria-hidden="true"><Icon name="notebook" /></span>
        <span className="home-shortcut-text"><strong>Notebook</strong><span className="small muted">{open ? `${open} saved` : 'Save terms'}</span></span>
      </a>
      <button type="button" className="home-shortcut" onClick={() => setQuests(true)} aria-haspopup="dialog">
        <span className="home-shortcut-ic gold" aria-hidden="true"><Icon name="target" /></span>
        <span className="home-shortcut-text"><strong>Quests</strong><span className="small muted">{claimed} of {total} today</span></span>
      </button>
      <QuestsSheet open={quests} onClose={() => setQuests(false)} />
    </nav>
  );
}
