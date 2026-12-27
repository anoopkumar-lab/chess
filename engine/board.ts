// Board state, move generation and rules. Squares: a1 = 0 ... h8 = 63.
// Pieces: colour * 6 + type (P N B R Q K = 0..5); 12 means empty.
// Moves: from | to << 6 | flag << 12. Castling is stored as "king takes rook".
import { ROOK_MAGIC, BISHOP_MAGIC } from "./magics";
import { MG, EG } from "./weights";

export const EMPTY: i32 = 12;
export const F_QUIET: i32 = 0, F_DOUBLE: i32 = 1, F_OO: i32 = 2, F_OOO: i32 = 3, F_CAP: i32 = 4, F_EP: i32 = 5, F_PROMO: i32 = 8;
export const V_STANDARD: i32 = 0, V_KOTH: i32 = 1, V_THREECHECK: i32 = 2;
export const CENTRE: u64 = 0x0000001818000000;

export const bb = new StaticArray<u64>(12);
export const occ = new StaticArray<u64>(2);
export const board = new StaticArray<u8>(64);
export const checksGiven = new StaticArray<i32>(2);
const rookSq = new StaticArray<i32>(4); // WK, WQ, BK, BQ castling rook squares
const castleMask = new StaticArray<i32>(64);

export let stm: i32 = 0;
export let castling: i32 = 0;
export let epSq: i32 = -1;
export let rule50: i32 = 0;
export let variant: i32 = 0;
export let hash: u64 = 0;
export let pawnKey: u64 = 0;
export let gamePly: i32 = 0;
export let mgScore: i32 = 0, egScore: i32 = 0, phase: i32 = 0; // white minus black

const MAXGAME = 2048;
const uCap = new StaticArray<i32>(MAXGAME);
const uCastle = new StaticArray<i32>(MAXGAME);
const uEp = new StaticArray<i32>(MAXGAME);
const u50 = new StaticArray<i32>(MAXGAME);
export const uHash = new StaticArray<u64>(MAXGAME);
const uCheck = new StaticArray<i32>(MAXGAME);

const zPiece = new StaticArray<u64>(12 * 64);
const zCastle = new StaticArray<u64>(16);
const zEp = new StaticArray<u64>(8);
const zChecks = new StaticArray<u64>(8);
let zSide: u64 = 0;

export const knightAtt = new StaticArray<u64>(64);
export const kingAtt = new StaticArray<u64>(64);
export const pawnAtt = new StaticArray<u64>(128);
export const between = new StaticArray<u64>(4096);
const rMask = new StaticArray<u64>(64), bMask = new StaticArray<u64>(64);
const rOff = new StaticArray<i32>(64), bOff = new StaticArray<i32>(64);
const rShift = new StaticArray<i32>(64), bShift = new StaticArray<i32>(64);
const sliders = new StaticArray<u64>(107648);
const PHASE: StaticArray<i32> = [0, 1, 1, 2, 4, 0];

// @ts-ignore: decorator
@inline export function bit(s: i32): u64 { return (<u64>1) << s; }
// @ts-ignore: decorator
@inline export function lsb(b: u64): i32 { return <i32>ctz(b); }
// @ts-ignore: decorator
@inline export function pop(b: u64): i32 { return <i32>popcnt(b); }
// @ts-ignore: decorator
@inline export function mFrom(m: i32): i32 { return m & 63; }
// @ts-ignore: decorator
@inline export function mTo(m: i32): i32 { return (m >> 6) & 63; }
// @ts-ignore: decorator
@inline export function mFlag(m: i32): i32 { return m >> 12; }
// @ts-ignore: decorator
@inline export function isCapture(m: i32): bool { return ((m >> 12) & 4) != 0; }
// @ts-ignore: decorator
@inline export function isPromo(m: i32): bool { return ((m >> 12) & 8) != 0; }

// @ts-ignore: decorator
@inline export function rookAttacks(s: i32, o: u64): u64 {
  return unchecked(sliders[unchecked(rOff[s]) + <i32>(((o & unchecked(rMask[s])) * unchecked(ROOK_MAGIC[s])) >> unchecked(rShift[s]))]);
}
// @ts-ignore: decorator
@inline export function bishopAttacks(s: i32, o: u64): u64 {
  return unchecked(sliders[unchecked(bOff[s]) + <i32>(((o & unchecked(bMask[s])) * unchecked(BISHOP_MAGIC[s])) >> unchecked(bShift[s]))]);
}

function slide(sq: i32, o: u64, rook: bool, mask: bool): u64 {
  let a: u64 = 0;
  for (let d = 0; d < 4; d++) {
    const df = rook ? (d == 0 ? 1 : d == 1 ? -1 : 0) : ((d & 1) ? 1 : -1);
    const dr = rook ? (d == 2 ? 1 : d == 3 ? -1 : 0) : ((d & 2) ? 1 : -1);
    let f = (sq & 7) + df, r = (sq >> 3) + dr;
    while (f >= 0 && f < 8 && r >= 0 && r < 8) {
      if (mask && (f + df < 0 || f + df > 7 || r + dr < 0 || r + dr > 7)) break;
      const b = bit(r * 8 + f);
      a |= b;
      if (o & b) break;
      f += df; r += dr;
    }
  }
  return a;
}

let seed: u64 = 0x2545F4914F6CDD1D;
function rnd(): u64 { seed ^= seed >> 12; seed ^= seed << 25; seed ^= seed >> 27; return seed * 2685821657736338717; }

function step(sq: i32, df: i32, dr: i32): u64 {
  const f = (sq & 7) + df, r = (sq >> 3) + dr;
  return f >= 0 && f < 8 && r >= 0 && r < 8 ? bit(r * 8 + f) : 0;
}

export function initTables(): void {
  let off = 0;
  for (let s = 0; s < 64; s++) {
    for (let kind = 0; kind < 2; kind++) {
      const rook = kind == 0;
      const m = slide(s, 0, rook, true), n = pop(m);
      const magic = rook ? ROOK_MAGIC[s] : BISHOP_MAGIC[s];
      if (rook) { rMask[s] = m; rOff[s] = off; rShift[s] = 64 - n; } else { bMask[s] = m; bOff[s] = off; bShift[s] = 64 - n; }
      let b: u64 = 0;
      do { sliders[off + <i32>((b * magic) >> (64 - n))] = slide(s, b, rook, false); b = (b - m) & m; } while (b);
      off += 1 << n;
    }
    knightAtt[s] = step(s, 1, 2) | step(s, 2, 1) | step(s, 2, -1) | step(s, 1, -2) | step(s, -1, -2) | step(s, -2, -1) | step(s, -2, 1) | step(s, -1, 2);
    kingAtt[s] = step(s, 1, 0) | step(s, 1, 1) | step(s, 0, 1) | step(s, -1, 1) | step(s, -1, 0) | step(s, -1, -1) | step(s, 0, -1) | step(s, 1, -1);
    pawnAtt[s] = step(s, 1, 1) | step(s, -1, 1);
    pawnAtt[64 + s] = step(s, 1, -1) | step(s, -1, -1);
  }
  for (let a = 0; a < 64; a++) for (let b = 0; b < 64; b++) {
    if (a == b) continue;
    const A = bit(a), B = bit(b);
    if (slide(a, 0, true, false) & B) between[a * 64 + b] = slide(a, B, true, false) & slide(b, A, true, false);
    else if (slide(a, 0, false, false) & B) between[a * 64 + b] = slide(a, B, false, false) & slide(b, A, false, false);
  }
  for (let i = 0; i < 768; i++) zPiece[i] = rnd();
  for (let i = 0; i < 16; i++) zCastle[i] = rnd();
  for (let i = 0; i < 8; i++) { zEp[i] = rnd(); zChecks[i] = (i & 3) == 0 ? 0 : rnd(); }
  zSide = rnd();
}

function put(p: i32, s: i32): void {
  const c = <i32>(p >= 6), t = p - c * 6;
  unchecked(bb[p] |= bit(s)); unchecked(occ[c] |= bit(s)); unchecked(board[s] = <u8>p);
  const z = unchecked(zPiece[p * 64 + s]);
  hash ^= z;
  if (t == 0) pawnKey ^= z;
  const i = t * 64 + (c ? s ^ 56 : s);
  if (c) { mgScore -= unchecked(MG[i]); egScore -= unchecked(EG[i]); } else { mgScore += unchecked(MG[i]); egScore += unchecked(EG[i]); }
  phase += unchecked(PHASE[t]);
}
function take(p: i32, s: i32): void {
  const c = <i32>(p >= 6), t = p - c * 6;
  unchecked(bb[p] &= ~bit(s)); unchecked(occ[c] &= ~bit(s)); unchecked(board[s] = <u8>EMPTY);
  const z = unchecked(zPiece[p * 64 + s]);
  hash ^= z;
  if (t == 0) pawnKey ^= z;
  const i = t * 64 + (c ? s ^ 56 : s);
  if (c) { mgScore += unchecked(MG[i]); egScore += unchecked(EG[i]); } else { mgScore -= unchecked(MG[i]); egScore -= unchecked(EG[i]); }
  phase -= unchecked(PHASE[t]);
}

// ---- position setup, called from JavaScript ----
export function clearBoard(): void {
  for (let i = 0; i < 12; i++) bb[i] = 0;
  occ[0] = 0; occ[1] = 0;
  for (let i = 0; i < 64; i++) { board[i] = <u8>EMPTY; castleMask[i] = 15; }
  hash = 0; pawnKey = 0; mgScore = 0; egScore = 0; phase = 0; gamePly = 0;
  stm = 0; castling = 0; epSq = -1; rule50 = 0; variant = 0;
  checksGiven[0] = 0; checksGiven[1] = 0;
}
export function setPiece(s: i32, p: i32): void { put(p, s); }
export function setCastle(i: i32, sq: i32): void {
  castling |= 1 << i; rookSq[i] = sq;
  castleMask[sq] &= ~(1 << i);
  const k = kingSq(i >> 1);
  castleMask[k] &= ~(3 << ((i >> 1) * 2));
}
export function setState(side: i32, ep: i32, r50: i32, v: i32, cw: i32, cb: i32): void {
  stm = side; rule50 = r50; variant = v;
  checksGiven[0] = cw; checksGiven[1] = cb;
  epSq = ep >= 0 && (pawnAtt[(side ^ 1) * 64 + ep] & bb[side * 6]) ? ep : -1;
  if (stm) hash ^= zSide;
  hash ^= zCastle[castling];
  if (epSq >= 0) hash ^= zEp[epSq & 7];
  hash ^= zChecks[cw & 3] ^ zChecks[4 + (cb & 3)];
  uHash[0] = hash;
}

// @ts-ignore: decorator
@inline export function kingSq(c: i32): i32 { return lsb(unchecked(bb[c * 6 + 5])); }

export function attackersTo(s: i32, o: u64): u64 {
  return (unchecked(pawnAtt[64 + s]) & unchecked(bb[0])) | (unchecked(pawnAtt[s]) & unchecked(bb[6]))
    | (unchecked(knightAtt[s]) & (unchecked(bb[1]) | unchecked(bb[7])))
    | (unchecked(kingAtt[s]) & (unchecked(bb[5]) | unchecked(bb[11])))
    | (bishopAttacks(s, o) & (unchecked(bb[2]) | unchecked(bb[8]) | unchecked(bb[4]) | unchecked(bb[10])))
    | (rookAttacks(s, o) & (unchecked(bb[3]) | unchecked(bb[9]) | unchecked(bb[4]) | unchecked(bb[10])));
}
export function attackedBy(s: i32, by: i32, o: u64): bool {
  const k = by * 6;
  if (unchecked(pawnAtt[(by ^ 1) * 64 + s]) & unchecked(bb[k])) return true;
  if (unchecked(knightAtt[s]) & unchecked(bb[k + 1])) return true;
  if (unchecked(kingAtt[s]) & unchecked(bb[k + 5])) return true;
  if (bishopAttacks(s, o) & (unchecked(bb[k + 2]) | unchecked(bb[k + 4]))) return true;
  return (rookAttacks(s, o) & (unchecked(bb[k + 3]) | unchecked(bb[k + 4]))) != 0;
}
export function inCheck(): bool { return attackedBy(kingSq(stm), stm ^ 1, unchecked(occ[0]) | unchecked(occ[1])); }

/** Make a pseudo-legal move. Returns false (and restores) if it leaves the king in check. */
export function make(m: i32): bool {
  const f = m & 63, t = (m >> 6) & 63, fl = m >> 12, us = stm, g = gamePly;
  unchecked(uCastle[g] = castling); unchecked(uEp[g] = epSq); unchecked(u50[g] = rule50); unchecked(uHash[g] = hash);
  unchecked(uCheck[g] = checksGiven[us]);
  const p = <i32>unchecked(board[f]);
  let cap = EMPTY;
  if (epSq >= 0) { hash ^= unchecked(zEp[epSq & 7]); epSq = -1; }
  rule50++;
  if (fl == F_OO || fl == F_OOO) {
    const base = us * 56, rook = us * 6 + 3;
    take(p, f); take(rook, t);
    put(p, base + (fl == F_OO ? 6 : 2)); put(rook, base + (fl == F_OO ? 5 : 3));
  } else {
    if (fl == F_EP) { cap = (us ^ 1) * 6; take(cap, us ? t + 8 : t - 8); }
    else if (fl & 4) { cap = <i32>unchecked(board[t]); take(cap, t); }
    take(p, f);
    put(fl & 8 ? us * 6 + 1 + (fl & 3) : p, t);
    if ((fl & 4) || p == us * 6) rule50 = 0;
    if (fl == F_DOUBLE) {
      const e = (f + t) >> 1;
      if (unchecked(pawnAtt[us * 64 + e]) & unchecked(bb[(us ^ 1) * 6])) { epSq = e; hash ^= unchecked(zEp[e & 7]); }
    }
  }
  const nc = castling & unchecked(castleMask[f]) & unchecked(castleMask[t]);
  if (nc != castling) { hash ^= unchecked(zCastle[castling]) ^ unchecked(zCastle[nc]); castling = nc; }
  unchecked(uCap[g] = cap);
  stm = us ^ 1; hash ^= zSide; gamePly = g + 1;
  const o = unchecked(occ[0]) | unchecked(occ[1]);
  if (attackedBy(kingSq(us), us ^ 1, o)) { unmake(m); return false; }
  if (variant == V_THREECHECK && attackedBy(kingSq(us ^ 1), us, o)) {
    const c = unchecked(checksGiven[us]);
    if (c < 3) { hash ^= unchecked(zChecks[us * 4 + c]) ^ unchecked(zChecks[us * 4 + c + 1]); unchecked(checksGiven[us] = c + 1); }
  }
  unchecked(uHash[gamePly] = hash);
  return true;
}
export function unmake(m: i32): void {
  const g = --gamePly;
  stm ^= 1;
  const us = stm, f = m & 63, t = (m >> 6) & 63, fl = m >> 12;
  if (fl == F_OO || fl == F_OOO) {
    const base = us * 56, rook = us * 6 + 3, king = us * 6 + 5;
    take(king, base + (fl == F_OO ? 6 : 2)); take(rook, base + (fl == F_OO ? 5 : 3));
    put(king, f); put(rook, t);
  } else {
    const p = <i32>unchecked(board[t]);
    take(p, t);
    put(fl & 8 ? us * 6 : p, f);
    const cap = unchecked(uCap[g]);
    if (cap != EMPTY) put(cap, fl == F_EP ? (us ? t + 8 : t - 8) : t);
  }
  castling = unchecked(uCastle[g]); epSq = unchecked(uEp[g]); rule50 = unchecked(u50[g]); hash = unchecked(uHash[g]);
  unchecked(checksGiven[us] = uCheck[g]);
}
export function makeNull(): void {
  const g = gamePly;
  unchecked(uCastle[g] = castling); unchecked(uEp[g] = epSq); unchecked(u50[g] = rule50); unchecked(uHash[g] = hash);
  if (epSq >= 0) { hash ^= unchecked(zEp[epSq & 7]); epSq = -1; }
  stm ^= 1; hash ^= zSide; rule50++; gamePly = g + 1;
  unchecked(uHash[gamePly] = hash);
}
export function unmakeNull(): void {
  const g = --gamePly;
  stm ^= 1; epSq = unchecked(uEp[g]); rule50 = unchecked(u50[g]); hash = unchecked(uHash[g]);
}

/** How many earlier positions (since the last irreversible move) equal this one. */
export function repetitions(): i32 {
  let n = 0;
  const end = gamePly - rule50 > 0 ? gamePly - rule50 : 0;
  for (let i = gamePly - 4; i >= end; i -= 2) if (unchecked(uHash[i]) == hash) n++;
  return n;
}
export function insufficient(): bool {
  if (variant != V_STANDARD) return false;
  if (bb[0] | bb[6] | bb[3] | bb[9] | bb[4] | bb[10]) return false;
  const knights = bb[1] | bb[7], bishops = bb[2] | bb[8];
  if (pop(knights | bishops) <= 1) return true;
  const dark: u64 = 0xAA55AA55AA55AA55;
  return knights == 0 && ((bishops & dark) == 0 || (bishops & ~dark) == 0);
}

// ---- move generation ----
export const moves = new StaticArray<i32>(160 * 256);
let mp: i32 = 0;
// @ts-ignore: decorator
@inline function add(f: i32, t: i32, fl: i32): void { unchecked(moves[mp++] = f | (t << 6) | (fl << 12)); }
function addPromo(f: i32, t: i32, fl: i32): void { add(f, t, fl | 11); add(f, t, fl | 8); add(f, t, fl | 10); add(f, t, fl | 9); }
// @ts-ignore: decorator
@inline function spread(f: i32, a: u64, them: u64): void {
  let c = a & them, q = a & ~them;
  while (c) { add(f, lsb(c), F_CAP); c &= c - 1; }
  while (q) { add(f, lsb(q), F_QUIET); q &= q - 1; }
}

/** Generate pseudo-legal moves into slot `ply`; returns how many. */
export function generate(ply: i32, tactical: bool): i32 {
  const start = ply * 256;
  mp = start;
  const us = stm, k = us * 6, own = unchecked(occ[us]), them = unchecked(occ[us ^ 1]), all = own | them;
  const target = tactical ? them : ~own;
  const up = us ? -8 : 8;
  let b = unchecked(bb[k]);
  while (b) {
    const f = lsb(b); b &= b - 1;
    const r = us ? 7 - (f >> 3) : f >> 3;
    let c = unchecked(pawnAtt[us * 64 + f]) & them;
    while (c) { const t = lsb(c); c &= c - 1; if (r == 6) addPromo(f, t, F_CAP); else add(f, t, F_CAP); }
    const t = f + up;
    if (!(all & bit(t))) {
      if (r == 6) addPromo(f, t, 0);
      else if (!tactical) { add(f, t, F_QUIET); if (r == 1 && !(all & bit(t + up))) add(f, t + up, F_DOUBLE); }
    }
    if (epSq >= 0 && (unchecked(pawnAtt[us * 64 + f]) & bit(epSq))) add(f, epSq, F_EP);
  }
  b = unchecked(bb[k + 1]);
  while (b) { const f = lsb(b); b &= b - 1; spread(f, unchecked(knightAtt[f]) & target, them); }
  b = unchecked(bb[k + 2]) | unchecked(bb[k + 4]);
  while (b) { const f = lsb(b); b &= b - 1; spread(f, bishopAttacks(f, all) & target, them); }
  b = unchecked(bb[k + 3]) | unchecked(bb[k + 4]);
  while (b) { const f = lsb(b); b &= b - 1; spread(f, rookAttacks(f, all) & target, them); }
  const ks = kingSq(us);
  spread(ks, unchecked(kingAtt[ks]) & target, them);
  if (!tactical && (castling & (3 << (us * 2)))) {
    for (let i = 0; i < 2; i++) {
      if (!(castling & (1 << (us * 2 + i)))) continue;
      const rs = unchecked(rookSq[us * 2 + i]), kt = us * 56 + (i ? 2 : 6), rt = us * 56 + (i ? 3 : 5);
      const free = all ^ bit(ks) ^ bit(rs);
      const kp = unchecked(between[ks * 64 + kt]) | bit(kt);
      const rp = unchecked(between[rs * 64 + rt]) | bit(rt);
      if (free & (kp | rp)) continue;
      let path = kp | bit(ks), ok = true;
      while (path) { const s = lsb(path); path &= path - 1; if (attackedBy(s, us ^ 1, all ^ bit(ks))) { ok = false; break; } }
      if (ok) add(ks, rs, i ? F_OOO : F_OO);
    }
  }
  return mp - start;
}

/** True if the side to move has already lost through a variant rule. */
// @ts-ignore: decorator
@inline export function variantLost(): bool {
  if (variant == V_STANDARD) return false;
  if (variant == V_KOTH) return (unchecked(bb[(stm ^ 1) * 6 + 5]) & CENTRE) != 0;
  return unchecked(checksGiven[stm ^ 1]) >= 3;
}

/** Compact legal moves into slot 0 and return the count. */
export function genLegal(): i32 {
  if (variantLost()) return 0;
  const n = generate(0, false);
  let j = 0;
  for (let i = 0; i < n; i++) { const m = moves[i]; if (make(m)) { unmake(m); moves[j++] = m; } }
  return j;
}
export function perft(d: i32, ply: i32): u64 {
  const n = generate(ply, false), s = ply * 256;
  let t: u64 = 0;
  for (let i = 0; i < n; i++) { const m = moves[s + i]; if (make(m)) { t += d <= 1 ? 1 : perft(d - 1, ply + 1); unmake(m); } }
  return t;
}
