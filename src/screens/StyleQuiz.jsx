// "How do you like to learn?" (route #/style?then=/lesson/…): four one-tap questions suggest a lesson style, then the
// learner sees it, can switch any part, and is told it lives in Settings → Study profile. Skipping keeps every part.
import { useState } from 'react';
import { motion } from 'motion/react';
import { getState, updateSettings } from '../state/store.js';
import { STYLE_QUIZ, styleFromAnswers, normalizeStyle, styleName, styleSummary } from '../engine/lessonStyle.js';
import { LessonStyleEditor } from '../components/style/LessonStyleEditor.jsx';
import { replace } from '../hooks/useRoute.js';
import { useReducedMotion } from '../hooks/useMotionPrefs.js';
import { sfx } from '../audio/sfx.js';
import { haptic } from '../audio/haptics.js';
import { Icon } from '../components/icons/Icon.jsx';
import { HeroArt } from '../components/art/HeroArt.jsx';

/** Only in-app routes may follow the quiz. */
const safeNext = (to) => (typeof to === 'string' && /^\/[\w\-/]*$/.test(to) ? to : '/');

export function StyleQuiz({ then }) {
  const next = safeNext(then);
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [style, setStyle] = useState(null); // set once the questions are done
  const done = (chosen) => {
    sfx.levelUp(); haptic('success');
    updateSettings({ lessonStyle: chosen ? normalizeStyle(chosen) : getState().settings.lessonStyle, styleAsked: true });
    replace(next);
  };
  const skip = () => { sfx.tap(); done(null); };

  if (style) {
    return (
      <main className="screen focus" id="main">
        <div className="center stack-s">
          <HeroArt kind="plan" size={72} />
          <h1>Your lesson style: {styleName(style)}</h1>
          <p className="muted">This is how your lessons will look. Switch anything on or off.</p>
          {(() => { const { shown, hidden } = styleSummary(style); return (
            <p className="small style-summary">
              <strong>You’ll see:</strong> {shown.join(', ')}.
              {hidden.length > 0 && <> <strong>Hidden:</strong> {hidden.join(', ')}.</>}
              {style.quizFirst && <> Each lesson starts with a quick guess that never counts against you.</>}
            </p>
          ); })()}
        </div>
        <section className="card stack">
          <LessonStyleEditor style={style} onChange={setStyle} />
        </section>
        <p className="card tight small with-icon style-note">
          <Icon name="settings" />
          <span>You can change this any time in <strong>Settings → Study profile</strong>, or take this quiz again there.</span>
        </p>
        <button type="button" className="btn primary block big" onClick={() => done(style)}>Looks good <Icon name="next" /></button>
      </main>
    );
  }

  const q = STYLE_QUIZ[step];
  const pick = (a) => {
    sfx.select(); haptic('light');
    const all = { ...answers, [q.id]: a.id };
    setAnswers(all);
    if (step + 1 < STYLE_QUIZ.length) setStep(step + 1);
    else setStyle(styleFromAnswers(all));
  };
  return (
    <main className="screen focus" id="main">
      <div className="quiz-top">
        {step > 0
          ? <button className="icon-btn" onClick={() => setStep(step - 1)} aria-label="Previous question"><Icon name="back" /></button>
          : <span aria-hidden="true" />}
        <div className="bar" role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={STYLE_QUIZ.length} aria-valuenow={step}>
          <span style={{ width: `${(step / STYLE_QUIZ.length) * 100}%` }} />
        </div>
        <span className="chip">{step + 1}/{STYLE_QUIZ.length}</span>
      </div>
      <p className="small muted">How do you like to learn? There are no wrong answers.</p>
      <motion.div key={q.id} className="stack" initial={reduced ? { opacity: 0 } : { opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.22 }}>
        <h1>{q.ask}</h1>
        <div className="stack-s" role="group" aria-label={q.ask}>
          {q.answers.map((a) => (
            <button key={a.id} type="button" className={`btn block style-answer ${answers[q.id] === a.id ? 'picked' : ''}`} onClick={() => pick(a)}>
              <span className="pq-tile s" aria-hidden="true"><Icon name={a.icon} /></span>
              <span className="grow">{a.text}</span>
            </button>
          ))}
        </div>
      </motion.div>
      <button type="button" className="btn ghost block" onClick={skip}>Skip: show me everything</button>
    </main>
  );
}
