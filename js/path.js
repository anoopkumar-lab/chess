// The Puzzle Path: stages, levels, stars and stage tests for someone starting out.
import { STAGES, LEVELS, RUN, PASS, TEST_N, TEST_PASS, starsOf, choose } from './path-plan.js';
import { Solver, parse } from './puzzles.js';
import { store, save, touchDay } from './store.js';
import { play } from './sound.js';
import { $, acts, icon, esc, sheet, toast, day } from './ui.js';
import { award } from './badges.js';
let data; const load = () => (data ||= fetch(new URL('../data/path.json', import.meta.url)).then((r) => { if (!r.ok) throw new Error('missing'); return r.json(); }).catch((e) => { data = null; throw e; }));
const P = () => (store.path ||= { lv: {}, tests: {}, run: null });
export const levelStars = (id) => P().lv[id]?.s || 0;
export const stageDone = (s) => (P().tests[s.id] || 0) >= TEST_PASS;
export const stageOpen = (s) => { const i = STAGES.indexOf(s); return !i || stageDone(STAGES[i - 1]); };
export const levelOpen = (l) => { const i = l.stage.levels.findIndex((x) => x.id === l.id); return stageOpen(l.stage) && (stageDone(l.stage) || !i || levelStars(l.stage.levels[i - 1].id) > 0); };
/** What to do next: {level} or {test: stage}, or null at the end of the path. A stage passed by its test does not hold anyone back. */
export function nextStep() { for (const s of STAGES) { if (stageDone(s)) continue; const l = LEVELS.find((x) => x.stage === s && !levelStars(x.id)); return l ? { level: l } : { test: s }; } return null; }
export const pathTotals = () => ({ stars: LEVELS.reduce((n, l) => n + levelStars(l.id), 0), max: LEVELS.length * 3, done: LEVELS.filter((l) => levelStars(l.id) || stageDone(l.stage)).length, stages: STAGES.filter(stageDone).length });
const star = (on, s = 16) => `<svg class="star-i ${on ? 'on' : ''}" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="m12 2.500 2.900 6.200 6.800.8-5 4.600 1.300 6.700-6-3.300-6 3.300 1.300-6.700-5-4.600 6.800-.8z"/></svg>`;
const stars = (n, s) => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map((i) => star(n >= i, s)).join('')}</span>`;

/** The card at the top of the Puzzles page. */
export function pathCard() {
  const n = nextStep(), t = pathTotals(), pct = Math.round((t.done / LEVELS.length) * 100), begun = Object.keys(P().lv).length > 0 || t.stages > 0;
  return `<button class="path-card" data-act="path"><span class="pc-t"><b>Puzzle Path</b><small>${!n ? 'Finished. Go back for the stars you missed.' : n.test ? `Next: ${esc(n.test.name)}, stage test` : begun ? `Next: level ${n.level.no}, ${esc(n.level.name)}` : 'New to puzzles? Start here and climb level by level.'}</small></span>${icon(n ? 'mountain' : 'crown', 34)}<span class="pc-bar"><i style="width:${pct}%"></i></span><span class="pc-f"><small>${t.done} of ${LEVELS.length} levels</small><small class="num">${star(true, 14)} ${t.stars}</small></span></button>`;
}

const ROW = 86, X = [38, 74, 98, 74, 38, 24, 38];
export function pathScreen(app, root) {
  const now = nextStep(), t = pathTotals();
  const stage = (s, si) => {
    const open = stageOpen(s), done = stageDone(s), ls = LEVELS.filter((l) => l.stage === s), n = ls.length + 1, x = (i) => X[i % X.length];
    const line = Array.from({ length: n - 1 }, (_, i) => `M${x(i)} ${i * ROW + 38}C${x(i)} ${(i + 0.5) * ROW + 38} ${x(i + 1)} ${(i + 0.5) * ROW + 38} ${x(i + 1)} ${(i + 1) * ROW + 38}`);
    const go = ls.filter((l) => levelStars(l.id)).length;
    return `<section class="stage ${open ? '' : 'shut'} ${done ? 'done' : ''}" id="${s.id}"><header><span class="medal">${done ? icon('crown', 22) : open ? si + 1 : icon('lock', 18)}</span><div><h2>${esc(s.name)}</h2><p>${esc(s.blurb)}</p></div></header><ol style="min-height:${n * ROW}px"><svg class="trail" width="140" height="${n * ROW}" aria-hidden="true">${line.map((d, i) => `<path d="${d}" class="${i < go || done ? 'walked' : ''}"/>`).join('')}</svg>
      ${ls.map((l, i) => { const st = levelStars(l.id), o = levelOpen(l), cur = now?.level?.id === l.id; return `<li style="padding-left:${x(i) - 30}px"><button data-act="lv" data-id="${l.id}" class="node ${st ? 'got' : ''} ${cur ? 'cur' : ''} ${o ? '' : 'shut'}" ${cur ? 'aria-current="step"' : ''}><i class="num">${o ? l.no : icon('lock', 20)}</i><span><b>${esc(l.name)}</b>${st ? stars(st) : `<small>${cur ? 'Start here' : o ? 'Ready' : 'Locked'}</small>`}</span></button></li>`; }).join('')}
      <li style="padding-left:${x(n - 1) - 30}px"><button data-act="test" data-id="${s.id}" class="node test ${done ? 'got' : ''} ${now?.test === s ? 'cur' : ''} ${open ? '' : 'shut'}"><i>${icon(done ? 'crown' : 'flag', 24)}</i><span><b>Stage test</b><small>${done ? `Passed, ${P().tests[s.id]} of ${TEST_N}` : open ? (go === ls.length ? 'Show what you know' : 'Know this already? Take the test') : 'Locked'}</small></span></button></li></ol></section>`;
  };
  root.innerHTML = `<div class="page path"><header class="bar"><button class="icon-btn" data-act="back" aria-label="Back">${icon('back')}</button><div class="bar-t"><b>Puzzle Path</b><small>${t.done} of ${LEVELS.length} levels</small></div><div class="bar-r num">${star(true, 18)} ${t.stars}<small>/${t.max}</small></div></header>
    ${t.done ? '' : `<button class="card wide" data-act="rules">${icon('learn')}<b>Still learning how the pieces move?</b><small>Take the First steps lessons, then come back here.</small></button>`}${STAGES.map(stage).join('')}<p class="fine">Get ${PASS} of ${RUN} right on the first try to open the next level. Pass a stage test to open the next stage.</p></div>`;
  acts(root, { back: () => app.go('puzzles'), rules: () => app.go('learn'), lv(d) { const l = LEVELS.find((x) => x.id === d.id); levelOpen(l) ? levelSheet(app, l) : toast(stageOpen(l.stage) ? 'Finish the level before it first' : 'Pass the stage before it first'); }, test(d) { const s = STAGES.find((x) => x.id === d.id); stageOpen(s) ? testSheet(app, s) : toast('Pass the stage before it first'); } });
  const nx = app.pathNext; app.pathNext = null; if (nx) setTimeout(() => nx.test ? testSheet(app, nx.test) : levelSheet(app, nx.level), 80);
  requestAnimationFrame(() => { const c = $('.node.cur', root); if (c && t.done) c.scrollIntoView({ block: 'center' }); });
}
function levelSheet(app, l) {
  const st = P().lv[l.id], on = P().run?.id === l.id && P().run.k > 0;
  sheet(`<h2>${l.no}. ${esc(l.name)}</h2>${st?.s ? stars(st.s, 26) : ''}<p>${esc(l.tip)}</p><p class="fine">${RUN} puzzles. ${st ? `Your best: ${st.best} right on the first try.` : `${PASS} right first time earns a star, and ${RUN} earns three.`}</p><div class="row"><button class="btn" data-act="learn">Lesson first</button><button class="btn primary" data-act="go">${on ? `Continue, ${P().run.k} of ${RUN}` : st ? 'Play again' : 'Start'}</button></div>`, { learn() { app.lessonBack = 'path'; app.go('lesson/' + l.lesson); }, go: () => app.go('level/' + l.id) });
}
function testSheet(app, s) {
  const best = P().tests[s.id], left = s.levels.filter((l) => !levelStars(l.id)).length;
  sheet(`<h2>${esc(s.name)}: stage test</h2><p>${TEST_N} mixed puzzles from this stage. Get ${TEST_PASS} right on the first try to pass${s === STAGES.at(-1) ? ' and finish the path' : ' and open the next stage'}. There are no hints.</p>${best ? `<p class="fine">Your best: ${best} of ${TEST_N}.</p>` : left ? `<p class="fine">You have ${left} ${left === 1 ? 'level' : 'levels'} left here. You can take the test now if this is easy for you.</p>` : ''}<div class="row"><button class="btn" data-act="no">Not yet</button><button class="btn primary" data-act="go">Take the test</button></div>`, { no() {}, go: () => app.go('level/' + s.id) });
}

/** One level or stage test. Missed puzzles come back once at the end for practice and do not change the score. */
export function levelScreen(app, root, id) {
  const l = LEVELS.find((x) => x.id === id), s = l ? l.stage : STAGES.find((x) => x.id === id), test = !l; if (!s || !(l ? levelOpen(l) : stageOpen(s))) return app.go('path', true);
  root.innerHTML = `<div class="play-wrap"><header class="bar"><button class="icon-btn" data-act="back" aria-label="Back">${icon('back')}</button><div class="bar-t"><b>${esc(l ? l.name : s.name)}</b><small id="sub"></small></div><div class="num bar-r" id="score"></div></header><div class="prog" id="pg"></div><div class="board-col"><div class="ask" id="ask" aria-live="polite">Loading</div><div id="bd"></div></div><aside class="side"><div id="msg" class="msg" aria-live="polite"></div><div class="tools" id="tools"></div></aside></div>`;
  let list = [], k = 0, marks = [], redo = [], again = false, cur, scored, dead = false, t;
  const ask = (h, c = '') => { const a = $('#ask', root); a.className = 'ask ' + c; a.innerHTML = h; }, msg = (h) => { $('#msg', root).innerHTML = h; }, side = () => `<i class="turn ${S.me}"></i>${S.me === 'w' ? 'White' : 'Black'} to move`;
  const tools = (st) => { const b = (a, i, n, c = '') => `<button class="tool ${c}" data-act="${a}">${icon(i)}<span>${n}</span></button>`; $('#tools', root).innerHTML = st === 'end' ? b('next', 'next', 'Next', 'hot') : test ? '' : b('hint', 'hint', 'Hint') + b('solve', 'eye', 'Show answer'); };
  const hud = () => { $('#pg', root).innerHTML = list.map((_, i) => `<i class="${marks[i] === 1 ? 'd' : marks[i] === 0 ? 'x' : i === k && !again ? 'c' : ''}"></i>`).join(''); $('#sub', root).textContent = again ? `One more look, ${redo.length} left` : `Puzzle ${Math.min(k + 1, list.length)} of ${list.length}`; $('#score', root).innerHTML = `${marks.filter(Boolean).length}<small> right</small>`; };
  const S = new Solver(app, $('#bd', root), {
    turn() { ask(side()); }, right() { ask('Good. Keep going.', 'ok'); },
    wrong(first) { if (first) grade(0); if (test) { S.busy = true; clearTimeout(S.t); ask('Missed', 'no'); t = setTimeout(next, 900); return; } ask('Not that one. Try again.', 'no'); },
    end(ok) { play('good'); ask(ok ? 'Solved' : 'Solved, with help', 'ok'); grade(ok ? 1 : 0); if (again) redo.shift(); hud(); if (ok) t = setTimeout(next, 750); else tools('end'); },
  });
  function grade(v) {
    if (scored) return; scored = true; if (again) return; marks[k] = v; const Z = store.puzzles; Z.tried++; touchDay(day()); if (v) { Z.solved++; Z.streak++; Z.bestStreak = Math.max(Z.bestStreak, Z.streak); } else { Z.streak = 0; if (!test) redo.push(cur); }
    if (!Z.seen.includes(cur.id)) Z.seen.push(cur.id); k++; if (!test) P().run = { id, ids: list.map((p) => p.id), k, marks: marks.slice(), t: Date.now() }; save(); award(app); hud();
  }
  function next() { clearTimeout(t); if (dead) return; msg(''); if (k >= list.length) { if (!redo.length) return finish(); again = true; cur = redo[0]; } else cur = list[k]; scored = false; ask('Watch the last move'); S.load(cur); tools(); hud(); }
  function finish() {
    const n = marks.filter(Boolean).length, R = P(); let title, text, good, more = null;
    if (test) { const was = stageDone(s); good = n >= TEST_PASS; R.tests[s.id] = Math.max(R.tests[s.id] || 0, n); const after = STAGES[STAGES.indexOf(s) + 1]; title = good ? (after ? 'Stage passed' : 'Path complete') : 'Not this time'; text = good ? (after ? (was ? '' : `“${after.name}” is open.`) : 'You went from a first checkmate to mates in three.') : `You need ${TEST_PASS}. Replay the levels that felt hard, then try again.`; }
    else { const st = starsOf(n), o = (R.lv[id] ||= { s: 0, best: 0, n: 0, seen: [] }); o.s = Math.max(o.s, st); o.best = Math.max(o.best, n); o.n++; const ids = list.map((p) => p.id); o.seen = [...o.seen.filter((x) => !ids.includes(x)), ...ids]; R.run = null; good = st > 0; title = good ? ['', 'Level complete', 'Very good', 'Perfect'][st] : 'Almost there'; text = good ? '' : `You need ${PASS} right on the first try. The next set has new puzzles.`; }
    save(true); award(app); play(good ? 'win' : 'draw'); if (good) more = nextStep();
    const label = !more ? '' : more.test ? 'Stage test' : `Level ${more.level.no}`;
    sheet(`<div class="end ${good ? 'won' : ''}">${test ? `<span class="medal big-m">${icon(good ? 'crown' : 'flag', 34)}</span>` : stars(starsOf(n), 44)}<h2>${title}</h2><p>${n} of ${list.length} right on the first try. ${text}</p></div><div class="row"><button class="btn" data-act="map">Back to the path</button>${good && more ? `<button class="btn primary" data-act="on">${label}</button>` : `<button class="btn primary" data-act="again">${good ? 'Play again' : 'Try again'}</button>`}</div>`, { map: () => app.go('path', true), again: () => app.go('level/' + id, true), on() { app.pathNext = more; app.go('path', true); } }, { locked: true });
  }
  async function begin() {
    let d; try { d = await load(); } catch { if (!dead) { ask('These puzzles are not on this device yet', 'no'); $('#tools', root).innerHTML = `<button class="tool hot" data-act="retry">${icon('undo')}<span>Try again</span></button>`; } return; } if (dead) return;
    if (test) { const pool = s.levels.flatMap((x) => d[x.id].t), off = Math.floor(Math.random() * pool.length); list = Array.from({ length: TEST_N }, (_, i) => pool[(off + Math.floor((i * pool.length) / TEST_N)) % pool.length]).map(parse).sort((a, b) => a.r - b.r); }
    else { const r = P().run, by = new Map(d[id].p.map((x) => [x.slice(0, x.indexOf('|')), x])); if (r?.id === id && r.k > 0 && r.ids.every((x) => by.has(x))) { list = r.ids.map((x) => parse(by.get(x))); k = r.k; marks = r.marks.slice(); redo = list.filter((_, i) => marks[i] === 0); } else list = choose(d[id].p, P().lv[id]?.seen || []).map(parse); }
    next(); if (!test && !k) msg(`<p>${esc(l.tip)}</p>`);
  }
  acts(root, { back: () => app.go('path'), hint() { grade(0); S.hint(); }, solve() { grade(0); S.solution(); ask('The answer'); if (again) redo.shift(); tools('end'); }, next, retry: begin });
  begin(); return () => { dead = true; clearTimeout(t); S.stop(); };
}
