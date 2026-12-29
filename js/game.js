// The playing screen: bots, Echo, two players on one device, online friends and lesson drills.
import { Board, show, showAt } from './board.js';
import { Game, chess960Fen, START_FEN } from './chess.js';
import { store, save, rating, touchDay } from './store.js';
import { applyGame } from './glicko.js';
import { botById, avatar } from './bots.js';
import { bookMoves, nameOf } from './openings.js';
import { echoRating, echoStyle, echoBook, echoLearn } from './echo.js';
import { play, moveSound, buzz } from './sound.js';
import { el, $, acts, icon, esc, sheet, toast, confirmSheet, mmss, day } from './ui.js';
import { newCode, Link } from './online.js';
import { award } from './badges.js';

export const CLOCKS = [
  ['1+0', 60, 0], ['1+1', 60, 1], ['2+1', 120, 1], ['3+0', 180, 0], ['3+2', 180, 2], ['5+0', 300, 0], ['5+3', 300, 3], ['10+0', 600, 0], ['10+5', 600, 5], ['15+10', 900, 10], ['30+0', 1800, 0], ['60+30', 3600, 30],
];
export const tcOf = (name) => { const c = CLOCKS.find((x) => x[0] === name); return c ? { name, base: c[1] * 1000, inc: c[2] * 1000 } : null; };
export const poolOf = (tc, variant) => { if (variant !== 'standard') return 'variants'; if (!tc) return 'classical'; const s = (tc.base + 40 * tc.inc) / 1000; return s < 180 ? 'bullet' : s < 600 ? 'blitz' : 'rapid'; };
const other = (c) => (c === 'w' ? 'b' : 'w');
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const VNAME = { standard: '', chess960: 'Chess960', koth: 'King of the Hill', threecheck: 'Three-check' };
const REASON = { checkmate: 'by checkmate', resignation: 'by resignation', time: 'on time', stalemate: 'by stalemate', agreement: 'by agreement', 'threefold repetition': 'by repetition', 'fifty-move rule': 'by the fifty-move rule', 'not enough material': 'with too little material to win', 'king reached the centre': 'by reaching the centre', 'three checks': 'with a third check', abandoned: 'because the other player left', 'time, but no mating material': 'on time without enough material' };

let G = null; // the running game
export const liveGame = () => G && !G.result && G;
/** cfg: {mode: bot|echo|local|online|drill, variant, fen, tc, color, botId, rated, white, black, drill} */
export function newGame(app, cfg) {
  G?.dispose?.();
  if (cfg.mode === 'online') cfg = { ...cfg, rated: false }; // Friends could trade wins, so games between people never touch a rating.
  const variant = cfg.variant || 'standard', fen = cfg.fen || (variant === 'chess960' ? chess960Fen() : START_FEN);
  const color = cfg.color === 'random' || !cfg.color ? (Math.random() < 0.5 ? 'w' : 'b') : cfg.color;
  const pool = poolOf(cfg.tc, variant), mine = rating(pool);
  G = { ...cfg, id: Date.now().toString(36), variant, color, pool, game: new Game(app.core, { variant, fen }), clocks: cfg.tc ? { w: cfg.tc.base, b: cfg.tc.base } : null, t0: 0, times: [], mt: 0, result: null, seed: (Math.random() * 1e9) | 0, chat: '' };
  if (cfg.mode === 'bot') { const b = botById(cfg.botId); G.opp = { name: b.name, r: b.r, rd: 50, look: b.look }; G.chat = b.line; }
  if (cfg.mode === 'echo') { G.opp = { name: 'Echo', r: echoRating(mine.r), rd: 60, look: 'echo #6fcfb4 #241b2a' }; G.chat = store.echo.games ? 'I remember our last game.' : 'Show me how you play.'; }
  if (cfg.mode === 'drill') { G.opp = { name: 'Engine', r: 3000, rd: 50, look: 'echo #f2a93b #241b2a' }; G.color = G.game.turn; }
  persist(); return G;
}
function persist() {
  if (!G || G.result || ['online', 'drill'].includes(G.mode)) { if (G?.result && store.live?.id === G.id) { store.live = null; save(); } return; }
  store.live = { id: G.id, mode: G.mode, variant: G.variant, color: G.color, tc: G.tc, botId: G.botId, rated: G.rated, names: G.names, opp: G.opp, pool: G.pool, fen: G.game.startFen, moves: G.game.history.map((h) => h.uci), clocks: G.clocks && now(), times: G.times, seed: G.seed, flip: G.flip }; save();
}
export function resume(app) {
  const L = store.live; if (!L) return null; if (G?.id === L.id) return G;
  try { const game = new Game(app.core, { variant: L.variant, fen: L.fen }); for (const m of L.moves) if (!game.move(m)) throw 0; G = { ...L, game, clocks: L.clocks, t0: 0, times: L.times || [], mt: 0, result: null, chat: '' }; return G; } catch { store.live = null; save(); return null; }
}
/** Clock values right now. */
function now() { if (!G.clocks) return null; const c = { ...G.clocks }; if (G.t0) c[G.game.turn] -= performance.now() - G.t0; return c; }

export function gameScreen(app, root) {
  if (!G) return app.go('home');
  const g = G; const solo = g.mode === 'local'; let view = g.game.ply, tick, botTok = 0, lowPlayed = false, dead = false;
  const me = g.color, flipped = solo ? !!g.flip : me === 'b';
  root.innerHTML = `<div class="play-wrap game"><header class="bar"><button class="icon-btn" data-act="back" aria-label="Back">${icon('back')}</button><div class="bar-t"><b>${esc(title())}</b><small id="opening"></small></div><button class="icon-btn" data-act="flip" aria-label="Turn the board">${icon('flip')}</button></header>
    <div class="board-col"><div class="who" id="top"></div><div id="bd"></div><div class="who" id="bot"></div></div>
    <aside class="side"><div class="moves" id="mv" aria-label="Moves"></div><div class="stepper"><button class="icon-btn" data-act="first" aria-label="First move">${icon('first')}</button><button class="icon-btn" data-act="prev" aria-label="Previous move">${icon('back')}</button><button class="icon-btn" data-act="next" aria-label="Next move">${icon('next')}</button><button class="icon-btn" data-act="last" aria-label="Latest move">${icon('last')}</button></div><div class="tools" id="tools"></div></aside></div>`;
  function pace() { return g.days ? `${g.days} day${g.days > 1 ? 's' : ''} a move` : g.tc ? g.tc.name : 'No clock'; }
  function title() { return g.mode === 'drill' ? (g.drill.goal === 'win' ? 'Win this position' : 'Hold the draw') : [pace(), VNAME[g.variant], g.mode === 'local' ? '' : g.rated ? 'Rated' : 'Casual'].filter(Boolean).join(' · '); }
  const canMove = () => !g.result && view === g.game.ply && (solo || g.game.turn === me) && !(g.mode === 'online' && !g.ready);
  const board = new Board($('#bd', root), {
    flipped, legal: () => (canMove() ? g.game.legal() : []), side: () => (g.result || view !== g.game.ply ? null : solo ? g.game.turn : me),
    premove: () => !solo && !g.result && g.game.turn !== me, onMove: (f, t, p) => human(f, t, p), onBad: () => { if (g.game.inCheck()) { play('illegal'); toast('Your king is in check'); } },
  });
  app.board = board;

  function who(c) {
    const player = solo ? { name: g.names?.[c] || (c === 'w' ? 'White' : 'Black'), look: c === 'w' ? 'you #f3e9d8 #fff' : 'you #6b5877 #fff' } : c === me ? { name: store.name, r: rating(g.pool).r, look: store.look } : g.opp || { name: 'Friend', look: 'you #6fcfb4 #fff' };
    const taken = {}; let diff = 0; const start = { p: 8, n: 2, b: 2, r: 2, q: 1 }, left = { w: {}, b: {} };
    for (const p of g.game.position()) if (p) { const k = p === p.toUpperCase() ? 'w' : 'b', t = p.toLowerCase(); left[k][t] = (left[k][t] || 0) + 1; }
    for (const t of 'pnbrq') { diff += VAL[t] * ((left[c][t] || 0) - (left[other(c)][t] || 0)); const n = g.fen && g.variant !== 'chess960' ? 0 : start[t] - (left[other(c)][t] || 0); if (n > 0) taken[t] = n; }
    const caps = Object.entries(taken).map(([t, n]) => `<span class="cap">${'♟♞♝♜♛'['pnbrq'.indexOf(t)].repeat(n)}</span>`).join('');
    const checks = g.variant === 'threecheck' ? `<span class="pill">${g.game.use().x.checksBy(c === 'w' ? 0 : 1)}/3 checks</span>` : '';
    return `${avatar(player.look, 38, g.result && !solo ? (g.result.winner === null ? '' : g.result.winner === c ? 'happy' : 'sad') : '')}<div class="who-n"><b>${esc(player.name)}</b>${player.r && g.mode !== 'drill' ? ` <span class="num dim">${Math.round(player.r)}</span>` : ''}${checks}<div class="caps">${caps}${diff > 0 ? `<span class="num">+${diff}</span>` : ''}</div></div>${c !== me && !solo && g.chat ? `<div class="bubble">${esc(g.chat)}</div>` : ''}${g.clocks ? `<div class="clock num" data-c="${c}"></div>` : g.thinking && c !== me ? '<div class="think" aria-label="Thinking"><i></i><i></i><i></i></div>' : ''}`;
  }
  function render(quick) {
    if (dead) return;
    const topC = board.flipped ? 'w' : 'b'; $('#top', root).innerHTML = who(topC); $('#bot', root).innerHTML = who(other(topC)); $('#top', root).classList.toggle('thinking', !!g.thinking && topC !== me); $('#bot', root).classList.toggle('thinking', !!g.thinking && other(topC) !== me);
    const o = g.variant === 'standard' && !g.fen ? nameOf(g.game.fens.slice(0, view + 1)) : null; $('#opening', root).textContent = o ? o.name : g.mode === 'drill' ? 'Against the engine' : '';
    const n = g.game.ply, startB = g.game.startFen.split(' ')[1] === 'b'; let h = '';
    g.game.history.forEach((m, i) => { const k = i + (startB ? 1 : 0); if (k % 2 === 0 || !i) h += `<span class="mn num">${(k >> 1) + 1}.${k % 2 ? '..' : ''}</span>`; h += `<button class="mv${i + 1 === view ? ' on' : ''}" data-act="ply" data-i="${i + 1}">${m.san}</button>`; });
    const mv = $('#mv', root); mv.innerHTML = h || '<span class="dim">Moves appear here</span>'; const on = $('.on', mv); if (on) mv.scrollTo({ left: on.offsetLeft - mv.clientWidth / 2, top: on.offsetTop - mv.clientHeight / 2 });
    showAt(board, g.game, view, { quick }); tools(); clocks();
    void n;
  }
  function tools() {
    const b = (a, i, l, dis) => `<button class="tool" data-act="${a}" ${dis ? 'disabled' : ''}>${icon(i)}<span>${l}</span></button>`;
    $('#tools', root).innerHTML = g.result ? b('review', 'review', 'Review') + b('again', 'undo', g.mode === 'drill' ? 'Retry' : 'Rematch') + b('home', 'play', 'New game')
      : g.mode === 'online' ? (g.cloud && g.game.ply < 2 ? b('abort', 'close', 'Cancel') : b('resign', 'flag', 'Resign')) + b('draw', 'draw', 'Draw', g.offered || (g.cloud && g.game.ply < 2)) + b('emote', 'smile', 'React')
        : solo ? b('takeback', 'undo', 'Undo', !g.game.ply) + b('draw', 'draw', 'Draw') + b('resign', 'flag', 'Resign')
          : (g.rated ? '' : b('takeback', 'undo', 'Undo', g.game.ply < 1) + b('hint', 'hint', 'Hint', !canMove())) + (g.mode === 'drill' ? '' : b('draw', 'draw', 'Draw', g.game.ply < 2)) + b('resign', 'flag', g.mode === 'drill' ? 'Give up' : 'Resign');
  }
  function clocks() {
    if (g.due && !g.result && g.game.turn !== me && g.link.now() > g.due + 3000) return finish(g.game.canWin(me) ? me : null, g.game.canWin(me) ? 'time' : 'time, but no mating material');
    if (!g.clocks || dead) return; const c = now();
    for (const e of root.querySelectorAll('.clock')) { const k = e.dataset.c; e.textContent = mmss(c[k]); e.classList.toggle('on', !g.result && !!g.t0 && g.game.turn === k); e.classList.toggle('low', c[k] < 20000 && c[k] < g.tc.base / 3); }
    if (g.result || !g.t0) return;
    const t = g.game.turn; if (!solo && t === me && c[t] < 10000 && g.tc.base > 30000 && !lowPlayed && store.set.lowTime) { lowPlayed = true; play('low'); }
    if (c[t] <= 0) { if (g.mode === 'online' && t !== me && c[t] > -4000) return; flagFall(t); }
  }
  function flagFall(t) { g.clocks = { ...now(), [t]: 0 }; g.t0 = 0; const win = other(t); finish(g.game.canWin(win) ? win : null, g.game.canWin(win) ? 'time' : 'time, but no mating material'); }
  tick = setInterval(clocks, 100);

  /** Play a move, banking the mover's time. The clocks start once each side has moved. */
  function commit(f, t, p, remote) {
    const mover = g.game.turn; let clockNow; if (g.clocks && g.t0) { clockNow = now()[mover]; if (remote == null && clockNow <= 0) { flagFall(mover); return null; } }
    const elapsedBase = g.clocks && g.t0 ? { ...g.clocks, [mover]: remote ?? clockNow } : null;
    const h = typeof f === 'string' ? g.game.move(f) : g.game.move(f, t, p); if (!h) return null;
    g.times[g.game.ply - 1] = g.mt ? Math.round((performance.now() - g.mt) / 100) : null; g.mt = performance.now();
    if (elapsedBase) g.clocks = elapsedBase; if (g.clocks) { if (g.t0) g.clocks[mover] += g.tc.inc; g.t0 = g.game.ply >= 2 ? performance.now() : 0; }
    view = g.game.ply; g.offered = false; if (mover !== me || solo) g.chat = ''; const st = g.game.status(); moveSound(h, st.over && st.winner); buzz(h.capture ? 18 : 10); board.setArrows([]);
    render(board.dropped); board.dropped = false; board.say(`${mover === 'w' ? 'White' : 'Black'} played ${h.san}`); persist();
    if (st.over) finish(st.winner, st.reason);
    return h;
  }
  function human(f, t, p) {
    const h = commit(f, t, p); if (!h) return render(true);
    if (solo) { if (g.autoflip && !g.result) setTimeout(() => { if (!dead) { board.flip(g.game.turn === 'b'); render(true); } }, 260); return; }
    if (g.cloud) { if (!g.result) g.offered = false; g.sent = g.link.move(g.game.ply - 1, h.uci, g.clocks?.[me]).catch(() => {}); } else if (g.mode === 'online') g.link.send({ t: 'move', i: g.game.ply - 1, m: h.uci, c: g.clocks ? Math.round(g.clocks[me]) : null });
    else think();
  }
  function premove() { const q = board.pre; if (!q || g.result || g.game.turn !== me) return; board.pre = null; const v = g.game.find(q.from, q.to, 'q'); if (v) human(q.from, q.to, 'q'); else board.paint(); }

  async function think() {
    if (dead || g.result || solo || g.mode === 'online' || g.game.turn === me) return;
    const tok = ++botTok, t = performance.now(), ply = g.game.ply, r = g.opp.r, fen = g.game.fen(); g.thinking = true; render(true);
    let uci = null, score = 0;
    if (g.variant === 'standard' && !g.fen) {
      if (g.mode === 'echo') uci = echoBook(fen, ply, r);
      else if (g.mode === 'bot' && r >= 500 && ply < 6 + r / 180 && Math.random() < 0.4 + r / 4000) { const likes = botById(g.botId)?.likes || [], o = bookMoves(fen); if (o.length) { const w = o.map((x) => Math.sqrt(x.n) * (x.lines.some((l) => likes.some((k) => l.includes(k))) ? 6 : 1)); let s = Math.random() * w.reduce((a, b) => a + b, 0); uci = o.find((_, i) => (s -= w[i]) <= 0)?.uci || o[0].uci; } }
    }
    const left = g.clocks ? now()[other(me)] : Infinity;
    const style = g.mode === 'echo' ? echoStyle() : g.mode === 'bot' ? botById(g.botId).style : {};
    try { if (!uci) { const a = await app.engine.bot(g.game, r, style, g.seed, Math.min(4000, left / 25)); uci = a.uci; score = a.score; } } catch (e) { if (tok === botTok && !dead) { g.thinking = false; toast('The engine stopped. Trying again.'); setTimeout(think, 800); } return; }
    const human = left === Infinity ? 350 + Math.random() * 900 + (ply > 8 ? Math.random() * 700 : 0) : Math.min(3500, (left / 70) * (0.3 + Math.random() * 1.4) + g.tc.inc * 0.4) * (ply < 8 ? 0.4 : 1);
    await new Promise((ok) => setTimeout(ok, Math.max(120, human - (performance.now() - t))));
    if (tok !== botTok || dead || g.result) return; g.thinking = false; g.score = score;
    if (!commit(uci)) { toast('The engine lost the thread. Trying again.'); return think(); }
    premove();
  }

  async function finish(winner, reason) {
    if (g.result) return; botTok++; app.engine.cancel(); if (g.clocks) g.clocks = now(); g.t0 = 0; g.thinking = false; g.result = { winner, reason };
    const mine = solo ? null : winner === null ? 0.5 : winner === me ? 1 : 0; let diff = null, note = '';
    touchDay(day());
    if (g.mode === 'drill') { const ok = g.drill.goal === 'win' ? mine === 1 : mine >= 0.5; if (ok) g.drill.done?.(); play(ok ? 'win' : 'lose'); render(); persist(); return drillEnd(ok); }
    const op = g.variant === 'standard' && !g.fen ? nameOf(g.game.fens) : null, before = rating(g.pool).r;
    if (g.rated && !solo && g.game.ply >= 2) diff = applyGame(rating(g.pool), { r: g.opp.r, rd: g.opp.rd || 80 }, mine);
    if (g.mode === 'bot') { const b = store.beaten[g.botId] || [0, 0, 0]; b[mine === 1 ? 0 : mine ? 1 : 2]++; store.beaten[g.botId] = b; g.chat = mine === 1 ? 'Well played. That one is yours.' : mine ? 'A fair result.' : 'Good fight. Again?'; }
    if (g.mode === 'echo' && g.game.ply >= 6) note = echoLearn(g.game, other(me), 1 - mine, op?.name.split(':')[0]);
    if (g.game.ply >= 2 || g.fen) store.games.unshift({ id: g.id, tm: g.times.slice(0, g.game.ply), t: Date.now(), mode: g.mode, variant: g.variant, fen: g.game.startFen === START_FEN ? '' : g.game.startFen, moves: g.game.history.map((h) => h.uci).join(' '), color: me, winner, reason, tc: g.tc?.name || '', pool: g.pool, rated: !!g.rated, diff, r: solo ? 0 : Math.round(before), opp: solo ? null : { name: g.opp.name, r: Math.round(g.opp.r || 0), look: g.opp.look }, names: g.names, eco: op?.name || '' });
    if (store.games.length > 300) store.games.length = 300;
    award(app, { game: g, mine }); persist(); save(!!g.cloud); if (g.cloud) Promise.resolve(g.sent).then(() => g.link.finish(winner, reason)); play(mine === 1 || solo && winner ? 'win' : mine === 0 ? 'lose' : 'draw'); buzz([30, 60, 30]); render();
    setTimeout(() => { if (!dead) endSheet(mine, diff, note); }, 650);
  }
  function endSheet(mine, diff, note) {
    const { winner, reason } = g.result, r = rating(g.pool), head = solo ? (winner ? `${g.names?.[winner] || (winner === 'w' ? 'White' : 'Black')} wins` : 'Draw') : mine === 1 ? 'You won' : mine ? 'Draw' : 'You lost';
    sheet(`<div class="end ${mine === 1 ? 'won' : ''}">${solo ? '' : avatar(g.opp.look || 'you #6fcfb4 #fff', 88, mine === 1 ? 'sad' : mine === 0 ? 'happy' : '')}<h2>${esc(head)}</h2><p>${esc(REASON[reason] || reason)} in ${Math.ceil(g.game.ply / 2)} moves</p>${diff !== null ? `<div class="rate"><span class="num big">${Math.round(r.r)}</span><span class="num ${diff >= 0 ? 'up' : 'down'}">${diff >= 0 ? '+' : '−'}${Math.abs(diff)}</span><small>${esc({ bullet: 'Bullet', blitz: 'Blitz', rapid: 'Rapid', classical: 'No clock', variants: 'Variants' }[g.pool])} rating, give or take ${Math.round(r.rd * 2)}</small></div>` : ''}${note ? `<p class="note">${esc(note)}</p>` : ''}</div>
      <div class="stack"><button class="btn primary" data-act="review">${icon('review')} Review the game</button><div class="row"><button class="btn" data-act="again">Rematch</button><button class="btn" data-act="home">New game</button></div></div>`, { review: () => A.review(), again: () => A.again(), home: () => A.home() });
  }
  function drillEnd(ok) { sheet(`<div class="end ${ok ? 'won' : ''}"><h2>${ok ? 'Done' : 'Not this time'}</h2><p>${ok ? 'You handled it against full engine strength.' : g.drill.goal === 'win' ? 'The position is still winning. Try another way.' : 'It can be held. Try again.'}</p></div><div class="row"><button class="btn ${ok ? '' : 'primary'}" data-act="again">Try again</button><button class="btn ${ok ? 'primary' : ''}" data-act="lesson">Back to the lesson</button></div>`, { again: () => A.again(), lesson: () => app.go(g.drill.back) }); }

  const step = (v) => { view = Math.max(0, Math.min(g.game.ply, v)); board.setArrows([]); render(); };
  const A = {
    async abort() { if (await confirmSheet('Cancel this game?', 'It has barely started, so nobody loses.', 'Cancel the game', 'Keep playing') && !g.result && g.game.ply < 2) { g.result = { winner: null, reason: 'aborted' }; g.link.finish('', 'aborted'); app.go('friend'); } },
    async back() { if (g.cloud) return app.go(g.result ? 'home' : 'friend'); if (g.mode === 'online' && !g.result) { if (!await confirmSheet('Leave this game?', 'Leaving counts as resigning.', 'Leave', 'Stay')) return; g.link.send({ t: 'resign' }); finish(other(me), 'resignation'); } app.go(g.mode === 'drill' ? g.drill.back : 'home'); },
    flip() { board.flip(); if (solo) g.flip = board.flipped; render(true); }, first: () => step(0), prev: () => step(view - 1), next: () => step(view + 1), last: () => step(g.game.ply), ply: (d) => step(+d.i),
    takeback() { if (g.result || g.rated) return; botTok++; app.engine.cancel(); g.thinking = false; g.game.undo(); if (!solo && g.game.turn !== me) g.game.undo(); g.times.length = Math.min(g.times.length, g.game.ply); g.mt = performance.now(); view = g.game.ply; if (g.clocks) g.t0 = g.game.ply >= 2 ? performance.now() : 0; persist(); render(); if (!solo && g.game.turn !== me) think(); },
    async hint() { if (!canMove()) return; const ply = g.game.ply; toast('Looking'); try { const a = await app.engine.analyse(g.game, { depth: 14, ms: 700 }); if (g.game.ply !== ply || dead) return; const v = g.game.find(a.lines[0].uci); board.setArrows([{ from: v.from, to: v.to, kind: 'best' }]); } catch { toast('No hint available right now'); } },
    async resign() { if (g.result) return; if (!await confirmSheet(g.mode === 'drill' ? 'Give up this attempt?' : 'Resign this game?', solo ? 'The player to move loses.' : 'Your opponent wins.', g.mode === 'drill' ? 'Give up' : 'Resign', 'Keep playing') || g.result) return; if (g.mode === 'online' && !g.cloud) g.link.send({ t: 'resign' }); finish(other(solo ? g.game.turn : me), 'resignation'); },
    async draw() {
      if (g.result) return;
      if (solo) { if (await confirmSheet('Agree a draw?', 'Both players accept.', 'Draw', 'Keep playing')) finish(null, 'agreement'); return; }
      if (g.mode === 'online') { g.offered = true; g.cloud ? g.link.offer(true).catch(() => {}) : g.link.send({ t: 'draw' }); toast('Draw offered'); return tools(); }
      if (g.game.ply < 40 && (g.score ?? 0) > -80) return toast(`${g.opp.name} wants to play on`);
      if ((g.score ?? 0) <= 15) { botTok++; finish(null, 'agreement'); } else toast(`${g.opp.name} declines`);
    },
    emote() { sheet(`<h2>Send a reaction</h2><div class="chips">${EMOTES.map((e, i) => `<button class="chip" data-act="e" data-i="${i}">${e}</button>`).join('')}</div>`, { e: (d) => { g.cloud ? g.link.emote(+d.i).catch(() => {}) : g.link.send({ t: 'emote', i: +d.i }); toast('Sent'); } }); },
    review: () => app.go('review/' + g.id), home: () => app.go('home'),
    again() { if (g.cloud) return app.rematch(g); if (g.mode === 'online') { if (!g.link.conn?.open) return toast('Your friend has left'); g.link.send({ t: 'rematch' }); g.wantRematch = true; if (g.theyWant) return startRematch(); return toast('Rematch offered'); } const c = { mode: g.mode, variant: g.variant, tc: g.tc, botId: g.botId, rated: g.rated, names: g.names, autoflip: g.autoflip, drill: g.drill, fen: g.drill?.fen || g.fen, color: g.mode === 'drill' ? null : other(me) }; newGame(app, c); app.go('game', true); },
  };
  acts(root, A);
  const keys = (e) => { if (e.target.closest('input,textarea,select,.sheet') || document.querySelector('.scrim')) return; const m = { ArrowLeft: 'prev', ArrowRight: 'next', Home: 'first', End: 'last', f: 'flip' }[e.key]; if (m) { e.preventDefault(); A[m](); } };
  addEventListener('keydown', keys);

  // ---- online ----
  function startRematch() { if (g.isHost) { const c = other(me); setupOnline(app, g.link, true, { variant: g.variant, tc: g.tc, rated: g.rated, color: c }, g.opp); } }
  const onMsg = (d) => {
    if (dead) return;
    if (d.t === 'move') {
      if (g.result || g.game.turn === me || d.i !== g.game.ply || typeof d.m !== 'string' || !/^[a-h][1-8][a-h][1-8][nbrq]?$/.test(d.m)) return g.link.send({ t: 'resync' });
      const mine = now()?.[other(me)], c = Number.isFinite(d.c) ? Math.max(0, Math.min(d.c - (g.game.ply >= 2 ? g.tc.inc : 0), mine + 4000)) : undefined;
      if (view !== g.game.ply) view = g.game.ply; if (!commit(d.m, null, null, g.clocks && g.t0 ? c : null)) return g.link.send({ t: 'resync' }); premove();
    } else if (d.t === 'resync' || d.t === 'hello') { g.link.send(syncMsg()); }
    else if (d.t === 'sync') takeSync(d);
    else if (d.t === 'resign' && !g.result) finish(me, 'resignation');
    else if (d.t === 'draw' && !g.result) sheet(`<h2>${esc(g.opp.name)} offers a draw</h2><div class="row"><button class="btn" data-act="no">Play on</button><button class="btn primary" data-act="yes">Accept</button></div>`, { yes: () => { g.link.send({ t: 'drawok' }); finish(null, 'agreement'); }, no: () => { g.link.send({ t: 'drawno' }); } });
    else if (d.t === 'drawok' && g.offered) finish(null, 'agreement'); else if (d.t === 'drawno') { g.offered = false; tools(); toast('Draw declined'); }
    else if (d.t === 'emote' && EMOTES[d.i]) { g.chat = EMOTES[d.i]; render(true); setTimeout(() => { if (!dead && g.chat === EMOTES[d.i]) { g.chat = ''; render(true); } }, 5000); }
    else if (d.t === 'rematch') { g.theyWant = true; if (g.wantRematch) startRematch(); else toast(`${g.opp.name} wants a rematch`); }
    else if (d.t === 'setup' && g.result) acceptSetup(app, g.link, d, g.opp);
  };
  const syncMsg = () => ({ t: 'sync', gid: g.gid, moves: g.game.history.map((h) => h.uci), c: g.clocks && now(), res: g.result });
  function takeSync(d) {
    if (d.gid !== g.gid || !Array.isArray(d.moves) || d.moves.length > 1000) return; let ch = false;
    for (let i = 0; i < d.moves.length; i++) { const h = g.game.history[i]; if (h) { if (h.uci !== d.moves[i]) return; continue; } if (g.game.turn === me && !g.result) return; if (!g.result && commit(String(d.moves[i]))) ch = true; else return; }
    if (d.moves.length < g.game.ply && g.game.history[d.moves.length]?.piece.color === me) { const h = g.game.history.at(-1); if (g.game.ply - d.moves.length === 1) g.link.send({ t: 'move', i: g.game.ply - 1, m: h.uci, c: g.clocks ? Math.round(g.clocks[me]) : null }); }
    if (d.res && !g.result) { if (d.res.reason === 'time' || d.res.reason === 'resignation') finish(d.res.winner === me ? me : d.res.winner === null ? null : other(me), d.res.reason); }
    if (ch) premove();
  }
  let lostT, emK = g.link?.d?.em?.k, asked = '';
  /** Bring the board in line with the online record. pending: our own write has not reached the server yet. */
  function takeDoc(d, pending) {
    if (dead) return; if (!d) { if (!g.result) { toast('This game is no longer available'); app.go('friend'); } return; } if (g.result) return;
    const was = [g.ready, g.offered, g.chat].join(); g.ready = g.link.synced; const H = g.game.history, L = d.moves; if (L.some((m, i) => i < H.length && H[i].uci !== m)) { toast('This game was updated from another device'); return app.openGame(d.id); }
    if (L.length < H.length && !pending) { while (g.game.ply > L.length) g.game.undo(); g.times.length = Math.min(g.times.length, g.game.ply); view = g.game.ply; board.pre = null; toast('That move did not go through. Try again.'); render(true); }
    let theirs = false; for (let i = H.length; i < L.length; i++) { view = g.game.ply; const who = g.game.turn; if (!commit(L[i], null, null, d.clk ? d.clk[who] - g.tc.inc : null)) { toast('Your friend’s app sent an impossible move'); g.ready = false; return; } theirs = who !== me; if (g.result) return; }
    if (!pending && d.clk) { g.clocks = { ...d.clk }; g.t0 = L.length >= 2 ? performance.now() - Math.max(0, g.link.now() - d.at) : 0; } g.due = d.days ? d.at + d.days * 864e5 : 0;
    if (d.em?.k !== emK) { emK = d.em?.k; if (d.em?.by === d.foe && EMOTES[d.em.i]) { const t = (g.chat = EMOTES[d.em.i]); setTimeout(() => { if (!dead && g.chat === t) { g.chat = ''; render(true); } }, 5000); } }
    if (g.offered && !pending && !d.draw) { g.offered = false; if (!theirs) toast('Draw declined'); }
    if (d.draw === d.foe && asked !== d.draw + L.length) { asked = d.draw + L.length; sheet(`<h2>${esc(g.opp.name)} offers a draw</h2><div class="row"><button class="btn" data-act="no">Play on</button><button class="btn primary" data-act="yes">Accept</button></div>`, { yes: () => finish(null, 'agreement'), no: () => { g.link.offer(false).catch(() => {}); } }); }
    const end = g.game.status(); if (end.over) return finish(end.winner, end.reason);
    if (d.st === 'over') { const { win, why } = d.res || {}; if (why === 'aborted') { g.result = { winner: null, reason: why }; g.link.finish('', why); toast(`${g.opp.name} cancelled the game`); return app.go('friend'); } if (['resignation', 'time', 'time, but no mating material', 'agreement'].includes(why)) return finish(win === 'w' || win === 'b' ? win : null, why); g.result = { winner: null, reason: 'aborted' }; g.link.finish('', why); toast('The result did not match the board, so it was not counted'); return app.go('friend'); }
    if (theirs) premove(); else if (was !== [g.ready, g.offered, g.chat].join()) render(true);
  }
  if (g.cloud) { g.link.on = { doc: takeDoc, status(s, text) { if (!dead && !g.result) toast(text); } }; g.link.open(); }
  else if (g.mode === 'online') {
    g.link.on = { message: onMsg, status(s, text) { g.ready = s === 'open' || !!g.link.conn?.open; clearTimeout(lostT); if (s === 'open') { g.link.send(syncMsg()); toast('Connected'); } else if (!g.result) { toast(text); lostT = setTimeout(() => { if (!dead && !g.result && !g.ready) { g.ready = true; finish(g.game.ply > 4 ? me : null, 'abandoned'); } }, 60000); } if (!dead) render(true); } };
    g.ready = !!g.link.conn?.open; for (const m of g.link.held?.splice(0) || []) onMsg(m);
  }
  g.mt = performance.now(); play(g.game.ply ? 'tick' : 'start'); if (g.clocks && g.game.ply >= 2 && !g.t0 && !g.result) g.t0 = performance.now();
  render(true); if (!g.result) { const st = g.game.status(); if (st.over) finish(st.winner, st.reason); else think(); }
  const vis = () => { if (document.hidden) persist(); }; document.addEventListener('visibilitychange', vis);
  return () => {
    persist(); dead = true; botTok++; clearInterval(tick); clearTimeout(lostT); app.engine.cancel(); removeEventListener('keydown', keys); document.removeEventListener('visibilitychange', vis); g.thinking = false;
    if (g.cloud) { g.link.close(); if (G === g && !g.result) G = null; } else if (g.mode === 'online') { if (!g.moving) g.link.close(); } else if (g.clocks && !g.result) { g.clocks = now(); g.t0 = 0; }
  };
}
/** Open a game between friends that lives in the online database. */
export function playCloud(app, link, d, opp) {
  if (G) G.moving = true; newGame(app, { mode: 'online', cloud: true, variant: d.variant, fen: d.variant === 'chess960' ? d.fen : undefined, tc: d.tc, rated: d.rated, color: d.color });
  for (const m of d.moves) if (!G.game.move(m)) break;
  Object.assign(G, { id: d.id, link, opp, foe: d.foe, days: d.days, ready: false }); if (d.clk) G.clocks = { ...d.clk }; link.d = d; app.go('game', true);
}
export const EMOTES = ['Good luck', 'Nice move', 'Oops', 'Well played', 'Thinking…', 'Thanks', 'Wow', 'One more?'];

// ---- friend game setup ----
const TCN = new Set([...CLOCKS.map((c) => c[0]), '']);
function setupOnline(app, link, isHost, o, opp) {
  const variant = o.variant, fen = variant === 'chess960' ? chess960Fen() : START_FEN, color = o.color === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : o.color, gid = newCode();
  link.send({ t: 'setup', gid, variant, fen, tc: o.tc?.name || '', rated: !!o.rated, color: other(color) });
  begin(app, link, isHost, { gid, variant, fen, tc: o.tc, rated: !!o.rated, color }, opp);
}
function acceptSetup(app, link, d, opp) {
  if (!['standard', 'chess960', 'koth', 'threecheck'].includes(d.variant) || !TCN.has(d.tc) || !['w', 'b'].includes(d.color) || typeof d.fen !== 'string' || d.fen.length > 100) return link.on.status('failed', 'Your friend’s app sent something unexpected.');
  try { new Game(app.core, { variant: d.variant, fen: d.fen }); } catch { return link.on.status('failed', 'Your friend’s app sent something unexpected.'); }
  begin(app, link, false, { gid: String(d.gid).slice(0, 12), variant: d.variant, fen: d.fen, tc: tcOf(d.tc), rated: !!d.rated, color: d.color }, opp);
}
function begin(app, link, isHost, o, opp) {
  if (G) G.moving = true; const std = o.fen === START_FEN || o.variant === 'chess960';
  newGame(app, { mode: 'online', variant: o.variant, fen: std && o.variant !== 'chess960' ? undefined : o.fen, tc: o.tc, rated: o.rated, color: o.color }); Object.assign(G, { gid: o.gid, link, isHost, opp }); link.held = [];
  link.on = { status() {}, message: (m) => link.held.push(m) }; app.go('game', true);
}
export const cleanOpp = (d) => ({ name: String(d.name || 'Friend').replace(/[^\p{L}\p{N} ._'-]/gu, '').trim().slice(0, 18) || 'Friend', r: Math.max(100, Math.min(3300, +d.r || 1000)), rd: Math.max(45, Math.min(350, +d.rd || 200)), look: /^[a-z]{2,10} #[0-9a-f]{6} #[0-9a-f]{6}$/.test(d.look) ? d.look : 'you #6fcfb4 #ffffff' });
const hello = (pool) => { const r = rating(pool); return { t: 'hello', name: store.name, r: Math.round(r.r), rd: Math.round(r.rd), look: store.look }; };
export function hostGame(app, code, o, onStatus) {
  const link = new Link({ status: onStatus, message(d) { if (d.t !== 'hello') return; link.send(hello(poolOf(o.tc, o.variant))); setupOnline(app, link, true, o, cleanOpp(d)); } }); link.host(code).catch((e) => onStatus('failed', e.message)); return link;
}
export function joinGame(app, code, onStatus) {
  let opp = cleanOpp({}); const link = new Link({ status(s, t) { if (s === 'open') link.send(hello('rapid')); onStatus(s, t); }, message(d) { if (d.t === 'busy') { link.close(); onStatus('failed', 'That game already has two players.'); } else if (d.t === 'hello') opp = cleanOpp(d); else if (d.t === 'setup') acceptSetup(app, link, d, opp); } });
  link.join(code).catch((e) => onStatus('failed', e.message)); return link;
}
