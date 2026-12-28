// Paints boards and pieces into canvases. Some phone browsers (Samsung Internet, Chrome's automatic dark theme) recolour
// CSS colours and SVG when their dark mode is on, which turned the board nearly black. They leave canvas pictures alone.
import { pieceUrl, PIECE_SETS } from './pieces.js';
export const BOARD_COLORS = {
  green: ['#ecefd6', '#6e9a55'], walnut: ['#efdcbc', '#a9764c'], fjord: ['#dfe9f0', '#5c86a8'], dusk: ['#ebe1ee', '#8a6a9e'], teal: ['#dcedea', '#4b918b'], rose: ['#f6e4e1', '#b8717a'],
  sand: ['#f5e9cf', '#c9a36b'], moss: ['#e6e4c4', '#8a8a4c'], coral: ['#f8e5d2', '#cf7a57'], slate: ['#d5d8dd', '#737b88'], night: ['#b4bfd6', '#566a96'], contrast: ['#ffffff', '#6f6f6f'],
};
const FILL = {
  last: 'rgba(255,226,60,.55)', sel: 'rgba(255,214,40,.78)', pre: 'rgba(214,84,96,.6)', mark: 'rgba(242,169,59,.72)', right: 'rgba(38,150,214,.7)', wrong: 'rgba(226,74,56,.72)',
  'gr-brilliant': 'rgba(40,186,190,.7)', 'gr-best': 'rgba(60,176,110,.62)', 'gr-good': 'rgba(130,176,90,.6)', 'gr-book': 'rgba(178,140,100,.7)', 'gr-inaccuracy': 'rgba(240,196,60,.75)', 'gr-mistake': 'rgba(240,140,50,.78)', 'gr-miss': 'rgba(240,140,50,.78)', 'gr-blunder': 'rgba(222,62,48,.75)',
};
const IMG = new Map(), PNG = new Map(), IDS = [...'kqrbnp'].flatMap((t) => ['w' + t, 'b' + t]);
/** Decode every piece once, before the first screen is drawn. */
export const loadPieces = () => Promise.all(Object.keys(PIECE_SETS).flatMap((set) => IDS.map(async (id) => { const i = new Image(160, 160); i.src = pieceUrl(id, set); try { await i.decode(); IMG.set(set + id, i); } catch { /* the SVG is used instead */ } })));
const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export function drawPiece(c, id, set, size) { if (c.width !== size) c.width = c.height = size; const x = c.getContext('2d'), i = IMG.get(set + id); x.clearRect(0, 0, size, size); if (i) x.drawImage(i, 0, 0, size, size); }
/** A picture of one piece for buttons and lists. */
export function pieceImg(id, set) { const k = set + id; if (!PNG.has(k)) { if (!IMG.has(k)) return pieceUrl(id, set); const c = canvas(144); drawPiece(c, id, set, 144); PNG.set(k, c.toDataURL()); } return PNG.get(k); }
/** Squares, highlights and coordinates. cls: {square: 'last check …'}; o: {board, flip, coords} */
export function drawBoard(x, S, cls, o) {
  const [light, dark] = BOARD_COLORS[o.board] || BOARD_COLORS.green, e = (i) => Math.round((i * S) / 8);
  x.fillStyle = light; x.fillRect(0, 0, S, S); x.fillStyle = dark; for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) if ((r + f) & 1) x.fillRect(e(f), e(r), e(f + 1) - e(f), e(r + 1) - e(r));
  for (const [s, c] of Object.entries(cls)) {
    const f = o.flip ? 7 - (s & 7) : s & 7, r = o.flip ? s >> 3 : 7 - (s >> 3), X = e(f), Y = e(r), W = e(f + 1) - X, H = e(r + 1) - Y, cx = X + W / 2, cy = Y + H / 2;
    let fill = null; for (const n of c.trim().split(/\s+/)) if (FILL[n]) fill = FILL[n];
    if (fill) { x.fillStyle = fill; x.fillRect(X, Y, W, H); }
    if (/\bcheck\b/.test(c)) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, W * 0.707); g.addColorStop(0.15, '#ff3b28'); g.addColorStop(0.55, 'rgba(255,59,40,.5)'); g.addColorStop(0.75, 'rgba(255,59,40,0)'); x.fillStyle = g; x.fillRect(X, Y, W, H); }
    if (/\bdot\b/.test(c)) { x.fillStyle = 'rgba(27,16,36,.38)'; x.beginPath(); x.arc(cx, cy, W * 0.15, 0, 7); x.fill(); }
    if (/\btake\b/.test(c)) { x.strokeStyle = 'rgba(27,16,36,.4)'; x.lineWidth = S / 90; x.beginPath(); x.arc(cx, cy, W * 0.46 - S / 180, 0, 7); x.stroke(); }
  }
  if (!o.coords) return; const px = S / 38, pad = S / 130; x.font = `650 ${px}px Text, sans-serif`;
  const deep = '#' + [1, 3, 5].map((i) => Math.round(parseInt(dark.slice(i, i + 2), 16) * 0.8).toString(16).padStart(2, '0')).join(''), ink = (on) => (x.fillStyle = on ? light : deep);
  for (let i = 0; i < 8; i++) {
    x.textAlign = 'right'; x.textBaseline = 'alphabetic'; ink(!(i % 2)); x.fillText('abcdefgh'[o.flip ? 7 - i : i], e(i + 1) - pad, S - pad * 1.3);
    x.textAlign = 'left'; x.textBaseline = 'top'; ink(i % 2); x.fillText(o.flip ? i + 1 : 8 - i, pad, e(i) + pad);
  }
}
const pics = new Map(), keep = (k, make) => { if (!pics.has(k)) { if (pics.size > 60) pics.delete(pics.keys().next().value); pics.set(k, make()); } return pics.get(k); };
/** A small finished board as an image address. pos: 64 letters */
export const boardPic = (pos, board, set, flip, last) => keep([pos.join('.'), board, set, flip, last].join('|'), () => {
  const c = canvas(320), x = c.getContext('2d'); drawBoard(x, 320, Object.fromEntries((last || []).map((s) => [s, 'last'])), { board, flip });
  pos.forEach((p, s) => { const i = p && IMG.get(set + (p < 'a' ? 'w' : 'b') + p.toLowerCase()); if (i) x.drawImage(i, (flip ? 7 - (s & 7) : s & 7) * 40, (flip ? s >> 3 : 7 - (s >> 3)) * 40, 40, 40); }); return c.toDataURL();
});
/** Samples for Settings: a strip of squares, or two pieces on their squares. */
export const strip = (board) => keep('s' + board, () => { const c = canvas(270, 120), x = c.getContext('2d'), [l, d] = BOARD_COLORS[board]; for (let i = 0; i < 10; i++) { x.fillStyle = ((i % 5) + (i / 5 | 0)) % 2 === 0 ? l : d; x.fillRect((i % 5) * 60, (i / 5 | 0) * 60, 60, 60); } return c.toDataURL(); });
export const pair = (board, set) => keep('p' + board + set, () => { const c = canvas(240, 120), x = c.getContext('2d'), [l, d] = BOARD_COLORS[board] || BOARD_COLORS.green; x.fillStyle = d; x.fillRect(0, 0, 120, 120); x.fillStyle = l; x.fillRect(120, 0, 120, 120); ['wn', 'bq'].forEach((id, i) => { const m = IMG.get(set + id); if (m) x.drawImage(m, i * 120, 0, 120, 120); }); return c.toDataURL(); });
/** True when the browser is recolouring this page although we asked it not to. */
export function forcedDark() { const p = document.createElement('div'); p.style.cssText = 'display:none;color-scheme:light;background-color:canvas'; document.documentElement.append(p); const c = getComputedStyle(p).backgroundColor; p.remove(); return /^rgb/.test(c) && c !== 'rgb(255, 255, 255)'; }
