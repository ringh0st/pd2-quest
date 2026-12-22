// Memory strength and the mock estimate: how ready you are for the exam. Shown on Me and in the progress panel.
import { useStore } from '../../state/store.js';
import { readiness, mockEstimate, readyToBook } from '../../engine/mastery.js';
import { daysUntil } from '../../engine/dates.js';
import { sections, exam } from '../../data/index.js';
import { CountUp } from '../CountUp.jsx';
import { Icon } from '../icons/Icon.jsx';

export function MemoryCard() {
  const items = useStore((s) => s.items);
  const exams = useStore((s) => s.exams);
  const examDate = useStore((s) => s.examDate);
  const ready = readiness(sections, items);
  const est = mockEstimate(exams, exam.questions);
  const bookable = readyToBook(exams, exam.questions);
  const examIn = daysUntil(examDate);
  return (
    <section className="card stack-s" aria-label="Memory strength">
      <div className="spread">
        <strong className="ic-label"><Icon name="brain" style={{ color: 'var(--primary)' }} />Memory strength</strong>
        <span style={{ fontWeight: 700, fontSize: 20 }}><CountUp value={ready} />%</span>
      </div>
      <div className="bar"><span style={{ width: `${Math.max(2, ready)}%` }} /></div>
      <span className="small muted">How well you remember this question bank (fades if reviews wait too long).</span>
      <div className="spread small">
        <span className="ic-label"><Icon name="exam" />Mock estimate</span>
        <strong>{est ? `${est.score}%` : 'take a full mock'}</strong>
      </div>
      <span className="small muted">
        {examIn != null && examIn >= 0 && <><Icon name="plan" /> Exam in {examIn} day{examIn === 1 ? '' : 's'} · </>}
        {bookable ? <><Icon name="ok" className="ic-ok" /> Ready to book: two timed full mocks at 80%+.</> : `Book when two timed full mocks reach 80%+. Pass mark is ${exam.passing}%.`}
      </span>
    </section>
  );
}
