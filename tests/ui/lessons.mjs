// Two lessons from every course and one opening line, finished through the board.
import { open, ok, run } from './lib.mjs';
await run('lessons', async () => {
  const A = await open(), { p } = A;
  // every kind of lesson step, driven by the lesson data
  const ids = await p.evaluate(async () => { const { COURSES } = await import('./js/lessons/index.js'); return COURSES.flatMap((c) => c.lessons.slice(0, 2).map((l) => l.id)); }); let done = 0;
  for (const id of ids) {
    await A.go('lesson/' + id); const steps = await p.evaluate(async (id) => { const { lessonById } = await import('./js/lessons/index.js'); return lessonById(id).lesson.steps; }, id);
    for (const st of steps) {
      if (st.practice) { await p.waitForTimeout(300); await p.click('.tools [data-act=go]'); continue; }
      if (st.moves) await p.click('[data-act=skip]').catch(() => {}); if (st.quiz) { await p.click(`[data-act=opt][data-i="${st.a}"]`); }
      if (st.play) { await p.click('[data-act=hint]'); await p.click('[data-act=hint]'); const u = await p.evaluate((san) => { const g = tabiya.board.o.legal(), f = 'abcdefgh'; void g; const e = document.querySelector('.arrows'); void e; const a = tabiya.board.arrows?.[0]; return a && f[a.from & 7] + ((a.from >> 3) + 1) + f[a.to & 7] + ((a.to >> 3) + 1); }, st.play); if (!u) throw new Error('no hint arrow in ' + id); await A.move(u + (/=([QRBN])/.exec(st.play)?.[1].toLowerCase() || '')); await p.waitForTimeout(st.reply ? 800 : 60); }
      if (st.stars) { for (let i = 0; i < 40 && await p.locator('.star').count(); i++) { const m = await p.evaluate(async () => { const f = 'abcdefgh', n = (s) => f[s & 7] + ((s >> 3) + 1); const L = tabiya.board.o.legal(), stars = Object.entries(tabiya.board.info?.marks || {}).filter(([, v]) => v === 'star').map(([k]) => +k); const hit = L.find((m) => stars.includes(m.to)); const m = hit || L[Math.floor(Math.random() * L.length)]; return n(m.from) + n(m.to) + (m.promo ? 'q' : ''); }); await A.move(m); } }
      if (st.drill) { await p.click('.tools [data-act=go]'); continue; } await p.click('.tools [data-act=go]', { timeout: 6000 });
    }
    if ((await A.store()).lessons[id]?.done) done++; else console.log('   not finished:', id); if (done === 3) await A.shot('lesson');
  }
  ok(done === ids.length, `${ids.length} lessons finished through the interface`, done);
  await A.go('trainer'); await p.locator('[data-act=line]').first().click(); await p.waitForTimeout(300); await A.shot('train');
  for (let round = 0; round < 2; round++) { for (let i = 0; i < 80; i++) { if (await p.locator('.say h2').count()) break; const u = await p.evaluate(async () => { const f = 'abcdefgh', n = (s) => f[s & 7] + ((s >> 3) + 1); const a = tabiya.board.arrows?.[0]; if (a && tabiya.board.o.side()) return n(a.from) + n(a.to); return tabiya.board.o.side() ? 'need' : null; }); if (u === 'need') { const m = await p.evaluate(async () => { const { Game } = await import('./js/chess.js'), n = (q) => 'abcdefgh'[q & 7] + ((q >> 3) + 1), key = (x) => Array.from(x, (c) => c || '.').join(''), h = new Game(tabiya.core); for (const san of tabiya.trainLine[0].moves) { const v = h.find(san); if (key(h.position()) === key(tabiya.board.pos)) return n(v.from) + n(v.to); h.move(san); } return null; }); if (!m) break; await A.move(m); } else if (u) await A.move(u); await p.waitForTimeout(120); } if (!round) { ok(/memory/.test(await A.text('.say')), 'opening line taught'); await A.act('again'); await p.waitForTimeout(200); } }
  ok(Object.values((await A.store()).lines)[0]?.lv === 1, 'opening line remembered, next review set', (await A.store()).lines);
  ok(!p.errs.filter((e) => !/404/.test(e)).length, 'no page errors', p.errs);
});
