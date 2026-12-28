// Courses, the lesson player and the opening trainer.
import { Board, show, parseMarks, parseArrows } from './board.js';
import { Game, START_FEN, sqIndex } from './chess.js';
import { COURSES, lessonById, LESSON_COUNT } from './lessons/index.js';
import { OPENINGS, nameOf } from './openings.js';
import { store, save, touchDay } from './store.js';
import { Solver, practiceSet } from './puzzles.js';
import { newGame } from './game.js';
import { play, moveSound, buzz } from './sound.js';
import { $, acts, icon, esc, toast, day } from './ui.js';
import { award } from './badges.js';
const prog = (id) => (store.lessons[id] ||= { step: 0, done: 0 });
const isDone = (id) => !!store.lessons[id]?.done;

export function learnHome(app, root) {
  app.lessonBack = null;
  const n = COURSES.reduce((a, c) => a + c.lessons.filter((l) => isDone(l.id)).length, 0); let cont = null;
  for (const c of COURSES) for (const l of c.lessons) if (store.lessons[l.id]?.step > 0 && !isDone(l.id)) cont ||= l;
  if (!cont) for (const c of COURSES) { const l = c.lessons.find((x) => !isDone(x.id)); if (l && (store.start < 700 || !['first-steps'].includes(c.id))) { cont = l; break; } }
  const due = Object.values(store.lines).filter((l) => l.due <= Date.now()).length;
  root.innerHTML = `<div class="page"><header class="head"><h1>Learn</h1><div class="stat-r"><span class="num big">${n}</span><small>of ${LESSON_COUNT} lessons</small></div></header>
    ${cont ? `<button class="hero-card" data-act="open" data-id="${cont.id}"><span><b>${store.lessons[cont.id]?.step ? 'Continue' : 'Start'}: ${esc(cont.name)}</b><small>${esc(lessonById(cont.id).course.name)}</small></span>${icon('learn', 34)}</button>` : ''}
    <button class="card wide" data-act="trainer">${icon('book')}<b>Opening trainer</b><small>${OPENINGS.length} lines, repeated until they stick${due ? `. ${due} due now` : ''}</small></button>
    ${COURSES.map((c) => { const d = c.lessons.filter((l) => isDone(l.id)).length; return `<details class="course" ${d && d < c.lessons.length ? 'open' : ''}><summary><span><b>${esc(c.name)}</b><small>${esc(c.level)}. ${esc(c.blurb)}</small></span><span class="num dim">${d}/${c.lessons.length}</span></summary><ol>${c.lessons.map((l) => `<li><button data-act="open" data-id="${l.id}" class="${isDone(l.id) ? 'done' : ''}"><i>${isDone(l.id) ? icon('check', 16) : ''}</i>${esc(l.name)}</button></li>`).join('')}</ol></details>`; }).join('')}</div>`;
  acts(root, { open: (d) => app.go('lesson/' + d.id), trainer: () => app.go('trainer') });
}

export function lessonScreen(app, root, id) {
  const found = lessonById(id); if (!found) return app.go('learn'); const { course, lesson, next: nxt } = found, pr = prog(id); let k = Math.min(isDone(id) ? 0 : pr.step, lesson.steps.length - 1), g, solver, waiting = false, t, dead = false, stars = [], set = null, si = 0, tries = 0;
  root.innerHTML = `<div class="play-wrap lesson"><header class="bar"><button class="icon-btn" data-act="back" aria-label="Back">${icon('back')}</button><div class="bar-t"><b>${esc(lesson.name)}</b><small>${esc(course.name)}</small></div><button class="icon-btn" data-act="flip" aria-label="Turn the board">${icon('flip')}</button></header><div class="prog" id="pg"></div><div class="board-col"><div id="bd"></div></div><aside class="side"><div class="say" id="say" aria-live="polite"></div><div class="tools" id="tools"></div></aside></div>`;
  const st = () => lesson.steps[k], say = (h, c = '') => { const e = $('#say', root); e.className = 'say ' + c; e.innerHTML = h; };
  const btn = (a, l, hot = true) => `<button class="btn ${hot ? 'primary' : ''}" data-act="${a}">${l}</button>`, tools = (h) => { $('#tools', root).innerHTML = h; };
  const host = $('#bd', root); let board;
  const mk = () => { solver?.stop(); solver = null; host.innerHTML = ''; board = new Board(host, { legal: () => (waiting ? g.legal() : []), side: () => (waiting ? g.turn : null), onMove }); app.board = board; };
  const draw = (extra = {}) => show(board, g, { marks: { ...parseMarks(st().marks), ...Object.fromEntries(stars.map((s) => [s, 'star'])), ...extra.marks }, quick: extra.quick });
  /** Rebuild the position at the start of step n by replaying the steps before it. */
  function rebuild(n) { let from = n; while (from > 0 && !lesson.steps[from].fen) from--; g = new Game(app.core, { fen: lesson.steps[from].fen || START_FEN }); for (let i = from; i < n; i++) { const s = lesson.steps[i]; for (const m of (s.moves || '').split(' ').filter(Boolean)) g.move(m); if (s.play) g.move(s.play); if (s.reply) g.move(s.reply); } }
  const sideOf = () => { for (let i = k; i >= 0; i--) { const s = lesson.steps[i]; if (s.side) return s.side; if (s.fen && !s.moves) return s.play || s.stars ? s.fen.split(' ')[1] : 'w'; } return lesson.side || 'w'; };
  function open() {
    clearTimeout(t); waiting = false; stars = []; set = null; tries = 0; const s = st(); pr.step = k; save();
    $('#pg', root).innerHTML = lesson.steps.map((_, i) => `<i class="${i < k ? 'd' : i === k ? 'c' : ''}"></i>`).join('');
    if (s.practice) return practice(s); if (solver || !board) mk(); rebuild(k); board.flipped = sideOf() === 'b'; board.coords(); board.setArrows([]); draw({ quick: k === 0 || !!s.fen });
    if (s.moves) { say(esc(s.say)); tools(btn('skip', 'Skip ahead', false)); return run(s.moves.split(' '), () => ready(s)); } ready(s);
  }
  function run(ms, then) { let i = 0; const go = () => { if (dead) return; if (i >= ms.length) return then(); const h = g.move(ms[i++]); moveSound(h); draw(); t = setTimeout(go, ms.length > 12 ? 420 : 600); }; t = setTimeout(go, 500); }
  function ready(s) {
    board.setArrows(parseArrows(s.arrows));
    if (s.quiz) { say(`${s.say ? `<p>${esc(s.say)}</p>` : ''}<p><b>${esc(s.quiz)}</b></p>`); return tools(`<div class="stack">${s.opts.map((o, i) => `<button class="btn opt" data-act="opt" data-i="${i}">${esc(o)}</button>`).join('')}</div>`); }
    say(`<p>${esc(s.say)}</p>`);
    if (s.drill) return tools(btn('drill', s.drill.goal === 'win' ? 'Win it against the engine' : 'Hold it against the engine') + btn('go', 'Skip', false));
    if (s.stars) { stars = s.stars.split(' ').map(sqIndex); waiting = true; draw(); return tools(''); }
    if (s.play) { waiting = true; return tools(btn('hint', 'Hint', false)); } tools(btn('go', last() ? 'Finish' : 'Next'));
  }
  const last = () => k === lesson.steps.length - 1;
  function onMove(f, to, p) {
    const s = st();
    if (s.stars) { const v = g.find(f, to, p), h = g.move(v); moveSound(h); stars = stars.filter((x) => x !== h.to); const parts = g.fen().split(' '); parts[1] = h.piece.color; parts[3] = '-'; g = new Game(app.core, { fen: parts.join(' ') }); draw({ quick: board.dropped }); board.dropped = false; if (!stars.length) { waiting = false; play('good'); say('<p>All collected.</p>', 'ok'); tools(btn('go', last() ? 'Finish' : 'Next')); } return; }
    const v = g.find(f, to, p), san = g.san(v), ok = san === s.play || (s.alt || []).includes(san);
    if (!ok) { play('bad'); buzz([20, 40, 20]); draw({ marks: { [to]: 'wrong' }, quick: true }); tries++; say(`<p>${esc(s.say)}</p><p class="no">${esc(san)} is not the move here.${tries > 1 && s.hint ? ' ' + esc(s.hint) : ' Try again.'}</p>`); t = setTimeout(draw, 500); return; }
    waiting = false; const h = g.move(v); moveSound(h); buzz(); board.setArrows([]); draw({ marks: { [h.to]: 'right' }, quick: board.dropped }); board.dropped = false; play('good');
    say(`<p>${san !== s.play ? `${esc(san)} works too. The main move is <b>${esc(s.play)}</b>. ` : ''}${esc(s.good || 'Correct.')}</p>`, 'ok'); tools(btn('go', last() ? 'Finish' : 'Next'));
    if (s.reply && san === s.play) t = setTimeout(() => { if (!dead) { const r = g.move(s.reply); if (r) { moveSound(r); draw(); } } }, 650);
  }
  async function practice(s) {
    say(`<p>${esc(s.say)}</p>`); tools(''); host.innerHTML = ''; solver?.stop();
    solver = new Solver(app, host, { turn() { say(`<p>${esc(s.say)}</p><p><b>${solver.me === 'w' ? 'White' : 'Black'} to move.</b> Puzzle ${si + 1} of ${set.length}.</p>`); }, wrong() { say(`<p class="no">Not that one. Try again.</p>`); }, end() { play('good'); say('<p>Solved.</p>', 'ok'); tools(btn(si + 1 < set.length ? 'pnext' : 'go', si + 1 < set.length ? 'Next puzzle' : last() ? 'Finish' : 'Next')); } }); board = solver.board;
    try { set = await practiceSet(s.practice); if (dead || st() !== s) return; si = 0; pnext(true); } catch { if (!dead) { say('<p>These exercises need an internet connection the first time.</p>'); tools(btn('retry', 'Try again') + btn('go', 'Skip', false)); } }
  }
  function pnext(first) { if (!first) si++; tools(btn('phint', 'Hint', false) + btn('go', 'Skip practice', false)); solver.load(set[si]); }
  function advance() {
    if (!last()) { k++; return open(); } if (!pr.done) { pr.done = Date.now(); } pr.step = 0; touchDay(day()); save(); award(app); play('win'); solver?.stop(); waiting = false; $('#pg', root).innerHTML = lesson.steps.map(() => '<i class="d"></i>').join('');
    say(`<h2>Lesson complete</h2><p>${course.lessons.filter((l) => isDone(l.id)).length} of ${course.lessons.length} in ${esc(course.name)}.</p>`, 'ok'); tools((lesson.trainer ? btn('train', 'Drill these lines', false) : btn('back', 'All lessons', false)) + (nxt ? btn('nextl', esc(nxt.name)) : btn('back', 'Done')));
  }
  acts(root, { back: () => app.go(app.lessonBack || 'learn'), flip: () => { board.flip(); }, go: advance, retry: open, pnext: () => pnext(), phint: () => solver.hint(), nextl: () => app.go('lesson/' + nxt.id), train: () => { app.trainQ = lesson.trainer; app.go('trainer'); },
    skip() { clearTimeout(t); rebuild(k); for (const m of st().moves.split(' ')) g.move(m); draw({ quick: true }); ready(st()); },
    hint() { const v = g.find(st().play); board.setArrows(tries++ ? [{ from: v.from, to: v.to, kind: 'best' }] : [{ from: v.from, to: v.from, kind: 'best' }]); },
    opt(d, b) { const s = st(), i = +d.i; if (i === s.a) { b.classList.add('right'); play('good'); say(`<p><b>${esc(s.quiz)}</b></p><p>${esc(s.why)}</p>`, 'ok'); tools(btn('go', last() ? 'Finish' : 'Next')); } else { b.classList.add('wrong'); b.disabled = true; play('bad'); } },
    drill() { const s = st(), step = k; newGame(app, { mode: 'drill', fen: s.drill.fen, drill: { fen: s.drill.fen, goal: s.drill.goal, back: 'lesson/' + id, done() { if (step + 1 < lesson.steps.length) pr.step = step + 1; else { pr.done ||= Date.now(); pr.step = 0; } save(); } } }); app.go('game'); },
  });
  open(); return () => { dead = true; clearTimeout(t); solver?.stop(); };
}

// ---- opening trainer: spaced repetition over whole lines ----
const DAY = 864e5, GAPS = [0, 1, 3, 7, 16, 35, 80]; const lineId = (o) => o.eco + '|' + o.name;
const BLACK = /Defence|Sicilian|French|Caro|Scandinavian|Pirc|Modern|Alekhine|Slav|Indian|Grünfeld|Benoni|Benko|Budapest|Dutch|Petrov|Philidor|Falkbeer|Albin|Chigorin|Marshall|Schliemann|Traxler|Englund|From/;
const NOTB = /Attack|Italian|Ruy Lopez: (Exchange|Closed|Open|Morphy|Anti)|Two Knights: (Fried|Main|Modern)|Gambit: Smith|King's Indian Attack|Four Knights/;
const sideFor = (o) => (BLACK.test(o.name) && !NOTB.test(o.name) ? 'b' : 'w');
export function trainerHome(app, root) {
  const due = OPENINGS.filter((o) => store.lines[lineId(o)]?.due <= Date.now()); let q = app.trainQ || ''; app.trainQ = '';
  root.innerHTML = `<div class="page"><header class="bar"><button class="icon-btn" data-act="back" aria-label="Back">${icon('back')}</button><div class="bar-t"><b>Opening trainer</b><small>${Object.keys(store.lines).length} lines started</small></div></header>${due.length ? `<button class="hero-card" data-act="due"><span><b>Review ${due.length} due</b><small>Lines come back just before you would forget them</small></span>${icon('book', 34)}</button>` : ''}<input type="search" id="q" placeholder="Search openings" aria-label="Search openings" value="${esc(q)}"><div id="ls" class="lines"></div></div>`;
  const list = () => { const f = OPENINGS.filter((o) => o.moves.length > 5 && (o.name + o.eco).toLowerCase().includes(q.toLowerCase())); $('#ls', root).innerHTML = f.map((o) => { const s = store.lines[lineId(o)]; return `<button class="line-b" data-act="line" data-id="${esc(lineId(o))}"><i class="turn ${sideFor(o)}"></i><span><b>${esc(o.name)}</b><small>${esc(o.moves.slice(0, 8).map((m, i) => (i % 2 ? m : `${i / 2 + 1}.${m}`)).join(' '))}</small></span><span class="lv" aria-label="Level ${s?.lv || 0} of 6">${[1, 2, 3, 4, 5, 6].map((n) => `<i class="${(s?.lv || 0) >= n ? 'on' : ''}"></i>`).join('')}</span></button>`; }).join('') || '<p class="dim">No opening by that name.</p>'; };
  list(); $('#q', root).addEventListener('input', (e) => { q = e.target.value; list(); });
  acts(root, { back: () => app.go('learn'), line: (d) => { app.trainLine = [OPENINGS.find((o) => lineId(o) === d.id)]; app.go('train'); }, due: () => { app.trainLine = due; app.go('train'); } });
}
export function trainScreen(app, root) {
  const queue = app.trainLine; if (!queue?.length) return app.go('trainer'); let o, me, g, i, miss, teach, t, wait = false, dead = false, n = 0;
  root.innerHTML = `<div class="play-wrap lesson"><header class="bar"><button class="icon-btn" data-act="back" aria-label="Back">${icon('back')}</button><div class="bar-t"><b id="nm"></b><small id="sub"></small></div></header><div class="board-col"><div id="bd"></div></div><aside class="side"><div class="say" id="say" aria-live="polite"></div><div class="tools" id="tools"></div></aside></div>`;
  const say = (h, c = '') => { const e = $('#say', root); e.className = 'say ' + c; e.innerHTML = h; };
  const board = new Board($('#bd', root), { legal: () => (wait ? g.legal() : []), side: () => (wait ? me : null), onMove(f, to, p) { const v = g.find(f, to, p), san = g.san(v), want = o.moves[i]; if (san !== want) { miss++; play('bad'); show(board, g, { marks: { [to]: 'wrong' }, quick: true }); const a = g.find(want); setTimeout(() => { if (!dead) board.setArrows([{ from: a.from, to: a.to, kind: 'best' }]); }, 300); say(`<p>The line goes <b>${esc(want)}</b>.</p>`); return; } step(); } }); app.board = board;
  function begin() { o = queue[n]; me = sideFor(o); teach = !store.lines[lineId(o)]; restart(); }
  function restart() { g = new Game(app.core); i = 0; miss = 0; board.flipped = me === 'b'; board.coords(); board.setArrows([]); show(board, g, { quick: true }); $('#nm', root).textContent = o.name; say('<p>Watch the first move.</p>'); $('#tools', root).innerHTML = ''; turn(); }
  function step() { wait = false; const h = g.move(o.moves[i++]); moveSound(h); board.setArrows([]); show(board, g, { quick: board.dropped }); board.dropped = false; const nm = nameOf(g.fens); $('#sub', root).textContent = nm?.name || ''; turn(); }
  function turn() {
    if (i >= o.moves.length) return done(); if ((g.turn === me)) { wait = true; const mv = o.moves[i]; if (teach) { const a = g.find(mv); board.setArrows([{ from: a.from, to: a.to, kind: 'best' }]); say(`<p>First time through: follow the arrow. Play <b>${esc(mv)}</b>.</p>`); } else say('<p>Your move. What comes next in this line?</p>'); } else t = setTimeout(() => !dead && step(), 500);
  }
  function done() {
    wait = false; const id = lineId(o); touchDay(day()); if (teach) { teach = false; store.lines[id] = { lv: 0, due: Date.now() }; save(); play('good'); say('<h2>Now from memory</h2><p>You have seen the line. Play it again without arrows.</p>', 'ok'); $('#tools', root).innerHTML = '<button class="btn primary" data-act="again">Start</button>'; return; }
    const s = store.lines[id]; if (!miss) s.lv = Math.min(6, s.lv + 1); else s.lv = Math.max(0, s.lv - 1); s.due = Date.now() + GAPS[s.lv] * DAY; save(); play(miss ? 'draw' : 'win');
    say(`<h2>${miss ? `${miss} missed` : 'Perfect'}</h2><p>${miss ? 'Try once more, or it will come back soon.' : `You will see this line again in ${GAPS[s.lv]} ${GAPS[s.lv] === 1 ? 'day' : 'days'}.`}</p>`, miss ? '' : 'ok');
    $('#tools', root).innerHTML = `<button class="btn" data-act="again">Repeat</button>${n + 1 < queue.length ? '<button class="btn primary" data-act="nxt">Next line</button>' : `<button class="btn primary" data-act="playit">Play it against a bot</button>`}`;
  }
  acts(root, { back: () => app.go('trainer'), again: restart, nxt: () => { n++; begin(); }, playit: () => { app.setup = { mode: 'bot', color: me }; app.go('bots'); } });
  begin(); return () => { dead = true; clearTimeout(t); };
}
