# Voice pass: make the lessons read as written by one person, not a template

The owner felt parts of the app read as AI-made. Measured across 173 lessons: every lesson has the same three titled
cards ("In plain words", "Think of it like…", "Remember it"), and the comparison card says "Where it stops:" in 155
of them, usually after a one-word fragment opener ("An apartment building. Every family…"). The content is good;
the *shape* repeats. Keep the teaching structure (it works for ADHD learners) and vary the surface.

## What to change, lesson by lesson

1. **The comparison card** (title "Think of it like…", usually card index 1):
   - Set `"title"` to the picture itself in 2–6 words, sentence case, no "Think of it like" (e.g. "An apartment
     building", "A café with one barista", "The buzzer at a burger place"). Add `"picture": true`. The app still shows
     the "Picture it" label.
   - Rewrite the body so it reads like a person explaining, not a template. Vary the opening: a question ("Ever had a
     buzzer at a burger place?"), a scene ("You're at a café with one barista…"), "Picture…", "It works like…", or a
     straight comparison. Never two neighbouring lessons opening the same way.
   - Say where the comparison breaks down in natural, varied words, and only when it teaches something. Never write
     "Where it stops:" or "Where it breaks:". Examples of variety: "The difference: …", "Unlike a real café, …",
     "One catch: …", "But here's the twist: …", "Real buzzers can… ; promises can't.", or fold it into a sentence.
   - Keep the same meaning, every fact, every key term that appears (the lesson's `terms` must still appear somewhere
     in the cards), and ≤ 65 words.
2. **"Remember it" cards:** they're memory hooks; keep them short. Many open with a **bold slogan** then repeat it.
   Keep the good slogans, but vary the form across a section: some a slogan, some a tiny rhyme, some a "If you
   remember one thing: …", some a two-line contrast ("Formulas look up. Roll-ups look down."). Don't change the title.
3. **"In plain words" cards:** leave the title. Only fix a body if it starts the same way as the previous lesson's or
   uses a stock phrase below.
4. **Stock phrases to remove anywhere in cards:** "Let's dive in", "In today's world", "It's important to note",
   "simply put", "Here's the thing", "game-changer", "seamless(ly)", "robust", "leverage", "delve", "crucial",
   "essentially", "In summary", "Think of it as" more than once per section, em dashes (—) (use commas, colons or
   full stops instead), and "not just X, but Y" constructions.
5. **Don't touch:** ids, questions, flashcards, code, terms' meanings, card order, card types, `art`/`alt` fields.

## Rules (the validator enforces them)

- Card ≤ 65 words (body + items); 4–9 cards per lesson; every term still appears in the cards.
- Write JSON back with `JSON.stringify(d, null, 2) + '\n'`.
- Run `node scripts/validate-content.mjs src/data/<exam>/<section>.json` (OK) and `node --test tests/content.test.mjs`.
- Don't commit.

Report: number of comparison cards retitled, 5 before/after examples, anything you were unsure about.
