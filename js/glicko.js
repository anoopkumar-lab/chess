// Glicko-2 (Glickman, 2013), rated after every game like the big chess sites do.
const Q = 173.7178, TAU = 0.5;
export const START_RD = 350, START_VOL = 0.06, MIN_RD = 45, FLOOR = 100;
export const newRating = (r = 1000) => ({ r, rd: START_RD, vol: START_VOL, n: 0, t: Date.now(), hist: [] });
const g = (phi) => 1 / Math.sqrt(1 + (3 * phi * phi) / (Math.PI * Math.PI));
const expect = (mu, muj, phij) => 1 / (1 + Math.exp(-g(phij) * (mu - muj)));

/** Win chance for a player against an opponent, taking both uncertainties into account. */
export const winChance = (a, b) => expect((a.r - 1500) / Q, (b.r - 1500) / Q, Math.hypot(a.rd, b.rd) / Q);

/** Uncertainty grows back slowly while a player is away: about 100 points of RD per year for a settled rating. */
export function aged(p, now = Date.now()) {
  const days = Math.max(0, (now - (p.t ?? now)) / 864e5);
  return { ...p, rd: Math.min(START_RD, Math.sqrt(p.rd * p.rd + days * 30)) };
}
/** games: [{r, rd, s}] with s = 1, 0.5 or 0. Returns {r, rd, vol}. */
export function rate(p, games) {
  const mu = (p.r - 1500) / Q, phi = p.rd / Q;
  let vInv = 0, sum = 0;
  for (const o of games) {
    const mj = (o.r - 1500) / Q, pj = o.rd / Q, gj = g(pj), e = expect(mu, mj, pj);
    vInv += gj * gj * e * (1 - e); sum += gj * (o.s - e);
  }
  const v = 1 / vInv, delta = v * sum, a = Math.log(p.vol * p.vol);
  const f = (x) => { const ex = Math.exp(x), d = phi * phi + v + ex; return (ex * (delta * delta - d)) / (2 * d * d) - (x - a) / (TAU * TAU); };
  let A = a, B;
  if (delta * delta > phi * phi + v) B = Math.log(delta * delta - phi * phi - v);
  else { let k = 1; while (f(a - k * TAU) < 0) k++; B = a - k * TAU; }
  let fa = f(A), fb = f(B);
  while (Math.abs(B - A) > 1e-6) {
    const C = A + ((A - B) * fa) / (fb - fa), fc = f(C);
    if (fc * fb <= 0) { A = B; fa = fb; } else fa /= 2;
    B = C; fb = fc;
  }
  const vol = Math.exp(A / 2), ps = Math.sqrt(phi * phi + vol * vol), ph = 1 / Math.sqrt(1 / (ps * ps) + vInv);
  return { r: mu * Q + 1500 + ph * ph * sum * Q, rd: ph * Q, vol };
}
/** Apply one result to a stored rating record and return the change in whole points. */
export function applyGame(rec, opp, s, now = Date.now()) {
  const before = Math.round(rec.r), p = rate(aged(rec, now), [{ r: opp.r, rd: opp.rd, s }]);
  rec.r = Math.max(FLOOR, p.r); rec.rd = Math.max(MIN_RD, p.rd); rec.vol = p.vol; rec.n++; rec.t = now;
  rec.best = Math.max(rec.best || 0, Math.round(rec.r));
  rec.hist.push([now, Math.round(rec.r)]); if (rec.hist.length > 400) rec.hist.splice(0, rec.hist.length - 400);
  return Math.round(rec.r) - before;
}
