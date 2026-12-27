// Two players on one device: promotion, castling, en passant, stalemate, variants, flag fall, draw rules, analysis.
import { open, ok, run } from './lib.mjs';
const start = (A, o) => A.p.evaluate(async (o) => { const { newGame } = await import('./js/game.js'); newGame(tabiya, { mode: 'local', color: 'w', names: { w: 'Ann', b: 'Bo' }, ...o }); tabiya.go('game', true); }, o).then(() => A.p.waitForTimeout(200));
const last = async (A) => (await A.store()).games[0];
await run('two players', async () => {
  const A = await open(), { p } = A; const play = async (s) => { for (const m of s.split(' ')) await A.move(m); };
  await A.go('home'); await A.act('local').catch(() => p.click('button:has-text("Two players")')); await p.waitForTimeout(250); await A.shot('localsheet'); await p.keyboard.press('Escape'); await p.waitForTimeout(250);
  await start(A, {}); await play('e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 e1g1 f6e4 d2d4 e5d4 c2c3 d4c3'); ok((await A.store()).live.moves.length === 12, 'moves, captures and castling by tapping'); await A.shot('local');
  await start(A, {}); await play('f2f3 e7e5 g2g4 d8h4'); await p.waitForTimeout(800); ok((await last(A)).reason === 'checkmate' && (await last(A)).winner === 'b', "fool's mate ends the game", await last(A));
  await start(A, { fen: '8/P6k/8/8/8/8/7K/8 w - - 0 1' }); await A.move('a7a8r'); ok((await A.store()).live.moves[0] === 'a7a8r', 'underpromotion picker');
  await start(A, { fen: '7k/5Q2/8/6K1/8/8/8/8 w - - 0 1' }); await A.move('g5g6'); await p.waitForTimeout(800); ok((await last(A)).reason === 'stalemate' && (await last(A)).winner === null, 'stalemate is a draw', await last(A));
  await start(A, {}); await play('g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8'); await p.waitForTimeout(800); ok((await last(A)).reason === 'threefold repetition', 'threefold repetition', await last(A));
  await start(A, { variant: 'koth', fen: '7k/8/8/8/8/4K3/8/8 w - - 0 1' }); await A.move('e3e4'); await p.waitForTimeout(800); ok((await last(A)).winner === 'w' && (await last(A)).reason === 'king reached the centre', 'King of the Hill win', await last(A));
  await start(A, { variant: 'threecheck' }); await play('e2e4 e7e5 d1h5 b8c6 h5f7 e8f7 f1c4 f7g6 c4f7'); await p.waitForTimeout(800); ok((await last(A)).reason === 'three checks', 'three-check win', await last(A));
  await start(A, { variant: 'chess960' }); ok(await p.locator('.board .men > *').count() === 32, 'Chess960 sets up');
  await start(A, { tc: { name: '1+0', base: 1500, inc: 0 } }); await play('e2e4 e7e5'); await p.waitForTimeout(2600); ok((await last(A)).reason === 'time' && (await last(A)).winner === 'b', 'running out of time loses', await last(A));
  await A.go('analysis'); await p.waitForTimeout(1500); await A.move('e2e4'); await A.move('c7c5'); await p.waitForTimeout(1200); ok(await p.locator('.lines-e button').count() === 3 && await p.locator('.mv').count() === 2, 'analysis shows three lines'); await A.shot('ana');
  await p.click('button:has-text("Set up")'); await p.waitForTimeout(400); await A.shot('editor'); await p.keyboard.press('Escape'); await p.waitForTimeout(200); await A.go('analysis'); await p.click('button:has-text("Import")'); await p.waitForTimeout(250); await p.fill('.sheet textarea', '[Event "x"]\n\n1. e4 e5 2. Nf3 {fine} Nc6 (2... d6 3. d4) 3. Bb5 a6 1-0'); await A.shot('import'); await p.locator('.sheet .btn.primary').click(); await p.waitForTimeout(700); ok(await p.locator('.mv').count() === 6, 'PGN import with comments and variations', await p.locator('.mv').count());
  await A.go('settings'); ok(await p.locator('[data-act=bd]').count() === 12 && await A.p.evaluate(() => document.querySelector('[data-act=bd][aria-pressed=true]').dataset.v) === 'green', 'green is the standard board, with 12 to choose from'); await p.click('[data-act=bd][data-v=walnut]'); await A.go('analysis'); ok(await p.locator('.board').getAttribute('data-board') === 'walnut', 'a picked board is used');
  const O = await open({ state: { v: 1, onboarded: true, games: [], set: { board: 'dusk', sound: false } }, browser: A.b }), s2 = await O.store(); ok(s2.set.board === 'green' && s2.set.sound === false, 'the old purple standard moves to green, other settings stay', s2.set);
  ok(!p.errs.filter((e) => !/404/.test(e)).length, 'no page errors', p.errs);
});
