// The installed app must start and play with no network. localhost counts as secure, so the worker is registered by hand here.
import { open, ok, run } from './lib.mjs';
await run('offline', async () => {
  const A = await open(), { p, c } = A; await p.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; }); await p.waitForTimeout(800); await p.reload(); await p.waitForTimeout(800);
  await A.go('puzzle/rated'); await p.waitForTimeout(800); await c.setOffline(true); await p.reload(); await p.waitForFunction(() => window.tabiya && !document.querySelector('#boot'), null, { timeout: 8000 }); ok(true, 'starts with no network'); await p.waitForTimeout(700);
  ok(/to move/.test(await A.text('#ask')), 'opened puzzle level works offline', await A.text('#ask')); await A.go('puzzle/t-pin'); await p.waitForTimeout(500); ok(/not on this device/.test(await A.text('#ask')), 'unsaved level explains itself', await A.text('#ask'));
  await A.go('lesson/' + await p.evaluate(async () => (await import('./js/lessons/index.js')).COURSES[3].lessons[0].id)); ok((await A.text('#say')).length > 20, 'lessons work offline');
  await p.evaluate(async () => { const { newGame } = await import('./js/game.js'); newGame(tabiya, { mode: 'bot', botId: 'rusty', color: 'w', rated: false }); tabiya.go('game'); }); await p.waitForTimeout(300); await A.move('e2e4'); await p.waitForTimeout(3500); ok(await p.locator('.mv').count() === 2, 'bots reply offline');
  await c.setOffline(false); await A.go('settings'); await A.act('offline'); await p.waitForFunction(() => /All puzzles are saved/.test(document.querySelector('#offl').textContent), null, { timeout: 30000 }); await c.setOffline(true); await A.go('puzzle/t-pin'); await p.waitForTimeout(500); ok(/to move/.test(await A.text('#ask')), 'saving all puzzles works', await A.text('#ask'));
  ok(!p.errs.filter((e) => !/ERR_INTERNET|Failed to load/.test(e)).length, 'no page errors', p.errs);
});
