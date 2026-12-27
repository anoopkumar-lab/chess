// Every lesson position must be legal, every asked-for move playable, and (unless marked loose) best according to the engine.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadEngine, Game, Core, START_FEN } from '../js/chess.js';
import { COURSES, LESSON_COUNT } from '../js/lessons/index.js';
const core = await loadEngine(fs.readFileSync(new URL('../js/engine.wasm', import.meta.url)), 19);
// Searches are limited by positions, not time, so a busy computer gives the same answer.
const evalMove = (g, v) => { const x = core.x; g.use(); x.make(v.m); let s; if (!x.genLegal()) s = x.inCheck() ? 31000 : 0; else { x.go(14, 9000, 9000, 240000); s = -x.lastScore(); } x.unmake(v.m); return s; };
let themes = null; try { themes = JSON.parse(fs.readFileSync(new URL('../data/puzzles/index.json', import.meta.url))); } catch {}
for (const c of COURSES) for (const l of c.lessons) test(`${c.name} / ${l.name}`, () => {
  let g = null;
  l.steps.forEach((s, i) => {
    const at = `step ${i + 1}`;
    if (s.fen) { g = new Game(core, { fen: s.fen }); if (!s.stars) assert.ok(g.legal().length || g.status().over, at); }
    if (!g) g = new Game(core, { fen: START_FEN });
    for (const m of (s.moves || '').split(' ').filter(Boolean)) assert.ok(g.move(m), `${at}: ${m}`);
    if (s.quiz) assert.ok(s.opts[s.a], at);
    if (s.practice && themes) assert.ok(themes.themes[s.practice] >= 12, `${at}: no puzzles for ${s.practice}`);
    if (s.drill) { const d = new Game(core, { fen: s.drill.fen }); core.x.go(24, 700, 700, 0); const v = core.x.lastScore(); s.drill.goal === 'win' ? assert.ok(v > 250, `${at}: drill ${v}`) : assert.ok(v > -230, `${at}: drill ${v}`); g.sync(); void d; }
    if (s.play) {
      if (s.side) assert.equal(g.turn, s.side, at);
      for (const a of [s.play, ...(s.alt || [])]) assert.ok(g.find(a), `${at}: ${a} not legal in ${g.fen()}`);
      const v = g.find(s.play); assert.equal(g.san(v), s.play, `${at}: notation`);
      if (!s.loose) { g.use(); core.x.go(16, 9000, 9000, 500000); const best = core.x.lastScore(), bm = g.san(Core.view(core.pv()[0])); const got = evalMove(g, v); assert.ok(bm === s.play || got >= best - 60 || got > 600, `${at}: ${s.play} scores ${got}, engine likes ${bm} ${best}`); }
      g.move(s.play);
      if (s.reply) assert.ok(g.move(s.reply), `${at}: reply ${s.reply} in ${g.fen()}`);
      else if (/#$/.test(s.play)) assert.equal(g.status().reason, 'checkmate');
    }
  });
});
test('there is a full curriculum', () => assert.ok(LESSON_COUNT >= 60, String(LESSON_COUNT)));
