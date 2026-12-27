// Puzzle modes, solved through the board.
import { open, ok, run } from './lib.mjs';
await run('puzzles', async () => {
  const A = await open(), { p } = A;
  // Capture whatever puzzle is loaded, so the test can solve it.
  await p.evaluate(async () => { const { Solver } = await import('./js/puzzles.js'); const l = Solver.prototype.load; Solver.prototype.load = function (z) { window.S = this; return l.call(this, z); }; });
  const solve = async () => { await p.waitForTimeout(250); for (let i = 0; i < 40; i++) { const m = await p.evaluate(() => { const s = window.S; return s.over || s.i >= s.p.moves.length ? 'done' : s.busy || s.g.turn !== s.me ? null : s.p.moves[s.i]; }); if (m === 'done') return; if (m) await A.move(m); await p.waitForTimeout(150); } throw new Error('puzzle not solved'); };
  await A.go('puzzle/rated'); await solve(); await p.waitForTimeout(400); let s = await A.store(); ok(s.puzzles.solved === 1 && s.puzzles.rating.r > 1000, 'rated puzzle solved, rating up', s.puzzles); await A.shot('puz');
  await A.act('next'); await p.waitForTimeout(1200); await A.shot('puz2'); const r0 = (await A.store()).puzzles.rating.r; const wrong = await p.evaluate(() => { const S = window.S, w = S.p.moves[S.i], l = S.g.legal().map((m) => S.g.uci ? S.g.uci(m) : m); const f = 'abcdefgh'; const u = (m) => typeof m === 'string' ? m : f[m.from & 7] + ((m.from >> 3) + 1) + f[m.to & 7] + ((m.to >> 3) + 1); return l.map(u).find((x) => x.slice(0, 4) !== w.slice(0, 4)); });
  await A.move(wrong.slice(0, 4)); await p.waitForTimeout(700); if (await p.locator('.promo').count()) await p.click('.promo [data-p=q]'); s = await A.store(); ok(s.puzzles.rating.r < r0 && s.puzzles.streak === 0, 'a wrong move costs rating', [wrong, r0, s.puzzles.rating.r]);
  await A.act('solve'); await p.waitForTimeout(3500); ok(/answer/i.test(await A.text('#ask')), 'answer plays out');
  await A.go('puzzle/daily'); await solve(); await p.waitForTimeout(300); ok(Object.values((await A.store()).puzzles.daily)[0] === 1, 'daily puzzle recorded'); await A.go('puzzle/t-fork'); await solve(); ok(true, 'theme puzzle');
  await A.go('puzzle/rush-3'); for (let i = 0; i < 4; i++) { await solve(); await p.waitForTimeout(500); } await A.shot('rush'); ok(/^4/.test(await A.text('#score')), 'rush counts solves', await A.text('#score')); await A.act('quit'); await p.waitForTimeout(500); ok((await A.store()).puzzles.rush[3] === 4, 'rush best saved'); await p.click('.sheet [data-act=done]');
  await A.go('coords'); await A.act('go'); for (let i = 0; i < 5; i++) { await A.tap(await A.text('#ask')); await p.waitForTimeout(40); } ok(await A.text('#sc') === '5', 'coordinates trainer', await A.text('#sc'));
  ok(!p.errs.filter((e) => !/404/.test(e)).length, 'no page errors', p.errs);
});
