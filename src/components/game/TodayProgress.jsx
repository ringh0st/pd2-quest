// Today's XP goal and your level, side by side.
import { useStore } from '../../state/store.js';
import { levelFor, rankFor } from '../../engine/xp.js';
import { dayKey } from '../../engine/dates.js';
import { exam } from '../../data/index.js';
import { ProgressRing } from '../ProgressRing.jsx';
import { CountUp } from '../CountUp.jsx';
import { Icon } from '../icons/Icon.jsx';

export function TodayProgress() {
  const xp = useStore((s) => s.xp);
  const todayState = useStore((s) => s.today);
  const dailyGoal = useStore((s) => s.dailyGoal);
  const lv = levelFor(xp);
  const today = todayState.day === dayKey() ? todayState : { xp: 0 };
  const goalP = Math.min(1, today.xp / dailyGoal);
  return (
    <section className="hero stack" aria-label="Today">
      <div className="row wrap" style={{ gap: 16 }}>
        <ProgressRing value={goalP} size={84} stroke={10} color={goalP >= 1 ? 'var(--gold-meter)' : 'var(--primary)'} label={`Daily goal ${today.xp} of ${dailyGoal} XP`}>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700 }}>{goalP >= 1 ? <Icon name="target" className="ic-gold" size="1.2em" /> : <CountUp value={today.xp} />}</div>
            <div className="small muted" style={{ fontSize: 'calc(13px * var(--text-scale))' }}>/ {dailyGoal} XP</div>
          </div>
        </ProgressRing>
        <div className="grow stack-s" style={{ flex: '1 1 120px' }}>
          <div className="spread"><strong>Level {lv.level}</strong><span className="small muted">{lv.into}/{lv.span} XP</span></div>
          <div className="bar gold" role="progressbar" aria-label="Level progress" aria-valuenow={Math.round(lv.progress * 100)} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${Math.max(3, lv.progress * 100)}%` }} />
          </div>
          <span className="small muted">{rankFor(lv.level, exam.ranks)}</span>
        </div>
      </div>
    </section>
  );
}
