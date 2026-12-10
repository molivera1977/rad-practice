# R.A.D. Practice — writing Levels 2–6 (spec for writers)

Marcos (4th-grade teacher, Room A205), 12/9/2026: "Can we add levels like there are on Inference Practice?"
Level 1 = the site as it is today (`data/rad.js` = version 1, `data/rad-versions.js` = versions 2–4). You write
**Levels 2–6, 2 versions each**, for ONE activity, into `data/lvl-<kind>.js`.

## Who reads this
17 of the 22 students are ELA Level 1 (well below grade). Every line is read aloud (Ava). The site is for
LEARNING R.A.D. answers — no typing; students see good R.A.D. answers and build them by picking.
R.A.D. = **R**estate (turn the question around, start with the key words) · **A**nswer (tell the answer clearly) ·
**D**etail (tell more: a fact, a reason, or an example). Color check: blue Restate, green Answer, red Detail.
Class rules: never start with "Because"; change you → I, your → my; never answer with one word; name it first,
then use he/she/it/they; a detail must tell something NEW (not off topic, not the answer again, not vague).

## What changes between levels
Only the READING gets harder. Every level keeps Level 1's questions slot by slot: same ids, same skills, same
kind of question, same answer type, same kinds of wrong choices, same standard stems ("Which answer is R.A.D.?",
"What is missing from this answer?" …). Harder reading = longer sentences, more clauses (because, when, after,
although), more 2–3-syllable words a 4th grader knows, longer short-stories and a longer Look Back story, richer
topics (school, community, nature, science, history, jobs, sports, hobbies). Never harder *thinking* tricks: the
right answer must stay clearly right and every wrong choice clearly wrong for the reason its kind says.

## Reading-level targets (content FK, ±0.35) — run `node tools/check-levels.js --targets`
"Content" = what a student reads to answer: the question being answered (`ask`), short `story` texts, answers
shown (`shown`), the parts `given`, every choice that is not a fixed set, the finished answer (`model`), the
Look Back story, and a stem only when it is written for that item. The teaching voice (`why`, `notes`) is not
measured for level: keep it short and plain (why ≤ 30 words, a note ≤ 16 words; plain words, FK about 2).

```
meet   L2 1.70  L3 2.28  L4 2.85  L5 3.43  L6 4.00
color  L2 2.76  L3 3.07  L4 3.38  L5 3.69  L6 4.00
clues  L2 1.17  L3 1.87  L4 2.58  L5 3.29  L6 4.00
turn   L2 1.76  L3 2.32  L4 2.88  L5 3.44  L6 4.00
detail L2 2.50  L3 2.87  L4 3.25  L5 3.62  L6 4.00
check  L2 2.45  L3 2.84  L4 3.23  L5 3.61  L6 4.00
build  L2 1.94  L3 2.46  L4 2.97  L5 3.49  L6 4.00
story  L2 1.73  L3 2.29  L4 2.86  L5 3.43  L6 4.00
```
FK = 0.39 × (words per sentence) + 11.8 × (syllables per word) − 15.59 (the checker's formula; Mr./Ms./Dr. do
not end a sentence). To raise it: more words per sentence, more 2–3-syllable words. To lower it: shorter
sentences, one-syllable words. Short choices like "a person" barely move it; the long items do.

Look Back story length (5 paragraphs): L2 140–190 words · L3 160–220 · L4 180–250 · L5 200–280 · L6 220–300.

## File format — `data/lvl-<kind>.js`
```js
/* R.A.D. Practice — <Activity label>, Levels 2–6 (2 versions each). See tools/LEVELS-SPEC.md. */
window.RAD_LEVEL_SETS = window.RAD_LEVEL_SETS || {};
window.RAD_LEVEL_SETS['<kind>'] = {
  2: [ { items: [ … ] }, { items: [ … ] } ],      // Build: { groups: [ … ] }; Look Back: { story: {title, paragraphs:[5]}, groups: [ … ] }
  3: [ … ], 4: [ … ], 5: [ … ], 6: [ … ]
};
```
Copy the SHAPE of Level 1 exactly: open `data/rad.js` (your activity's `items` / `groups`, version 1) and
`data/rad-versions.js` (versions 2–4) and mirror every field of every slot: `id`, `skill`, `q`, `ask`, `story`,
`shown` (string, or `{R, A, D, mark}`), `given` `{R, A}`, `choices` (the RIGHT one first unless the slot uses a
fixed set with `fixed: true, answer: N`), `kinds` (only where Level 1 has kinds), `notes` (only where Level 1 has
notes; `null` for the right choice), `why`, `model {R, A, D}` (+ `para` in Look Back). Build/Look Back steps:
`{ id, part, skill, choices, kinds?, why }` inside `groups: [{ ask, para?, steps:[…], model }]`.
Allowed kinds: good, off, same, vague, notext, because, copy, oneword, you, noanswer, wrongtext (see
`window.RAD_KIND_NOTES` in data/rad.js for what each note says to the student).

## Rules the checker enforces (run `node tools/check-levels.js <kind>` until it says your activity passes)
- Same number of questions, ids, skills, parts, fixed sets, story/no story, shapes and choice counts as Level 1.
- Picked parts = the finished answer: in Build and Look Back the right choice of each R/A/D step equals
  `model.R` / `model.A` / `model.D` character for character; in Pick the Detail `model.R/A` = `given.R/A` and
  `model.D` = the right choice; in Meet R.A.D. the right R.A.D. choice = `model.R + ' ' + model.A + ' ' + model.D`.
- Look Back: the paragraph step's right choice is `'Paragraph ' + para`; `model.para = para`; 5 paragraphs.
- Color-Check: 3 yellow boxes on R, 3 on A, 3 on D per version. Is It R.A.D.?: right answers 2 × each of the 4
  fixed choices per version.
- EVERY `ask` (the question being answered) is new across the whole site — all levels, all versions, all 8
  activities, Level 1 included — and is not a worksheet/homework/quiz question (list in the checker). Look Back
  story titles are never reused. A slot's right answer never repeats an earlier level/version.
- No student's first name anywhere (the checker reads the roster). No `____`.

## Rules the checker cannot see (reviewers will)
- Every right answer truly right; every wrong choice wrong for exactly the reason its kind/note says
  (an "off" detail is about something else; a "same" detail repeats the answer in new words; a "vague" detail
  says nothing specific — "It was fun." "She liked it."; a "notext" detail is true-sounding but not in the story;
  "wrongtext" contradicts or is not in the story; "noanswer" does not answer the question).
- Name the thing: in right answers and models never use "it/they/he/she" before naming who or what.
- No retelling of another class site's story. Before writing a story, grep the other sites for its key nouns:
  `grep -ril "<noun>" "/Users/marcosolivera/Desktop/website data/"{qps-literacy-hub,the-lab,inference-practice/data,find-the-proof,rad-online-quiz-1,sbac-*,a-world-of-change*,"Wonders Homework"} 2>/dev/null | head`
  A word hit is not a retell; read the passage. Also do not reuse Level 1's premises (data/rad.js, rad-versions.js).
- Names: varied, everyday, diverse; not the lesson/quiz names (Marisol, Deshawn, Lily, Mr. Chen, Ms. Rivera,
  Jayden, Priya, Sam, Andre, Ana) and not names Level 1 already uses in your activity. No real people, no brands,
  no scary, sad, violent, or religious content; nothing a 9-year-old would find upsetting.
- Personal questions ("What is your favorite …?", "Why do you like …?") are fine at every level; at higher levels
  mix in questions about the world (animals, places, jobs, science, community) like Level 1 does with its short
  stories. Keep each slot's style: a personal slot stays personal, a story slot stays a story.
- Kid voice in answers ("My favorite … is …"), correct grammar and punctuation, curly quotes/apostrophes (’ “ ”)
  like Level 1.
