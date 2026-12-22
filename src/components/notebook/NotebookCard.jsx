// The way into My notebook, on the Me screen: how much is waiting to be remembered.
import { useStore } from '../../state/store.js';
import { Icon } from '../icons/Icon.jsx';

export function NotebookCard() {
  const notebook = useStore((s) => s.notebook);
  const learned = notebook.filter((e) => e.learned).length;
  const open = notebook.length - learned;
  return (
    <a className="card notebook-card" href="#/notebook">
      <span className="pq-tile" data-tone="primary" aria-hidden="true"><Icon name="notebook" /></span>
      <span className="grow notebook-card-text">
        <strong>My notebook</strong>
        <span className="small muted">
          {notebook.length === 0 ? 'Save cards and key terms with the bookmark, and read them here.' : `${open} to remember${learned ? ` · ${learned} learned` : ''}`}
        </span>
      </span>
      <Icon name="chevron" />
    </a>
  );
}
