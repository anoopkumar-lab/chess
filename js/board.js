// The board: tap or drag to move, premoves, arrows, highlights, keyboard control.
import { drawBoard, drawPiece, pieceImg } from './paint.js';
import { store } from './store.js';
import { el, $ } from './ui.js';
import { sqName, sqIndex } from './chess.js';
const NAMES = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const pid = (c) => (c === c.toUpperCase() ? 'w' : 'b') + c.toLowerCase();

export class Board {
  /** opts: legal() -> move views, onMove(from, to, promo), side() -> 'w'|'b'|'both'|null, premove -> bool, onTap(square) */
  constructor(host, opts = {}) {
    this.o = opts; this.flipped = !!opts.flipped; this.pos = new Array(64).fill(''); this.men = new Map(); this.sel = -1; this.pre = null; this.cur = -1; this.arrows = [];
    this.el = el('<div class="board" tabindex="0" role="application" aria-label="Chess board. Use arrow keys to move the cursor and Enter to pick up or drop a piece."><canvas class="bg" aria-hidden="true"></canvas><div class="sqs"></div><div class="men"></div><svg class="arrows" viewBox="0 0 8 8" aria-hidden="true"></svg><div class="sr" aria-live="polite"></div></div>');
    host.append(this.el); this.sqs = $('.sqs', this.el); this.menEl = $('.men', this.el);
    this.bg = $('.bg', this.el); this.px = 0; this.bind(); this.fit(); new ResizeObserver(() => this.fit()).observe(this.el); document.fonts?.ready.then(() => this.tint());
  }
  /** Match the canvases to the board's real pixels so edges stay sharp. */
  fit() { const n = Math.min(2400, Math.round((this.el.clientWidth || 360) * (devicePixelRatio || 1))); if (n === this.px) return; this.px = n; this.bg.width = this.bg.height = n; this.tint(); for (const m of this.men.values()) drawPiece(m, m.dataset.id.slice(0, 2), m.dataset.id.slice(2), Math.ceil(n / 8)); }
  tint() { drawBoard(this.bg.getContext('2d'), this.px, this.cls || {}, { board: store.set.board, flip: this.flipped, coords: store.set.coords && !this.o.bare }); }
  xy(s) { const f = s & 7, r = s >> 3; return this.flipped ? [7 - f, r] : [f, 7 - r]; }
  at(e) { const b = this.el.getBoundingClientRect(), x = Math.floor(((e.clientX - b.left) / b.width) * 8), y = Math.floor(((e.clientY - b.top) / b.height) * 8); if (x < 0 || y < 0 || x > 7 || y > 7) return -1; return this.flipped ? y * 8 + 7 - x : (7 - y) * 8 + x; }
  coords() { this.tint(); }
  flip(v = !this.flipped) { this.flipped = v; this.coords(); this.place(false); this.paint(); }

  /** Show a position. info: {last:[from,to], check:square, marks:{square:class}, quick} */
  set(pos, info = {}) {
    this.info = info; const old = this.pos, anim = !info.quick && store.set.anim > 0;
    // Match each new piece with the nearest vanished one of the same kind so it slides instead of jumping.
    const gone = [], come = [];
    for (let s = 0; s < 64; s++) if (old[s] !== pos[s]) { if (old[s]) gone.push(s); if (pos[s]) come.push(s); }
    const hint = info.last && !info.rook ? info.last : null;
    const moved = new Map();
    for (const s of come) {
      let best = -1, bd = 99;
      for (const g of gone) { if (moved.has(g)) continue; let d = Math.max(Math.abs((g & 7) - (s & 7)), Math.abs((g >> 3) - (s >> 3))); const same = old[g] === pos[s], promo = hint && hint[0] === g && hint[1] === s; if (!same && !promo) continue; if (hint && hint[0] === g && hint[1] === s) d = -1; if (d < bd) { bd = d; best = g; } }
      if (best >= 0) moved.set(best, s);
    }
    const next = new Map();
    for (const [s, m] of this.men) { if (old[s] === pos[s] && pos[s]) next.set(s, m); else if (!moved.has(s)) m.remove(); }
    for (const [g, s] of moved) { const m = this.men.get(g); if (m) next.set(s, m); }
    for (const s of come) if (!next.has(s)) next.set(s, this.man(pos[s]));
    this.men = next; this.pos = pos.slice();
    for (const [s, m] of next) this.dress(m, pos[s]);
    this.place(anim); if (!info.keep) this.sel = -1; this.paint();
  }
  man() { const m = el('<canvas class="man"></canvas>'); this.menEl.append(m); return m; }
  dress(m, c) { const id = pid(c) + store.set.pieces; if (m.dataset.id !== id) { m.dataset.id = id; drawPiece(m, pid(c), store.set.pieces, Math.ceil(this.px / 8)); } }
  place(anim) { this.el.style.setProperty('--ms', anim ? store.set.anim + 'ms' : '0ms'); for (const [s, m] of this.men) { if (this.drag?.m === m) continue; const [x, y] = this.xy(s); m.style.transform = `translate(${x * 100}%,${y * 100}%)`; } }

  paint() {
    const i = this.info || {}, cls = {}, add = (s, c) => { if (s >= 0) cls[s] = (cls[s] || '') + ' ' + c; };
    for (const s of i.last || []) add(s, 'last');
    if (i.check >= 0) add(i.check, 'check');
    for (const [s, c] of Object.entries(i.marks || {})) add(+s, c);
    if (this.sel >= 0) { add(this.sel, 'sel'); if (store.set.dots && !this.o.free) for (const v of this.targets(this.sel)) { add(v.to, this.pos[v.to] || v.ep ? 'take' : 'dot'); if (v.castle && v.rook >= 0 && v.rook !== v.to) add(v.rook, 'take'); } }
    if (this.pre) { add(this.pre.from, 'pre'); add(this.pre.to, 'pre'); }
    if (this.cur >= 0 && this.kb) add(this.cur, 'cursor');
    this.cls = cls; this.tint(); this.sqs.innerHTML = Object.entries(cls).map(([s, c]) => { const [x, y] = this.xy(+s); return `<div class="sq${c}" style="transform:translate(${x * 100}%,${y * 100}%)"></div>`; }).join('');
    this.drawArrows();
  }
  /** arrows: [{from, to, kind}] kind: '' | 'best' | 'bad' */
  setArrows(a) { this.arrows = a || []; this.drawArrows(); }
  drawArrows() {
    $('.arrows', this.el).innerHTML = [...this.arrows, ...(this.mine || [])].map(({ from, to, kind = '' }) => {
      const [a, b] = this.xy(from), [c, d] = this.xy(to), x1 = a + 0.5, y1 = b + 0.5, x2 = c + 0.5, y2 = d + 0.5; if (from === to) return `<circle class="${kind}" cx="${x1}" cy="${y1}" r=".43" fill="none" stroke-width=".08"/>`;
      const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, hx = x2 - ux * 0.36, hy = y2 - uy * 0.36;
      return `<g class="${kind}"><line x1="${x1 + ux * 0.28}" y1="${y1 + uy * 0.28}" x2="${hx}" y2="${hy}" stroke-width=".15"/><path d="M${x2 - ux * 0.02} ${y2 - uy * 0.02}L${hx - uy * 0.21} ${hy + ux * 0.21}L${hx + uy * 0.21} ${hy - ux * 0.21}Z"/></g>`;
    }).join('');
  }
  targets(s) { const side = this.o.side?.(); const c = this.pos[s]; if (!c || !side) return []; if (side !== 'both' && (c === c.toUpperCase() ? 'w' : 'b') !== side) return []; return (this.o.legal?.() || []).filter((v) => v.from === s); }
  mineAt(s) { const c = this.pos[s], side = this.o.side?.(); return c && side && (side === 'both' || (c === c.toUpperCase() ? 'w' : 'b') === side); }

  bind() {
    const E = this.el; let down = null;
    E.addEventListener('contextmenu', (e) => e.preventDefault());
    E.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.promo')) return;
      const s = this.at(e); if (s < 0) return; this.kb = false;
      if (e.button === 2) { this.draw0 = s; return; }
      if (e.button) return; if (this.mine?.length) { this.mine = []; this.drawArrows(); }
      if (this.o.onTap) { this.o.onTap(s); return; }
      if (this.pre) { this.pre = null; this.paint(); }
      const was = this.sel;
      if (this.mineAt(s) && !(was >= 0 && was !== s && this.targets(was).some((v) => v.rook === s))) {
        this.sel = s; this.paint(); const m = this.men.get(s); down = { s, m, id: e.pointerId, x: e.clientX, y: e.clientY, was };
        try { E.setPointerCapture(e.pointerId); } catch { /* synthetic events have no capture */ } e.preventDefault(); E.focus({ preventScroll: true });
      } else if (was >= 0) { this.sel = -1; this.try(was, s); }
    });
    E.addEventListener('pointermove', (e) => {
      if (!down || e.pointerId !== down.id) return;
      if (!this.drag && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) { this.drag = down; down.m.classList.add('drag'); }
      if (this.drag) { const b = E.getBoundingClientRect(), q = b.width / 8, lift = e.pointerType === 'touch' ? q * 0.55 : 0; down.m.style.transform = `translate(${e.clientX - b.left - q / 2}px,${e.clientY - b.top - q / 2 - lift}px) scale(${lift ? 1.35 : 1.08})`; const h = this.at(e); if (h !== this.hover) { this.hover = h; this.sqs.querySelector('.hov')?.remove(); if (h >= 0) { const [x, y] = this.xy(h); this.sqs.insertAdjacentHTML('beforeend', `<div class="sq hov" style="transform:translate(${x * 100}%,${y * 100}%)"></div>`); } } }
    });
    const up = (e) => {
      if (e.button === 2 && this.draw0 != null) { const s = this.at(e), a = { from: this.draw0, to: s, kind: 'mine' }; this.draw0 = null; if (s >= 0) { this.mine ||= []; const i = this.mine.findIndex((x) => x.from === a.from && x.to === a.to); i >= 0 ? this.mine.splice(i, 1) : this.mine.push(a); this.drawArrows(); } return; }
      if (!down || e.pointerId !== down.id) return; const d = down; down = null;
      if (this.drag) {
        this.drag = null; this.hover = -1; d.m.classList.remove('drag'); const s = e.type === 'pointercancel' ? -1 : this.at(e); this.place(false);
        if (s >= 0 && s !== d.s) { this.sel = -1; this.try(d.s, s, true); } else this.paint();
      } else if (d.was === d.s) { this.sel = -1; this.paint(); }
    };
    E.addEventListener('pointerup', up); E.addEventListener('pointercancel', up);
    E.addEventListener('keydown', (e) => {
      const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (k && !e.altKey && !e.ctrlKey && this.o.side?.()) { e.preventDefault(); e.stopPropagation(); this.kb = true; if (this.cur < 0) this.cur = this.flipped ? 60 : 4; else { const d = this.flipped ? -1 : 1, f = (this.cur & 7) + k[0] * d, r = (this.cur >> 3) + k[1] * d; if (f >= 0 && f < 8 && r >= 0 && r < 8) this.cur = r * 8 + f; } const c = this.pos[this.cur]; this.say(sqName(this.cur) + (c ? `, ${c === c.toUpperCase() ? 'white' : 'black'} ${NAMES[c.toLowerCase()]}` : ', empty')); this.paint(); }
      else if ((e.key === 'Enter' || e.key === ' ') && this.cur >= 0 && this.kb) { e.preventDefault(); if (this.o.onTap) return this.o.onTap(this.cur); if (this.sel >= 0 && this.sel !== this.cur && !this.mineAt(this.cur)) { const s = this.sel; this.sel = -1; this.try(s, this.cur); } else { this.sel = this.sel === this.cur ? -1 : this.mineAt(this.cur) ? this.cur : -1; this.paint(); } }
      else if (e.key === 'Escape') { this.sel = -1; this.pre = null; this.paint(); }
    });
  }
  say(t) { $('.sr', this.el).textContent = t; }
  async try(from, to, dropped) {
    if (this.o.free) return this.o.onMove(from, to);
    if (this.o.premove?.()) { if (store.set.premove && from !== to) { this.pre = { from, to }; } this.paint(); return; }
    const c = this.targets(from).filter((v) => v.to === to || v.rook === to);
    if (!c.length) { this.paint(); this.o.onBad?.(from, to); return; }
    let promo = ''; if (c[0].promo) { promo = store.set.autoQueen ? 'q' : await this.askPromo(to); if (!promo) return this.paint(); }
    this.dropped = dropped; this.o.onMove(from, to, promo);
  }
  askPromo(to) {
    return new Promise((ok) => {
      const [x, y] = this.xy(to), w = to > 55 ? 'w' : 'b', up = y > 3; $('.promo', this.el)?.remove();
      const p = el(`<div class="promo" style="left:${x * 12.5}%;${up ? 'bottom' : 'top'}:0;flex-direction:column${up ? '-reverse' : ''}">${['q', 'n', 'r', 'b'].map((t) => `<button data-p="${t}" aria-label="Promote to ${NAMES[t]}" style="background-image:url('${pieceImg(w + t, store.set.pieces)}')"></button>`).join('')}</div>`);
      const done = (v) => { p.remove(); removeEventListener('pointerdown', off, true); ok(v); }, off = (e) => { if (!p.contains(e.target)) { e.stopPropagation(); done(''); } };
      p.addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (b) done(b.dataset.p); }); setTimeout(() => addEventListener('pointerdown', off, true)); this.el.append(p); p.firstChild.focus();
    });
  }
}
/** Show a Game on a Board, including last move and check. */
export function show(board, game, extra = {}) {
  const h = game.history.at(-1), pos = game.position(), k = game.inCheck() ? pos.indexOf(game.turn === 'w' ? 'K' : 'k') : -1;
  board.set(pos, { last: h ? [h.from, h.to] : [], rook: !!h?.castle, check: k, ...extra });
}
/** Render an earlier point in the game. */
export function showAt(board, game, ply, extra = {}) {
  if (ply >= game.ply) return show(board, game, extra);
  const h = game.history[ply - 1]; board.set(fenPos(game.fens[ply]), { last: h ? [h.from, h.to] : [], rook: !!h?.castle, check: -1, ...extra });
}
export const fenPos = (fen) => { const a = new Array(64).fill(''); fen.split(' ')[0].split('/').forEach((r, i) => { let f = 0; for (const c of r) if (/\d/.test(c)) f += +c; else a[(7 - i) * 8 + f++] = c; }); return a; };
export const parseMarks = (s, c = 'mark') => Object.fromEntries((s || '').split(' ').filter(Boolean).map((n) => [sqIndex(n), c]));
export const parseArrows = (s) => (s || '').split(' ').filter(Boolean).map((a) => ({ from: sqIndex(a.slice(0, 2)), to: sqIndex(a.slice(2, 4)) }));
