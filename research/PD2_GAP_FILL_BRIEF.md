# PD2 gap fill: brief

A readiness test (research/PD2_TESTER_REPORT.md) had a learner who passed PD1 with 75% study only this app's PD2 lessons
and then answer every question. 99 of 602 questions test things no lesson teaches. Your job: make the lessons of your
world teach **everything its questions need**, plus the official exam-guide gaps for your world, so a PD1 graduate who
studies only the app can score 90%+.

## Your inputs (scratchpad: /tmp/claude-0/s/660806260234/scratchpad/tester/)
- `notes-<world>.md`: the tester's notes: what confused them, what looked wrong, what was never taught.
- `answers-<world>.json`: every answer with `taught: false` marks an untaught question; read that question in
  `src/data/pd2/<world>.json` (its stem, options, explain) to see exactly what must be taught.
- `official.md`: the official exam guide and the coverage gaps found against it; take the gaps that belong to your world.

## What to do
1. For every untaught question, make sure some lesson teaches the fact that decides it, in plain words, with the exact
   names, keywords and numbers. Teach the idea so it works for any question on it, never the answer to one question.
2. Where a lesson already covers the area and has room (at most **9 teaching cards**; a `try` card is extra), add or
   expand cards there. Where the area is big or the lesson is full, **add a new lesson** (next free id, e.g. `auto-13`),
   placed in the world's lesson list where it belongs logically. A new lesson follows the shape of the others:
   `id`, `title`, `minutes`, `objective`, `terms`, `cards` (start with "In plain words", then "Think of it like…",
   the real thing with code or lists, a `trap`, and "Remember it"), and `check` (2–3 question ids from your world that
   now belong to it). Set the `lesson` field of questions it now teaches to it.
3. Fix the confusing cards and any contradiction the tester reported. Facts the tester doubted: check them against
   official docs (developer.salesforce.com: Apex Developer Guide, Execution Governors and Limits, SOQL and SOSL
   Reference, LWC Developer Guide, Salesforce CLI command reference; help.salesforce.com). Both are reachable here
   (use curl or WebFetch). If a card is wrong, fix it; if a question's answer is wrong, fix it and say so.
4. Add a flashcard for each important new fact (front: a plain question; back: at most 40 words).
5. Add a few new questions only where an official-guide gap has none (real-exam scenario style, 4 options,
   `explain`, `wrong`, `source`; spread the right index; balanced option lengths).

## Rules (the validator enforces most)
- At most 65 words per card (body + items; code doesn't count). Short sentences, plain words, talk to "you".
- Every `terms` entry must appear in the card text exactly (or via `match`); meanings at most 45 words; an
  abbreviation's meaning must say what its letters stand for.
- Original words only: never copy Trailhead or exam-dump text. Facts must be current and exact; if unsure of a number,
  leave it out.
- Keep all existing ids. Don't remove lessons or questions. Don't touch question `options`/`answer` unless wrong.
- No emoji. Preserve the file's JSON formatting (2-space indent, trailing newline).
- Only edit `src/data/pd2/<world>.json`. Don't commit.

## Before you finish
`cd /home/user/pd2-quest && node scripts/validate-content.mjs src/data/pd2/<world>.json | tail -1` must print OK, and
`node --test tests/content.test.mjs` must pass (if a failure is in another world's file, it's another agent's work in
progress; check yours only).

## Report
Lessons added (id, title, where), cards added/changed per lesson, flashcards and questions added, questions re-pointed to
new lessons, facts you verified or fixed (with the source URL), and any untaught question you could not cover and why.
