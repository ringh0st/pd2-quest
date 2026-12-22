// The bookmark on lesson cards and key terms: one tap saves it to the notebook, another takes it out.
import { removeFromNotebook, saveToNotebook, useStore } from '../../state/store.js';
import { isSaved } from '../../engine/notebook.js';
import { useFeedback } from '../Feedback.jsx';
import { Icon } from '../icons/Icon.jsx';
import { sfx } from '../../audio/sfx.js';
import { haptic } from '../../audio/haptics.js';

/** `entry` comes from cardEntry/termEntry; `what` names it for screen readers ("this card", "“Sharing”"). */
export function SaveButton({ entry, what }) {
  const saved = useStore((s) => isSaved(s.notebook, entry.key));
  const { showToast } = useFeedback();
  const toggle = (e) => {
    e.stopPropagation();
    if (saved) {
      removeFromNotebook(entry.key); sfx.toggleOff();
      showToast({ text: 'Taken out of your notebook', icon: 'bookmark' });
    } else {
      saveToNotebook(entry); sfx.flag(); haptic('light');
      showToast({ text: 'Saved to your notebook', icon: 'bookmark' });
    }
  };
  return (
    <button
      type="button" className={`speak-btn save-btn${saved ? ' on' : ''}`} onClick={toggle} aria-pressed={saved}
      aria-label={`Save ${what} to your notebook`} title={saved ? 'Saved in your notebook' : 'Save to your notebook'}
    >
      <Icon name="bookmark" fill={saved} />
    </button>
  );
}
