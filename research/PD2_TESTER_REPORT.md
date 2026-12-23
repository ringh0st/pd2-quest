# PD2 readiness test: can a PD1 graduate pass with 90%+ using only Nibstep?

Run on 23 December 2026, app version 2.40.1.

## The setup

- **The learner, "Dani":** passed PD1 with 75% and has never studied PD2 topics.
- **What Dani studied:** only the app's PD2 material, meaning every lesson card, key term and flashcard in the five worlds.
- **What Dani answered:** every question in the app, 602 in all. Each answer had to rest on a lesson or on PD1-level knowledge. Any answer that didn't was marked **not taught**.
- **A separate check:** a researcher read the official exam guide and the Trailhead superbadge pages.

The testers were AI models, so they know Salesforce better than a real PD1 graduate does. Their raw score is therefore too generous. The honest number is **how much the lessons actually taught**.

## Results

| World (exam weight) | Raw score | Taught by a lesson | Honest estimate* |
| --- | --- | --- | --- |
| Advanced Developer Fundamentals (15%) | 100% | 90% | 92% |
| Process Automation, Logic & Integration (27%) | 98% | 79% | 84% |
| User Interface (20%) | 100% | 80% | 84% |
| Testing, Debugging & Deployment (20%) | 98% | 82% | 85% |
| Performance (18%) | 97% | 96% | 97% |
| **Whole exam, weighted** | **98.6%** | **83.6%** | **≈ 88%** |

\* The honest estimate assumes Dani gets every taught question right and guesses the rest.

Every answer the testers could trace to a lesson was correct (503 of 503). The material that exists is accurate and teaches well.

**Verdict:** Dani would very likely pass, since 70% is needed. Dani would land around **88%, short of the 90% goal**. 99 questions test things no lesson teaches. Filling the gaps below should lift the estimate to about 95%.

## Official facts (exam guide, last published 24 July 2026)

- **Format:** 60 scored questions plus up to 5 unscored, 120 minutes, 70% to pass. Prerequisite: Platform Developer (PD1).
- **Sections:** five, weighted 15 / 27 / 20 / 20 / 18. All 28 official objectives map to the app's worlds.
- **Superbadges: none are required any more.** The Advanced Apex Specialist and LWC Specialist requirements were retired on 1 October 2025, so PD2 is now PD1 plus the exam.
  - The guide still recommends the Apex Callouts, Platform API and Apex Specialist superbadges. Only Apex Callouts is confirmed live on Trailhead.
  - Live developer superbadges now: Apex Callouts, Apex Web Services, and Apex for Agentforce.

## Fixed in this round

Three cards that were wrong or contradicted another card:
- **fund-1, card 1:** said system mode "sees every record", which contradicted its own key term. It now says system mode skips object and field permissions, and record access depends on the class.
- **fund-4, card 2:** the menu comparison was backwards. It now reads "the specials board can do one thing the printed menu can't".
- **ui-8, exam trap:** "use an action method instead" read as the page's `action` attribute, which ui-10 forbids (CSRF). It now says to save from a method a button calls, never from the page's `action` attribute.

## Gaps to fill (by priority)

1. **Advanced SOQL lesson (Automation; about 20 questions).** Teach:
   - semi-joins and anti-joins
   - aggregates: rows counted toward the limit, ROLLUP/GROUPING, the expr0 alias, the 2,000-row limit in for loops
   - FOR UPDATE
   - TYPEOF and What.Type
   - date literals and ALL ROWS
   - queryWithBinds keys
   - dynamic Apex: Type.forName, newSObject, get/put
   - compound and location fields
2. **Debugging and DevOps (Testing; about 12 questions).** Teach:
   - debug log limits and retention, and log categories
   - the Automated Process trace flag for platform event triggers
   - Replay Debugger limits
   - test suites and `sf project convert source`
   - source tracking in sandboxes
   - UNABLE_TO_LOCK_ROW and parallel testing
3. **Test edge cases (Testing; about 8 questions).** Teach:
   - `@TestVisible`
   - exceptions in `@TestSetup`
   - method-level SeeAllData
   - `Test.getStandardPricebookId()`
   - custom metadata in tests
   - BatchApexErrorEvent
   - Jest for toasts, Lightning Message Service, NavigationMixin and custom events
4. **LWC and Aura detail (UI; about 15 questions).** Teach:
   - `createRecord` and `updateRecord` call shapes
   - `getRelatedListRecords`
   - `lwc:ref`
   - `@api` getters and setters
   - event retargeting
   - LightningConfirm
   - lightning-layout and SLDS grid
   - Aura record-page interfaces, `setStorable`, change handlers
   - `standard__component` navigation
5. **UI performance and security (UI; about 8 questions).** Teach:
   - debouncing, datatable infinite loading, lazy loading
   - SOQL injection, Apex class access, open redirects
6. **Smaller items:**
   - **Automation:** Flow Trigger Order, merge triggers, DmlException methods, "Duplicate id in list", outbound messages, empApi channels and replay ids, multi-endpoint mocks, urlMapping precedence, testing batch classes, `@InvocableVariable`.
   - **Before-insert recursion guard:** the guard needs a warning, because every Id is null in before insert.
   - **Fundamentals:** Hierarchy custom settings (`getValues`, `getOrgDefaults`, inherited blanks), share-object fields and errors, currency in ORDER BY/HAVING, DatedConversionRate.
   - **From the official guide:** testing Apex REST (headers, params, status codes), the standard APIs (Composite, Postman), building callout JSON, the 480,000-record range, Lightning Inspector, `@SuppressWarnings` and `@JsonAccess`.
   - **To check against the docs:** the heap limit numbers (perf-1), whether Platform Cache writes roll back with a failed transaction (fund-9), and the API 67.0 default-behaviour card (fund-1).

Not a bug: trap cards have no title on purpose; the app shows the "Exam trap" label instead.

The question-by-question answers and the testers' notes are in the session scratchpad. The question ids not taught are listed below.

## Questions not taught

- **fund:** x7, x16, x17, x18, x22, x26, x27, x29
- **auto:** x1–x11, x13, x14, x16, x18, x43, x45, x48, x66, q55, x72, x73, x80–x83, x90, x99, x101, x102, x105, x107–x110, x113, x114
- **ui:** x3, x9, x11, x19, x36, x43, q42, x51, x52, q45, x54, x58–x61, x64, x65, x68, x71, q50, x73, x75, x78, x81–x83, q53
- **test:** x2, x3, x4, x8, x22, x29, x32, x35, x44, x45, q44, x47, x52, x60, x62–x65, q53, x69, x70, q55, x72, q57
- **perf:** x4, x16, x17

## Gap fill and re-test (same day, version 2.41.0)

- **What was added:** 23 new lessons (49 → 72 in the PD2 course), 107 flashcards (183 → 290) and 11 questions (602 → 613).
  - **Fundamentals:** fund-10 Hierarchy Settings Up Close; fund-11 Many Currencies, One Report.
  - **Automation:** auto-13 Trigger Edge Cases; auto-14 Advanced SOQL: Joins & Aggregates; auto-15 SOQL Keywords: Locks, Types & Places; auto-16 Dynamic Apex & SOSL; auto-17 Callout Payloads & Multi-Endpoint Mocks; auto-18 Apex REST in Practice.
  - **User Interface:**
    - ui-11 Inside a component
    - ui-12 More LDS
    - ui-13 Fast components
    - ui-14 Layouts & dialogs
    - ui-15 Aura extras & navigation
    - ui-16 Visualforce wizards, uploads & static resources
    - ui-17 Security beyond XSS
  - **Testing:**
    - test-10 Test Data Gotchas
    - test-11 TestVisible, Limits, Batch Errors
    - test-12 Jest Beyond Wires
    - test-13 Debug Logs: Limits and Gotchas
    - test-14 CLI and DevOps Details
  - **Performance:** perf-10 Count Every Query, Save and Row; perf-11 Reuse Code Without Copying; perf-12 Continuations, Start to Finish.
- **Facts checked against developer.salesforce.com:**
  - Heap is **10 MB sync / 25 MB async**, per the current Execution Governors and Limits page.
  - Callouts: 120 s in total, 10 s by default for each one.
  - Platform event triggers: DML done before an uncaught exception is committed; only `EventBus.RetryableException` rolls it back.
  - Apex sharing reasons now also work on standard objects.
  - Not verified online (pages need a browser): Replay Debugger limits, Composite limits (25 subrequests, 200 records), outbound message retries (24 h), and Support turning on Defer Sharing Calculations.
- **Re-test:** a fresh learner studied only the new material and answered all 99 untaught questions plus the 11 new ones.
  - Result: **110 of 110 taught, 110 of 110 right.**
  - Five thin spots they noticed were then tightened: ROLLUP subtotals, `@JsonAccess` outside the namespace, the cacheable Continuation rule, Monday for every locale, and two flashcards.
- **New estimate:** every question in the app is now taught by a lesson. A PD1 graduate who studies all of it should land in the mid-90s, above the 90% goal.
