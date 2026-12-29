// Shared helpers for the browser tests. Start the app first: npm run serve
import { chromium } from 'playwright-core';
export const URL0 = process.env.APP || 'http://localhost:8123/';
export const BASE = { v: 1, onboarded: true, start: 1000, set: { anim: 0 }, puzzles: {}, echo: {} };
export async function open({ w = 390, h = 844, state = BASE, dark = true, url = URL0, browser, csp = true } = {}) {
  const b = browser || await chromium.launch({ channel: 'chrome' }), c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 800, isMobile: w < 800, colorScheme: dark ? 'dark' : 'light', bypassCSP: !csp }), p = await c.newPage(); p.errs = [];
  p.on('console', (m) => m.type() === 'error' && p.errs.push(m.text())); p.on('pageerror', (e) => p.errs.push('PAGE ' + e.message));
  await c.addInitScript((s) => { if (s && !localStorage['tabiya.v1']) localStorage['tabiya.v1'] = JSON.stringify(s); }, state);
  await p.goto(url); await p.waitForFunction(() => window.tabiya && !document.querySelector('#boot'), null, { timeout: 20000 });
  const go = async (h) => { await p.evaluate((x) => tabiya.go(x, true), h); await p.waitForTimeout(250); };
  const at = (n) => p.evaluate((n) => { const r = document.querySelector('.board').getBoundingClientRect(), f = 'abcdefgh'.indexOf(n[0]), k = +n[1] - 1, q = r.width / 8, F = tabiya.board.flipped; return [r.x + ((F ? 7 - f : f) + 0.5) * q, r.y + ((F ? k : 7 - k) + 0.5) * q]; }, n);
  const tap = async (n) => { const [x, y] = await at(n); await p.mouse.click(x, y); };
  const drag = async (a, z) => { const [x, y] = await at(a), [u, v] = await at(z); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move((x + u) / 2, (y + v) / 2, { steps: 3 }); await p.mouse.move(u, v, { steps: 3 }); await p.mouse.up(); };
  const move = async (u, how = tap) => { if (how === 'drag') await drag(u.slice(0, 2), u.slice(2, 4)); else { await tap(u.slice(0, 2)); await tap(u.slice(2, 4)); } if (u[4]) { await p.waitForTimeout(60); await p.click(`.promo [data-p=${u[4]}]`); } await p.waitForTimeout(60); };
  const store = () => p.evaluate(async () => { const { store, save } = await import('./js/store.js'); save(true); return JSON.parse(JSON.stringify(store)); });
  const act = (a, extra = '') => p.click(`[data-act="${a}"]${extra}`);
  const text = (s) => p.locator(s).first().innerText();
  return { b, c, p, go, at, tap, drag, move, store, act, text, shot: (n) => p.screenshot({ path: `build/s-${n}.png` }) };
}
let bad = 0; export const ok = (v, name, info = '') => { console.log(`${v ? 'ok  ' : 'FAIL'} ${name}${v ? '' : ' ' + JSON.stringify(info)}`); if (!v) { bad++; process.exitCode = 1; } };
export async function run(name, f) { const t = Date.now(); try { await f(); } catch (e) { ok(false, name + ' stopped', String(e.message || e).slice(0, 400)); } console.log(`-- ${name} ${((Date.now() - t) / 1000).toFixed(0)} s, ${bad} failed`); process.exit(bad ? 1 : 0); }
