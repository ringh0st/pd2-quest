// Home, once, for learners who started before lesson styles existed: choose how lessons look, or not now.
import { useStore, updateSettings } from '../../state/store.js';
import { sections } from '../../data/index.js';
import { Icon } from '../icons/Icon.jsx';
import { sfx } from '../../audio/sfx.js';

export function StyleOffer() {
  const asked = useStore((s) => s.settings.styleAsked);
  if (asked || !sections.some((sec) => sec.world?.lessonStyle)) return null;
  return (
    <section className="card stack-s style-offer" aria-labelledby="style-offer-title">
      <div className="row" style={{ alignItems: 'center' }}>
        <span className="pq-tile" aria-hidden="true"><Icon name="sparkles" /></span>
        <div className="grow">
          <strong id="style-offer-title">New: choose how your lessons look</strong>
          <p className="small muted" style={{ margin: 0 }}>Stories or just the facts, questions before or after. 4 quick questions.</p>
        </div>
      </div>
      <div className="break-actions">
        <a className="btn primary" href="#/style?then=/" onClick={() => sfx.tap()}>Choose my style</a>
        <button type="button" className="btn" onClick={() => { sfx.tap(); updateSettings({ styleAsked: true }); }}>Not now</button>
      </div>
    </section>
  );
}
