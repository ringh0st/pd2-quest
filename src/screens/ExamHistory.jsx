// Past mock exams: how the score moves over time, and each attempt opened up (what it says about the learner).
// Routes: #/exam/history  and  #/exam/history/<at>
import { sections, questionById, exam } from '../data/index.js';
import { useStore } from '../state/store.js';
import { examInsight, scoreTrend } from '../engine/examInsight.js';
import { ExamInsight } from '../components/exam/ExamInsight.jsx';
import { ScoreChart } from '../components/exam/ScoreChart.jsx';
import { Icon } from '../components/icons/Icon.jsx';

const lessonOf = (id) => questionById[id]?.lesson;
const when = (t) => new Date(t).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
const studiedOf = (e) => (e.qs ? examInsight(e.qs, lessonOf).studiedScore : null);
const nameOf = (e) => e.label ?? `${e.total}-question mock`;

function Attempt({ e }) {
  const pass = e.score >= exam.passing;
  return (
    <main className="screen stack" id="main">
      <div className="spread">
        <a className="icon-btn" href="#/exam/history" aria-label="All past exams"><Icon name="back" /></a>
        <h1 className="grow">{nameOf(e)}</h1>
      </div>
      <p className="muted">{when(e.at)} · {e.total} questions{e.seconds ? ` · ${Math.max(1, Math.round(e.seconds / 60))} min` : ''}{e.timed === false ? ' · untimed' : ''}</p>
      <div className="card ei-level">
        <span className="ei-big">{e.score}%</span>
        <span className="chip" style={pass ? { background: 'var(--correct-bg)' } : undefined}><Icon name={pass ? 'check' : 'dot'} size="0.9em" /> {pass ? 'pass' : 'not yet'} · pass mark {exam.passing}%</span>
      </div>
      {e.qs ? <ExamInsight rows={e.qs} score={e.score} /> : <p className="card small muted">This exam was taken before the app kept each question, so only the score and sections are here.</p>}
      <div className="card stack">
        <strong>By section</strong>
        {sections.map((s) => {
          const r = e.bySection?.[s.id];
          if (!r) return null;
          const p = Math.round((r.right / r.total) * 100);
          return (
            <div key={s.id} className="stack-s">
              <div className="spread small"><span>{s.short}</span><strong>{r.right}/{r.total} · {p}%</strong></div>
              <div className="bar" aria-hidden="true"><span style={{ width: `${Math.max(2, p)}%` }} /></div>
            </div>
          );
        })}
      </div>
      <a className="btn primary block" href="#/exam">Take another mock <Icon name="next" /></a>
    </main>
  );
}

export function ExamHistory({ at }) {
  const exams = useStore((s) => s.exams);
  const one = at ? exams.find((e) => String(e.at) === at) : null;
  if (at && one) return <Attempt e={one} />;
  const studied = exams.map(studiedOf);
  const trend = scoreTrend(exams);
  const best = exams.length ? Math.max(...exams.map((e) => e.score)) : null;
  return (
    <main className="screen stack" id="main">
      <div className="spread">
        <a className="icon-btn" href="#/exam" aria-label="Exam simulator"><Icon name="back" /></a>
        <h1 className="grow">Your past exams</h1>
      </div>
      {!exams.length ? (
        <div className="card stack-s center">
          <p>No mock exams yet. Your scores show up here after each one, so you can see yourself improve.</p>
          <a className="btn primary" href="#/exam">Take a mock <Icon name="next" /></a>
        </div>
      ) : (
        <>
          <div className="row wrap" style={{ gap: 8 }}>
            <span className="chip">{exams.length} exam{exams.length === 1 ? '' : 's'}</span>
            <span className="chip">best {best}%</span>
            {trend && <span className="chip"><Icon name={trend.delta >= 0 ? 'trend' : 'down'} size="0.9em" /> {trend.delta >= 0 ? '+' : ''}{trend.delta} since last time</span>}
          </div>
          {exams.length > 1
            ? <section className="card"><ScoreChart exams={exams} passing={exam.passing} studiedScores={studied} hrefOf={(e) => `#/exam/history/${e.at}`} /></section>
            : <p className="small muted">Take one more mock to see a line of your progress.</p>}
          <ol className="list-plain stack-s" aria-label="Every exam, newest first">
            {exams.slice().reverse().map((e, k) => {
              const pass = e.score >= exam.passing;
              const st = studied[exams.length - 1 - k];
              return (
                <li key={e.at}>
                  <a className="card link section-card" href={`#/exam/history/${e.at}`}>
                    <span className={`ic-tile ${pass ? 'correct' : 'gold'}`} aria-hidden="true"><Icon name={pass ? 'check' : 'exam'} /></span>
                    <span className="grow"><strong>{e.score}%</strong> {pass ? 'pass' : 'not yet'}<br /><span className="small muted">{when(e.at)} · {nameOf(e)}{st != null ? ` · ${st}% on studied` : ''}</span></span>
                    <Icon name="chevron" />
                  </a>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </main>
  );
}

