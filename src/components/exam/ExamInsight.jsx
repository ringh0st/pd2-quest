// What a mock says about the learner: the score on lessons already studied, what slipped, what they knew
// without the lesson, and what simply isn't studied yet (engine/examInsight.js).
import { questionById, lessonById } from '../../data/index.js';
import { examInsight } from '../../engine/examInsight.js';
import { Icon } from '../icons/Icon.jsx';

const lessonOf = (id) => questionById[id]?.lesson;

function LessonLinks({ ids, href, verb }) {
  if (!ids.length) return null;
  return (
    <ul className="list-plain stack-s ei-links">
      {ids.slice(0, 6).map((id) => lessonById[id] && (
        <li key={id}><a className="btn ghost small" href={href(id)}><span className="grow">{lessonById[id].title}</span><span className="small muted">{verb}</span><Icon name="chevron" /></a></li>
      ))}
    </ul>
  );
}

export function ExamInsight({ rows, score }) {
  if (!rows?.length) return null;
  const r = examInsight(rows, lessonOf);
  const { slipping, knew, solid, new: fresh } = r.groups;
  return (
    <section className="card stack ei" aria-labelledby="ei-title">
      <h2 id="ei-title" className="ei-head">What this exam says</h2>
      {r.studiedScore != null ? (
        <div className="ei-level">
          <span className="ei-big">{r.studiedScore}%</span>
          <span className="small">on what you’ve studied <span className="muted">({solid.length} of {r.studiedTotal}). Overall {score}%: questions from lessons you haven’t done yet don’t count here.</span></span>
        </div>
      ) : (
        <p className="small muted">None of these questions came from lessons you’d finished, so this exam shows what you knew before studying.</p>
      )}

      {slipping.length > 0 && (
        <div className="ei-group slipping">
          <p className="ei-row"><Icon name="warn" /><strong>{slipping.length} learned, then missed</strong></p>
          <p className="small muted">You did these lessons, but the idea didn’t hold. This is your real gap. Fix each with a few questions:</p>
          <LessonLinks ids={r.revisit} href={(id) => `#/sprint?lesson=${id}&n=5`} verb="5 questions" />
          <a className="small" href="#/knowledge/work">Everything that needs work <Icon name="chevron" size="0.9em" /></a>
        </div>
      )}
      {knew.length > 0 && (
        <div className="ei-group knew">
          <p className="ei-row"><Icon name="sparkles" /><strong>{knew.length} right without the lesson</strong></p>
          <p className="small muted">You knew these before studying them.{r.testOut.length ? ' Test out and skip the cards:' : ''}</p>
          <LessonLinks ids={r.testOut} href={(id) => `#/placement/lesson/${id}`} verb="test out" />
        </div>
      )}
      <p className="ei-row small"><Icon name="check" /><span><strong>{solid.length}</strong> learned and right: it stuck</span></p>
      <p className="ei-row small"><Icon name="leaf" /><span><strong>{fresh.length}</strong> not studied yet and missed: expected, they come with the lessons</span></p>
      {r.blanks > 0 && <p className="ei-row small muted"><Icon name="dot" /><span>{r.blanks} left blank: not counted</span></p>}
    </section>
  );
}
