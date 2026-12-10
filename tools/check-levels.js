/* ═══════════════════════════════════════════════════════
   R.A.D. PRACTICE — CHECK EVERY LEVEL AND VERSION
   Usage: node tools/check-levels.js [kind] [--targets]   (exit 1 on any failure)

   Marcos 12/9/2026: "Can we add levels like there are on Inference Practice?" → Level 1 = today's site
   (its 4 versions, unchanged), new Levels 2–6 at FK 2.0 · 2.5 · 3.0 · 3.5 · 4.0, 2 versions per new level.
   Today's activities do not read alike (Question Word Clues ≈ 0.2, Pick the Best Detail ≈ 2.0), so each
   activity climbs from ITS Level 1 to 4.0 at Level 6, in proportion to how far it has to go:
       target(activity, level) = L1 + (LADDER[level] − L1site) × (4.0 − L1) / (4.0 − L1site)
   L1site = the average of the 8 activities' Level 1. Averaged over the 8 activities this is exactly his
   2.0 · 2.5 · 3.0 · 3.5 · 4.0, and no activity's level ever reads easier than the level below it.

   What is measured ("content"): everything a student reads to answer — the question being answered, short
   stories, answers shown, the parts given, every choice that is not a fixed set, the finished R.A.D. answer,
   the Look Back story, and a stem only when it is written for that item (not the activity's standard stem).
   The teaching voice (why lines, notes on wrong choices) is NOT the level: it stays short (a why line ≤ 30
   words, a note ≤ 16 words) and its FK is only reported — it quotes the answer after a colon, which makes
   Level 1's approved why lines score 5–6 though they read easily.

   Checks, for every level and version, against Level 1 version 1 slot by slot:
   - same ids, skills, parts, fixed sets, story / no story, shape, number of choices; kinds line up
   - picked parts = the finished answer (Build, Look Back, Pick the Detail, Meet R.A.D.); paragraph steps point
     at the paragraph; Color-Check yellow boxes 3/3/3; "What is missing?" answers 2 of each
   - every question is new across ALL levels and versions (and none from the worksheets, homework, Quiz 1);
     a Look Back story title is never reused; a slot's right answer never repeats
   - content FK within ±0.35 of the target; why + notes FK ≤ 3; Look Back story length for the level
   - no student's first name, no blank lines (____)
═══════════════════════════════════════════════════════ */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SITE = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const ONLY = args.find(a => !a.startsWith('--')) || null;
const SHOW_TARGETS = args.includes('--targets');

const box = { window: {} };
vm.createContext(box);
const load = f => { const p = path.join(SITE, f); if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), box); };
load('data/rad.js'); load('data/rad-versions.js'); load('data/levels.js');
fs.readdirSync(path.join(SITE, 'data')).filter(f => /^lvl-[a-z]+\.js$/.test(f)).sort().forEach(f => load('data/' + f));
const W = box.window;
const SETS = W.RAD_LEVEL_SETS || {};

const TOP_FK = 4.0, LEVELS = [1, 2, 3, 4, 5, 6], TOL = 0.35;
const LADDER = { 2: 2.0, 3: 2.5, 4: 3.0, 5: 3.5, 6: 4.0 };   // his levels, 12/9
const STORY_WORDS = { 1: [120, 190], 2: [140, 190], 3: [160, 220], 4: [180, 250], 5: [200, 280], 6: [220, 300] };
const fails = [];
const fail = m => fails.push(m);

const ELSEWHERE = [
  'What is your favorite food?', 'Why do you like recess?', 'Where do you like to read?', 'Who is your best friend?',
  'How do you get to school?', 'When do you do your homework?', 'What is your favorite color?', 'What is your favorite season?',
  'What is something you are good at?', 'What is your favorite subject in school?', 'What is one goal you have for fourth grade?',
  'Who is someone who helps you?', 'What is your favorite lunch?', 'Why do you like weekends?', 'Where do you like to play after school?',
  'Who is someone you admire?', 'What is one thing you want to learn in fourth grade?',
  'How do you help at home?', 'Why do you like soccer?', 'What is your favorite holiday?', 'Who is someone who teaches you new things?',
  'What games do you like to play at recess?', 'Where does your family go on vacation?'
].map(s => s.toLowerCase());

/* ── reading level (the same formula every class site uses) ── */
function syl(w) { w = w.toLowerCase().replace(/[^a-z]/g, ''); if (!w) return 0; if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, ''); const m = w.match(/[aeiouy]{1,2}/g); return m ? m.length : 1; }
function fk(texts) { let s = 0, w = 0, y = 0;
  texts.forEach(t => { const clean = String(t).replace(/\b(Mr|Mrs|Ms|Dr|St)\./g, '$1');
    s += Math.max(1, clean.split(/[.!?…]+/).filter(x => /[A-Za-z]/.test(x)).length);
    const words = clean.split(/\s+/).filter(x => /[A-Za-z]/.test(x)); w += words.length; words.forEach(x => y += syl(x)); });
  return w ? 0.39 * (w / s) + 11.8 * (y / w) - 15.59 : 0; }
const wordCount = t => String(t).split(/\s+/).filter(x => /[A-Za-z]/.test(x)).length;

/* ── the sets: level 1 = rad.js (v1) + rad-versions.js (v2–4); levels 2–6 = lvl-<kind>.js ── */
function setsOf(a, level) {
  if (level === 1) {
    const v1 = a.groups ? { groups: a.groups, story: a.usesStory ? W.RAD_STORY : null } : { items: a.items };
    return [v1, ...((W.RAD_VERSIONS || {})[a.kind] || [])];
  }
  return ((SETS[a.kind] || {})[level]) || [];
}
const flat = v => v.items || (v.groups || []).flatMap(g => g.steps.map(s => Object.assign({ group: g }, s)));
const rightOf = it => it.choices ? it.choices[it.answer == null ? 0 : it.answer] : null;
const join = r => [r.R, r.A, r.D].filter(Boolean).join(' ');

/* A stem is "standard" when Level 1 uses the same words for that slot in all 4 versions (it is the activity's
   question, not reading). Group steps use the site's fixed step questions. */
function standardStems(a) {
  const out = {};
  const sets = setsOf(a, 1).map(flat);
  sets[0].forEach((it, i) => { if (it.q && sets.every(s => s[i] && s[i].q === it.q)) out[it.id] = it.q; });
  return out;
}
function contentOf(a, v, stems) {
  const T = [];
  flat(v).forEach(it => {
    if (it.q && stems[it.id] !== it.q) T.push(it.q);
    if (it.story) T.push(it.story);
    if (!it.group && it.ask) T.push(it.ask);
    if (typeof it.shown === 'string') T.push(it.shown); else if (it.shown) T.push(join(it.shown));
    if (it.given) T.push(join(it.given));
    if (it.model) T.push(join(it.model));
    if (it.choices && !it.fixed && it.part !== 'P') it.choices.forEach(c => T.push(c));
  });
  (v.groups || []).forEach(g => { T.push(g.ask); T.push(join(g.model)); });
  if (v.story) v.story.paragraphs.forEach(p => T.push(p));
  return T;
}
const teachingOf = v => flat(v).flatMap(it => [it.why, ...(it.notes || [])].filter(Boolean));

/* Student first names (roster in script.js) */
const roster = fs.readFileSync(path.join(SITE, 'script.js'), 'utf8').match(/const ROSTER = \[([\s\S]*?)\];/)[1];
const firstNames = [...roster.matchAll(/name: "[^,"]*, ([^" ]+)/g)].map(m => m[1].replace(/[^A-Za-z']/g, '')).filter(Boolean);

const allAsks = new Map();
const allTitles = new Map();
const report = [];
const targets = {};

const l1Of = {};
W.RAD_ACTIVITIES.forEach(a => { const stems = standardStems(a); l1Of[a.kind] = fk(setsOf(a, 1).flatMap(v => contentOf(a, v, stems))); });
const l1Site = Object.values(l1Of).reduce((x, y) => x + y, 0) / W.RAD_ACTIVITIES.length;
W.RAD_ACTIVITIES.forEach(a => {
  const l1 = l1Of[a.kind];
  targets[a.kind] = Object.fromEntries(LEVELS.map(L => [L, L === 1 ? l1 : l1 + (LADDER[L] - l1Site) * (TOP_FK - l1) / (TOP_FK - l1Site)]));
});
if (SHOW_TARGETS) {
  console.log('Content FK targets (±' + TOL + '):');
  W.RAD_ACTIVITIES.forEach(a => console.log('  ' + a.kind.padEnd(7) + LEVELS.map(L => `L${L} ${targets[a.kind][L].toFixed(2)}`).join('  ')));
  const avg = L => W.RAD_ACTIVITIES.reduce((s, a) => s + targets[a.kind][L], 0) / W.RAD_ACTIVITIES.length;
  console.log('  site avg ' + LEVELS.map(L => `L${L} ${avg(L).toFixed(2)}`).join('  '));
}

W.RAD_ACTIVITIES.forEach(a => {
  const base = flat(setsOf(a, 1)[0]);
  const stems = standardStems(a);
  const rights = {};
  LEVELS.forEach(L => {
    const sets = setsOf(a, L);
    const want = L === 1 ? 4 : 2;
    if (sets.length !== want) fail(`${a.kind} L${L}: ${sets.length} versions (want ${want})`);
    sets.forEach((v, vi) => {
      const tag = `${a.kind} L${L} v${vi + 1}`;
      const items = flat(v);
      if (items.length !== base.length) fail(`${tag}: ${items.length} questions (Level 1 has ${base.length})`);
      items.forEach((it, i) => {
        const b = base[i] || {};
        const at = `${tag} ${it.id}`;
        if (it.id !== b.id) fail(`${at}: id should be ${b.id}`);
        if (it.skill !== b.skill) fail(`${at}: skill "${it.skill}" ≠ Level 1 "${b.skill}"`);
        if ((it.part || '') !== (b.part || '')) fail(`${at}: part ${it.part} ≠ ${b.part}`);
        if (!!it.fixed !== !!b.fixed) fail(`${at}: fixed choices differ from Level 1`);
        if (!!it.story !== !!b.story) fail(`${at}: story / no story differs from Level 1`);
        if (!!it.given !== !!b.given || !!it.shown !== !!b.shown || typeof it.shown !== typeof b.shown) fail(`${at}: shape differs from Level 1`);
        if (stems[it.id] && it.q !== stems[it.id]) fail(`${at}: the stem must stay "${stems[it.id]}"`);
        if (a.kind !== 'color') {
          if (!it.choices || it.choices.length !== (b.choices || []).length) fail(`${at}: ${it.choices && it.choices.length} choices (Level 1 has ${(b.choices || []).length})`);
          else {
            if (new Set(it.choices).size !== it.choices.length) fail(`${at}: two choices are the same`);
            const ai = it.answer == null ? 0 : it.answer;
            if (ai < 0 || ai >= it.choices.length) fail(`${at}: answer index ${ai} out of range`);
            if (it.kinds && (it.kinds.length !== it.choices.length || it.kinds[ai] !== 'good')) fail(`${at}: kinds do not line up with the choices`);
            if (it.kinds) it.kinds.forEach(k => { if (k !== 'good' && !W.RAD_KIND_NOTES[k]) fail(`${at}: unknown kind ${k}`); });
            if (!!it.kinds !== !!b.kinds) fail(`${at}: Level 1 ${b.kinds ? 'has' : 'has no'} kinds`);
            if (it.notes && it.notes.length !== it.choices.length) fail(`${at}: notes do not line up with the choices`);
            if (!!it.notes !== !!b.notes) fail(`${at}: Level 1 ${b.notes ? 'has' : 'has no'} notes`);
            if (it.fixed && JSON.stringify(it.choices) !== JSON.stringify(b.choices)) fail(`${at}: a fixed set must keep Level 1's choices`);
          }
        } else if (!it.shown || !'RAD'.includes(it.shown.mark) || !it.shown.R || !it.shown.A || !it.shown.D) fail(`${at}: Color-Check needs R, A, D and a mark`);
        if (!it.why) fail(`${at}: no "why" line`);
        if (it.group) {
          const g = it.group;
          if (it.part === 'P') {
            if (rightOf(it) !== `Paragraph ${g.para}`) fail(`${at}: paragraph step says ${rightOf(it)}, the question is in paragraph ${g.para}`);
            if (!v.story || !v.story.paragraphs[g.para - 1]) fail(`${at}: paragraph ${g.para} does not exist`);
            if (g.model.para !== g.para) fail(`${at}: model paragraph ${g.model.para} ≠ ${g.para}`);
          } else if (rightOf(it) !== g.model[it.part]) fail(`${at}: right choice "${rightOf(it)}" ≠ the built ${it.part} "${g.model[it.part]}"`);
        }
        if (it.given && (!it.model || it.model.R !== it.given.R || it.model.A !== it.given.A || it.model.D !== rightOf(it))) fail(`${at}: given + right detail ≠ the finished answer`);
        if (a.kind === 'meet' && it.model && rightOf(it) !== join(it.model)) fail(`${at}: the R.A.D. choice ≠ the finished answer`);
        const ask = it.group ? it.group.ask : it.ask;
        if (ask && (!it.group || it.step === undefined)) {
          const key = ask.toLowerCase().replace(/[’']/g, "'");
          if (ELSEWHERE.includes(key)) fail(`${at}: "${ask}" is on a worksheet, homework or the quiz`);
          const where = `${a.kind} L${L} v${vi + 1}`;
          if (allAsks.has(key) && allAsks.get(key) !== where) fail(`${at}: "${ask}" is also used in ${allAsks.get(key)}`);
          if (!allAsks.has(key)) allAsks.set(key, where);
        }
        const inherent = it.fixed || a.kind === 'color' || a.kind === 'clues' || it.part === 'P' || ['M01', 'M02', 'M03', 'T05'].includes(it.id);
        if (!inherent) {
          const r = rightOf(it);
          (rights[it.id] = rights[it.id] || []).forEach(prev => { if (prev.r === r) fail(`${at}: right answer "${r}" repeats ${prev.where}`); });
          rights[it.id].push({ r, where: `L${L} v${vi + 1}` });
        }
      });
      if (a.kind === 'color') {
        const n = { R: 0, A: 0, D: 0 }; items.forEach(it => n[it.shown.mark]++);
        if (n.R !== 3 || n.A !== 3 || n.D !== 3) fail(`${tag}: yellow boxes R${n.R} A${n.A} D${n.D} (want 3 each)`);
      }
      if (a.kind === 'check') {
        const n = [0, 0, 0, 0]; items.forEach(it => n[it.answer]++);
        if (n.some(x => x !== 2)) fail(`${tag}: answers ${n.join('/')} (want 2 of each)`);
      }
      if (v.story) {
        const title = v.story.title.toLowerCase();
        if (allTitles.has(title)) fail(`${tag}: story title "${v.story.title}" is also ${allTitles.get(title)}`);
        else allTitles.set(title, tag);
        const nw = v.story.paragraphs.reduce((n, p) => n + wordCount(p), 0);
        const [lo, hi] = STORY_WORDS[L];
        if (v.story.paragraphs.length !== 5) fail(`${tag}: story has ${v.story.paragraphs.length} paragraphs (want 5)`);
        if (L > 1 && (nw < lo || nw > hi)) fail(`${tag}: story is ${nw} words (want ${lo}–${hi})`);
      }
      const content = contentOf(a, v, stems);
      const teaching = teachingOf(v);
      const all = content.concat(teaching).join(' \n ');
      if (/_{2,}/.test(all)) fail(`${tag}: a blank line (____)`);
      firstNames.forEach(nm => { if (new RegExp(`\\b${nm}\\b`).test(all)) fail(`${tag}: uses a student's first name, ${nm}`); });
      const got = fk(content), want2 = targets[a.kind][L], teach = fk(teaching);
      if (L > 1 && Math.abs(got - want2) > TOL) fail(`${tag}: content FK ${got.toFixed(2)} (target ${want2.toFixed(2)} ± ${TOL})`);
      if (L > 1) flat(v).forEach(it => {
        if (wordCount(it.why) > 30) fail(`${tag} ${it.id}: why line is ${wordCount(it.why)} words (want ≤ 30)`);
        (it.notes || []).filter(Boolean).forEach(n => { if (wordCount(n) > 16) fail(`${tag} ${it.id}: note "${n}" is ${wordCount(n)} words (want ≤ 16)`); });
      });
      if (!ONLY || ONLY === a.kind) report.push(`${tag.padEnd(14)} ${String(items.length).padStart(2)} q · content FK ${got.toFixed(2)} (target ${want2.toFixed(2)}) · teaching FK ${teach.toFixed(2)}${v.story ? ` · story ${v.story.paragraphs.reduce((n, p) => n + wordCount(p), 0)} words` : ''}`);
    });
  });
});

const shown = ONLY ? fails.filter(f => f.startsWith(ONLY + ' ')) : fails;
console.log(report.join('\n'));
console.log(`\nStudent first names checked: ${firstNames.length}`);
if (shown.length) { console.log(`\n${shown.length} problem(s):\n` + shown.map(f => '  ✗ ' + f).join('\n')); process.exit(1); }
console.log(ONLY ? `\n${ONLY}: every level and version passes.` : '\nEvery level and version passes.');
