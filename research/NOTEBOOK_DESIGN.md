# My notebook: save terms and facts to remember

**Park it** gets a thought *out* of your head so you can focus. **Save** keeps something *in* your head: a key
term or a fact, so you can read it again before the exam.

## What you can save (a bookmark button)
- **Key terms:** the bookmark in the term's meaning panel.
- **Fact cards:** the bookmark in the card's corner, next to read-aloud and report. Facts are the explanation,
  code, trap and "Remember it" cards.
- **Not the story:** picture cards, "Think of it like…" cards and the "In plain words" card (which opens with the
  world's story) have no bookmark (`canSaveCard` in src/engine/notebook.js). The story helps you understand a
  topic; the notebook is for the facts you want to remember.
- A tap saves ("Saved to your notebook"); a second tap takes it out again.
- An entry shows the lesson's *current* text, so a fixed typo reaches the notebook too. If the lesson changes and
  the card is gone, the saved copy of its text stays.

## The notebook (Me → My notebook, `#/notebook`)
A lined paper page with rings, in the app's own fonts (handwriting only for the lesson headings).
- **In course order, not by save date:** world by world, lesson by lesson, and inside a lesson its terms first,
  then its facts in card order (`sortNotebook`). Each world has a small heading and each lesson a handwritten
  one ("1. Sharing Keywords: Who Sees Which Rows?").
- **World tabs** along the top of the page, plus **Everything · Terms · Facts**. **Search** appears once there are
  more than four entries.
- **Each entry:** a Term or Fact label, the text, your own note (pink, with a pen), and buttons: **Got it**,
  open the lesson at that card, add or edit a note, read aloud, take it out.
- **Got it** tucks an entry into "N learned, tucked at the back", so what's left is what still needs work.
- Kept per exam with the rest of your progress: in the progress backup, and synced to your account when signed in.
- No limits, no cost. Every button has a screen-reader label.

## Next steps
1. Save questions (with the right answer and the why) and flashcards.
2. **Review my terms:** saved terms as a flashcard deck. **Practise my questions:** saved questions as a sprint.
3. In the exam week, "Read your notebook" as a plan task.
