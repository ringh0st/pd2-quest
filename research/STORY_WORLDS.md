# Story bible: PD2 worlds told as stories

## Sharing Shrine = "Maya's Nib Bistro" (PD2, Advanced Developer Fundamentals)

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

---

# Async Forge = "Pip's Bakery" (PD2, Process Automation, Logic, and Integration)

Cast: **Pip** (~40, owner and head baker: curly bun, peach headscarf, terracotta apron), **Juno** (~25, delivery
rider: mint cap, mustard rain jacket, courier bag; they/them), **Ollie** (~17, apprentice: curly red hair, sage
t-shirt, cream apron). Art ids `auto-*` in src/assets/art, cover `auto-story-cover`.

| Lesson | Episode | The mapping |
| --- | --- | --- |
| auto-1 Order of execution | The morning line | every loaf passes mix, rise, bake, glaze in order; a loaf sent back = a same-record update running steps again |
| auto-2 Trigger frameworks | One order desk | one clerk passing every slip on = one trigger per object with a handler |
| auto-3 Future vs Queueable | A note or a tracked delivery | paper-plane note = future; tracked trailer with a ticket, real loaves, a hooked-on next trailer = Queueable (job Id, sObjects, chaining) |
| auto-4 Finalizers | The closing checklist | runs even after the dropped cake, logs it, books one new job; can't un-drop it (DML rolled back) |
| auto-5 Batch & Schedulable | The night bake | one tray at a time with a fresh oven = chunks with fresh limits; the night timer = Schedulable; the tally board = Database.Stateful |
| auto-6 Pick the async tool | Ways to deliver | note, tracked parcel, van, alarm clock, bell |
| auto-7 Platform events | The fresh-bread bell | one ring, every listener reacts their own way; a ring can't be edited or looked up |
| auto-8 CDC | The order ledger | the café reads the same pages to stay in sync; a torn-up slip never gets written |
| auto-9 Callouts | Phoning the mill | speed-dial card with a key = Named Credential; clear the counter first = no pending DML |
| auto-10 Apex REST/SOAP | The order hatch | menu board = urlMapping/WSDL; faces the street = global; always open = static |
| auto-11 Invocable methods | The custom cake topper | the kit = Flow, a topper made to fit = invocable Apex; a whole tray at once = bulk requests |
| auto-12 Database methods | Checking the delivery list | deliver the good ones and note the failures = allOrNone false; failed ones get no receipt = no Id |

Finale: the Recursion Hydra creeps into the morning line (fix one loaf and two more come back).
