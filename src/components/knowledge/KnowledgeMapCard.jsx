// The way into the knowledge map, on the Me screen: how much of the exam is on it so far.
import { useStore } from '../../state/store.js';
import { sections } from '../../data/index.js';
import { mapProgress } from '../../engine/knowledgeMap.js';
import { Icon } from '../icons/Icon.jsx';

export function KnowledgeMapCard() {
  const lessons = useStore((s) => s.lessons);
  const { ideas, total } = mapProgress(sections, lessons);
  return (
    <a className="card notebook-card" href="#/knowledge">
      <span className="pq-tile" data-tone="gold" aria-hidden="true"><Icon name="mindmap" /></span>
      <span className="grow notebook-card-text">
        <strong>Knowledge map</strong>
        <span className="small muted">{ideas ? `${ideas} of ${total} ideas on your map` : 'Finish a lesson and its ideas grow onto your map.'}</span>
      </span>
      <Icon name="chevron" />
    </a>
  );
}
