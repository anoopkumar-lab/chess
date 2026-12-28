// The board must keep its colours when a phone browser forces its own dark mode, even one that ignores the page's opt-out.
import { chromium } from 'playwright-core'; import { open, ok, run, BASE } from './lib.mjs';
const near = (a, b, d = 6) => a.every((v, i) => Math.abs(v - b[i]) <= d);
/** Colours as really shown on screen, at the corner of each named square. */
async function seen(A, names) {
  const pts = []; for (const n of names) pts.push(await A.at(n)); const q = await A.p.evaluate(() => document.querySelector('.board').clientWidth / 8), shot = (await A.p.screenshot()).toString('base64');
  const v = await A.b.newContext(), t = await v.newPage(); const r = await t.evaluate(async ({ shot, pts, q }) => { const i = new Image(); i.src = 'data:image/png;base64,' + shot; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return pts.map(([a, b]) => [[a + q * 0.42, b - q * 0.42], [a, b + q * 0.3]].map(([m, n]) => [...x.getImageData(Math.round(m), Math.round(n), 1, 1).data].slice(0, 3))); }, { shot, pts, q }); await v.close(); return r;
}
await run('colours', async () => {
  let base = null;
  for (const [name, force, strip] of [['a normal browser', false, false], ['a forced dark browser', true, false], ['a forced dark browser that ignores the opt-out', true, true]]) {
    const browser = await chromium.launch({ channel: 'chrome', args: force ? ['--blink-settings=forceDarkModeEnabled=true'] : [] }), c0 = browser.newContext.bind(browser);
    if (strip) browser.newContext = async (o) => { const c = await c0(o); await c.route(/\/$|index\.html|main\.js|app\.css/, async (r) => { const s = await r.fetch(), b = (await s.text()).replace(/color-scheme: only (dark|light);/g, '').replace(/color-scheme: (dark|light);/g, '').replace(/only dark|only light/g, 'light'); await r.fulfill({ response: s, body: b }); }); return c; };
    const A = await open({ browser, dark: false, state: { ...BASE, set: { anim: 0, theme: 'auto' } } }); await A.go('analysis'); await A.move('e2e4'); await A.p.waitForTimeout(200);
    const s = await seen(A, ['a4', 'b4', 'e4', 'd8', 'd1']); await A.shot('col' + (force ? 1 : 0) + (strip ? 1 : 0)); base ||= s;
    ok(near(s[0][0], [236, 239, 214]) && near(s[1][0], [110, 154, 85]), `${name}: bright green and cream squares`, s.slice(0, 2)); ok(s.every((x, i) => x.every((y, j) => near(y, base[i][j]))), `${name}: highlights and pieces match`, s);
    if (force) { ok(await A.p.evaluate(() => document.documentElement.dataset.theme) === 'dark', `${name}: automatic theme becomes dark`); await A.go('settings'); await A.shot('colset' + (strip ? 1 : 0)); }
    ok(!A.p.errs.length, 'no page errors', A.p.errs); await browser.close();
  }
});
