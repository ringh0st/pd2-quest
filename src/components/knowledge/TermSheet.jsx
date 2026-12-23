// The meaning of one key term from the map, in a bottom sheet: save it, hear it, or open its lesson card.
import { Sheet } from '../Sheet.jsx';
import { SaveButton } from '../notebook/SaveButton.jsx';
import { SpeakButton } from '../SpeakButton.jsx';
import { Icon } from '../icons/Icon.jsx';
import { termEntry } from '../../engine/notebook.js';
import { cardForTerm } from '../../engine/knowledgeMap.js';
import { termSpeech } from '../../lib/speechText.js';

export function TermSheet({ lesson, term, onClose }) {
  return (
    <Sheet open={!!term} onClose={onClose} labelledBy="km-term-title">
      {term && (
        <div className="stack-s km-sheet">
          <div className="term-head">
            <span className="term-label grow">Key term</span>
            <SaveButton entry={termEntry(lesson.id, term)} what={`“${term.term}”`} />
            <SpeakButton label="Read this term aloud" text={termSpeech(term)} />
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
          </div>
          <p className="term-word" id="km-term-title"><span className="term-sample">{term.term}</span></p>
          <p>{term.say}</p>
          <a className="btn block" href={`#/lesson/${lesson.id}?card=${cardForTerm(lesson, lesson.terms.indexOf(term))}`}><Icon name="book" /> Open the lesson card</a>
        </div>
      )}
    </Sheet>
  );
}
