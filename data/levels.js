/* ═══════════════════════════════════════════════════════
   R.A.D. PRACTICE — LEVELS
   Marcos 12/9/2026: "Can we add levels like there are on Inference Practice?" →
   Level 1 = the site as it was (data/rad.js + data/rad-versions.js, 4 versions),
   Levels 2–6 = data/lvl-<kind>.js, 2 versions each, reading at FK 2.0 · 2.5 · 3.0 ·
   3.5 · 4.0 across the site (each activity climbs from its own Level 1 to 4.0;
   tools/check-levels.js holds every activity's target and checks it).
   Same ids, skills and kinds of question at every level; only the reading gets harder.
   Everyone climbs the merry-go-round: every activity at Level 1, then every activity
   at Level 2 … (70% best try opens the next step).
   fk = the level's reading level across the site, shown as "Level N · x.x" (the sheet's
   Form column, the Teacher screen, the answer key).
═══════════════════════════════════════════════════════ */
window.RAD_LEVELS = [
  { n: 1, fk: 1.5 },
  { n: 2, fk: 2.0 },
  { n: 3, fk: 2.5 },
  { n: 4, fk: 3.0 },
  { n: 5, fk: 3.5 },
  { n: 6, fk: 4.0 }
];

/* Levels 2–6 of each activity: RAD_LEVEL_SETS[kind][level] = [version 1, version 2],
   each { items } or { groups } (+ story for Look Back), shaped like Level 1. */
window.RAD_LEVEL_SETS = window.RAD_LEVEL_SETS || {};
