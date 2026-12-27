// Casual bot games: hint, premove, undo, resuming after a reload; then a game that Echo learns from.
import { open, ok, run } from './lib.mjs';
await run('casual and Echo', async () => {
  const A = await open(), { p } = A; let s;
  // Casual game: hint, undo, premove, reload
  await A.go('bots'); await p.click('[data-id=pip]'); await p.waitForTimeout(250); await p.click('.opts summary'); await p.click('.sheet .seg button:has-text("White")'); await p.click('.sheet .seg button:has-text("Casual")'); await p.click('.sheet button:has-text("No clock")'); await A.act('go'); await p.waitForTimeout(300);
  await A.act('hint'); await p.waitForTimeout(1500); ok(await p.locator('.arrows *').count() > 0, 'hint draws on the board'); await A.move('e2e4'); await A.move('d2d4'); ok(await p.locator('.pre').count() === 2, 'premove is marked'); await p.waitForTimeout(3500);
  s = await A.store(); ok(s.live.moves[0] === 'e2e4' && s.live.moves[2] === 'd2d4', 'premove played after the reply', s.live.moves); await p.waitForTimeout(3000); const len = (await A.store()).live.moves.length; await A.act('takeback'); await p.waitForTimeout(300); ok((await A.store()).live.moves.length === len - 2, 'undo takes back a full turn', [len, (await A.store()).live.moves]);
  await p.reload(); await p.waitForFunction(() => window.tabiya && !document.querySelector('#boot')); await p.waitForTimeout(400); ok(await p.locator('.mv').count() === len - 2, 'game resumes after a reload', await p.locator('.mv').count());
  await A.act('resign'); await p.waitForTimeout(200); await p.click('.sheet [data-act=yes]'); await p.waitForTimeout(900); s = await A.store(); ok(s.games[0].winner === 'b' && !s.games[0].rated && s.games[0].diff === null, 'casual loss leaves the rating alone', s.games[0]);
  // Echo learns
  await A.go('echo'); await A.shot('echo0'); await p.click('.opts summary'); await p.click('button:has-text("White")'); await p.click('.tcs button:has-text("No clock"), button:has-text("No clock")'); await A.act('go'); await p.waitForTimeout(300); for (const m of ['f2f3', 'g2g4', 'b1c3', 'a2a3']) { const over = await p.evaluate(async () => !(await import('./js/game.js')).liveGame()); if (over) break; await A.move(m); await p.waitForTimeout(3200); }
  if (await p.evaluate(async () => !!(await import('./js/game.js')).liveGame())) { await A.act('resign'); await p.waitForTimeout(200); await p.click('.sheet [data-act=yes]'); } await p.waitForTimeout(900); s = await A.store(); ok(s.echo.games === 1 && s.echo.offset < 0 && Object.keys(s.echo.book).length > 0 && s.echo.log.length === 1, 'Echo adjusts after a game', s.echo); await A.shot('echoend'); await A.go('echo'); await A.shot('echo');
  ok(!p.errs.filter((e) => !/404/.test(e)).length, 'no page errors', p.errs);
});
