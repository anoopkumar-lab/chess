// Principal variation search with iterative deepening.
import * as B from "./board";
import { bb, occ, moves, bit, lsb, rookAttacks, bishopAttacks } from "./board";
import { evaluate } from "./eval";

// Host hooks: a clock, and a report after every finished depth.
@external("env", "now") declare function now(): f64;
@external("env", "onDepth") declare function onDepth(depth: i32, score: i32, nodes: f64): void;

const INF: i32 = 32000, MATE: i32 = 31000, MATE_IN: i32 = 30000, MAXPLY: i32 = 120, NONE: i32 = -32001;

// Transposition table: 16 bytes per entry. key(8) move(4: 16 bits move, 8 depth, 8 bound|age) score(2) eval(2)
let tt: usize = 0, ttMask: u64 = 0, age: i32 = 0;
export function initTT(bits: i32): void { ttMask = ((<u64>1) << bits) - 1; tt = heap.alloc((<usize>16) << bits); clearTT(); }
export function clearTT(): void { memory.fill(tt, 0, <usize>((ttMask + 1) * 16)); clearHistory(); }

const hist = new StaticArray<i32>(2 * 4096);
const capHist = new StaticArray<i32>(12 * 64 * 6);
const cont = new StaticArray<i16>(768 * 768);
const counter = new StaticArray<i32>(768);
const killers = new StaticArray<i32>(2 * (MAXPLY + 8));
const scores = new StaticArray<i32>(160 * 256);
const evals = new StaticArray<i32>(MAXPLY + 8);
const played = new StaticArray<i32>(MAXPLY + 8); // piece*64+to of the move made at ply, or -1
const pvLen = new StaticArray<i32>(MAXPLY + 8);
const pvTab = new StaticArray<i32>((MAXPLY + 8) * (MAXPLY + 8));
export const pvOut = new StaticArray<i32>(MAXPLY + 8);
export let pvOutLen: i32 = 0;
const lmr = new StaticArray<i32>(64 * 64);
export const VAL: StaticArray<i32> = [100, 320, 335, 500, 975, 20000, 100, 320, 335, 500, 975, 20000, 0];

export let nodes: i64 = 0;
let stopAt: f64 = 0, nodeLimit: i64 = 0, stopped: bool = false, canStop: bool = false;
let excludedRoot = new StaticArray<i32>(256), nExcluded: i32 = 0, rootBest: i32 = 0, singular: i32 = 0;

export function initSearch(): void {
  for (let d = 1; d < 64; d++) for (let m = 1; m < 64; m++) lmr[d * 64 + m] = <i32>(0.6 + Math.log(<f64>d) * Math.log(<f64>m) / 2.1);
}
function clearHistory(): void {
  for (let i = 0; i < hist.length; i++) hist[i] = 0;
  for (let i = 0; i < capHist.length; i++) capHist[i] = 0;
  for (let i = 0; i < cont.length; i++) cont[i] = 0;
  for (let i = 0; i < counter.length; i++) counter[i] = 0;
}

function poll(): void {
  if (!canStop) return;
  if (nodeLimit > 0 && nodes >= nodeLimit) stopped = true;
  else if ((nodes & 1023) == 0 && now() >= stopAt) stopped = true;
}

/** Static exchange evaluation: does the capture sequence on the target win at least `th`? */
export function see(m: i32, th: i32): bool {
  const f = B.mFrom(m), t = B.mTo(m), fl = B.mFlag(m);
  if (fl == B.F_OO || fl == B.F_OOO) return th <= 0;
  let victim = fl == B.F_EP ? 0 : <i32>unchecked(B.board[t]);
  let gain = unchecked(VAL[victim]) - th;
  let next = <i32>unchecked(B.board[f]);
  if (fl & 8) { next = 1 + (fl & 3); gain += unchecked(VAL[next]) - 100; }
  if (gain < 0) return false;
  gain -= unchecked(VAL[next]);
  if (gain >= 0) return true;
  let o = (unchecked(occ[0]) | unchecked(occ[1])) & ~bit(f) | bit(t);
  if (fl == B.F_EP) o &= ~bit(B.stm ? t + 8 : t - 8);
  const diag = unchecked(bb[2]) | unchecked(bb[8]) | unchecked(bb[4]) | unchecked(bb[10]);
  const line = unchecked(bb[3]) | unchecked(bb[9]) | unchecked(bb[4]) | unchecked(bb[10]);
  let att = B.attackersTo(t, o) & o, side = B.stm ^ 1;
  while (true) {
    const mine = att & unchecked(occ[side]);
    if (!mine) break;
    let p = 0; const k = side * 6;
    let sub: u64 = 0;
    for (; p < 6; p++) { sub = mine & unchecked(bb[k + p]); if (sub) break; }
    o ^= sub & (~sub + 1);
    if (p == 0 || p == 2 || p == 4) att |= bishopAttacks(t, o) & diag;
    if (p == 3 || p == 4) att |= rookAttacks(t, o) & line;
    att &= o;
    side ^= 1;
    gain = -gain - 1 - unchecked(VAL[p]);
    if (gain >= 0) {
      if (p == 5 && (att & unchecked(occ[side]))) side ^= 1; // king cannot recapture into check
      break;
    }
  }
  return side != B.stm;
}

function scoreMoves(ply: i32, n: i32, ttMove: i32, quiets: bool): void {
  const s = ply * 256, us = B.stm;
  const k1 = unchecked(killers[ply * 2]), k2 = unchecked(killers[ply * 2 + 1]);
  const prev = ply > 0 ? unchecked(played[ply - 1]) : -1, prev2 = ply > 1 ? unchecked(played[ply - 2]) : -1;
  const cm = prev >= 0 ? unchecked(counter[prev]) : 0;
  for (let i = s; i < s + n; i++) {
    const m = unchecked(moves[i]);
    let v = 0;
    if (m == ttMove) v = 100000000;
    else if (B.isCapture(m) || B.isPromo(m)) {
      const vic = B.mFlag(m) == B.F_EP ? 0 : <i32>unchecked(B.board[B.mTo(m)]);
      const p = <i32>unchecked(B.board[B.mFrom(m)]);
      const vt = vic == B.EMPTY ? 0 : vic % 6;
      v = unchecked(VAL[vic]) * 16 - unchecked(VAL[p % 6]) / 100 + unchecked(capHist[(p * 64 + B.mTo(m)) * 6 + vt]) / 16;
      if (B.isPromo(m)) v += (B.mFlag(m) & 3) == 3 ? 15000 : -40000;
      v += quiets && !see(m, -20) ? -20000000 : 20000000;
    } else if (m == k1) v = 19000000;
    else if (m == k2) v = 18000000;
    else if (m == cm) v = 17000000;
    else {
      const pt = <i32>unchecked(B.board[B.mFrom(m)]) * 64 + B.mTo(m);
      v = unchecked(hist[us * 4096 + (m & 4095)]);
      if (prev >= 0) v += <i32>unchecked(cont[prev * 768 + pt]);
      if (prev2 >= 0) v += <i32>unchecked(cont[prev2 * 768 + pt]) / 2;
    }
    unchecked(scores[i] = v);
  }
}
// @ts-ignore: decorator
@inline function pick(i: i32, end: i32): i32 {
  let best = i, bv = unchecked(scores[i]);
  for (let j = i + 1; j < end; j++) if (unchecked(scores[j]) > bv) { bv = unchecked(scores[j]); best = j; }
  const m = unchecked(moves[best]);
  if (best != i) { unchecked(moves[best] = moves[i]); unchecked(scores[best] = scores[i]); unchecked(moves[i] = m); unchecked(scores[i] = bv); }
  return m;
}
// @ts-ignore: decorator
@inline function grav(v: i32, bonus: i32, max: i32): i32 { return v + bonus - v * abs(bonus) / max; }

/** Does a (non-castling) move check the enemy king, directly or by uncovering a line? */
function givesCheck(m: i32): bool {
  const f = B.mFrom(m), t = B.mTo(m), us = B.stm, k = us * 6, ek = B.kingSq(us ^ 1);
  const p = <i32>unchecked(B.board[f]) - k;
  const o = (unchecked(occ[0]) | unchecked(occ[1])) & ~bit(f) | bit(t);
  if (p == 0) { if (unchecked(B.pawnAtt[us * 64 + t]) & bit(ek)) return true; }
  else if (p == 1) { if (unchecked(B.knightAtt[t]) & bit(ek)) return true; }
  const diag = unchecked(bb[k + 2]) | unchecked(bb[k + 4]), line = unchecked(bb[k + 3]) | unchecked(bb[k + 4]);
  const dd = p == 2 || p == 4 ? diag & ~bit(f) | bit(t) : diag, ll = p == 3 || p == 4 ? line & ~bit(f) | bit(t) : line;
  return (bishopAttacks(ek, o) & dd) != 0 || (rookAttacks(ek, o) & ll) != 0;
}

function qsearch(alpha: i32, beta: i32, ply: i32): i32 {
  nodes++; poll();
  if (stopped) return 0;
  if (B.variantLost()) return -MATE + ply;
  if (B.rule50 >= 100 || B.insufficient()) return 0;
  if (ply >= MAXPLY) return evaluate();
  const e = tt + <usize>((B.hash & ttMask) << 4);
  let ttMove = 0;
  if (load<u64>(e) == B.hash) {
    const d = load<u32>(e, 8), bound = (d >> 24) & 3; ttMove = d & 0xFFFF;
    let s = <i32>load<i16>(e, 12); if (s > MATE_IN) s -= ply; else if (s < -MATE_IN) s += ply;
    if (beta - alpha == 1 && (bound == 3 || (bound == 1 && s >= beta) || (bound == 2 && s <= alpha))) return s;
  }
  const chk = B.inCheck();
  let best = -MATE + ply, stand = NONE;
  if (!chk) {
    stand = evaluate(); best = stand;
    if (best >= beta) return best;
    if (best > alpha) alpha = best;
  }
  const n = B.generate(ply, !chk);
  scoreMoves(ply, n, ttMove, false);
  const s = ply * 256;
  let legal = 0;
  for (let i = s; i < s + n; i++) {
    const m = pick(i, s + n);
    if (!chk) {
      if (B.isPromo(m) && (B.mFlag(m) & 3) != 3) continue;
      const gain = unchecked(VAL[B.mFlag(m) == B.F_EP ? 0 : <i32>unchecked(B.board[B.mTo(m)])]);
      if (!B.isPromo(m) && stand + gain + 190 <= alpha) continue;
      if (!see(m, 0)) continue;
    }
    if (!B.make(m)) continue;
    legal++;
    unchecked(played[ply] = -1);
    const v = -qsearch(-beta, -alpha, ply + 1);
    B.unmake(m);
    if (stopped) return 0;
    if (v > best) { best = v; if (v > alpha) { alpha = v; if (v >= beta) break; } }
  }
  if (chk && !legal) return -MATE + ply;
  return best;
}

function search(alpha: i32, beta: i32, depth: i32, ply: i32, cut: bool, excl: i32): i32 {
  const pv = beta - alpha > 1, root = ply == 0;
  unchecked(pvLen[ply] = 0);
  if (depth <= 0) return qsearch(alpha, beta, ply);
  nodes++; poll();
  if (stopped) return 0;
  if (!root) {
    if (B.variantLost()) return -MATE + ply;
    if (B.insufficient() || B.repetitions() > 0) return 0;
    if (B.rule50 >= 100) {
      if (!B.inCheck()) return 0;
      const k = B.generate(ply, false); let any = false;
      for (let i = ply * 256; i < ply * 256 + k; i++) { const m = unchecked(moves[i]); if (B.make(m)) { B.unmake(m); any = true; break; } }
      return any ? 0 : -MATE + ply;
    }
    if (ply >= MAXPLY) return evaluate();
    if (alpha < -MATE + ply) alpha = -MATE + ply;
    if (beta > MATE - ply - 1) beta = MATE - ply - 1;
    if (alpha >= beta) return alpha;
  }
  const chk = B.inCheck(), key = B.hash;
  if (chk) depth++;

  const e = tt + <usize>((key & ttMask) << 4);
  let ttMove = 0, ttScore = NONE, ttDepth = -1, ttBound = 0, stat = NONE;
  if (excl == 0 && load<u64>(e) == key) {
    const d = load<u32>(e, 8);
    ttMove = d & 0xFFFF; ttDepth = (d >> 16) & 255; ttBound = (d >> 24) & 3;
    ttScore = <i32>load<i16>(e, 12); stat = <i32>load<i16>(e, 14);
    if (ttScore > MATE_IN) ttScore -= ply; else if (ttScore < -MATE_IN) ttScore += ply;
    if (!pv && ttDepth >= depth && (ttBound == 3 || (ttBound == 1 && ttScore >= beta) || (ttBound == 2 && ttScore <= alpha))) return ttScore;
  }
  if (root && rootBest) ttMove = rootBest;
  if (chk) stat = NONE;
  else if (excl) stat = unchecked(evals[ply]);
  else if (stat == NONE) stat = evaluate();
  unchecked(evals[ply] = stat);
  const improving = !chk && ply >= 2 && stat > unchecked(evals[ply - 2]);
  let ev = stat;
  if (!chk && ttScore != NONE && (ttBound == 3 || (ttBound == 1 && ttScore > stat) || (ttBound == 2 && ttScore < stat))) ev = ttScore;

  if (!pv && !chk && excl == 0 && abs(beta) < MATE_IN) {
    // Far enough ahead that a shallow search will not change the verdict.
    if (depth <= 8 && ev - 75 * (depth - (improving ? 1 : 0)) >= beta) return ev;
    if (depth <= 2 && ev + 260 * depth + 80 < alpha) { const v = qsearch(alpha, beta, ply); if (v <= alpha) return v; }
    const k = B.stm * 6;
    if (depth >= 3 && ev >= beta && ply > 0 && unchecked(played[ply - 1]) != -2 && (unchecked(bb[k + 1]) | unchecked(bb[k + 2]) | unchecked(bb[k + 3]) | unchecked(bb[k + 4]))) {
      let r = 3 + depth / 4 + min((ev - beta) / 200, 3);
      unchecked(played[ply] = -2);
      B.makeNull();
      const v = -search(-beta, -beta + 1, depth - 1 - r, ply + 1, !cut, 0);
      B.unmakeNull();
      if (stopped) return 0;
      if (v >= beta) return v > MATE_IN ? beta : v;
    }
  }
  if (depth >= 5 && ttMove == 0 && excl == 0 && !root) depth--;

  const n = B.generate(ply, false), s = ply * 256;
  scoreMoves(ply, n, ttMove, true);
  let best = -INF, bestMove = 0, legal = 0, quietsTried = 0;
  const a0 = alpha, us = B.stm;
  const prev = ply > 0 ? unchecked(played[ply - 1]) : -1, prev2 = ply > 1 ? unchecked(played[ply - 2]) : -1;
  unchecked(killers[(ply + 1) * 2] = 0); unchecked(killers[(ply + 1) * 2 + 1] = 0);

  for (let i = s; i < s + n; i++) {
    const m = pick(i, s + n);
    if (m == excl) continue;
    if (root) { let skip = false; for (let j = 0; j < nExcluded; j++) if (excludedRoot[j] == m) { skip = true; break; } if (skip) continue; }
    const quiet = !B.isCapture(m) && !B.isPromo(m), sc = unchecked(scores[i]);
    if (!root && best > -MATE_IN) {
      const lr = max(depth - unchecked(lmr[min(depth, 63) * 64 + min(legal + 1, 63)]), 0);
      if (quiet && !chk) {
        const late = !pv && depth <= 8 && legal >= (3 + depth * depth) / (improving ? 1 : 2);
        const futile = lr <= 7 && stat + 110 + 95 * lr <= alpha;
        if ((late || futile) && !givesCheck(m)) continue;
        if (lr <= 7 && !see(m, -28 * lr * lr)) continue;
      } else if (depth <= 6 && !see(m, -95 * depth)) continue;
    }
    let ext = 0;
    if (!root && depth >= 7 && m == ttMove && excl == 0 && (ttBound & 1) && ttDepth >= depth - 3 && abs(ttScore) < MATE_IN && ply < 60) {
      const sb = ttScore - 2 * depth;
      const v = search(sb - 1, sb, (depth - 1) / 2, ply, cut, m);
      if (stopped) return 0;
      if (v < sb) ext = 1;
      else if (sb >= beta) return sb;
      // The verification search reused this ply's move list: rebuild it.
      B.generate(ply, false); scoreMoves(ply, n, ttMove, true); pick(i, s + n);
    }
    const pt = <i32>unchecked(B.board[B.mFrom(m)]) * 64 + B.mTo(m);
    if (!B.make(m)) continue;
    legal++;
    unchecked(played[ply] = pt);
    const nd = depth - 1 + ext;
    let v = 0;
    if (legal == 1) v = -search(-beta, -alpha, nd, ply + 1, pv ? false : !cut, 0);
    else {
      let r = 0;
      if (depth >= 3 && legal > (root ? 3 : 1) && (quiet || sc < 0)) {
        r = unchecked(lmr[min(depth, 63) * 64 + min(legal, 63)]);
        if (pv) r--;
        if (cut) r++;
        if (!improving) r++;
        if (sc >= 17000000) r--;
        else if (quiet) r -= sc / 9000;
        if (B.inCheck()) r--;
        r = max(0, min(r, nd - 1));
      }
      v = -search(-alpha - 1, -alpha, nd - r, ply + 1, true, 0);
      if (v > alpha && r > 0) v = -search(-alpha - 1, -alpha, nd, ply + 1, !cut, 0);
      if (v > alpha && v < beta) v = -search(-beta, -alpha, nd, ply + 1, false, 0);
    }
    B.unmake(m);
    if (stopped) return 0;
    if (v > best) {
      best = v;
      if (v > alpha) {
        alpha = v; bestMove = m;
        if (root) rootBest = m;
        const L = MAXPLY + 8, len = unchecked(pvLen[ply + 1]);
        unchecked(pvTab[ply * L] = m);
        for (let j = 0; j < len; j++) unchecked(pvTab[ply * L + j + 1] = pvTab[(ply + 1) * L + j]);
        unchecked(pvLen[ply] = len + 1);
        if (v >= beta) {
          const bonus = min(170 * depth, 1700);
          if (quiet) {
            if (unchecked(killers[ply * 2]) != m) { unchecked(killers[ply * 2 + 1] = killers[ply * 2]); unchecked(killers[ply * 2] = m); }
            if (prev >= 0) unchecked(counter[prev] = m);
          }
          // Reward the refutation and penalise what was tried before it.
          for (let j = s; j <= i; j++) {
            const q = unchecked(moves[j]), bo = q == m ? bonus : -bonus;
            const qp = <i32>unchecked(B.board[B.mFrom(q)]) * 64 + B.mTo(q);
            if (!B.isCapture(q) && !B.isPromo(q)) {
              if (!quiet) continue;
              const h = us * 4096 + (q & 4095);
              unchecked(hist[h] = grav(hist[h], bo, 16000));
              if (prev >= 0) { const c = prev * 768 + qp; unchecked(cont[c] = <i16>grav(<i32>cont[c], bo, 16000)); }
              if (prev2 >= 0) { const c = prev2 * 768 + qp; unchecked(cont[c] = <i16>grav(<i32>cont[c], bo, 16000)); }
            } else {
              const vic = B.mFlag(q) == B.F_EP ? 0 : <i32>unchecked(B.board[B.mTo(q)]);
              const c = qp * 6 + (vic == B.EMPTY ? 0 : vic % 6);
              unchecked(capHist[c] = grav(capHist[c], bo, 16000));
            }
          }
          break;
        }
      }
    }
  }
  if (!legal) return excl ? alpha : chk ? -MATE + ply : 0;
  if (best == -INF) best = alpha;
  if (excl == 0 && !(root && nExcluded)) {
    const bound = best >= beta ? 1 : best > a0 ? 3 : 2;
    const old = load<u64>(e), od = load<u32>(e, 8);
    if (old != key || bound == 3 || depth + 3 >= <i32>((od >> 16) & 255) || <i32>(od >> 26) != age) {
      let v = best; if (v > MATE_IN) v += ply; else if (v < -MATE_IN) v -= ply;
      if (!bestMove && old == key) bestMove = od & 0xFFFF;
      store<u64>(e, key);
      store<u32>(e, <u32>bestMove | (<u32>min(depth, 255) << 16) | (<u32>bound << 24) | (<u32>age << 26), 8);
      store<i16>(e, <i16>v, 12); store<i16>(e, <i16>stat, 14);
    }
  }
  return best;
}

export let lastScore: i32 = 0, lastDepth: i32 = 0;
export function excludeClear(): void { nExcluded = 0; }
export function excludeAdd(m: i32): void { excludedRoot[nExcluded++] = m; }

/** Iterative deepening. softMs stops between depths, hardMs aborts mid-depth. Returns the best move or 0. */
export function go(maxDepth: i32, softMs: f64, hardMs: f64, limit: f64): i32 {
  const start = now();
  nodes = 0; stopped = false; canStop = false; nodeLimit = <i64>limit; stopAt = start + hardMs;
  age = (age + 1) & 63; rootBest = 0; pvOutLen = 0; lastDepth = 0; lastScore = 0;
  for (let i = 0; i < killers.length; i++) killers[i] = 0;
  for (let i = 0; i < hist.length; i++) hist[i] = hist[i] / 2;
  const legal = B.genLegal();
  if (legal - nExcluded <= 0) return 0;
  let score = 0, best = 0, stable = 0;
  for (let d = 1; d <= maxDepth && d < 100; d++) {
    let w = 18, a = d >= 5 ? max(score - w, -INF) : -INF, b = d >= 5 ? min(score + w, INF) : INF, v = 0;
    while (true) {
      v = search(a, b, d, 0, false, 0);
      if (stopped) break;
      if (v <= a) { b = (a + b) / 2; a = max(v - w, -INF); }
      else if (v >= b) b = min(v + w, INF);
      else break;
      w += w; if (w > 700) { a = -INF; b = INF; }
    }
    if (stopped) { if (rootBest) best = rootBest; break; }
    stable = rootBest == best ? stable + 1 : 0;
    score = v; best = rootBest; lastScore = v; lastDepth = d; canStop = true;
    pvOutLen = pvLen[0];
    for (let i = 0; i < pvOutLen; i++) pvOut[i] = pvTab[i];
    onDepth(d, v, <f64>nodes);
    if (nodeLimit > 0 && nodes >= nodeLimit) break;
    const el = now() - start;
    if (el >= softMs * (stable > 5 ? 0.6 : stable > 2 ? 0.85 : 1.15)) break;
    if (abs(v) > MATE_IN && d > 2 * (MATE - abs(v)) + 2) break;
  }
  if (pvOutLen == 0 || pvOut[0] != best) { pvOut[0] = best; pvOutLen = 1; }
  return best;
}
export function quiesce(): i32 { stopped = false; canStop = false; return qsearch(-INF, INF, 0); }
