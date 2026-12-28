// Puzzles: rated, by theme, daily, rush and your own mistakes.
import { Board, show } from './board.js';
import { Game } from './chess.js';
import { store, save, puzzleRating, touchDay } from './store.js';
import { applyGame } from './glicko.js';
import { play, moveSound, buzz } from './sound.js';
import { $, acts, icon, esc, sheet, toast, day, mmss, seg, setSeg } from './ui.js';
import { award } from './badges.js';
import { pathCard } from './path.js';

const files = new Map();
const json = (n) => { if (!files.has(n)) files.set(n, fetch(new URL(`../data/puzzles/${n}.json`, import.meta.url)).then((r) => { if (!r.ok) throw new Error('missing'); return r.json(); }).catch((e) => { files.delete(n); throw e; })); return files.get(n); };
export const parse = (l) => { const [id, fen, moves, r, themes] = l.split('|'); return { id, fen: fen + ' 0 1', moves: moves.split(' '), r: +r, themes: (themes || '').split(' ').filter(Boolean) }; };
const WORDS = { mateIn1: 'Mate in 1', mateIn2: 'Mate in 2', mateIn3: 'Mate in 3', mateIn4: 'Mate in 4', mateIn5: 'Mate in 5+', attackingF2F7: 'Attack on f2 / f7', capturingDefender: 'Remove the defender', attraction: 'Decoy', xRayAttack: 'X-ray', underPromotion: 'Underpromotion', enPassant: 'En passant', veryLong: 'Long calculation', master: 'Master games', hangingPiece: 'Free pieces', collinearMove: 'Collinear move' };
export const themeName = (t) => WORDS[t] || t.replace(/([A-Z])/g, (c) => ' ' + c.toLowerCase()).replace(/^./, (c) => c.toUpperCase());
const GROUPS = {
  'Checkmate': ['mateIn1', 'mateIn2', 'mateIn3', 'mateIn4', 'mateIn5', 'backRankMate', 'smotheredMate', 'anastasiaMate', 'arabianMate', 'bodenMate', 'hookMate', 'operaMate', 'dovetailMate', 'epauletteMate', 'doubleBishopMate', 'cornerMate', 'morphysMate', 'pillsburysMate', 'swallowstailMate', 'triangleMate', 'killBoxMate', 'vukovicMate', 'blindSwineMate', 'balestraMate'],
  'Winning material': ['fork', 'pin', 'skewer', 'hangingPiece', 'discoveredAttack', 'discoveredCheck', 'doubleCheck', 'trappedPiece', 'capturingDefender', 'deflection', 'attraction', 'interference', 'clearance', 'intermezzo', 'xRayAttack', 'collinearMove'],
  'Attack and defence': ['sacrifice', 'kingsideAttack', 'queensideAttack', 'attackingF2F7', 'exposedKing', 'quietMove', 'defensiveMove', 'zugzwang', 'equality', 'veryLong', 'master'],
  'Endgames and pawns': ['pawnEndgame', 'rookEndgame', 'queenEndgame', 'bishopEndgame', 'knightEndgame', 'queenRookEndgame', 'advancedPawn', 'promotion', 'underPromotion', 'enPassant', 'castling'],
};
const bandOf = (r) => Math.max(4, Math.min(28, Math.floor(r / 100)));
async function nearRating(r) {
  const seen = new Set(store.puzzles.seen); let b = bandOf(r);
  for (const d of [0, 1, -1, 2, -2, 3, -3, 4, 5]) { const k = b + d; if (k < 4 || k > 28) continue; const list = (await json('b' + k)).filter((l) => !seen.has(l.slice(0, l.indexOf('|')))); if (!list.length) continue; const close = list.filter((l) => Math.abs(+l.split('|')[3] - r) <= 60), from = close.length > 15 ? close : list; return parse(from[Math.floor(Math.random() * from.length)]); }
  store.puzzles.seen = []; return nearRating(r);
}
export async function dailyPuzzle(d = day()) { let h = 7; for (const c of d) h = (h * 31 + c.charCodeAt(0)) >>> 0; const list = await json('b' + (12 + (h % 6))); return parse(list[h % list.length]); }
/** A few puzzles for a lesson, matched to the player but starting gently. */
export async function practiceSet(theme, n = 5) { const list = (await json('t-' + theme)).map(parse), r = Math.max(700, Math.min(1900, puzzleRating().r - 250)); const i = Math.max(0, list.findIndex((p) => p.r >= r)), pool = list.slice(Math.max(0, i - 5), i + 35); const out = []; while (out.length < n && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); return out.sort((a, b) => a.r - b.r); }

export function puzzleHome(app, root) {
  const p = store.puzzles, r = puzzleRating(), done = p.daily[day()], open = p.mistakes.length;
  root.innerHTML = `<div class="page"><header class="head"><h1>Puzzles</h1><div class="stat-r"><span class="num big">${Math.round(r.r)}</span><small>puzzle rating</small></div></header>
    ${pathCard()}
    <button class="hero-card" data-act="rated"><span><b>Solve puzzles</b><small>Matched to your rating. ${p.solved.toLocaleString()} solved so far.</small></span>${icon('puzzle', 34)}</button>
    <div class="field"><span>Difficulty</span>${seg('level', [[-200, 'Easier'], [0, 'Matched'], [200, 'Harder']], p.level)}</div>
    <div class="grid2"><button class="card" data-act="daily">${icon('sun')}<b>Daily puzzle</b><small>${done ? (done === 1 ? 'Solved today' : 'Tried today') : 'New today'}</small></button><button class="card" data-act="fix">${icon('target')}<b>Your mistakes</b><small>${open ? `${open} to fix` : 'Review a game to collect them'}</small></button>
    <button class="card" data-act="rush" data-m="3">${icon('fire')}<b>Rush, 3 min</b><small>Best ${p.rush[3] || 0}</small></button><button class="card" data-act="rush" data-m="5">${icon('fire')}<b>Rush, 5 min</b><small>Best ${p.rush[5] || 0}</small></button><button class="card" data-act="rush" data-m="0">${icon('infinite')}<b>Survival</b><small>Best ${p.rush[0] || 0}</small></button><button class="card" data-act="coords">${icon('eye')}<b>Coordinates</b><small>Best ${store.coords || 0} in 30 s</small></button></div>
    <h2>By theme</h2>${Object.entries(GROUPS).map(([g, t]) => `<h3>${g}</h3><div class="chips">${t.map((x) => `<button class="chip" data-act="theme" data-t="${x}">${esc(themeName(x))}</button>`).join('')}</div>`).join('')}<p class="fine">Puzzles come from the Lichess puzzle database (public domain). Their ratings come from real attempts.</p></div>`;
  acts(root, { path: () => app.go('path'), rated: () => app.go('puzzle/rated'), daily: () => app.go('puzzle/daily'), rush: (d) => app.go('puzzle/rush-' + d.m), theme: (d) => app.go('puzzle/t-' + d.t), fix: () => open ? app.go('puzzle/fix') : toast('Review one of your games first'), coords: () => app.go('coords'), seg(d, t) { setSeg(t); p.level = +d.v; save(); } });
}

/**
 * Runs one puzzle on a board. Resolves via onEnd(ok). The first move belongs to the opponent.
 * `own` puzzles (your mistakes) have no opponent move and accept only the listed answer.
 */
export class Solver {
  constructor(app, host, cb) { this.app = app; this.cb = cb; this.busy = true; this.board = new Board(host, { legal: () => (this.busy ? [] : this.g.legal()), side: () => (this.busy || !this.g ? null : this.me), onMove: (f, t, p) => this.answer(f, t, p) }); app.board = this.board; }
  load(p) {
    clearTimeout(this.t); this.p = p; this.g = new Game(this.app.core, { fen: p.fen }); this.i = 0; this.failed = false; this.over = false; this.busy = true;
    this.me = p.own ? this.g.turn : this.g.turn === 'w' ? 'b' : 'w'; this.board.setArrows([]); this.board.flipped = this.me === 'b'; this.board.coords(); show(this.board, this.g, { quick: true });
    if (p.own) { this.busy = false; } else this.t = setTimeout(() => this.reply(), 450);
  }
  reply() { const h = this.g.move(this.p.moves[this.i++]); moveSound(h); show(this.board, this.g); this.busy = false; this.board.say(`${this.me === 'w' ? 'White' : 'Black'} to move. Last move ${h.san}`); this.cb.turn?.(); }
  answer(f, t, promo) {
    const v = this.g.find(f, t, promo), want = this.p.moves[this.i]; const h = this.g.move(v); const mate = this.g.status().reason === 'checkmate';
    const ok = h.uci === want || mate || (this.p.also || []).includes(h.uci);
    if (!ok) { this.busy = true; show(this.board, this.g, { quick: this.board.dropped, marks: { [h.to]: 'wrong' } }); play('bad'); buzz([20, 40, 20]); const first = !this.failed; this.failed = true; this.t = setTimeout(() => { this.g.undo(); show(this.board, this.g); this.busy = false; }, 550); this.cb.wrong?.(first, h); return; }
    moveSound(h); buzz(); show(this.board, this.g, { quick: this.board.dropped, marks: { [h.to]: 'right' } }); this.board.dropped = false; this.i++; this.board.setArrows([]);
    if (mate || this.i >= this.p.moves.length) { this.busy = true; this.over = true; this.cb.end(!this.failed); } else { this.busy = true; this.cb.right?.(); this.t = setTimeout(() => this.reply(), 380); }
  }
  hint() { if (this.busy) return; const u = this.p.moves[this.i], v = this.g.find(u); this.failed = true; if (this.hinted === this.i + this.p.id) this.board.setArrows([{ from: v.from, to: v.to, kind: 'best' }]); else { this.hinted = this.i + this.p.id; this.board.setArrows([{ from: v.from, to: v.from, kind: 'best' }]); } }
  /** Play out the rest of the solution. */
  solution() { clearTimeout(this.t); this.failed = true; this.busy = true; this.over = true; const go = () => { if (this.i >= this.p.moves.length) return; const h = this.g.move(this.p.moves[this.i++]); if (!h) return; moveSound(h); show(this.board, this.g); this.t = setTimeout(go, 750); }; go(); }
  stop() { clearTimeout(this.t); }
}

export function puzzleScreen(app, root, mode) {
  const rush = mode.startsWith('rush-') ? +mode.slice(5) : null, theme = mode.startsWith('t-') ? mode.slice(2) : null, P = store.puzzles;
  const title = rush !== null ? (rush ? `Puzzle Rush, ${rush} min` : 'Survival') : theme ? themeName(theme) : mode === 'daily' ? 'Daily puzzle' : mode === 'fix' ? 'Your mistakes' : 'Puzzles';
  root.innerHTML = `<div class="play-wrap"><header class="bar"><button class="icon-btn" data-act="back" aria-label="Back">${icon('back')}</button><div class="bar-t"><b>${esc(title)}</b><small id="sub"></small></div><div class="num bar-r" id="score"></div></header><div class="board-col"><div class="ask" id="ask" aria-live="polite">Loading</div><div id="bd"></div></div><aside class="side"><div id="msg" class="msg" aria-live="polite"></div><div class="tools" id="tools"></div></aside></div>`;
  let cur, scored, score = 0, strikes = 0, until = 0, clock, queue = null, dead = false, base = 500;
  const ask = (t, c = '') => { const a = $('#ask', root); a.className = 'ask ' + c; a.innerHTML = t; }, msg = (h) => { $('#msg', root).innerHTML = h; };
  const tools = (st) => { const b = (a, i, l, c = '') => `<button class="tool ${c}" data-act="${a}">${icon(i)}<span>${l}</span></button>`; $('#tools', root).innerHTML = rush !== null ? b('quit', 'flag', 'Stop') : st === 'end' ? (mode === 'daily' ? b('analyse', 'review', 'Analyse') + b('more', 'puzzle', 'More puzzles', 'hot') : b('analyse', 'review', 'Analyse') + b('retry', 'undo', 'Retry') + b('next', 'next', 'Next', 'hot')) : b('hint', 'hint', 'Hint') + b('solve', 'eye', 'Show answer') + (mode === 'daily' ? '' : b('next', 'next', 'Skip')); };
  const side = () => `<i class="turn ${S.me}"></i>${S.me === 'w' ? 'White' : 'Black'} to move`;
  const S = new Solver(app, $('#bd', root), {
    turn() { ask(side()); },
    right() { ask('Good. Keep going.', 'ok'); },
    wrong(first) { if (rush !== null) { strikes++; hud(); ask('Missed', 'no'); if (strikes >= 3) return stop(); setTimeout(next, 700); S.busy = true; clearTimeout(S.t); return; } ask('Not that one. Try again.', 'no'); if (first) grade(0); },
    end(ok) {
      if (rush !== null) { score++; play('good'); hud(); setTimeout(next, 280); return; }
      play('good'); ask(ok ? 'Solved' : 'Solved, with help', 'ok'); if (ok) grade(1); else grade(0);
      if (mode === 'fix') { P.mistakes = P.mistakes.filter((m) => m.key !== cur.id); P.fixed = (P.fixed || 0) + 1; save(); award(app); }
      info(); tools('end');
    },
  });
  function grade(s) {
    if (scored) return; scored = true; P.tried++; touchDay(day()); if (s) { P.solved++; P.streak++; P.bestStreak = Math.max(P.bestStreak, P.streak); } else P.streak = 0;
    if (mode !== 'fix') { P.seen.push(cur.id); if (P.seen.length > 6000) P.seen.splice(0, 1000); }
    if (mode === 'daily') P.daily[day()] = P.daily[day()] || (s ? 1 : 2); let d = 0; if (mode === 'rated') d = applyGame(puzzleRating(), { r: cur.r, rd: 70 }, s);
    $('#score', root).innerHTML = mode === 'rated' ? `${Math.round(puzzleRating().r)} <span class="${d >= 0 ? 'up' : 'down'}">${d >= 0 ? '+' : '−'}${Math.abs(d)}</span>` : ''; save(); award(app);
  }
  function info() { msg(mode === 'fix' ? `<p>You played <b>${esc(cur.played)}</b> here in a game. The move you just found was much better.</p>` : `<p>Puzzle rating <b class="num">${cur.r}</b>. Streak <b class="num">${P.streak}</b>.</p><div class="chips">${cur.themes.filter((t) => !['middlegame', 'endgame', 'opening', 'crushing', 'advantage', 'mate'].includes(t)).slice(0, 5).map((t) => `<span class="chip still">${esc(themeName(t))}</span>`).join('')}</div>`); }
  async function next() {
    if (dead || (rush !== null && (strikes >= 3 || clock === null))) return; scored = false; msg(''); 
    try {
      if (rush !== null) { const lv = Math.min(2850, base + score * (score < 12 ? 55 : 70)); cur = await nearRating(lv + Math.random() * 60); P.seen.push(cur.id); }
      else if (mode === 'daily') cur = await dailyPuzzle();
      else if (mode === 'fix') { const m = P.mistakes[Math.floor(Math.random() * P.mistakes.length)]; if (!m) { app.go('puzzles'); return toast('All your mistakes are fixed'); } cur = { id: m.key, own: true, fen: m.fen, moves: [m.best], also: m.also, played: m.played, r: 0, themes: [] }; }
      else if (theme) { queue ||= (await json('t-' + theme)).map(parse); const seen = new Set(P.seen), t = puzzleRating().r - 100 + P.level; const left = queue.filter((q) => !seen.has(q.id) && q !== cur), from = (left.length ? left : queue).slice().sort((a, b) => Math.abs(a.r - t) - Math.abs(b.r - t)).slice(0, 12); cur = from[Math.floor(Math.random() * from.length)]; }
      else cur = await nearRating(puzzleRating().r + P.level);
    } catch { if (!dead) { ask('These puzzles are not on this device yet', 'no'); msg('<p>Connect to the internet once to load this level. Levels you have opened stay available offline.</p>'); $('#tools', root).innerHTML = `<button class="tool hot" data-act="next">${icon('undo')}<span>Try again</span></button>`; } return; }
    if (dead) return; ask('Watch the last move'); S.load(cur); if (cur.own) { ask(`${side()}. Find the move you missed.`); } tools();
    $('#sub', root).textContent = mode === 'rated' || theme ? `Rated ${cur.r}` : mode === 'fix' ? `${P.mistakes.length} left` : ''; if (mode === 'rated') $('#score', root).textContent = Math.round(puzzleRating().r);
  }
  const hud = () => { $('#score', root).innerHTML = `${score} <span class="strikes">${'✕'.repeat(strikes)}<i>${'✕'.repeat(Math.max(0, 3 - strikes))}</i></span>`; };
  function stop() {
    if (dead || clock === null) return; clearInterval(clock); clock = null; S.busy = true; S.stop(); const best = P.rush[rush] || 0, rec = score > best; if (rec) P.rush[rush] = score; touchDay(day()); save(); award(app); play(rec ? 'win' : 'draw');
    sheet(`<div class="end ${rec ? 'won' : ''}"><h2 class="num">${score}</h2><p>${rec ? 'A new personal best.' : `Your best is ${best}.`}</p></div><div class="row"><button class="btn" data-act="done">Done</button><button class="btn primary" data-act="again">Go again</button></div>`, { done: () => app.go('puzzles'), again: () => app.go('puzzle/' + mode, true) }, { locked: true });
  }
  acts(root, { back: () => app.go('puzzles'), hint() { if (!S.failed) grade(0); S.hint(); }, solve() { grade(0); S.solution(); ask('The answer'); info(); tools('end'); }, next, retry() { S.load(cur); scored = true; tools(); if (cur.own) ask(side()); }, more: () => app.go('puzzle/rated'), analyse: () => { app.analyse = { fen: cur.fen, moves: cur.moves, ply: cur.own ? 0 : 1, flip: S.me === 'b', back: 'puzzles' }; app.go('analysis'); }, quit: stop });
  if (rush !== null) { hud(); base = Math.max(500, Math.min(1100, puzzleRating().r - 500)); clock = 0; next(); if (rush) { until = Date.now() + rush * 60000; clock = setInterval(() => { const l = until - Date.now(); $('#sub', root).textContent = mmss(l); if (l <= 0) stop(); }, 100); } else clock = -1; } else { next(); if (mode === 'rated') json('b' + Math.min(28, bandOf(puzzleRating().r) + 1)).catch(() => {}); }
  return () => { dead = true; S.stop(); if (clock > 0 || typeof clock === 'object') clearInterval(clock); };
}

export function coordsScreen(app, root) {
  root.innerHTML = `<div class="play-wrap"><header class="bar"><button class="icon-btn" data-act="back" aria-label="Back">${icon('back')}</button><div class="bar-t"><b>Coordinates</b><small>Tap the named square</small></div><div class="num bar-r" id="sc">0</div></header><div class="board-col"><div class="ask coord num" id="ask">Ready?</div><div id="bd"></div></div><aside class="side"><div class="field"><span>Play from</span>${seg('side', [['w', 'White'], ['b', 'Black']], 'w')}</div><div class="tools" id="tools"><button class="tool hot" data-act="go">${icon('play')}<span>Start</span></button></div></aside></div>`;
  let want = -1, n = 0, end = 0, t; const names = (s) => 'abcdefgh'[s & 7] + ((s >> 3) + 1);
  const pick = () => { let s; do s = Math.floor(Math.random() * 64); while (s === want); want = s; $('#ask', root).textContent = names(s); };
  const b = new Board($('#bd', root), { onTap(s) { if (!end) return; if (s === want) { n++; play('tick'); buzz(); $('#sc', root).textContent = n; b.info = { marks: { [s]: 'right' } }; pick(); } else { play('illegal'); b.info = { marks: { [s]: 'wrong' } }; } b.paint(); }, bare: true }); app.board = b;
  acts(root, { back: () => app.go('puzzles'), seg(d, x) { setSeg(x); b.flip(d.v === 'b'); }, go() { n = 0; $('#sc', root).textContent = 0; end = Date.now() + 30000; pick(); $('#tools', root).innerHTML = '<div class="num big" id="left"></div>'; t = setInterval(() => { const l = end - Date.now(); if (l > 0) { $('#left', root).textContent = mmss(l); return; } clearInterval(t); end = 0; const rec = n > (store.coords || 0); if (rec) store.coords = n; save(); play(rec ? 'win' : 'draw'); $('#ask', root).textContent = `${n} found`; $('#tools', root).innerHTML = `<button class="tool hot" data-act="go">${icon('undo')}<span>Again</span></button>`; }, 100); } });
  return () => clearInterval(t);
}
