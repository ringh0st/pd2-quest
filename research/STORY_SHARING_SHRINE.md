# Story bible: Sharing Shrine = "Maya's Nib Bistro" (PD2, Advanced Developer Fundamentals)

The pattern for every world: **one world = one story with a recurring cast; one lesson = one episode; one card =
one moment; the Boss = the finale.** A learner who remembers the scene remembers the idea. The story lives in:

- `src/data/pd2/exam.json` → `worlds.fund.story` (title, intro, cast, finale, cover, coverAlt), shown by
  `StoryCard` above the road on the world screen (open until the first win; the finale once every lesson is done).
- Each lesson's first card ("In plain words") opens with one story sentence, then the plain facts.
- Each lesson's "Picture it" card is the episode, with its own painted picture (same cast every time).

Rules: the story never replaces the fact. Every episode maps one-to-one onto the Salesforce idea, and the card still
names the real term. Keep it concrete (a key card, a binder, a clock), never cute for its own sake. A student who
has never seen Salesforce should get the idea from the picture alone.

## The cast (drawn from the cast sheet, the same in every picture)
- **Maya** (~35), the owner: short dark curly hair, round glasses, gold earrings, mustard cardigan, green trousers.
  Holds every key → the owner, system mode, "All" access.
- **Leo** (~45), the head chef: grey beard, white chef's jacket and hat, sage apron. Keeps the recipes → data
  with restricted fields, the kitchen's rules (OOP), the savepoint photo.
- **Sam** (~20), the new waiter: black ponytail, teal shirt, black apron, key card on a pink lanyard. Opens only
  what his job needs → a user with limited access, the session cache.

## Episodes
| Lesson | Episode | The mapping |
| --- | --- | --- |
| fund-1 Sharing keywords | Sam's key card | his card opens only his cupboards = `with sharing`; Maya's master key = `without sharing`; the delivery driver borrows the sender's key = `inherited sharing`; a key picks cupboards (rows), never shelves (fields) |
| fund-2 CRUD & FLS | Leo's recipe binder | Sam may read the binder = CRUD; secret recipes folded away = sharing; Cost column taped over = FLS; the kitchen tablet knows the master password = Apex must choose to respect it |
| fund-3 Apex managed sharing | The guest list at the door | a wedding in the back room (a catering project); one line on the list = one share record; Maya's own keys = All, owner only |
| fund-4 Custom metadata / settings / labels | The menus that travel | printed menu shipped to every branch = custom metadata; each branch's specials board = custom settings; the translated menu = custom labels |
| fund-5 Locales, currencies, time zones | Three branches, one clock | one master clock (GMT) and a clock per branch; local time, style and money on each screen; SOQL date functions read the master clock (UTC) |
| fund-6 Dynamic Apex & describe | The order tablet | a guest taps B4 and the kitchen finds the dish at run time; a prankster's typed text in the query = SOQL injection; bind the input |
| fund-7 OOP & patterns | Leo's kitchen stations | the standard tray = interface; half-made pizza bases = abstract; the house sauce you may adjust = virtual; the sealed recipe tin = final (the default) |
| fund-8 Exceptions & savepoints | The photo before the big order | photo of the tidy counter = `setSavepoint()`; put back after a crash = `rollback()`; tips in the jar and printed tickets stay = static variables and record IDs |
| fund-9 Platform cache | The note on the fridge | the supplier's number on the fridge = org cache; Sam's shift notepad = session cache; the cleaner may throw notes away = eviction, so look it up again |

**Finale (Boss):** every key is in the right hands, the menus travel, the clocks agree, the kitchen can undo a
mistake; the Sharing Sphinx sits at the door with riddles. (The Sphinx art is shared by every exam's first world,
so the Boss keeps its name and joins the story instead.)

## Next worlds (same pattern, after the owner tests this one)
Async Forge: Pip's bakery and deliveries · Pixel Bay: a small theatre · Bug Swamp: a flight school · Turbo Peaks: a
theme park.
