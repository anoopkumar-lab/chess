// Public surface of the engine module.
import * as B from "./board";
import * as E from "./eval";
import * as S from "./search";

let ready = false;
/** ttBits 0 gives a rules-only instance (no hash table), used on the main thread. */
export function init(ttBits: i32): void {
  if (!ready) { B.initTables(); E.initEval(); S.initSearch(); ready = true; }
  if (ttBits) S.initTT(ttBits);
}
export { clearBoard, setPiece, setCastle, setState, genLegal, make, unmake, inCheck, repetitions, insufficient, variantLost, perft } from "./board";
export { evaluate, setStyle, traceEval } from "./eval";
export { go, excludeClear, excludeAdd, clearTT, see, quiesce } from "./search";
export function movesPtr(): usize { return changetype<usize>(B.moves); }
export function boardPtr(): usize { return changetype<usize>(B.board); }
export function pvPtr(): usize { return changetype<usize>(S.pvOut); }
export function tracePtr(): usize { return changetype<usize>(E.trace); }
export function pvLen(): i32 { return S.pvOutLen; }
export function lastScore(): i32 { return S.lastScore; }
export function lastDepth(): i32 { return S.lastDepth; }
export function nodeCount(): f64 { return <f64>S.nodes; }
export function side(): i32 { return B.stm; }
export function castleRights(): i32 { return B.castling; }
export function epSquare(): i32 { return B.epSq; }
export function halfmove(): i32 { return B.rule50; }
export function checksBy(c: i32): i32 { return B.checksGiven[c]; }
export function hashKey(): u64 { return B.hash; }
