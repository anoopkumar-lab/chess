// A whole rated game against a bot through the board, then the review.
import { open, ok, run, BASE } from './lib.mjs';
await run('bot games', async () => {
  const A = await open({ state: { ...BASE, pref: {} } }), { p } = A; let best = null;
  await A.go('bots'); await A.shot('bots'); await p.click('[data-id=pip]'); await p.waitForTimeout(250); ok(await A.text('.opts small') === '10 min, Random colour, Standard, Rated' && !(await p.locator('.opts .tcs').isVisible()), 'settings start folded, on the defaults', await A.text('.opts small')); await A.shot('fold'); await p.click('.opts summary'); await p.waitForTimeout(150); await A.shot('unfold'); await A.act('tc', '[data-v="1+1"]').catch(() => p.click('.sheet button:has-text("1+1")')); await p.click('.sheet .seg button:has-text("White")'); await p.click('.sheet .seg button:has-text("Rated")'); ok(await A.text('.opts small') === '1+1, White, Standard, Rated', 'the summary follows the choices', await A.text('.opts small')); await A.act('go'); await p.waitForTimeout(400);
  const next = () => p.evaluate(async () => { const { liveGame } = await import('./js/game.js'); const g = liveGame(); if (!g) return 'over'; if (g.game.turn !== g.color) return null; const { Engine } = await import('./js/engine.js'); window.E2 ||= new Engine(); const a = await window.E2.analyse(g.game, { depth: 10, ms: 200 }); return a.lines[0].uci; });
  let n = 0; for (const t = Date.now(); Date.now() - t < 100000;) { best = await next(); if (best === 'over') break; if (!best) { await p.waitForTimeout(150); continue; } await A.move(best, n % 3 === 1 ? 'drag' : undefined); n++; if (n === 6) await A.shot('g2'); }
  await p.waitForTimeout(900); let s = await A.store(); ok(best === 'over' && s.games[0]?.reason === 'checkmate' && s.games[0].winner === 'w', 'beat the first bot by checkmate through the board', [n, s.games[0]]);
  ok(s.ratings.bullet.r > 1000 && s.games[0].diff > 0, 'rating went up', s.ratings); ok(s.beaten.pip?.[0] === 1 && s.live === null, 'win recorded, no game left running', s.beaten); await A.shot('end');
  await p.click('.sheet [data-act=review]'); await p.waitForSelector('.sum', { timeout: 60000 }); ok(/Accuracy/.test(await A.text('.sum')), 'review shows accuracy'); await p.waitForTimeout(2200); await A.shot('rev');
  ok(!p.errs.filter((e) => !/404/.test(e)).length, 'no page errors', p.errs);
});
