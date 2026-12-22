// Runs an e2e script against one exam: TRACK=pd1 node e2e/behavior.cjs (default pd2).
// The scripts seed progress under the PD2 storage key; for another exam this maps those keys to that
// exam's keys (lib/track.js does the same in the app) and picks the exam before the app loads.
const TRACK = process.env.TRACK || 'pd2';

function launchForTrack(chromium, options) {
  return chromium.launch(options).then((browser) => {
    const newContext = browser.newContext.bind(browser);
    browser.newContext = async (contextOptions) => {
      const ctx = await newContext(contextOptions);
      await ctx.addInitScript((track) => {
        localStorage.setItem('devquest.track', track);
        if (track === 'pd2') return;
        const toTrack = (key) => String(key).replace(/^pd2quest/, `${track}quest`);
        const { getItem, setItem, removeItem } = Storage.prototype;
        Storage.prototype.getItem = function get(key) { return getItem.call(this, toTrack(key)); };
        Storage.prototype.setItem = function set(key, value) { return setItem.call(this, toTrack(key), value); };
        Storage.prototype.removeItem = function remove(key) { return removeItem.call(this, toTrack(key)); };
      }, TRACK);
      return ctx;
    };
    return browser;
  });
}

/** The current exam's section ids, in order (from src/lib/track.js, the app's own list). */
async function trackSections() {
  const { TRACKS } = await import('../src/lib/track.js');
  return TRACKS[TRACK].sections;
}

/** A notebook with real saved things from a section's first lesson: a term, its cards (with any picture) and one learned card. */
function notebookSeed(sectionId) {
  const data = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, `../src/data/${TRACK}/${sectionId}.json`), 'utf8'));
  const lesson = data.lessons[0];
  const at = Date.UTC(2026, 0, 2);
  const cards = lesson.cards.slice(0, 3).map((c, i) => ({ key: `card:${lesson.id}:${i}`, kind: 'card', lesson: lesson.id, card: i, title: c.title ?? '', text: c.body ?? '', at: at - i * 86400000, note: i === 0 ? 'My own words about this card' : '', learned: i === 2 }));
  const terms = (lesson.terms ?? []).slice(0, 1).map((t) => ({ key: `term:${lesson.id}:${t.term}`, kind: 'term', lesson: lesson.id, term: t.term, title: t.term, text: t.say, at: at + 1000, note: '', learned: false }));
  return [...terms, ...cards];
}

module.exports = { TRACK, launchForTrack, trackSections, notebookSeed };
