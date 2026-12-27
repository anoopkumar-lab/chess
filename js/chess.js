// Rules layer over the engine module: FEN, SAN, PGN, move lists and results.
// The same WebAssembly file runs here (rules only) and in the worker (search).
export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export const VARIANTS = { standard: 0, chess960: 0, koth: 1, threecheck: 2 };
const LETTERS = 'PNBRQKpnbrqk';
export const sqName = (s) => 'abcdefgh'[s & 7] + ((s >> 3) + 1);
export const sqIndex = (n) => 'abcdefgh'.indexOf(n[0]) + (n.charCodeAt(1) - 49) * 8;

export async function loadEngine(bytes, ttBits = 0, hooks = {}) {
  const env = { abort() { throw new Error('engine fault'); }, now: () => performance.now(), onDepth() {}, ...hooks };
  const { instance } = await WebAssembly.instantiate(bytes, { env, index: env });
  instance.exports.init(ttBits);
  return new Core(instance.exports);
}

/** Thin stateful wrapper around one engine instance. */
export class Core {
  constructor(x) { this.x = x; this.memory = x.memory; }
  get boardArr() { return new Uint8Array(this.memory.buffer, this.x.boardPtr(), 64); }
  legal() { const n = this.x.genLegal(); return Array.from(new Int32Array(this.memory.buffer, this.x.movesPtr(), n)); }
  pv() { return Array.from(new Int32Array(this.memory.buffer, this.x.pvPtr(), this.x.pvLen())); }

  /** Load a FEN. Accepts X-FEN and Shredder castling letters, plus "+a+b" checks given in three-check. */
  load(fen, variant = 'standard') {
    const x = this.x, parts = fen.trim().split(/\s+/);
    const rows = parts[0].split('/');
    if (rows.length !== 8) throw new Error('A position needs 8 ranks.');
    const at = new Array(64).fill('');
    rows.forEach((row, i) => {
      let f = 0;
      for (const c of row) {
        if (/[1-8]/.test(c)) f += +c;
        else { if (LETTERS.indexOf(c) < 0 || f > 7) throw new Error('Unknown piece in position.'); at[(7 - i) * 8 + f++] = c; }
      }
      if (f !== 8) throw new Error('Each rank needs 8 squares.');
    });
    if (at.filter((c) => c === 'K').length !== 1 || at.filter((c) => c === 'k').length !== 1) throw new Error('Each side needs exactly one king.');
    if (at.some((c, s) => (c === 'P' || c === 'p') && (s < 8 || s > 55))) throw new Error('Pawns cannot stand on the first or last rank.');
    x.clearBoard();
    at.forEach((c, s) => { if (c) x.setPiece(s, LETTERS.indexOf(c)); });
    for (const c of parts[2] || '-') {
      if (c === '-') continue;
      const white = c === c.toUpperCase(), base = white ? 0 : 56, u = c.toUpperCase();
      const king = at.indexOf(white ? 'K' : 'k'), rook = white ? 'R' : 'r';
      if (king >> 3 !== base >> 3) continue;
      let sq = -1;
      if (u === 'K') { for (let s = base + 7; s > king; s--) if (at[s] === rook) { sq = s; break; } }
      else if (u === 'Q') { for (let s = base; s < king; s++) if (at[s] === rook) { sq = s; break; } }
      else { const f = u.charCodeAt(0) - 65; if (f >= 0 && f < 8 && at[base + f] === rook) sq = base + f; }
      if (sq >= 0) x.setCastle((white ? 0 : 2) + (sq > king ? 0 : 1), sq);
    }
    const checks = (parts.find((p) => /^\+\d\+\d$/.test(p)) || '+0+0').match(/\d/g).map(Number);
    const ep = parts[3] && /^[a-h][36]$/.test(parts[3]) ? sqIndex(parts[3]) : -1;
    x.setState(parts[1] === 'b' ? 1 : 0, ep, +(parts[4] || 0) || 0, VARIANTS[variant] ?? 0, checks[0], checks[1]);
    this.startFull = +(parts[5] || 1) || 1;
    // The side that just moved must not be in check.
  }

  /** Castling destination shown to players: the king's landing square. */
  static view(m) {
    const from = m & 63, raw = (m >> 6) & 63, fl = m >> 12;
    const castle = fl === 2 ? 'k' : fl === 3 ? 'q' : '';
    const to = castle ? (from & 56) + (castle === 'k' ? 6 : 2) : raw;
    return { m, from, to, rook: castle ? raw : -1, castle, capture: !!(fl & 4), ep: fl === 5, promo: fl & 8 ? 'nbrq'[fl & 3] : '' };
  }
  static uci(m) { const v = Core.view(m); return sqName(v.from) + sqName(v.to) + v.promo; }
}

/** A game: start position, moves played, and everything the interface asks about it. */
export class Game {
  constructor(core, { variant = 'standard', fen = START_FEN } = {}) {
    this.core = core; this.variant = variant; this.startFen = fen;
    this.history = []; // {m, san, uci, fen, check}
    this.sync();
    this.fens = [this.fen()];
  }
  /** Rebuild the shared core so it holds this game's position (several games may share one core). */
  sync() {
    this.core.load(this.startFen, this.variant);
    for (const h of this.history) this.core.x.make(h.m);
    this.core.owner = this;
  }
  use() { if (this.core.owner !== this) this.sync(); return this.core; }
  get turn() { return this.use().x.side() ? 'b' : 'w'; }
  get ply() { return this.history.length; }
  pieceAt(s) { const p = this.use().boardArr[s]; return p === 12 ? null : { color: p < 6 ? 'w' : 'b', type: 'pnbrqk'[p % 6] }; }
  position() { return Array.from(this.use().boardArr, (p) => (p === 12 ? '' : LETTERS[p])); }
  legal() { return this.use().legal().map(Core.view); }
  inCheck() { return !!this.use().x.inCheck(); }

  fen() {
    const c = this.use(), b = c.boardArr;
    let s = '';
    for (let r = 7; r >= 0; r--) {
      let e = 0;
      for (let f = 0; f < 8; f++) { const p = b[r * 8 + f]; if (p === 12) e++; else { if (e) s += e; e = 0; s += LETTERS[p]; } }
      if (e) s += e; if (r) s += '/';
    }
    const cr = c.x.castleRights(), ep = c.x.epSquare(), black = c.x.side();
    let rights = '';
    const first = (this.startFen.split(' ')[2] || '-');
    if (this.variant === 'chess960') {
      // Keep the rook files explicit so any start position survives a round trip.
      const files = this._files ||= this.rookFiles();
      if (cr & 1) rights += files[0]; if (cr & 2) rights += files[1];
      if (cr & 4) rights += files[2]; if (cr & 8) rights += files[3];
    } else rights = (cr & 1 ? 'K' : '') + (cr & 2 ? 'Q' : '') + (cr & 4 ? 'k' : '') + (cr & 8 ? 'q' : '');
    const startBlack = this.startFen.split(' ')[1] === 'b' ? 1 : 0;
    const full = (+(this.startFen.split(' ')[5] || 1) || 1) + ((this.history.length + startBlack) >> 1);
    let out = `${s} ${black ? 'b' : 'w'} ${rights || '-'} ${ep >= 0 ? sqName(ep) : '-'} ${c.x.halfmove()} ${full}`;
    if (this.variant === 'threecheck') out += ` +${c.x.checksBy(0)}+${c.x.checksBy(1)}`;
    return out;
  }
  rookFiles() {
    const rows = this.startFen.split(' ')[0].split('/');
    const expand = (r) => r.replace(/\d/g, (d) => ' '.repeat(+d));
    const w = expand(rows[7]), b = expand(rows[0]), F = 'ABCDEFGH';
    const kw = w.indexOf('K'), kb = b.indexOf('k');
    return [F[w.lastIndexOf('R')], F[w.slice(0, Math.max(kw, 0)).indexOf('R')] || '', (F[b.lastIndexOf('r')] || '').toLowerCase(), (F[b.slice(0, Math.max(kb, 0)).indexOf('r')] || '').toLowerCase()];
  }

  /** Find a legal move from squares, UCI text or SAN. */
  find(q, to, promo) {
    const list = this.legal();
    if (typeof q === 'number') {
      const c = list.filter((v) => v.from === q && (v.to === to || v.rook === to) && (!v.promo || v.promo === (promo || 'q')));
      // In Chess960 a king step and castling can share a square: the plain king move wins unless the rook was chosen.
      return c.find((v) => v.rook === to) || c.find((v) => !v.castle) || c[0] || null;
    }
    const clean = q.replace(/[+#!?]+$/g, '').replace(/0/g, 'O');
    const uci = /^([a-h][1-8])([a-h][1-8])([nbrq])?$/.exec(q);
    if (uci) return this.find(sqIndex(uci[1]), sqIndex(uci[2]), uci[3]);
    return list.find((v) => this.san(v, list, true).replace(/[+#]$/, '') === clean) || null;
  }
  san(v, list = this.legal(), bare = false) {
    const c = this.use();
    let s;
    if (v.castle) s = v.castle === 'k' ? 'O-O' : 'O-O-O';
    else {
      const p = this.pieceAt(v.from).type;
      if (p === 'p') s = (v.capture ? sqName(v.from)[0] + 'x' : '') + sqName(v.to) + (v.promo ? '=' + v.promo.toUpperCase() : '');
      else {
        const rivals = list.filter((o) => !o.castle && o.to === v.to && o.from !== v.from && this.pieceAt(o.from).type === p);
        let d = '';
        if (rivals.length) {
          if (!rivals.some((o) => (o.from & 7) === (v.from & 7))) d = sqName(v.from)[0];
          else if (!rivals.some((o) => o.from >> 3 === v.from >> 3)) d = sqName(v.from)[1];
          else d = sqName(v.from);
        }
        s = p.toUpperCase() + d + (v.capture ? 'x' : '') + sqName(v.to);
      }
    }
    if (bare) return s;
    c.x.make(v.m);
    if (c.x.inCheck()) s += c.x.genLegal() === 0 ? '#' : '+';
    c.x.unmake(v.m);
    return s;
  }
  move(q, to, promo) {
    const v = typeof q === 'object' && q ? q : this.find(q, to, promo);
    if (!v) return null;
    const san = this.san(v), piece = this.pieceAt(v.from), taken = v.ep ? { color: piece.color === 'w' ? 'b' : 'w', type: 'p' } : v.capture ? this.pieceAt(v.to) : null;
    this.core.x.make(v.m);
    const h = { ...v, san, uci: Core.uci(v.m), piece, taken, check: this.inCheck() };
    this.history.push(h);
    this.fens.push(this.fen());
    return h;
  }
  undo() {
    if (!this.history.length) return null;
    this.use(); const h = this.history.pop(); this.fens.pop();
    this.core.x.unmake(h.m);
    return h;
  }
  /** {over, winner:'w'|'b'|null, reason} */
  status() {
    const c = this.use(), x = c.x, turn = this.turn, other = turn === 'w' ? 'b' : 'w';
    if (x.variantLost()) return { over: true, winner: other, reason: this.variant === 'koth' ? 'king reached the centre' : 'three checks' };
    if (!x.genLegal()) return x.inCheck() ? { over: true, winner: other, reason: 'checkmate' } : { over: true, winner: null, reason: 'stalemate' };
    if (x.insufficient()) return { over: true, winner: null, reason: 'not enough material' };
    if (x.repetitions() >= 2) return { over: true, winner: null, reason: 'threefold repetition' };
    if (x.halfmove() >= 100) return { over: true, winner: null, reason: 'fifty-move rule' };
    return { over: false, winner: null, reason: '' };
  }
  /** Can this side still deliver mate? Used when the opponent's clock runs out. */
  canWin(color) {
    if (this.variant !== 'standard' && this.variant !== 'chess960') return true;
    const mine = this.position().filter((p) => p && (p === p.toUpperCase()) === (color === 'w')).map((p) => p.toLowerCase()).filter((p) => p !== 'k');
    return !(mine.length === 0 || (mine.length === 1 && (mine[0] === 'n' || mine[0] === 'b')));
  }
  pgn(tags = {}) {
    const names = { standard: '', chess960: 'Chess960', koth: 'King of the Hill', threecheck: 'Three-check' };
    const t = { Event: 'Casual game', Site: 'Chess Rivals', Date: '????.??.??', Round: '-', White: 'White', Black: 'Black', Result: '*', ...tags };
    if (names[this.variant]) t.Variant = names[this.variant];
    if (this.startFen !== START_FEN) { t.SetUp = '1'; t.FEN = this.startFen; }
    const [, side, , , , full] = this.startFen.split(' ');
    let n = +full || 1, black = side === 'b', out = [];
    this.history.forEach((h, i) => { if (!black) out.push(n + '.'); else if (!i) out.push(n + '...'); out.push(h.san); if (black) n++; black = !black; });
    out.push(t.Result);
    const text = out.join(' ').replace(/(.{1,78})(\s|$)/g, '$1\n').trim();
    return Object.entries(t).map(([k, v]) => `[${k} "${String(v).replace(/["\\]/g, '')}"]`).join('\n') + '\n\n' + text + '\n';
  }
  static fromPgn(core, text) {
    const tags = {};
    for (const m of text.matchAll(/^\s*\[(\w+)\s+"([^"]*)"\]/gm)) tags[m[1]] = m[2];
    let body = text.replace(/^\s*\[[^\]]*\]\s*$/gm, '').replace(/\{[^}]*\}/g, ' ').replace(/;.*$/gm, ' ');
    while (/\([^()]*\)/.test(body)) body = body.replace(/\([^()]*\)/g, ' ');
    const v = (tags.Variant || '').toLowerCase();
    const variant = /960|fischer/.test(v) ? 'chess960' : /hill/.test(v) ? 'koth' : /three|3/.test(v) ? 'threecheck' : 'standard';
    const g = new Game(core, { variant, fen: tags.FEN || START_FEN });
    for (const tok of body.replace(/\d+\.(\.\.)?/g, ' ').replace(/\$\d+/g, ' ').split(/\s+/)) {
      if (!tok || /^(1-0|0-1|1\/2-1\/2|\*|\.+)$/.test(tok)) continue;
      if (!g.move(tok)) throw new Error(`Move ${g.ply + 1} ("${tok}") is not legal here.`);
    }
    g.tags = tags;
    return g;
  }
}

/** Chess960 start position by number (0..959, Scharnagl numbering; 518 is the classic setup). */
export function chess960Fen(n = Math.floor(Math.random() * 960)) {
  const r = new Array(8).fill('');
  const free = () => r.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
  r[(n % 4) * 2 + 1] = 'b'; n = n >> 2;
  r[(n % 4) * 2] = 'b'; n = n >> 2;
  r[free()[n % 6]] = 'q'; n = Math.floor(n / 6);
  const [a, b] = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]][n];
  const f = free(); r[f[a]] = 'n'; r[f[b]] = 'n';
  const g = free(); r[g[0]] = 'r'; r[g[1]] = 'k'; r[g[2]] = 'r';
  const s = r.join(''), F = 'ABCDEFGH', ca = F[s.lastIndexOf('r')] + F[s.indexOf('r')];
  return `${s}/pppppppp/8/8/8/8/PPPPPPPP/${s.toUpperCase()} w ${ca}${ca.toLowerCase()} - 0 1`;
}
