// The lesson-style switches, shared by the quiz's result screen and Settings → Study profile.
import { PARTS, normalizeStyle, togglePart, isLastTeaching } from '../../engine/lessonStyle.js';
import { Switch, Segmented } from '../Controls.jsx';
import { iconOption } from '../settings/SettingsGroups.jsx';

export function LessonStyleEditor({ style, onChange }) {
  const s = normalizeStyle(style);
  return (
    <div className="stack-s lesson-style-editor">
      <div className="small muted">Every lesson keeps its “In plain words” card, the key idea.</div>
      {PARTS.map((p) => (
        <Switch
          key={p.id} label={p.label}
          hint={isLastTeaching(s, p.id) ? `${p.hint} Keep at least one way to learn the idea.` : p.hint}
          checked={s[p.id]} disabled={isLastTeaching(s, p.id)}
          onChange={() => onChange(togglePart(s, p.id))}
        />
      ))}
      <Segmented
        label="Quick check" value={s.quizFirst ? 'before' : 'after'}
        onChange={(v) => onChange({ ...s, quizFirst: v === 'before' })}
        options={[iconOption('after', 'book', 'After the cards'), iconOption('before', 'bolt', 'Before the cards')]}
      />
    </div>
  );
}
