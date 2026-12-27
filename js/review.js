// Game review (accuracy, move grades, graph, turning points) and the free analysis board.
import { Board, showAt, fenPos } from './board.js';
import { Game, START_FEN } from './chess.js';
import { store, save } from './store.js';
import { nameOf, inBook, bookMoves } from './openings.js';
import { moveSound, play } from './sound.js';
import { $, acts, icon, esc, sheet, toast, copy } from './ui.js';
import { award } from './badges.js';
import { pieceUrl } from './pieces.js';

export const winPct = (cp) => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-1500, Math.min(1500, cp)))) - 1);
const moveAcc = (drop) => Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * drop) - 3.1669));
const fmt = (s) => (Math.abs(s) > 29000 ? `${s < 0 ? '−' : ''}M${Math.max(1, Math.ceil((31000 - Math.abs(s)) / 2))}` : `${s > 0 ? '+' : s < 0 ? '−' : ''}${(Math.abs(s) / 100).toFixed(1)}`);
export const GRADES = { brilliant: ['Brilliant', '!!'], best: ['Best', '★'], good: ['Good', '✓'], book: ['Book', '≡'], inaccuracy: ['Inaccuracy', '?!'], mistake: ['Mistake', '?'], miss: ['Missed chance', '✕'], blunder: ['Blunder', '??'] };
/** Grade each move from white-side scores (s[i] = score before ply i) and the engine's choices. */
export function gradeGame(g, evals) {
  const out = []; let prevDrop = 0;
  g.history.forEach((h, i) => {
    const white = h.piece.color === 'w', sgn = white ? 1 : -1, before = winPct(sgn * evals[i].s), after = winPct(sgn * evals[i + 1].s), best = evals[i].best === h.uci, drop = best ? 0 : Math.max(0, before - after); let k;
    if (g.variant === 'standard' && !g.custom && i < 24 && inBook(g.fens[i + 1]) && drop < 12) k = 'book';
    else if (best || drop < 1.2) k = best && evals[i].sac && before < 92 && after > 45 ? 'brilliant' : 'best'; else if (drop < 5) k = 'good'; else if (drop < 10) k = 'inaccuracy'; else if (prevDrop > 12 && after > 40 && drop >= 10) k = 'miss'; else if (drop < 20) k = 'mistake'; else k = 'blunder';
    out.push({ k, drop, acc: moveAcc(drop), white, before, after }); prevDrop = drop;
  });
  const acc = (w) => { const a = out.filter((m) => m.white === w).map((m) => m.acc); if (!a.length) return null; const mean = a.reduce((x, y) => x + y, 0) / a.length, harm = a.length / a.reduce((x, y) => x + 1 / Math.max(y, 8), 0); return (mean + harm) / 2; };
  return { moves: out, w: acc(true), b: acc(false) };
}
const load = (app, r) => { const g = new Game(app.core, { variant: r.variant, fen: r.fen || START_FEN }); g.custom = !!r.fen; for (const m of r.moves.split(' ').filter(Boolean)) if (!g.move(m)) break; return g; };

export function reviewScreen(app, root, id) {
  const rec = store.games.find((x) => x.id === id); if (!rec) { toast('That game is no longer saved'); return app.go('you'); }
  const g = load(app, rec), me = rec.opp ? rec.color : null; let ply = 0, dead = false, res = null, evals = rec.ev || null, retry = null;
  const nm = (c) => (rec.opp ? (c === me ? store.name : rec.opp.name) : rec.names?.[c] || (c === 'w' ? 'White' : 'Black'));
  root.innerHTML = `<div class="play-wrap review"><header class="bar"><button class="icon-btn" data-act="back" aria-label="Back">${icon('back')}</button><div class="bar-t"><b>${esc(nm('w'))} – ${esc(nm('b'))}</b><small>${esc(rec.eco || 'Game review')}</small></div><button class="icon-btn" data-act="share" aria-label="Share">${icon('share')}</button></header>
    <div class="board-col with-bar"><div class="evalbar" id="ev" aria-hidden="true"><i></i><span class="num"></span></div><div id="bd"></div></div>
    <aside class="side"><div class="verdict" id="vd" aria-live="polite"></div><div id="graph"></div><div class="stepper"><button class="icon-btn" data-act="first" aria-label="First move">${icon('first')}</button><button class="icon-btn" data-act="prev" aria-label="Previous move">${icon('back')}</button><button class="icon-btn" data-act="next" aria-label="Next move">${icon('next')}</button><button class="icon-btn" data-act="last" aria-label="Last move">${icon('last')}</button></div><div class="moves tall" id="mv"></div><div class="tools"><button class="tool" data-act="key">${icon('bolt')}<span>Next mistake</span></button><button class="tool" data-act="retry">${icon('undo')}<span>Retry move</span></button><button class="tool" data-act="explore">${icon('review')}<span>Explore</span></button></div></aside></div>`;
  const board = new Board($('#bd', root), { flipped: me === 'b', legal: () => (retry ? retry.g.legal() : []), side: () => (retry ? retry.g.turn : null), onMove(f, t, p) { const v = retry.g.find(f, t, p), h = retry.g.move(v), ok = h.uci === evals[retry.i].best; retry.g.undo(); if (ok) { play('good'); $('#vd', root).innerHTML = `<p class="ok"><b>${h.san}</b> is the best move.</p>`; board.set(fenPos(retry.g.fen()), { marks: { [h.from]: 'right', [h.to]: 'right' } }); board.setArrows([{ from: h.from, to: h.to, kind: 'best' }]); retry = null; } else { play('bad'); $('#vd', root).innerHTML = `<p class="no">${h.san} is not the engine’s choice. Try again.</p>`; board.set(fenPos(retry.g.fen()), { quick: true, marks: { [h.to]: 'wrong' } }); } } }); app.board = board;
  async function run() {
    if (!evals) {
      evals = []; const total = g.ply + 1, ms = Math.max(90, Math.min(260, 16000 / total));
      for (let i = 0; i < total; i++) {
        const fin = i === g.ply && g.status(); if (fin?.over) { evals.push({ s: fin.winner ? (fin.winner === 'w' ? 31000 : -31000) : 0, best: '' }); break; }
        const sub = { startFen: g.startFen, variant: g.variant, history: g.history.slice(0, i) }; let a; try { a = await app.engine.analyse(sub, { depth: 16, ms }); } catch { if (dead) return; $('#vd', root).innerHTML = '<p class="no">The review stopped. Go back and open it again.</p>'; return; } if (dead) return;
        const L = a.lines[0], turn = g.fens[i].split(' ')[1] === 'w' ? 1 : -1; const e = { s: L ? L.score * turn : 0, best: L?.uci || '', pv: (L?.pv || []).slice(0, 6).join(' ') }; if (L && i < g.ply && g.history[i].uci === L.uci) e.sac = sacrifice(g, i); evals.push(e);
        $('#vd', root).innerHTML = `<p>Reviewing move ${Math.ceil((i + 1) / 2)} of ${Math.ceil(total / 2)}</p><div class="meter"><i style="width:${((i + 1) / total) * 100}%"></i></div>`;
      }
      rec.ev = evals.map((e) => ({ s: e.s, best: e.best, pv: e.pv, ...(e.sac ? { sac: 1 } : {}) })); store.games.slice(25).forEach((x) => delete x.ev);
    }
    res = gradeGame(g, evals); if (me) { rec.acc = Math.round(res[me] ?? 0); collect(); } save(); graph(); ply = 0; paint(); summary();
  }
  /** Save the player's own serious errors as personal puzzles. */
  function collect() { if (g.variant !== 'standard' || rec.collected) return; rec.collected = 1; let n = 0; res.moves.forEach((m, i) => { if ((m.white ? 'w' : 'b') !== me || m.drop < 14 || m.before < 25 || !evals[i].best || n >= 6) return; const key = rec.id + '-' + i; store.puzzles.mistakes.unshift({ key, fen: g.fens[i], best: evals[i].best, played: g.history[i].san }); n++; }); store.puzzles.mistakes.length = Math.min(store.puzzles.mistakes.length, 120); if (n) toast(`${n} of your mistakes saved as puzzles`); award(app); }
  /** Against a bot or Echo only the player's own numbers; between two people, both sides under their names. */
  function summary() {
    const own = me && ['bot', 'echo'].includes(rec.mode), sides = own ? [me] : ['w', 'b'], n = (c, k) => res.moves.filter((m) => (m.white ? 'w' : 'b') === c && m.k === k).length;
    const head = (c) => { const side = c === 'w' ? 'White' : 'Black', name = nm(c); return `<th scope="col"><b>${esc(name)}</b>${name === side ? '' : `<small>${side}</small>`}</th>`; };
    const line = (label, cell, cls = '') => { const v = sides.map((c) => `<td class="num ${cls}">${cell(c)}</td>`), l = `<th scope="row">${label}</th>`; return `<tr class="${cls ? 'acc' : ''}">${own ? l + v[0] : v[0] + l + v[1]}</tr>`; };
    $('#vd', root).innerHTML = `<table class="sum ${own ? 'own' : ''}"><tr class="names">${own ? '<th></th>' + head(me) : `${head('w')}<th></th>${head('b')}`}</tr>${line('Accuracy', (c) => res[c]?.toFixed(1) ?? '–', 'big')}${Object.keys(GRADES).filter((k) => sides.some((c) => n(c, k))).map((k) => line(`<i class="g ${k}">${GRADES[k][1]}</i>${GRADES[k][0]}`, (c) => n(c, k))).join('')}</table>`;
  }
  function graph() {
    const W = 340, H = 74, n = evals.length - 1 || 1, X = (i) => (i / n) * W, Y = (s) => H - (winPct(s) / 100) * H; const d = evals.map((e, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(e.s).toFixed(1)}`).join('');
    const box = $('#graph', root); box.innerHTML = `<svg class="evg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Winning chances through the game"><rect width="${W}" height="${H}" class="blk"/><path d="${d}L${W} ${H}L0 ${H}Z" class="wht"/><line x1="0" x2="${W}" y1="${H / 2}" y2="${H / 2}" class="mid"/><line id="cur" y1="0" y2="${H}" class="cur"/></svg>${res.moves.map((m, i) => (['blunder', 'mistake', 'miss', 'brilliant'].includes(m.k) ? `<i class="pt ${m.k}" style="left:${(X(i + 1) / W) * 100}%;top:${(Y(evals[i + 1].s) / H) * 100}%"></i>` : '')).join('')}`;
    const at = (e) => { const r = box.getBoundingClientRect(); step(Math.round(((e.clientX - r.left) / r.width) * n)); }; box.onpointerdown = (e) => { at(e); box.setPointerCapture(e.pointerId); }; box.onpointermove = (e) => { if (e.buttons) at(e); }; box.style.touchAction = 'none';
  }
  function paint(quick) {
    const m = res?.moves[ply - 1], h = g.history[ply - 1]; showAt(board, g, ply, { quick, marks: m && h ? { [h.to]: 'gr-' + m.k } : {} }); const e = evals?.[ply];
    if (e) { const p = winPct(e.s); $('#ev i', root).style.height = (board.flipped ? 100 - p : p) + '%'; $('#ev', root).classList.toggle('flip', board.flipped); $('#ev span', root).textContent = fmt(e.s).replace('−', ''); const c = $('#cur', root); if (c) { const x = (ply / (evals.length - 1 || 1)) * 340; c.setAttribute('x1', x); c.setAttribute('x2', x); } }
    const arrows = []; if (m && !['best', 'book', 'brilliant', 'good'].includes(m.k) && evals[ply - 1].best) { const v = uciSq(evals[ply - 1].best); arrows.push({ ...v, kind: 'best' }); } board.setArrows(arrows);
    if (m) { const b = evals[ply - 1]; let best = ''; if (arrows.length) { const t = new Game(app.core, { variant: g.variant, fen: g.fens[ply - 1] }), line = []; for (const u of (b.pv || b.best).split(' ').slice(0, 5)) { const x = t.move(u); if (!x) break; line.push(x.san); } best = `<p>Better was <b>${esc(line[0] || '')}</b>${line.length > 1 ? `, then ${esc(line.slice(1).join(' '))}` : ''}.</p>`; } $('#vd', root).innerHTML = `<p><i class="g ${m.k}">${GRADES[m.k][1]}</i><b>${h.san}</b> ${GRADES[m.k][0].toLowerCase()} <span class="num dim">${fmt(evals[ply].s)}</span></p>${best}`; } else if (res) summary();
    $('#mv', root).innerHTML = g.history.map((x, i) => `${i % 2 ? '' : `<span class="mn num">${i / 2 + 1}.</span>`}<button class="mv${i + 1 === ply ? ' on' : ''}" data-act="ply" data-i="${i + 1}">${x.san}${res && ['blunder', 'mistake', 'miss', 'brilliant', 'inaccuracy'].includes(res.moves[i].k) ? `<i class="g ${res.moves[i].k}">${GRADES[res.moves[i].k][1]}</i>` : ''}</button>`).join(''); const on = $('#mv .on', root), mv = $('#mv', root); if (on) mv.scrollTo({ top: on.offsetTop - mv.clientHeight / 2 });
  }
  const step = (v) => { retry = null; const o = ply; ply = Math.max(0, Math.min(g.ply, v)); if (ply === o + 1) moveSound(g.history[ply - 1]); paint(); };
  acts(root, { back: () => app.go('home'), first: () => step(0), prev: () => step(ply - 1), next: () => step(ply + 1), last: () => step(g.ply), ply: (d) => step(+d.i),
    key() { if (!res) return; const bad = (i) => ['blunder', 'mistake', 'miss'].includes(res.moves[i].k) && (!me || (res.moves[i].white ? 'w' : 'b') === me); for (let i = ply; i < g.ply; i++) if (bad(i)) return step(i + 1); toast('No more mistakes after this point'); },
    retry() { if (!res || !ply) return toast('Step to a move first'); const i = ply - 1; retry = { i, g: new Game(app.core, { variant: g.variant, fen: g.fens[i] }) }; board.setArrows([]); board.set(fenPos(g.fens[i]), { last: i ? [g.history[i - 1].from, g.history[i - 1].to] : [] }); $('#vd', root).innerHTML = `<p>Find a better move than ${g.history[i].san}.</p>`; },
    explore() { app.analyse = { fen: rec.fen || START_FEN, variant: rec.variant, moves: g.history.map((h) => h.uci), ply, flip: board.flipped, back: 'review/' + id }; app.go('analysis'); }, share: () => shareGame(g, rec, nm) });
  const keys = (e) => { if (document.querySelector('.scrim')) return; if (e.key === 'ArrowLeft') step(ply - 1); if (e.key === 'ArrowRight') step(ply + 1); }; addEventListener('keydown', keys);
  paint(true); $('#vd', root).innerHTML = '<p>Starting the review</p>'; run(); return () => { dead = true; app.engine.cancel(); removeEventListener('keydown', keys); };
}
/** A piece left where a cheaper one can take it, and the best move all the same. */
function sacrifice(g, i) { const h = g.history[i], V = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 99 }; if (h.piece.type === 'p' || h.piece.type === 'k') return false; const gain = h.taken ? V[h.taken.type] : 0, t = new Game(g.core, { variant: g.variant, fen: g.fens[i + 1] }); return V[h.piece.type] - gain >= 2 && t.legal().some((v) => (v.to === h.to) && v.capture && V[t.pieceAt(v.from).type] < V[h.piece.type] - gain); }
const uciSq = (u) => ({ from: 'abcdefgh'.indexOf(u[0]) + (u[1] - 1) * 8, to: 'abcdefgh'.indexOf(u[2]) + (u[3] - 1) * 8 });
export function shareGame(g, rec, nm) {
  const pgn = g.pgn({ White: nm('w'), Black: nm('b'), Result: rec ? (rec.winner ? (rec.winner === 'w' ? '1-0' : '0-1') : '1/2-1/2') : '*', Date: new Date(rec?.t || Date.now()).toISOString().slice(0, 10).replace(/-/g, '.') });
  sheet(`<h2>Share</h2><textarea rows="7" readonly aria-label="Game notation">${esc(pgn)}</textarea><div class="row"><button class="btn" data-act="fen">Copy position</button><button class="btn primary" data-act="pgn">Copy game</button></div>`, { pgn: () => { copy(pgn, 'Game copied'); }, fen: () => { copy(g.fen(), 'Position copied'); } });
}

export function analysisScreen(app, root) {
  const a = app.analyse || {}; app.analyse = null; const std = START_FEN; let variant = a.variant || 'standard', g = new Game(app.core, { variant, fen: a.fen || std }); for (const m of a.moves || []) if (!g.move(m)) break;
  let ply = a.ply ?? g.ply, on = true, tok = 0, dead = false, lines = [], edit = null, deb;
  root.innerHTML = `<div class="play-wrap review"><header class="bar"><button class="icon-btn" data-act="back" aria-label="Back">${icon('back')}</button><div class="bar-t"><b>Analysis</b><small id="op"></small></div><button class="icon-btn" data-act="flip" aria-label="Turn the board">${icon('flip')}</button></header><div class="board-col with-bar"><div class="evalbar" id="ev" aria-hidden="true"><i></i><span class="num"></span></div><div id="bd"></div></div><aside class="side"><div id="pal"></div><div class="lines-e" id="ln" aria-live="off"></div><div class="stepper"><button class="icon-btn" data-act="first" aria-label="First move">${icon('first')}</button><button class="icon-btn" data-act="prev" aria-label="Previous move">${icon('back')}</button><button class="icon-btn" data-act="next" aria-label="Next move">${icon('next')}</button><button class="icon-btn" data-act="last" aria-label="Last move">${icon('last')}</button></div><div class="moves tall" id="mv"></div><div class="book" id="bk"></div><div class="tools"><button class="tool" data-act="eng">${icon('bolt')}<span>Engine</span></button><button class="tool" data-act="edit">${icon('edit')}<span>Set up</span></button><button class="tool" data-act="imp">${icon('plus')}<span>Import</span></button><button class="tool" data-act="share">${icon('share')}<span>Share</span></button><button class="tool" data-act="vs">${icon('play')}<span>Play on</span></button></div></aside></div>`;
  let board; const cur = () => { const t = new Game(app.core, { variant, fen: g.startFen }); for (const h of g.history.slice(0, ply)) t.move(h.uci); return t; };
  const mk = (tap) => { const f = board?.flipped ?? !!a.flip; $('#bd', root).innerHTML = ''; board = new Board($('#bd', root), { flipped: f, legal: () => cur().legal(), side: () => cur().turn, onMove, ...(tap ? { onTap: tap } : {}) }); app.board = board; };
  function onMove(f, t, p) { if (ply < g.ply) { const v = g.history[ply], n = cur().find(f, t, p); if (Core1(n) === Core1(v)) { ply++; return paint(); } g = cur(); } const h = g.move(f, t, p); if (!h) return paint(); ply = g.ply; moveSound(h); paint(board.dropped); board.dropped = false; }
  const Core1 = (v) => `${v?.from}-${v?.rook >= 0 ? v.rook : v?.to}-${v?.promo}`;
  function paint(quick) {
    showAt(board, g, ply, { quick }); board.setArrows([]); const o = g.startFen === std && variant === 'standard' ? nameOf(g.fens.slice(0, ply + 1)) : null; $('#op', root).textContent = o ? `${o.eco} ${o.name}` : { koth: 'King of the Hill', threecheck: 'Three-check', chess960: 'Chess960' }[variant] || 'Free board';
    $('#mv', root).innerHTML = g.history.map((x, i) => { const k = i + (g.startFen.split(' ')[1] === 'b' ? 1 : 0); return `${k % 2 && i ? '' : `<span class="mn num">${(k >> 1) + 1}.${k % 2 ? '..' : ''}</span>`}<button class="mv${i + 1 === ply ? ' on' : ''}" data-act="ply" data-i="${i + 1}">${x.san}</button>`; }).join('') || '<span class="dim">Move the pieces to explore. Both sides are yours.</span>';
    const bk = variant === 'standard' ? bookMoves(g.fens[ply]).slice(0, 5) : []; $('#bk', root).innerHTML = bk.length ? `<small>Book moves</small><div class="chips">${bk.map((b) => `<button class="chip" data-act="bm" data-u="${b.uci}">${b.san}</button>`).join('')}</div>` : ''; clearTimeout(deb); deb = setTimeout(go, 140);
  }
  async function go() {
    const id = ++tok; app.engine.cancel(); const t = cur(), st = t.status(), box = $('#ln', root); if (!on) { box.innerHTML = '<span class="dim">Engine is off</span>'; return bar(null); } if (st.over) { box.innerHTML = `<b>${st.winner ? (st.winner === 'w' ? 'White wins' : 'Black wins') : 'Draw'}</b> <span class="dim">${esc(st.reason)}</span>`; return bar(st.winner ? (st.winner === 'w' ? 31000 : -31000) : 0); }
    const sg = t.turn === 'w' ? 1 : -1, fen = t.fen(); const draw = (L) => { if (id !== tok || dead) return; lines = L; box.innerHTML = L.map((l) => { const q = new Game(app.core, { variant, fen }), out = []; for (const u of l.pv.slice(0, 7)) { const h = q.move(u); if (!h) break; out.push(h.san); } return `<button data-act="bm" data-u="${l.uci}"><b class="num">${fmt(l.score * sg)}</b><span>${esc(out.join(' '))}</span></button>`; }).join('') + `<small class="dim num">Depth ${L[0].depth}</small>`; bar(L[0].score * sg); const v = uciSq(L[0].uci); board.setArrows([{ ...v, kind: 'best' }]); };
    if (!lines.length) box.innerHTML = '<span class="dim">Thinking</span>';
    try { const r1 = await app.engine.analyse(t, { depth: 30, ms: 500, lines: 3 }, draw); draw(r1.lines); if (id !== tok || dead) return; const r2 = await app.engine.analyse(t, { depth: 40, ms: 3000, lines: 3 }); draw(r2.lines); } catch { if (id === tok && !dead) box.innerHTML = '<span class="no">The engine stopped. Make a move to restart it.</span>'; }
  }
  function bar(s) { $('#ev', root).hidden = s === null; if (s === null) return; const p = winPct(s); $('#ev i', root).style.height = (board.flipped ? 100 - p : p) + '%'; $('#ev', root).classList.toggle('flip', board.flipped); $('#ev span', root).textContent = fmt(s).replace('−', ''); }
  function editor() {
    if (edit) return endEdit(); tok++; app.engine.cancel(); edit = { pos: fenPos(g.fens[ply]), pick: 'P', turn: g.fens[ply].split(' ')[1] }; mk((s) => { edit.pos[s] = edit.pos[s] === edit.pick ? '' : edit.pick; board.set(edit.pos, { quick: true }); }); board.set(edit.pos, { quick: true }); pal(); $('#ln', root).innerHTML = '<span class="dim">Pick a piece, then tap squares</span>';
  }
  const pal = () => { $('#pal', root).innerHTML = `<div class="pal">${[...'KQRBNP', ...'kqrbnp'].map((c) => `<button data-act="pick" data-c="${c}" class="${edit.pick === c ? 'on' : ''}" aria-label="${c}" style="background-image:url('${pieceUrl((c < 'a' ? 'w' : 'b') + c.toLowerCase(), store.set.pieces)}')"></button>`).join('')}<button data-act="pick" data-c="" class="${edit.pick === '' ? 'on' : ''}" aria-label="Erase">${icon('trash')}</button></div><div class="row"><button class="btn" data-act="turn">${edit.turn === 'w' ? 'White' : 'Black'} moves</button><button class="btn" data-act="clr">Clear</button><button class="btn" data-act="std">Start</button><button class="btn primary" data-act="edit">Done</button></div>`; };
  function endEdit() {
    let f = ''; for (let r = 7; r >= 0; r--) { let e = 0; for (let c = 0; c < 8; c++) { const x = edit.pos[r * 8 + c]; if (!x) e++; else { if (e) f += e; e = 0; f += x; } } if (e) f += e; if (r) f += '/'; }
    const P = edit.pos, cr = (P[4] === 'K' ? (P[7] === 'R' ? 'K' : '') + (P[0] === 'R' ? 'Q' : '') : '') + (P[60] === 'k' ? (P[63] === 'r' ? 'k' : '') + (P[56] === 'r' ? 'q' : '') : ''); const fen = `${f} ${edit.turn} ${cr || '-'} - 0 1`;
    try { variant = 'standard'; const bad = new Game(app.core, { fen: fen.replace(/ [wb] /, edit.turn === 'w' ? ' b ' : ' w ') }); if (bad.inCheck()) throw new Error('The side that just moved cannot be in check.'); g = new Game(app.core, { fen }); } catch (e) { return toast(e.message); } ply = 0; edit = null; $('#pal', root).innerHTML = ''; mk(); paint(true);
  }
  const step = (v) => { if (edit) return; const o = ply; ply = Math.max(0, Math.min(g.ply, v)); if (ply === o + 1) moveSound(g.history[ply - 1]); paint(); };
  acts(root, { back: () => app.go(a.back || 'home'), flip: () => { board.flip(); if (!edit) paint(true); }, first: () => step(0), prev: () => step(ply - 1), next: () => step(ply + 1), last: () => step(g.ply), ply: (d) => step(+d.i), eng() { on = !on; board.setArrows([]); go(); }, edit: editor, pick(d) { edit.pick = d.c; pal(); }, turn() { edit.turn = edit.turn === 'w' ? 'b' : 'w'; pal(); }, clr() { edit.pos = new Array(64).fill(''); board.set(edit.pos, { quick: true }); }, std() { edit.pos = fenPos(std); board.set(edit.pos, { quick: true }); },
    bm(d) { if (edit) return; const t = cur().find(d.u); if (t) onMove(t.from, t.rook >= 0 ? t.rook : t.to, t.promo); }, share: () => shareGame(cur(), null, (c) => (c === 'w' ? 'White' : 'Black')), vs: () => { if (edit) return; app.setup = { mode: 'bot', fen: cur().fen(), variant }; app.go('bots'); },
    imp: () => { sheet('<h2>Import</h2><p>Paste a game (PGN) or a position (FEN).</p><textarea id="im" rows="7" aria-label="Game or position"></textarea><button class="btn primary" data-act="ok">Open</button>', { ok(d, t, e, close) { const v = $('#im').value.trim(); try { let n; if (/^[1-8pnbrqkPNBRQK/]+ [wb]/.test(v)) { n = new Game(app.core, { fen: v }); variant = 'standard'; } else { n = Game.fromPgn(app.core, v); if (!n.ply && !n.tags.FEN) throw new Error('No moves found in that text.'); variant = n.variant; } g = n; ply = g.ply; edit = null; $('#pal', root).innerHTML = ''; mk(); paint(true); close(); } catch (x) { toast(x.message); } return false; } }); } });
  const keys = (e) => { if (document.querySelector('.scrim')) return; if (e.key === 'ArrowLeft') step(ply - 1); if (e.key === 'ArrowRight') step(ply + 1); }; addEventListener('keydown', keys);
  mk(); paint(true); return () => { dead = true; tok++; clearTimeout(deb); app.engine.cancel(); removeEventListener('keydown', keys); };
}
