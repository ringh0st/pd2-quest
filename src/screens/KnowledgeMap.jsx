// The knowledge map: a mind map of the exam that fills in as lessons are finished.
// #/knowledge shows the worlds, #/knowledge/<world> its lessons, #/knowledge/<world>/<lesson> its key terms,
// and #/knowledge/all the whole map at once. Each tap makes the thing tapped the new middle.
import { useState } from 'react';
import { motion } from 'motion/react';
import { useStore } from '../state/store.js';
import { sections, sectionById, themeOf } from '../data/index.js';
import { track } from '../lib/track.js';
import { mapProgress, shortTitle } from '../engine/knowledgeMap.js';
import { isSaved } from '../engine/notebook.js';
import { useReducedMotion } from '../hooks/useMotionPrefs.js';
import { Icon } from '../components/icons/Icon.jsx';
import { ExamRing } from '../components/knowledge/ExamRing.jsx';
import { WorldTrunk } from '../components/knowledge/WorldTrunk.jsx';
import { LessonBranches } from '../components/knowledge/LessonBranches.jsx';
import { NotYetLesson } from '../components/knowledge/NotYetLesson.jsx';
import { TermSheet } from '../components/knowledge/TermSheet.jsx';
import { MapPoster } from '../components/knowledge/MapPoster.jsx';
import { sfx } from '../audio/sfx.js';

const colorOf = (id) => `var(--km-${Math.max(0, sections.findIndex((s) => s.id === id)) % 7})`;

export function KnowledgeMap({ world, lesson }) {
  const lessonsDone = useStore((s) => s.lessons);
  const notebook = useStore((s) => s.notebook);
  const reduced = useReducedMotion();
  const [term, setTerm] = useState(null);
  const progress = mapProgress(sections, lessonsDone);
  const isDone = (id) => !!lessonsDone[id];
  const savedTerm = (lessonId) => (t) => isSaved(notebook, `term:${lessonId}:${t.term}`);
  const exam = track.short;

  const sec = sectionById[world];
  const les = sec?.lessons.find((l) => l.id === lesson);
  const crumbs = [['Knowledge map', '#/knowledge']]; // the places above this one
  let title = 'Knowledge map', back = '#/me', sub, body;

  if (world === 'all') {
    title = 'Everything you learned'; back = '#/knowledge';
    sub = <><span className="chip">{progress.ideas} of {progress.total} ideas</span> Pinch or use + and − to zoom in.</>;
    body = <MapPoster sections={sections} progress={progress} isDone={isDone} examName={exam} />;
  } else if (les) {
    crumbs.push([themeOf(sec.id).name, `#/knowledge/${sec.id}`]);
    title = shortTitle(les.title); back = `#/knowledge/${sec.id}`;
    const lit = isDone(les.id);
    sub = lit ? <><span className="chip">{les.terms?.length ?? 0} ideas</span> Tap a word for its meaning.</> : 'Not on your map yet.';
    body = lit ? <LessonBranches lesson={les} color={colorOf(sec.id)} isSaved={savedTerm(les.id)} onTerm={(t) => { sfx.tap(); setTerm(t); }} /> : <NotYetLesson lesson={les} />;
  } else if (sec) {
    const name = themeOf(sec.id).name;
    title = name; back = '#/knowledge';
    const w = progress.worlds.find((x) => x.id === sec.id);
    sub = <><span className="chip">{w.done} of {w.lessons} lessons</span> <span className="km-key"><span className="km-key-star" aria-hidden="true">★</span> in your Notebook</span></>;
    body = <WorldTrunk section={sec} name={name} color={colorOf(sec.id)} isDone={isDone} hasSaved={(l) => (l.terms ?? []).some(savedTerm(l.id))} />;
  } else {
    sub = <>Every lesson you finish lights up here. <span className="chip">{progress.ideas} of {progress.total} ideas</span></>;
    body = <ExamRing sections={sections} progress={progress} examName={exam} />;
  }

  return (
    <main className="screen stack km" id="main">
      <div className="spread">
        <a className="icon-btn" href={back} aria-label="Back" onClick={() => sfx.tap()}><Icon name="back" /></a>
        <h1 className="grow" tabIndex={-1}>{title}</h1>
      </div>
      {world && world !== 'all' && crumbs.length > 0 && (
        <nav className="km-crumbs" aria-label="Where you are">
          {crumbs.map(([label, href], i) => <span key={href}>{i > 0 && <span aria-hidden="true"> › </span>}<a href={href}>{label}</a></span>)}
        </nav>
      )}
      <p className="small muted km-sub">{sub}</p>
      <motion.div className="km-stage" key={`${world}/${lesson}`} initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
        {body}
      </motion.div>
      {!world && <a className="btn block" href="#/knowledge/all" onClick={() => sfx.tap()}><Icon name="mindmap" /> See everything</a>}
      {les && <TermSheet lesson={les} term={term} onClose={() => setTerm(null)} />}
    </main>
  );
}
