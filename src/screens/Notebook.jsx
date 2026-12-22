// My notebook: the key terms and facts a learner saved, on a lined paper page with a tab per world.
// It reads in course order (world, lesson, then the lesson's own order); "Got it" tucks an entry away at the back.
import { useMemo, useState } from 'react';
import { useStore, removeFromNotebook, updateNotebook } from '../state/store.js';
import { resolveEntry, filterNotebook, sortNotebook, groupByLesson } from '../engine/notebook.js';
import { lessonById, sections, themeOf, accentOf } from '../data/index.js';
import { CardContent } from './Lesson.jsx';
import { Rich } from '../lib/rich.jsx';
import { SpeakButton } from '../components/SpeakButton.jsx';
import { useFeedback } from '../components/Feedback.jsx';
import { Icon } from '../components/icons/Icon.jsx';
import { cardSpeech, termSpeech } from '../lib/speechText.js';
import { sfx } from '../audio/sfx.js';

const KINDS = [{ id: null, label: 'Everything' }, { id: 'term', label: 'Terms' }, { id: 'card', label: 'Facts' }];
const ORDER = sections.map((sec) => sec.id);

export function Notebook() {
  const notebook = useStore((s) => s.notebook);
  const [world, setWorld] = useState(null);
  const [kind, setKind] = useState(null);
  const [query, setQuery] = useState('');
  const all = useMemo(() => sortNotebook(notebook.map((e) => resolveEntry(e, lessonById)), ORDER), [notebook]);
  const worlds = sections.filter((sec) => all.some((r) => r.section === sec.id));
  const shown = filterNotebook(all, { world, kind, query });
  const open = shown.filter((r) => !r.entry.learned);
  const learned = shown.filter((r) => r.entry.learned);

  return (
    <div className="stack notebook">
      <div className="spread">
        <a className="icon-btn" href="#/me" aria-label="Back to Me"><Icon name="back" /></a>
        <h1 className="grow" tabIndex={-1}>My notebook</h1>
        {notebook.length > 0 && <span className="chip">{notebook.length - notebook.filter((e) => e.learned).length} to remember</span>}
      </div>

      {notebook.length === 0 ? <EmptyNotebook /> : (
        <>
          {notebook.length > 4 && (
            <label className="nb-search">
              <Icon name="search" />
              <span className="sr-only">Search your notebook</span>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your notebook" />
            </label>
          )}
          <div className="nb-paper">
            <div className="nb-tabs" role="group" aria-label="Show a world">
              <button type="button" className="nb-tab" aria-pressed={!world} onClick={() => setWorld(null)}>All</button>
              {worlds.map((sec) => (
                <button key={sec.id} type="button" className="nb-tab" aria-pressed={world === sec.id} style={{ '--tab': accentOf(sec.id) }} onClick={() => setWorld(sec.id)}>
                  {themeOf(sec.id).name}
                </button>
              ))}
            </div>
            <div className="nb-page">
              <span className="nb-rings" aria-hidden="true">{Array.from({ length: 8 }, (_, k) => <i key={k} />)}</span>
              <div className="nb-kinds" role="group" aria-label="Show">
                {KINDS.map((k) => (
                  <button key={k.label} type="button" className="nb-kind" aria-pressed={kind === k.id} onClick={() => setKind(k.id)}>{k.label}</button>
                ))}
              </div>
              {open.length === 0 && <p className="nb-handwriting nb-nothing">{learned.length ? 'All learned here. Nice work!' : 'Nothing here yet.'}</p>}
              {groupByLesson(open).map((g, k, groups) => (
                <section key={g.lesson?.id ?? 'gone'} aria-labelledby={`nb-lesson-${g.lesson?.id ?? 'gone'}`}>
                  {!world && g.section !== groups[k - 1]?.section && (
                    <p className="nb-world" style={{ '--accent': accentOf(g.section) }}><span className="nb-dot" aria-hidden="true" />{g.section ? themeOf(g.section).name : 'Older lessons'}</p>
                  )}
                  <h2 id={`nb-lesson-${g.lesson?.id ?? 'gone'}`} className="nb-handwriting nb-lesson">{g.lesson ? `${g.lesson.index + 1}. ${g.lesson.title}` : 'Lessons that have since changed'}</h2>
                  {g.items.map((r) => <Entry key={r.entry.key} r={r} />)}
                </section>
              ))}
              {learned.length > 0 && (
                <details className="nb-learned">
                  <summary className="nb-handwriting">{learned.length} learned, tucked at the back</summary>
                  {learned.map((r) => <Entry key={r.entry.key} r={r} />)}
                </details>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function EmptyNotebook() {
  return (
    <div className="nb-paper">
      <div className="nb-page nb-empty">
        <span className="nb-rings" aria-hidden="true">{Array.from({ length: 6 }, (_, k) => <i key={k} />)}</span>
        <p className="nb-handwriting nb-date">Your notebook is empty</p>
        <p>A word or a fact you want to keep? Tap the <Icon name="bookmark" label="bookmark" /> on a key term or a fact card in any lesson. It lands here in course order, ready to read again before your exam.</p>
        <a className="btn primary" href="#/">Back to studying <Icon name="next" /></a>
      </div>
    </div>
  );
}

/** One saved card or term on the page. */
function Entry({ r }) {
  const { entry, lesson, card, title, text } = r;
  const { showToast } = useFeedback();
  const [writing, setWriting] = useState(false);
  const [note, setNote] = useState(entry.note ?? '');
  const isTerm = entry.kind === 'term';
  const href = lesson ? `#/lesson/${lesson.id}${r.cardIndex != null ? `?card=${r.cardIndex}` : ''}` : null;
  const speech = isTerm ? termSpeech({ term: title, say: text }) : card ? cardSpeech(card) : `${title}. ${text}`;

  const saveNote = (e) => {
    e.preventDefault();
    updateNotebook(entry.key, { note: note.trim() });
    setWriting(false);
  };
  const gotIt = () => {
    updateNotebook(entry.key, { learned: !entry.learned });
    if (!entry.learned) { sfx.done(); showToast({ text: 'Tucked away at the back', icon: 'check' }); }
  };
  const remove = () => {
    removeFromNotebook(entry.key); sfx.toggleOff();
    showToast({ text: 'Taken out of your notebook', icon: 'trash' });
  };

  return (
    <article className="nb-entry" aria-labelledby={`nb-${entry.key}`}>
      <span className="nb-tape" data-kind={entry.kind}>{isTerm ? 'Term' : 'Fact'}</span>
      <h3 id={`nb-${entry.key}`} className="nb-lined nb-title">{title || 'A fact'}</h3>
      {isTerm || !card
        ? <p className="nb-lined"><Rich text={text} /></p>
        : <div className="nb-card"><CardContent card={card} /></div>}
      {entry.note && !writing && <p className="nb-note nb-lined"><Icon name="pen" /> {entry.note}</p>}
      {writing && (
        <form className="nb-note-form" onSubmit={saveNote}>
          <label className="sr-only" htmlFor={`note-${entry.key}`}>Your note</label>
          <textarea id={`note-${entry.key}`} value={note} maxLength={280} rows={2} onChange={(e) => setNote(e.target.value)} placeholder="Your own words, an example, a trick to remember it…" autoFocus />
          <div className="nb-actions">
            <button type="submit" className="btn small primary">Save note</button>
            <button type="button" className="btn small" onClick={() => { setNote(entry.note ?? ''); setWriting(false); }}>Cancel</button>
          </div>
        </form>
      )}
      {!writing && (
        <div className="nb-actions">
          <button type="button" className={`btn small nb-got${entry.learned ? ' on' : ''}`} aria-pressed={!!entry.learned} onClick={gotIt}>
            <Icon name="check" /> {entry.learned ? 'Learned' : 'Got it'}
          </button>
          {href && <a className="icon-btn" href={href} aria-label={`Open the lesson about “${title}”`} title="Open the lesson"><Icon name="book" /></a>}
          <button type="button" className="icon-btn" onClick={() => setWriting(true)} aria-label={`${entry.note ? 'Edit your note on' : 'Add a note to'} “${title}”`} title={entry.note ? 'Edit note' : 'Add a note'}><Icon name="pen" /></button>
          <SpeakButton label={`Read “${title}” aloud`} text={speech} />
          <button type="button" className="icon-btn nb-remove" onClick={remove} aria-label={`Take “${title}” out of your notebook`} title="Take it out"><Icon name="trash" /></button>
        </div>
      )}
    </article>
  );
}
