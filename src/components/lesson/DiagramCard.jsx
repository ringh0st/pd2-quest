// An "At a glance" card: one small table or diagram (engine/diagram.js). Every shape is plain HTML, so it reads
// in order for a screen reader and never needs a picture.
import { Rich } from '../../lib/rich.jsx';
import { Icon } from '../icons/Icon.jsx';

function Cell({ value }) {
  if (value === 'yes') return <td className="dg-yes"><Icon name="check" /><span className="sr-only">yes</span></td>;
  if (value === 'no') return <td className="dg-no"><Icon name="close" /><span className="sr-only">no</span></td>;
  return <td><Rich text={value} /></td>;
}

function Compare({ card }) {
  const [corner, ...cols] = card.head;
  return (
    <div className="dg-scroll">
      <table className="dg-table">
        <thead><tr><th scope="col">{corner ? <Rich text={corner} /> : <span className="sr-only">Feature</span>}</th>{cols.map((c, i) => <th key={i} scope="col"><Rich text={c} /></th>)}</tr></thead>
        <tbody>{card.rows.map(([label, ...cells], r) => <tr key={r}><th scope="row"><Rich text={label} /></th>{cells.map((v, i) => <Cell key={i} value={v} />)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function Ladder({ card }) {
  return (
    <ol className="dg-ladder">
      {card.steps.map((s, i) => (
        <li key={i} className={s.hit ? 'hit' : undefined}>
          {i > 0 && <span className="dg-between" aria-hidden="true"><Icon name="down" /> {card.between}</span>}
          <span className="dg-rung">
            <span className="dg-rung-text"><b><Rich text={s.label} /></b>{s.say && <small><Rich text={s.say} /></small>}</span>
            {s.value && <span className="dg-value"><Rich text={s.value} /></span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

function Steps({ card }) {
  const key = new Set(card.key ?? []);
  return <ol className="dg-steps">{card.steps.map((s, i) => <li key={i} className={key.has(i) ? 'key' : undefined}><span><Rich text={s} /></span></li>)}</ol>;
}

function Chooser({ card }) {
  return (
    <ol className="dg-chooser">
      {card.steps.map((s, i) => (
        <li key={i}>
          <p className="dg-ask"><Rich text={s.ask} /></p>
          <p className="dg-yes-path"><b>Yes</b> <Rich text={s.yes} /></p>
          {i < card.steps.length - 1
            ? <p className="dg-no-path"><Icon name="down" /> No: next question</p>
            : <p className="dg-yes-path dg-last"><b>No</b> <Rich text={card.last} /></p>}
        </li>
      ))}
    </ol>
  );
}

const SHAPES = { compare: Compare, ladder: Ladder, steps: Steps, chooser: Chooser };

export function DiagramCard({ card, glossary }) {
  const Shape = SHAPES[card.shape];
  return (
    <>
      {Shape && <Shape card={card} />}
      {card.note && <p className="small muted"><Rich text={card.note} /></p>}
      {card.body && <p><Rich text={card.body} glossary={glossary?.(0)} /></p>}
    </>
  );
}
