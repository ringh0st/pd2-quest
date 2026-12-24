// Lesson: swipe through 4-7 tiny cards, then 2-3 check questions, then a celebration.
import { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { lessonById, sectionById, questionById } from '../data/index.js';
import { completeLesson, earn, getState, saveStars, checkBadges } from '../state/store.js';
import { XP } from '../engine/xp.js';
import { CodeBlock } from '../components/CodeBlock.jsx';
import { PracticeRunner } from '../components/PracticeRunner.jsx';
import { Rich } from '../lib/rich.jsx';
import { TryCard } from '../components/lesson/TryCard.jsx';
import { termMatcher, firstMentions, cardTextsOf } from '../lib/terms.js';
import { go } from '../hooks/useRoute.js';
import { useReducedMotion } from '../hooks/useMotionPrefs.js';
import { useSwipe } from '../hooks/useSwipe.js';
import { sfx } from '../audio/sfx.js';
import { haptic } from '../audio/haptics.js';
import { badgeContext } from '../state/selectors.js';
import { starsFor } from '../game/worlds.js';
import { nextLevelAfter } from '../state/gameSelectors.js';
import { WinScreen } from '../components/game/WinScreen.jsx';
import { ParkIt } from '../components/ParkIt.jsx';
import { QuickSettings } from '../components/settings/QuickSettings.jsx';
import { Icon } from '../components/icons/Icon.jsx';
import { saveRun, loadRun, clearRun, questionsFor } from '../state/runSession.js';
import { useStudyScreen } from '../hooks/useStudyScreen.js';
import { SpeakButton } from '../components/SpeakButton.jsx';
import { cardSpeech, termSpeech } from '../lib/speechText.js';
import { useShortcuts } from '../hooks/useShortcuts.js';
import { FeedbackButton } from '../components/FeedbackButton.jsx';
import { AdminEditButton } from '../components/admin/AdminEditButton.jsx';
import { DiagramCard } from '../components/lesson/DiagramCard.jsx';
import { ExampleList, FormTable } from '../components/language/LanguageCards.jsx';
import { useContentVersion } from '../hooks/useContentVersion.js';
import { artUrl } from '../lib/art.js';
import { useStore } from '../state/store.js';
import { FULL_STYLE, normalizeStyle, visibleCardIndexes, styleName } from '../engine/lessonStyle.js';
import { SaveButton } from '../components/notebook/SaveButton.jsx';
import { cardEntry, termEntry, canSaveCard } from '../engine/notebook.js';

const KIND_LABEL = {
  text: '', code: 'Code', list: '',
  try: <span className="ic-label"><Icon name="hand" />Try it</span>,
  tip: <span className="ic-label"><Icon name="idea" />Memory hook</span>,
  trap: <span className="ic-label"><Icon name="warn" />Exam trap</span>,
  examples: <span className="ic-label"><Icon name="speaker" />Examples</span>,
  table: <span className="ic-label"><Icon name="layers" />Forms</span>,
  diagram: <span className="ic-label"><Icon name="glance" />At a glance</span>,
};

/** One clear label per card. Titled teaching cards get their own label instead of a doubled one. */
function cardLabel(card) {
  const t = card.title ?? '';
  if (t === 'In plain words') return { label: <span className="ic-label"><Icon name="chat" />In plain words</span>, title: null };
  // The everyday comparison card: titled by its own picture ("An apartment building"), labelled "Picture it"
  if (card.picture || t.startsWith('Think of it like')) return { label: <span className="ic-label"><Icon name="sparkles" />Picture it</span>, title: t };
  if (t === 'Remember it') return { label: KIND_LABEL.tip, title: null };
  if ((card.type === 'examples' && t === 'Examples') || (card.type === 'table' && t === 'Forms')) return { label: KIND_LABEL[card.type], title: null };
  return { label: KIND_LABEL[card.type] || '', title: t || null };
}

/** The texts on a card that can hold key terms, in the order the card shows them. */

/** What a lesson card shows. `glossary(owner)` marks key terms in each text; `tools` sits in the corner. */
export function CardContent({ card, glossary = () => undefined, tools, place }) {
  const last = cardTextsOf(card).length - 1;
  return (
    <>
      <div className="card-head">
        {cardLabel(card).label && <div className="kind">{cardLabel(card).label}</div>}
        <div className="lesson-card-tools">{tools}</div>
      </div>
      {artUrl(card.art) && <figure className="card-art"><img src={artUrl(card.art)} alt={card.alt ?? ''} width="360" height="220" decoding="async" /></figure>}
      {cardLabel(card).title && <h2><Rich text={cardLabel(card).title} /></h2>}
      {card.body && card.type !== 'code' && card.type !== 'diagram' && <p><Rich text={card.body} glossary={glossary(0)} /></p>}
      {card.type === 'list' && <ul>{card.items.map((it, k) => <li key={k}><Rich text={it} glossary={glossary(1 + k)} /></li>)}</ul>}
      {card.type === 'code' && <><CodeBlock code={card.code} lang={card.lang} />{card.body && <p className="small"><Rich text={card.body} glossary={glossary(last)} /></p>}</>}
      {card.type === 'examples' && <ExampleList items={card.items} />}
      {card.type === 'table' && <FormTable head={card.head} rows={card.rows} />}
      {card.type === 'diagram' && <DiagramCard card={card} glossary={glossary} />}
      {card.type === 'try' && place && <TryCard card={card} lessonId={place.lesson} cardIndex={place.card} />}
    </>
  );
}

export function Lesson({ id, startCard }) {
  useStudyScreen();
  const lesson = lessonById[id];
  // The learner's lesson style (engine/lessonStyle.js), in worlds whose lessons are ready for it
  const savedStyle = useStore((st) => st.settings.lessonStyle);
  const styled = !!(lesson && sectionById[lesson.section]?.world?.lessonStyle);
  const style = styled ? normalizeStyle(savedStyle) : FULL_STYLE;
  const linkedCard = startCard !== undefined && !Number.isNaN(Number(startCard)) ? Number(startCard) : null;
  // Parts the style hides come back with one tap; a feedback link to a hidden card shows them all
  const [showAll, setShowAll] = useState(() => linkedCard !== null && lesson && !visibleCardIndexes(lesson.cards, style).includes(linkedCard));
  const order = useMemo(() => (lesson ? (showAll ? lesson.cards.map((_, k) => k) : visibleCardIndexes(lesson.cards, style)) : []), [lesson, showAll, style.story, style.explain, style.code, style.try, style.traps, style.summary]); // eslint-disable-line react-hooks/exhaustive-deps
  // Pick up where you left off: the card you were on, or the quick check mid-way.
  const [saved] = useState(() => (lesson ? loadRun(lesson.id) : null));
  // Questions first: a warm-up before the cards. It never fails the lesson: after the cards, only the warm-up's
  // misses come back, and the stars count a question right if it was right either time. All right: offer a skip.
  const [preResult, setPreResult] = useState(() => saved?.preResult ?? null);
  const [phase, setPhase] = useState(() => {
    if (linkedCard !== null) return 'cards';
    if (saved?.phase === 'check' && saved.runner) return saved.pre ? 'pre' : 'check';
    if (saved?.phase === 'known' && saved.preResult) return 'known';
    if (saved?.phase === 'cards') return 'cards';
    return style.quizFirst && lesson?.check?.length ? 'pre' : 'cards';
  }); // pre | cards | check | done
  // A feedback link (#/go/…/card/…) opens a given card (lesson.cards index); otherwise pick up where you left off.
  // `i` is the place in `order`, the cards this style shows.
  const [i, setI] = useState(() => {
    const want = linkedCard ?? (saved?.phase === 'cards' ? (saved.ci ?? saved.i ?? 0) : 0);
    const k = order.findIndex((c) => c >= want);
    return k < 0 ? Math.max(0, order.length - 1) : k;
  });
  const [resumeRunner, setResumeRunner] = useState(() => (saved?.phase === 'check' ? saved.runner : null));
  const [dir, setDir] = useState(1);
  const [summary, setSummary] = useState(null);
  const reduced = useReducedMotion();
  useContentVersion(); // admin edits re-render the cards
  const [term, setTerm] = useState(null); // index into lesson.terms, shown under the card
  const matcher = useMemo(() => termMatcher(lesson?.terms), [lesson]);
  // Laptop keys: ← and → move between cards (set below, once `move` exists)
  const keyMove = useRef(null);
  useShortcuts((e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d || !keyMove.current) return false;
    keyMove.current(d);
    return true;
  }, phase === 'cards');

  // Reduce motion turns off the card's drag animation; swiping (finger or mouse) still moves between cards
  const swipe = useSwipe((d) => keyMove.current?.(d), reduced);
  if (!lesson) return <main className="screen"><p>Lesson not found.</p></main>;
  const sec = sectionById[lesson.section];
  const cards = order.map((k) => lesson.cards[k]);
  const ci = order[i] ?? 0; // this card's index in lesson.cards (feedback, admin edits and saved runs use it)
  const card = lesson.cards[ci];
  const hiddenCount = lesson.cards.length - order.length;
  const allChecks = lesson.check.map((q) => questionById[q]).filter(Boolean);
  const preMissed = preResult ? allChecks.filter((q) => !preResult.firstAnswers?.[q.id]) : [];
  const checks = resumeRunner ? questionsFor(resumeRunner) : preResult ? preMissed : allChecks;
  // After a warm-up, a question counts as right if it was right before or after the cards
  const withWarmUp = (post) => (preResult ? { ...post, firstRight: (preResult.firstRight ?? 0) + (post.firstRight ?? 0), total: preResult.total ?? allChecks.length, warmUp: true } : post);

  const move = (d) => {
    const n = i + d;
    if (n < 0) return;
    sfx.flip(); haptic('light');
    if (n >= cards.length) {
      earn(5);
      if (preResult && !preMissed.length) { finish(preResult); return; }
      if (checks.length) saveRun(lesson.id, { phase: 'check', runner: null, preResult });
      setPhase(checks.length ? 'check' : 'done');
      if (!checks.length) finish({ right: 0, total: 0 });
      return;
    }
    setDir(d); setI(n); setTerm(null);
    saveRun(lesson.id, { phase: 'cards', ci: order[n], preResult });
  };
  keyMove.current = move;

  const finish = (result) => {
    clearRun(lesson.id);
    const firstTime = !getState().lessons[lesson.id];
    completeLesson(lesson.id);
    if (firstTime) earn(XP.lessonDone);
    const stars = starsFor('lesson', { right: result.firstRight ?? 0, total: result.total ?? 0 });
    const saved = saveStars(lesson.id, stars);
    checkBadges(badgeContext());
    setSummary({ ...result, firstTime, stars, ...saved });
    setPhase('done');
  };
  const afterWarmUp = (result) => {
    setPreResult(result); setResumeRunner(null); setI(0);
    const known = result.total > 0 && result.firstRight >= result.total;
    setPhase(known ? 'known' : 'cards');
    saveRun(lesson.id, known ? { phase: 'known', preResult: result } : { phase: 'cards', ci: order[0], preResult: result });
  };
  const restart = () => { clearRun(lesson.id); setResumeRunner(null); setPreResult(null); setI(0); setDir(1); setSummary(null); setPhase(style.quizFirst && checks.length ? 'pre' : 'cards'); };
  const showHidden = () => { sfx.tap(); const keep = ci; setShowAll(true); setI(keep); };

  if (phase === 'pre') {
    return (
      <main className="screen focus" id="main">
        <h1 className="small muted center" style={{ fontSize: 'var(--fs-small)' }}>Questions first · {checks.length} questions</h1>
        <p className="small center pre-note"><Icon name="bolt" /> Guess first. It doesn't count against you: after the cards you get another go at any you miss.</p>
        <PracticeRunner
          questions={checks} requeue={false} source="w" initial={resumeRunner}
          onProgress={(runner) => saveRun(lesson.id, { phase: 'check', runner, pre: true })}
          onExit={(to) => go(to ?? `/world/${sec.id}`)}
          onDone={afterWarmUp}
        />
      </main>
    );
  }

  if (phase === 'known') {
    return (
      <main className="screen focus stack center" id="main">
        <h1>You know this one</h1>
        <p className="lead">{preResult.total} of {preResult.total} right before the cards.</p>
        <div className="stack">
          <button className="btn primary" autoFocus onClick={() => { sfx.tap(); finish(preResult); }}>Skip the cards <Icon name="next" /></button>
          <button className="btn" onClick={() => { sfx.tap(); setPhase('cards'); saveRun(lesson.id, { phase: 'cards', ci: order[0], preResult }); }}>Show me the cards anyway</button>
        </div>
      </main>
    );
  }

  if (phase === 'check') {
    return (
      <main className="screen focus" id="main">
        <h1 className="small muted center" style={{ fontSize: 'var(--fs-small)' }}>{preResult ? `Try again · the ${checks.length === 1 ? 'one' : checks.length} you missed` : `Quick check · ${checks.length} questions`}</h1>
        <PracticeRunner
          questions={checks} requeue={false} source="c" initial={resumeRunner}
          onProgress={(runner) => saveRun(lesson.id, { phase: 'check', runner, preResult })}
          onExit={(to) => go(to ?? `/world/${sec.id}`)} onDone={(post) => finish(withWarmUp(post))}
        />
      </main>
    );
  }

  if (phase === 'done') {
    return (
      <WinScreen
        kind="lesson" title={lesson.title} worldId={sec.id}
        stars={summary.stars} prevStars={summary.before} coins={summary.coins}
        xp={(summary.firstTime ? XP.lessonDone : 0) + (summary.xp ?? 0) + 5}
        detail={summary.total ? `${summary.firstRight}/${summary.total} right ${summary.warmUp ? 'with your second go' : 'on first try'}${summary.firstRight === summary.total ? '' : ' · misses come back for review'}` : null}
        next={nextLevelAfter(lesson.id, getState().stars)}
        onRetry={restart}
        mapLink={summary.firstTime && lesson.terms?.length ? `#/knowledge/${sec.id}/${lesson.id}` : null}
      />
    );
  }

  const cardTexts = cardTextsOf(card);
  const claims = matcher ? firstMentions(cardTexts, matcher) : new Map();
  const pickTerm = (k) => {
    sfx.tap(); haptic('light'); setTerm(k);
    // the meaning opens under the card: bring it into view above the sticky buttons
    if (k !== null) requestAnimationFrame(() => document.getElementById('term-panel')?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' }));
  };
  const glossary = (owner) => (matcher ? { matcher, claims, owner, active: term, onTerm: pickTerm } : undefined);
  const shownTerm = term !== null && claims.has(term) ? lesson.terms[term] : null;

  return (
    <main className="screen focus" id="main">
      <div className="quiz-top">
        <button className="icon-btn" onClick={() => go(`/world/${sec.id}`)} aria-label="Close lesson"><Icon name="close" /></button>
        <div className="bar" role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={cards.length} aria-valuenow={i + 1}>
          <span style={{ width: `${((i + 1) / (cards.length + 1)) * 100}%` }} />
        </div>
        <span className="chip"><span className="sr-only">Card </span>{i + 1}/{cards.length}</span>
        <QuickSettings />
        <ParkIt />
      </div>
      <div>
        <p className="small muted ic-label" style={{ fontWeight: 700 }}><Icon name={sec.icon} className="ic-sec" style={{ '--sec-accent': sec.accent }} />{sec.title}</p>
        <h1 style={{ fontSize: 'calc(22px * var(--text-scale))' }}>{lesson.title}</h1>
        {/* stays in the layout (just hidden) after the first card, so the cards don't jump up */}
        <a
          className="small test-out-link" href={`#/placement/lesson/${lesson.id}`} onClick={() => sfx.tap()}
          style={i === 0 ? undefined : { visibility: 'hidden' }} aria-hidden={i === 0 ? undefined : true} tabIndex={i === 0 ? undefined : -1}
        >
          Know this already? Test out in 4 questions <Icon name="next" />
        </a>
      </div>

      <div className="lesson-stage" aria-live="polite">
        {/* Only the new card animates in; the old one leaves at once. (An exit animation overlapping the new card
            could flash the old card back for a frame on a phone, which read as a shake.) */}
        <motion.article
          key={ci}
          className={`lesson-card is-${card.type}`}
          initial={reduced ? { opacity: 0 } : { opacity: 0, x: dir * 60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={reduced ? { duration: 0.15 } : { type: 'spring', stiffness: 420, damping: 36 }}
          drag={reduced ? false : 'x'}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.6}
          onDragEnd={(_, info) => { if (info.offset.x < -70) move(1); else if (info.offset.x > 70) move(-1); }}
          {...swipe}
        >
          <CardContent card={card} glossary={glossary} place={{ lesson: lesson.id, card: ci }} tools={<>{canSaveCard(card, ci, lesson.cards) && <SaveButton entry={cardEntry(lesson.id, ci, card)} what="this card" />}<SpeakButton label="Read this card aloud" text={cardSpeech(card)} /><FeedbackButton kind="card" where={{ id: lesson.id, card: ci }} label="Report a problem with this card" /><AdminEditButton kind="card" id={lesson.id} card={ci} /></>} />
        </motion.article>
      </div>
      {/* Right under the card, so opening a word's meaning below never moves them */}
      <div className="dots" aria-hidden="true">{cards.map((_, k) => <span key={k} className={k === i ? 'on' : ''} />)}</div>
      {hiddenCount > 0 && i + 1 >= cards.length && (
        <p className="small center hidden-parts">
          Your lesson style ({styleName(style)}) hid {hiddenCount} card{hiddenCount === 1 ? '' : 's'}.{' '}
          <button type="button" className="link-btn" onClick={showHidden}>Show them</button>{' · '}
          <a href="#/settings">Change style</a>
        </p>
      )}
      <p className="small muted center"><span className="hint-touch">Swipe or tap the buttons</span><span className="hint-keys">Drag the card with the mouse, or use the ← → keys or the buttons</span></p>

      {matcher && (
        <section id="term-panel" className="term-panel" aria-live="polite" aria-label="What this word means">
          {shownTerm ? (
            <motion.div key={term} className="term-box" initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }}>
              <div className="term-head">
                <span className="term-label grow">Key term</span>
                <SaveButton entry={termEntry(lesson.id, shownTerm)} what={`“${shownTerm.term}”`} />
                <SpeakButton label={`Read “${shownTerm.term}” aloud`} text={termSpeech(shownTerm)} />
                <FeedbackButton kind="term" where={{ id: lesson.id, card: ci, term: shownTerm.term }} label={`Report a problem with the meaning of “${shownTerm.term}”`} />
                <AdminEditButton kind="term" id={lesson.id} card={term} />
                <button type="button" className="icon-btn" onClick={() => setTerm(null)} aria-label="Close the meaning"><Icon name="close" /></button>
              </div>
              <p className="term-word"><span className="term-sample">{shownTerm.term}</span></p>
              <p>{shownTerm.say}</p>
            </motion.div>
          ) : claims.size > 0 ? (
            <p className="small muted term-hint"><span className="term-sample">Underlined words</span> are key terms. Tap one to see what it means.</p>
          ) : null}
        </section>
      )}

      <div className="sticky-actions" style={{ gridTemplateColumns: '1fr 2fr' }}>
        <button className="btn" onClick={() => move(-1)} disabled={i === 0}><Icon name="back" /> Back</button>
        <button className="btn primary" onClick={() => move(1)}>{i + 1 >= cards.length
          ? (checks.length && (!preResult || preMissed.length) ? <>{preResult ? 'Try the misses' : 'Quick check'} <Icon name="bolt" fill /></> : <>Finish <Icon name="party" /></>)
          : <>Next <Icon name="next" /></>}</button>
        <nav className="leave-row" style={{ gridColumn: '1 / -1', marginTop: 0 }} aria-label="Take a break">
          <span className="small muted">Take a break:</span>
          <button type="button" className="btn ghost small" onClick={() => { sfx.tap(); go('/map'); }}><Icon name="map" /> Map</button>
          <button type="button" className="btn ghost small" onClick={() => { sfx.tap(); go('/'); }}><Icon name="home" /> Home</button>
        </nav>
      </div>
    </main>
  );
}
