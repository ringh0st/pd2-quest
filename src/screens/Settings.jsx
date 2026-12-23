import { track, TRACKS, visibleTrackIds, switchTrack } from '../lib/track.js';
import { APP_NAME, APP_VERSION, STUDIO_NAME } from '../lib/appInfo.js';
import { useRef, useState } from 'react';
import { useStore, updateSettings, setState, resetProgress, exportProgress, importProgress } from '../state/store.js';
import { FEEL_PRESETS, presetFor } from '../state/feelPresets.js';
import { InstallHelpButton } from '../components/InstallHelp.jsx';
import { Switch, Segmented } from '../components/Controls.jsx';
import { hasAnalytics, analyticsAllowed, setAnalyticsAllowed } from '../lib/analytics.js';
import { go } from '../hooks/useRoute.js';
import { useFeedback } from '../components/Feedback.jsx';
import { ReminderSettings } from '../components/ReminderSettings.jsx';
import { iconOption, LookSettings, ReadingSettings, SoundSettings } from '../components/settings/SettingsGroups.jsx';
import { Icon } from '../components/icons/Icon.jsx';
import { sfx } from '../audio/sfx.js';
import { LessonStyleEditor } from '../components/style/LessonStyleEditor.jsx';
import { styleName } from '../engine/lessonStyle.js';
import { sections, themeOf } from '../data/index.js';

/** Study profile → Lesson style: the parts lessons show, and the quiz again. */
function LessonStyleSettings() {
  const style = useStore((s) => s.settings.lessonStyle);
  const worlds = sections.filter((sec) => sec.world?.lessonStyle).map((sec) => themeOf(sec.id).name);
  return (
    <>
    <a className="style-quiz-row" href="#/style?then=/settings" onClick={() => sfx.tap()}>
      <span className="pq-tile" data-tone="gold" aria-hidden="true"><Icon name="review" /></span>
      <span className="grow"><strong>Find my study style</strong><span className="small muted">A short quiz. Take it again any time.</span></span>
      <Icon name="next" />
    </a>
    <details className="disclosure lesson-style-settings">
      <summary><Icon name="sparkles" /> <span className="grow">Lesson style: <strong>{styleName(style)}</strong></span> <Icon name="down" className="disclosure-chev" /></summary>
      <div className="stack-s" style={{ marginTop: 10 }}>
        {worlds.length === 0 && <p className="small muted">This exam’s lessons always show every part.</p>}
        {worlds.length > 0 && worlds.length < sections.length && <p className="small muted">Used in {worlds.join(', ')}.</p>}
        <LessonStyleEditor style={style} onChange={(v) => updateSettings({ lessonStyle: v, styleAsked: true })} />
      </div>
    </details>
    </>
  );
}


export function Settings() {
  const s = useStore();
  const st = s.settings;
  const { showToast } = useFeedback();
  const fileRef = useRef(null);
  const preset = presetFor(st);
  const backup = () => {
    const blob = new Blob([exportProgress()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${track.id}-quest-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    showToast(<><Icon name="download" /> Backup saved</>);
  };
  const restore = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!confirm('Replace your current progress with this backup?')) return;
    showToast(importProgress(await file.text()) ? <><Icon name="ok" /> Progress restored</> : `That file isn’t a ${APP_NAME} backup`);
  };
  return (
    <main className="screen" id="main">
      <div className="topbar">
        <button className="icon-btn" onClick={() => go('/me')} aria-label="Back"><Icon name="back" /></button>
        <h1 className="grow pq-head"><span className="pq-tile s" data-tone="muted"><Icon name="settings" /></span><span>Settings</span></h1>
      </div>
      <InstallHelpButton />

      <section className="card stack" id="study-profile" aria-labelledby="study-profile-title">
        <h2 className="pq-head" id="study-profile-title"><span className="pq-tile"><Icon name="target" /></span><span>Study profile</span></h2>
        <p className="small muted">How you like to learn, and what you’re aiming for.</p>
        <LessonStyleSettings />
        <Segmented
          label="Studying for" value={track.id} onChange={(id) => id !== track.id && switchTrack(id)}
          options={visibleTrackIds().map((id) => [id, TRACKS[id].short])}
        />
        <p className="small muted">Each exam keeps its own progress, streak and coins. Settings are shared.</p>
        <Segmented label="Daily goal (XP)" value={s.dailyGoal} onChange={(v) => setState({ dailyGoal: v })} options={[[20, '20'], [50, '50'], [100, '100'], [150, '150']]} />
        <Switch
          label="Ask how sure I am" hint="Check · Sure or Check · Guessing in practice. Lucky guesses come back sooner."
          checked={st.askConfidence !== false} onChange={(v) => updateSettings({ askConfidence: v })}
        />
        <Segmented
          label="Break reminders" value={st.breakMinutes ?? 30} onChange={(v) => updateSettings({ breakMinutes: v })}
          options={[[0, 'Off'], [25, '25 min'], [30, '30 min'], [45, '45 min']]}
        />
        <Segmented label="Questions per round" value={st.sprintSize} onChange={(v) => updateSettings({ sprintSize: v })} options={[[3, '3'], [5, '5'], [8, '8'], [10, '10']]} />
        <Segmented label="Focus timer (minutes)" value={st.focusMinutes} onChange={(v) => updateSettings({ focusMinutes: v })} options={[[0, 'Off'], [5, '5'], [10, '10'], [15, '15'], [25, '25']]} />
        <div className="field">
          <label htmlFor="exam-date" className="pq-label"><Icon name="plan" /> Exam date (optional, tap to pick)</label>
          <div className="row">
            <input id="exam-date" className="input grow" type="date" value={s.examDate} onChange={(e) => setState({ examDate: e.target.value })} />
            {s.examDate && <button type="button" className="btn small" onClick={() => setState({ examDate: '' })}>No date yet</button>}
          </div>
          <p className="small muted">Changed your booking? Pick the new day and your plan rebuilds. Not booked yet? Leave it empty: you still get a gentle daily amount.</p>
        </div>
        <div className="field">
          <label htmlFor="name">Your name (optional, stays on this device)</label>
          <input id="name" className="input" value={s.name} maxLength={24} onChange={(e) => setState({ name: e.target.value })} autoComplete="given-name" />
        </div>
        {hasAnalytics() && <AnalyticsSwitch />}
      </section>

      <ReminderSettings />

      <section className="card stack">
        <h2 className="pq-head"><span className="pq-tile" data-tone="gold"><Icon name="palette" /></span><span>Feel</span></h2>
        <Segmented
          label="How do you like it?" value={preset ?? 'custom'}
          onChange={(v) => FEEL_PRESETS[v] && updateSettings(FEEL_PRESETS[v].settings)}
          options={Object.entries(FEEL_PRESETS).map(([k, p]) => iconOption(k, p.icon, p.label))}
        />
        {!preset && <p className="small muted">Custom mix. Tap a preset to reset all of these at once.</p>}
        <LookSettings />
      </section>

      <section className="card stack" aria-labelledby="sound-title">
        <h2 className="pq-head" id="sound-title"><span className="pq-tile" data-tone="flame"><Icon name="bell" /></span><span>Sound &amp; feel</span></h2>
        <SoundSettings />
      </section>

      <section className="card stack">
        <h2 className="pq-head"><span className="pq-tile" data-tone="teal"><Icon name="book" /></span><span>Reading</span></h2>
        <ReadingSettings />
      </section>

      <section className="card stack">
        <h2 className="pq-head"><span className="pq-tile" data-tone="flame"><Icon name="database" /></span><span>Data</span></h2>
        <p className="small muted">Your progress stays on this phone only. No account, no tracking. Save a backup now and then, because a browser can clear site data.</p>
        <div className="pq-btn-grid">
          <button className="btn" onClick={backup}><Icon name="download" /> Save backup</button>
          <button className="btn" onClick={() => fileRef.current?.click()}><Icon name="upload" /> Restore</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={restore} aria-label="Choose a backup file" />
        </div>
        <button className="btn" onClick={() => {
          if (confirm('Reset all progress? XP, streak and reviews will be cleared. Settings stay.')) { resetProgress(); showToast(<><Icon name="sparkles" /> Fresh start</>); }
        }}><Icon name="retry" /> Reset progress</button>
      </section>
      <p className="small muted center">{APP_NAME} v{APP_VERSION} · by {STUDIO_NAME} · Original practice content, not affiliated with Salesforce.</p>
    </main>
  );
}

function AnalyticsSwitch() {
  const [on, setOn] = useState(analyticsAllowed);
  return (
    <Switch
      label="Help count visits" hint="Anonymous, cookie-free visit counts (Cloudflare). Off unless you switch it on."
      checked={on} onChange={(v) => { setAnalyticsAllowed(v); setOn(v); }}
    />
  );
}
