import test from 'node:test';
import assert from 'node:assert/strict';
import { rate, newRating, applyGame, aged } from '../js/glicko.js';
test("Glickman's published example", () => {
  const p = rate({ r: 1500, rd: 200, vol: 0.06 }, [{ r: 1400, rd: 30, s: 1 }, { r: 1550, rd: 100, s: 0 }, { r: 1700, rd: 300, s: 0 }]);
  assert.ok(Math.abs(p.r - 1464.06) < 0.1, p.r); assert.ok(Math.abs(p.rd - 151.52) < 0.05); assert.ok(Math.abs(p.vol - 0.05999) < 1e-4);
});
test('a rating settles near true strength', () => {
  const me = newRating(800); let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 150; i++) { const o = me.r + (rnd() - 0.5) * 300; applyGame(me, { r: o, rd: 60 }, rnd() < 1 / (1 + 10 ** ((o - 1450) / 400)) ? 1 : 0); }
  assert.ok(Math.abs(me.r - 1450) < 150, me.r); assert.ok(me.rd < 90);
});
test('uncertainty grows with time away', () => { const p = { ...newRating(), rd: 50, t: 0 }; assert.ok(aged(p, 365 * 864e5).rd > 100); });
