// A world's story (exam.json `worlds[id].story`): every lesson is one episode of it, so a cover picture, a short
// intro and the cast sit above the road. It starts open until the player has won a level in this world, and the
// finale (what the Boss stands for) appears once every lesson is done.
import { artUrl } from '../../lib/art.js';
import { Icon } from '../icons/Icon.jsx';

export function StoryCard({ story, started, finished }) {
  if (!story) return null;
  const cover = artUrl(story.cover);
  return (
    <details className="card disclosure story-card" open={!started}>
      <summary><Icon name="book" /> <span className="grow">The story: {story.title}</span> <Icon name="down" className="disclosure-chev" /></summary>
      <div className="stack-s story-body">
        {cover && <figure className="story-cover"><img src={cover} alt={story.coverAlt ?? ''} width="360" height="220" decoding="async" /></figure>}
        <p>{story.intro}</p>
        {story.cast?.length > 0 && (
          <ul className="list-plain story-cast" aria-label="Who’s who">
            {story.cast.map((c) => <li key={c.name}><strong>{c.name}</strong>, {c.role}</li>)}
          </ul>
        )}
        <p className="small muted">Each lesson is one episode. Picture the scene, and the idea comes back with it.</p>
        {finished && story.finale && <p className="story-finale"><Icon name="star" fill className="ic-gold-fill" /> <span>{story.finale}</span></p>}
      </div>
    </details>
  );
}
