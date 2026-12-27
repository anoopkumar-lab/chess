// Tapered hand-crafted evaluation. Every term is a row in weights.ts, so tools/tune.mjs can
// refit all of them from self-play results.
import * as W from "./weights";
import { MG, EG } from "./weights";
import * as B from "./board";
import { bb, occ, bit, lsb, pop, knightAtt, kingAtt, pawnAtt, rookAttacks, bishopAttacks } from "./board";

/** Feature counts (white minus black), filled only when tracing for the tuner. */
export const trace = new StaticArray<i32>(W.W_COUNT);
let tracing: bool = false;

// Playing-style dials used by the bots (percent) and a deterministic misjudgement term.
let styleAttack: i32 = 100, styleMobility: i32 = 100, noise: i32 = 0, noiseSeed: u64 = 1;
export function setStyle(attack: i32, mobility: i32, noiseAmp: i32, seed: i32): void {
  styleAttack = attack; styleMobility = mobility; noise = noiseAmp; noiseSeed = <u64>seed * 0x9E3779B97F4A7C15 | 1;
}

const FILE_A: u64 = 0x0101010101010101;
const PH = 8192;
const phKey = new StaticArray<u64>(PH), phMg = new StaticArray<i32>(PH), phEg = new StaticArray<i32>(PH), phPassed = new StaticArray<u64>(PH);
const passedMask = new StaticArray<u64>(128), adjFiles = new StaticArray<u64>(8), forward = new StaticArray<u64>(128);

export function initEval(): void {
  for (let f = 0; f < 8; f++) adjFiles[f] = (f > 0 ? FILE_A << (f - 1) : 0) | (f < 7 ? FILE_A << (f + 1) : 0);
  for (let s = 0; s < 64; s++) {
    const f = s & 7, r = s >> 3;
    let up: u64 = 0, down: u64 = 0;
    for (let i = r + 1; i < 8; i++) up |= (<u64>0xFF) << (i * 8);
    for (let i = 0; i < r; i++) down |= (<u64>0xFF) << (i * 8);
    const col = FILE_A << f;
    passedMask[s] = up & (col | adjFiles[f]); passedMask[64 + s] = down & (col | adjFiles[f]);
    forward[s] = up & col; forward[64 + s] = down & col;
  }
  for (let i = 0; i < PH; i++) phKey[i] = ~(<u64>0);
}

let mg: i32 = 0, eg: i32 = 0;
// @ts-ignore: decorator
@inline function t(i: i32, sign: i32, n: i32): void {
  mg += unchecked(MG[i]) * n * sign; eg += unchecked(EG[i]) * n * sign;
  if (tracing) trace[i] += sign * n;
}
// @ts-ignore: decorator
@inline function pawnAttacks(c: i32, p: u64): u64 {
  return c ? ((p >> 9) & ~(FILE_A << 7)) | ((p >> 7) & ~FILE_A) : ((p << 7) & ~(FILE_A << 7)) | ((p << 9) & ~FILE_A);
}
// @ts-ignore: decorator
@inline function dist(a: i32, b: i32): i32 {
  const f = abs((a & 7) - (b & 7)), r = abs((a >> 3) - (b >> 3)); return f > r ? f : r;
}

let passedAll: u64 = 0;
function pawns(): void {
  passedAll = 0;
  for (let c = 0; c < 2; c++) {
    const sg = c ? -1 : 1, own = unchecked(bb[c * 6]), opp = unchecked(bb[(c ^ 1) * 6]);
    const ownAtt = pawnAttacks(c, own), oppAtt = pawnAttacks(c ^ 1, opp);
    let b = own;
    while (b) {
      const s = lsb(b); b &= b - 1;
      const f = s & 7, r = c ? 7 - (s >> 3) : s >> 3;
      const phalanx = (((bit(s) & ~FILE_A) >> 1) | ((bit(s) & ~(FILE_A << 7)) << 1)) & own;
      if ((opp & unchecked(passedMask[c * 64 + s])) == 0 && (own & unchecked(forward[c * 64 + s])) == 0) passedAll |= bit(s);
      if (own & unchecked(forward[c * 64 + s])) t(W.W_DOUBLED, sg, 1);
      if ((ownAtt & bit(s)) || phalanx) t(W.W_CONNECTED + r, sg, 1);
      else if ((own & unchecked(adjFiles[f])) == 0) t(W.W_ISOLATED, sg, 1);
      else {
        const front = c ? s - 8 : s + 8;
        if ((oppAtt & bit(front)) && (own & unchecked(adjFiles[f]) & ~unchecked(passedMask[c * 64 + s]) ) == 0) t(W.W_BACKWARD, sg, 1);
      }
    }
  }
}

const att = new StaticArray<u64>(2), attMinor = new StaticArray<u64>(2), attRook = new StaticArray<u64>(2), attPawn = new StaticArray<u64>(2);
const units = new StaticArray<i32>(2);

function pieces(c: i32, all: u64): void {
  const sg = c ? -1 : 1, k = c * 6, e = c ^ 1;
  const ownP = unchecked(bb[k]), oppP = unchecked(bb[e * 6]);
  const safe = ~unchecked(attPawn[e]) & ~(unchecked(occ[c]) & (ownP | unchecked(bb[k + 5])));
  const ek = B.kingSq(e), ring = unchecked(kingAtt[ek]) | bit(ek);
  const outRanks: u64 = c ? 0x000000FFFFFF0000 : 0x0000FFFFFF000000;
  const mobW = tracing ? 100 : styleMobility;
  const kn = unchecked(knightAtt[ek]), kb = bishopAttacks(ek, all), kr = rookAttacks(ek, all);
  let u = 0, a: u64 = 0, minor: u64 = 0, rk: u64 = 0, attackers = 0;
  let mobMg = 0, mobEg = 0;

  let b = unchecked(bb[k + 1]);
  while (b) {
    const s = lsb(b); b &= b - 1;
    const x = unchecked(knightAtt[s]); a |= x; minor |= x;
    const i = W.W_MOB_N + pop(x & safe);
    mobMg += unchecked(MG[i]); mobEg += unchecked(EG[i]); if (tracing) trace[i] += sg;
    if (x & ring) { u += 2 * pop(x & ring); attackers++; }
    if (x & kn & safe) u += 3;
    if ((bit(s) & outRanks) && (unchecked(attPawn[c]) & bit(s)) && (oppP & unchecked(passedMask[c * 64 + s]) & unchecked(adjFiles[s & 7])) == 0) t(W.W_OUTPOST_N, sg, 1);
  }
  b = unchecked(bb[k + 2]);
  if (b & (b - 1)) t(W.W_BISHOP_PAIR, sg, 1);
  while (b) {
    const s = lsb(b); b &= b - 1;
    const x = bishopAttacks(s, all ^ unchecked(bb[k + 4])); a |= x; minor |= x;
    const i = W.W_MOB_B + pop(x & safe);
    mobMg += unchecked(MG[i]); mobEg += unchecked(EG[i]); if (tracing) trace[i] += sg;
    if (x & ring) { u += 2 * pop(x & ring); attackers++; }
    if (x & kb & safe) u += 2;
    const col: u64 = (((s >> 3) + s) & 1) ? 0x55AA55AA55AA55AA : 0xAA55AA55AA55AA55;
    t(W.W_BAD_BISHOP, sg, pop(ownP & col));
    if ((bit(s) & outRanks) && (unchecked(attPawn[c]) & bit(s)) && (oppP & unchecked(passedMask[c * 64 + s]) & unchecked(adjFiles[s & 7])) == 0) t(W.W_OUTPOST_B, sg, 1);
  }
  b = unchecked(bb[k + 3]);
  while (b) {
    const s = lsb(b); b &= b - 1;
    const x = rookAttacks(s, all ^ unchecked(bb[k + 3]) ^ unchecked(bb[k + 4])); a |= x; rk |= x;
    const i = W.W_MOB_R + pop(x & safe);
    mobMg += unchecked(MG[i]); mobEg += unchecked(EG[i]); if (tracing) trace[i] += sg;
    if (x & ring) { u += 3 * pop(x & ring); attackers++; }
    if (x & kr & safe) u += 4;
    const col = FILE_A << (s & 7);
    if (!(ownP & col)) t(oppP & col ? W.W_ROOK_SEMI : W.W_ROOK_OPEN, sg, 1);
  }
  b = unchecked(bb[k + 4]);
  while (b) {
    const s = lsb(b); b &= b - 1;
    const x = bishopAttacks(s, all) | rookAttacks(s, all); a |= x;
    const i = W.W_MOB_Q + pop(x & safe);
    mobMg += unchecked(MG[i]); mobEg += unchecked(EG[i]); if (tracing) trace[i] += sg;
    if (x & ring) { u += 4 * pop(x & ring); attackers++; }
    if (x & (kb | kr) & safe & ~ring) u += 4;
  }
  mg += sg * mobMg * mobW / 100; eg += sg * mobEg * mobW / 100;
  unchecked(attMinor[c] = minor); unchecked(attRook[c] = rk);
  unchecked(att[c] = a | unchecked(attPawn[c]) | unchecked(kingAtt[B.kingSq(c)]));
  if (attackers < 2) u = u / 2;
  if (!unchecked(bb[k + 4])) u = u * 5 / 8;
  unchecked(units[c] = u > 49 ? 49 : u);
}

function threatsAndKing(c: i32, all: u64): void {
  const sg = c ? -1 : 1, e = c ^ 1, ek = e * 6;
  const minors = unchecked(bb[ek + 1]) | unchecked(bb[ek + 2]), rooks = unchecked(bb[ek + 3]), queens = unchecked(bb[ek + 4]);
  const pa = unchecked(attPawn[c]);
  t(W.W_T_PAWN_MINOR, sg, pop(pa & minors)); t(W.W_T_PAWN_ROOK, sg, pop(pa & rooks)); t(W.W_T_PAWN_QUEEN, sg, pop(pa & queens));
  t(W.W_T_MINOR_ROOK, sg, pop(unchecked(attMinor[c]) & rooks)); t(W.W_T_MINOR_QUEEN, sg, pop(unchecked(attMinor[c]) & queens));
  t(W.W_T_ROOK_QUEEN, sg, pop(unchecked(attRook[c]) & queens));
  t(W.W_HANGING, sg, pop(unchecked(occ[e]) & unchecked(att[c]) & ~unchecked(att[e])));

  // Attack on the enemy king.
  const i = W.W_KATT + unchecked(units[c]);
  const w = tracing ? 100 : styleAttack;
  mg += sg * unchecked(MG[i]) * w / 100; eg += sg * unchecked(EG[i]) * w / 100;
  if (tracing) trace[i] += sg;

  // Own king's shelter.
  const ks = B.kingSq(c), own = unchecked(bb[c * 6]), opp = unchecked(bb[ek]);
  const kf = ks & 7, lo = kf == 0 ? 0 : kf == 7 ? 5 : kf - 1;
  for (let f = lo; f < lo + 3; f++) {
    const col = FILE_A << f;
    const front = own & unchecked(passedMask[c * 64 + ks]) & col;
    if (!(own & col)) t(opp & col ? W.W_KING_SEMI : W.W_KING_OPEN, sg, 1);
    let d = 0;
    if (front) { const s = c ? 63 - <i32>clz(front) : lsb(front); d = abs((s >> 3) - (ks >> 3)); if (d > 3) d = 3; }
    t(W.W_SHIELD + d, sg, 1);
  }
  // Passed pawns.
  let b = passedAll & own;
  while (b) {
    const s = lsb(b); b &= b - 1;
    const r = c ? 7 - (s >> 3) : s >> 3, front = c ? s - 8 : s + 8;
    t(W.W_PASSED + r, sg, 1);
    if ((unchecked(forward[c * 64 + s]) & (all | (unchecked(att[e]) & ~unchecked(att[c])))) == 0) t(W.W_PASSED_FREE + r, sg, 1);
    if (unchecked(attPawn[c]) & bit(s)) t(W.W_PASSED_SUPPORT, sg, 1);
    if (r >= 3) { t(W.W_PASSED_KDIST_OWN, sg, dist(ks, front)); t(W.W_PASSED_KDIST_OPP, sg, dist(B.kingSq(e), front)); }
  }
}

/** Endgame scale out of 64 for the side that is ahead. */
function scale(strong: i32): i32 {
  const k = strong * 6, w = (strong ^ 1) * 6;
  const pw = unchecked(bb[k]);
  const minors = pop(unchecked(bb[k + 1]) | unchecked(bb[k + 2])), heavy = pop(unchecked(bb[k + 3])) * 2 + pop(unchecked(bb[k + 4])) * 4;
  const wm = pop(unchecked(bb[w + 1]) | unchecked(bb[w + 2])) + pop(unchecked(bb[w + 3])) * 2 + pop(unchecked(bb[w + 4])) * 4;
  if (!pw) {
    if (heavy == 0 && minors <= 1) return 0;
    if (heavy == 0 && minors == 2 && !unchecked(bb[k + 2])) return 0; // two knights
    if (minors + heavy - wm <= 1) return 10;
  }
  const b1 = unchecked(bb[k + 2]), b2 = unchecked(bb[w + 2]);
  if (pop(b1) == 1 && pop(b2) == 1) {
    const dark: u64 = 0xAA55AA55AA55AA55;
    if (((b1 & dark) != 0) != ((b2 & dark) != 0)) return heavy == 0 && minors == 1 && wm == 1 ? 24 + 4 * pop(pw) : 52;
  }
  const n = pop(pw); return n >= 5 ? 64 : 48 + n * 3 + (heavy ? 1 : 0);
}

export function evaluate(): i32 {
  mg = B.mgScore; eg = B.egScore;
  const all = unchecked(occ[0]) | unchecked(occ[1]);
  const pi = <i32>(B.pawnKey & (PH - 1));
  if (!tracing && unchecked(phKey[pi]) == B.pawnKey) {
    mg += unchecked(phMg[pi]); eg += unchecked(phEg[pi]); passedAll = unchecked(phPassed[pi]);
  } else {
    const m0 = mg, e0 = eg;
    pawns();
    unchecked(phKey[pi] = B.pawnKey); unchecked(phMg[pi] = mg - m0); unchecked(phEg[pi] = eg - e0); unchecked(phPassed[pi] = passedAll);
  }
  unchecked(attPawn[0] = pawnAttacks(0, bb[0])); unchecked(attPawn[1] = pawnAttacks(1, bb[6]));
  pieces(0, all); pieces(1, all);
  threatsAndKing(0, all); threatsAndKing(1, all);
  t(W.W_TEMPO, B.stm ? -1 : 1, 1);

  if (B.variant == B.V_KOTH) {
    for (let c = 0; c < 2; c++) {
      const k = B.kingSq(c), f = k & 7, r = k >> 3;
      const df = f < 3 ? 3 - f : f > 4 ? f - 4 : 0, dr = r < 3 ? 3 - r : r > 4 ? r - 4 : 0;
      const d = df > dr ? df : dr, v = d == 1 ? 260 : d == 2 ? 110 : d == 3 ? 30 : 0;
      if (c) { mg -= v; eg -= v * 3 / 2; } else { mg += v; eg += v * 3 / 2; }
    }
  } else if (B.variant == B.V_THREECHECK) {
    const cw = B.checksGiven[0], cb = B.checksGiven[1];
    const v = (cw == 2 ? 420 : cw * 140) - (cb == 2 ? 420 : cb * 140);
    mg += v; eg += v;
    mg += (unchecked(MG[W.W_KATT + units[0]]) - unchecked(MG[W.W_KATT + units[1]]));
  }
  const ph = B.phase > 24 ? 24 : B.phase;
  let e2 = eg;
  if (!tracing && B.variant == B.V_STANDARD) {
    const strong = eg > 0 ? 0 : 1;
    e2 = eg * scale(strong) / 64;
    // Drive a bare king to the edge.
    const weak = strong ^ 1;
    if (!unchecked(bb[weak * 6]) && pop(unchecked(occ[weak])) == 1 && e2 != 0) {
      const wk = B.kingSq(weak), f = wk & 7, r = wk >> 3;
      const edge = (f < 4 ? 3 - f : f - 4) + (r < 4 ? 3 - r : r - 4);
      let v = edge * 12 + (14 - 2 * dist(wk, B.kingSq(strong))) * 5;
      const kk = strong * 6;
      if (!(unchecked(bb[kk]) | unchecked(bb[kk + 3]) | unchecked(bb[kk + 4])) && pop(unchecked(bb[kk + 1])) == 1 && pop(unchecked(bb[kk + 2])) == 1) {
        const dark = (bb[kk + 2] & 0xAA55AA55AA55AA55) != 0; // bishop on dark squares: a1/h8 corners
        const a = dark ? dist(wk, 0) : dist(wk, 7), b = dark ? dist(wk, 63) : dist(wk, 56);
        v += (7 - (a < b ? a : b)) * 30;
      }
      e2 += strong ? -v : v;
    }
  }
  let sc = (mg * ph + e2 * (24 - ph)) / 24;
  if (noise) {
    let h = (B.hash ^ noiseSeed) * 0xD6E8FEB86659FD93; h ^= h >> 32; h *= 0xD6E8FEB86659FD93; h ^= h >> 32;
    // Sum of three uniforms: roughly bell shaped in [-noise, noise].
    sc += (<i32>(h & 1023) + <i32>((h >> 10) & 1023) + <i32>((h >> 20) & 1023) - 1535) * noise / 1535;
  }
  return B.stm ? -sc : sc;
}

/** Fill `trace` for the current position; returns the game phase (0..24). */
export function traceEval(): i32 {
  for (let i = 0; i < W.W_COUNT; i++) trace[i] = 0;
  tracing = true;
  for (let s = 0; s < 64; s++) {
    const p = <i32>B.board[s];
    if (p == B.EMPTY) continue;
    if (p < 6) trace[p * 64 + s] += 1; else trace[(p - 6) * 64 + (s ^ 56)] -= 1;
  }
  evaluate();
  tracing = false;
  return B.phase > 24 ? 24 : B.phase;
}
