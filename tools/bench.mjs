import fs from 'node:fs';
import { loadEngine, Game, Core } from '../js/chess.js';
const ms = +(process.argv[2] || 1000);
const log=[];
const core = await loadEngine(fs.readFileSync(new URL('../js/engine.wasm', import.meta.url)), 20, { onDepth(d, s, n) { log.push([d, s, n]); } });
const T = [
 ['r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 1','Qxf7#'],
 ['1k1r4/pp1b1R2/3q2pp/4p3/2B5/4Q3/PPP2B2/2K5 b - - 0 1','Qd1+'],
 ['3r1k2/4npp1/1ppr3p/p6P/P2PPPP1/1NR5/5K2/2R5 w - - 0 1','d5'],
 ['2q1rr1k/3bbnnp/p2p1pp1/2pPp3/PpP1P1P1/1P2BNNP/2BQ1PRK/7R b - - 0 1','f5'],
 ['rnbqkb1r/p3pppp/1p6/2ppP3/3N4/2P5/PPP1QPPP/R1B1KB1R w KQkq - 0 1','e6'],
 ['r1b2rk1/2q1b1pp/p2ppn2/1p6/3QP3/1BN1B3/PPP3PP/R4RK1 w - - 0 1','Nd5'],
 ['2r3k1/pppR1pp1/4p3/4P1P1/5P2/1P4K1/P1P5/8 w - - 0 1','g6'],
 ['1nk1r1r1/pp2n1pp/4p3/q2pPp1N/b1pP1P2/B1P2R2/2P1B1PP/R2Q2K1 w - - 0 1','Nf6'],
 ['4b3/p3kp2/6p1/3pP2p/2pP1P2/4K1P1/P3N2P/8 w - - 0 1','f5'],
 ['2kr1bnr/pbpq4/2n1pp2/3p3p/3P1P1B/2N2N1Q/PPP3PP/2KR1B1R w - - 0 1','f5'],
 ['3rr1k1/pp3pp1/1qn2np1/8/3p4/PP1R1P2/2P1NQPP/R1B3K1 b - - 0 1','Ne5'],
 ['2r1nrk1/p2q1ppp/bp1p4/n1pPp3/P1P1P3/2PBB1N1/4QPPP/R4RK1 w - - 0 1','f4'],
 ['r3r1k1/ppqb1ppp/8/4p1NQ/8/2P5/PP3PPP/R3R1K1 b - - 0 1','Bf5'],
 ['r2q1rk1/4bppp/p2p4/2pP4/3pP3/3Q4/PP1B1PPP/R3R1K1 w - - 0 1','b4'],
 ['8/8/8/8/8/2k5/8/KBN5 b - - 0 1',''],['8/8/4k3/8/8/2K5/2B5/2N5 w - - 0 1',''],['8/8/4k3/8/8/2K5/8/2R5 w - - 0 1',''],
];
let ok=0,tn=0,tt=0;
for (const [fen, bm] of T) { log.length=0; core.x.clearTT(); const g=new Game(core,{fen}); const t=performance.now(); const m=core.x.go(60,ms,ms,0); const el=performance.now()-t; tn+=core.x.nodeCount(); tt+=el; const s=g.san(Core.view(m)); if(bm&&s.replace(/[+#]/,'')===bm.replace(/[+#]/,''))ok++; console.log(s.padEnd(7),bm.padEnd(7),'d'+core.x.lastDepth(),core.x.lastScore(),Math.round(core.x.nodeCount()/1000)+'k', Math.round(el)+'ms',g.fen()===fen||fen.length<40?'':'STATE BROKEN'); }
console.log(ok,'solved',(tn/tt/1000).toFixed(2),'Mnps');
