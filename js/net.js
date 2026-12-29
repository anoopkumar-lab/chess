// Friends, challenges and games between signed-in friends, kept in the online database.
// The rules in firestore.rules decide who may write what; everything read here is still checked before use.
import { cloud, firestore } from './cloud.js';
import { store, save, POOLS } from './store.js';
import { canon } from './merge.js';
import { tcOf, cleanOpp } from './game.js';
import { chess960Fen, START_FEN } from './chess.js';
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', VARIANTS = ['standard', 'chess960', 'koth', 'threecheck'];
const rnd = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => ABC[b % ABC.length]).join('');
/** friends: [{pair, uid, ok, mine, card}] ; games: see tidy(). state: off | loading | ready | rules | error */
export const net = { state: 'off', uid: '', friends: [], games: [] };
let F = null, db = null, stops = [], offset = null, coded = '';
const tell = () => dispatchEvent(new Event('chess-net'));
export const cleanFriendCode = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
export const myCard = () => ({ name: store.name.slice(0, 18), look: store.look, r: Object.fromEntries(Object.keys(POOLS).filter((p) => store.ratings[p]?.n).map((p) => [p, [Math.round(store.ratings[p].r), Math.round(store.ratings[p].rd)]])) });
/** A friend's card as an opponent for one rating pool. */
export const oppFrom = (card, pool) => { const r = card?.r?.[pool]; return cleanOpp({ name: card?.name, look: card?.look, r: Array.isArray(r) ? r[0] : 1000, rd: Array.isArray(r) ? r[1] : 300 }); };
/** A game record with every field checked, or null. */
function tidy(id, d) {
  if (d?.v !== 1 || !Array.isArray(d.u) || !d.u.includes(net.uid) || !VARIANTS.includes(d.variant) || typeof d.fen !== 'string' || typeof d.moves !== 'string') return null;
  const color = d.w === net.uid ? 'w' : 'b', foe = d.u.find((x) => x !== net.uid), tc = d.clk ? tcOf(d.tc) : null; if (d.clk && !tc) return null;
  return { id, color, foe, st: d.st, from: d.from, variant: d.variant, fen: d.variant === 'chess960' ? d.fen : START_FEN, tc, days: [1, 3, 7].includes(d.days) ? d.days : 0, rated: !!d.rated, n: d.n, moves: d.moves.trim() ? d.moves.trim().split(' ') : [], clk: d.clk ? { w: +d.clk.w || 0, b: +d.clk.b || 0 } : null,
    at: d.at?.toMillis?.() || 0, draw: d.draw, em: d.em, res: d.res, card: d.who?.[foe] || {}, myTurn: d.st === 'on' && (d.n % 2 === 0 ? 'w' : 'b') === color, seen: d.seen?.[net.uid]?.toMillis?.() || 0 };
}
export const gameById = (id) => net.games.find((g) => g.id === id);
/** Follow the account: listen while signed in, stop when signed out. */
export async function follow() {
  const uid = cloud.uid || ''; if (uid === net.uid && net.state !== 'error') return; for (const s of stops) s(); stops = []; Object.assign(net, { uid, friends: [], games: [], state: uid ? 'loading' : 'off' }); coded = ''; tell(); if (!uid) return;
  try { ({ F, db } = await firestore()); } catch { net.state = 'error'; return tell(); } if (net.uid !== uid) return;
  const got = { f: 0, g: 0 }, bad = (e) => { net.state = e.code === 'permission-denied' ? 'rules' : 'error'; tell(); }, on = (k) => { got[k] = 1; if (got.f && got.g) net.state = 'ready'; tell(); };
  stops.push(F.onSnapshot(F.query(F.collection(db, 'friends'), F.where('u', 'array-contains', uid)), (q) => {
    net.friends = q.docs.map((x) => { const d = x.data(), f = d.u.find((y) => y !== uid); return { pair: x.id, uid: f, ok: !!d.ok, mine: d.from === uid, card: d.who?.[f] || {}, own: d.who?.[uid] }; }).sort((a, b) => String(a.card.name).localeCompare(String(b.card.name))); on('f');
    if (!q.metadata.hasPendingWrites && !q.metadata.fromCache) refresh();
  }, bad));
  stops.push(F.onSnapshot(F.query(F.collection(db, 'games'), F.where('open', 'array-contains', uid)), (q) => { net.games = q.docs.map((x) => tidy(x.id, x.data({ serverTimestamps: 'estimate' }))).filter(Boolean).sort((a, b) => b.at - a.at); on('g'); }, bad));
}
let fresh = 0;
/** Keep the name, picture and ratings that friends see up to date, at most every ten minutes. */
function refresh() { if (Date.now() - fresh < 600000) return; fresh = Date.now(); const c = myCard(); for (const f of net.friends) if ((f.ok || f.mine) && canon(f.own) !== canon(c)) F.updateDoc(F.doc(db, 'friends', f.pair), { ['who.' + net.uid]: c }).catch(() => {}); }

/** This player's friend code, made on first use. renew: a new one, so the old code stops working. */
export async function myCode(renew) {
  const uid = net.uid; if (store.friendCode && !renew) { if (coded !== store.friendCode) { await F.setDoc(F.doc(db, 'codes', store.friendCode), { uid, card: myCard() }); coded = store.friendCode; } return store.friendCode; }
  const code = rnd(8), old = store.friendCode; await F.setDoc(F.doc(db, 'codes', code), { uid, card: myCard() }); store.friendCode = coded = code; save(true); if (old) F.deleteDoc(F.doc(db, 'codes', old)).catch(() => {}); return code;
}
/** Who a code belongs to: {uid, card} or null. */
export async function lookUp(code) { const s = await F.getDoc(F.doc(db, 'codes', code)); return s.exists() ? s.data() : null; }
/** Ask to be friends. Returns 'asked', 'friends' or 'self'. If they asked first, this accepts. */
export async function befriend(code, who) {
  if (who.uid === net.uid) return 'self'; const f = net.friends.find((x) => x.uid === who.uid); if (f) { if (!f.ok && !f.mine) { await acceptFriend(f); return 'friends'; } return f.ok ? 'friends' : 'asked'; }
  const u = [net.uid, who.uid].sort(); await F.setDoc(F.doc(db, 'friends', u.join('_')), { u, from: net.uid, ok: false, code, who: { [net.uid]: myCard(), [who.uid]: who.card }, at: F.serverTimestamp() }); return 'asked';
}
export const acceptFriend = (f) => F.updateDoc(F.doc(db, 'friends', f.pair), { ok: true, ['who.' + net.uid]: myCard() });
export const unfriend = (f) => F.deleteDoc(F.doc(db, 'friends', f.pair));

/** Challenge a friend. o: {variant, tc, days, rated, color} */
export async function challenge(uid, o) {
  const u = [net.uid, uid].sort(), f = net.friends.find((x) => x.uid === uid), days = +o.days || 0, tc = days ? null : tcOf(o.tc), color = o.color === 'w' || o.color === 'b' ? o.color : Math.random() < 0.5 ? 'w' : 'b', id = rnd(12), w = color === 'w' ? net.uid : uid;
  await F.setDoc(F.doc(db, 'games', id), { v: 1, u, w, b: w === uid ? net.uid : uid, from: net.uid, st: 'ask', variant: o.variant, fen: o.variant === 'chess960' ? chess960Fen() : START_FEN, tc: tc?.name || '', inc: tc?.inc || 0, days, rated: !!o.rated, n: 0, moves: '', last: '', clk: tc ? { w: tc.base, b: tc.base } : null, at: F.serverTimestamp(), draw: '', em: null, res: null, open: u, who: { [net.uid]: myCard(), [uid]: f?.card || {} }, seen: {} }); return id;
}
export const accept = (g) => F.updateDoc(F.doc(db, 'games', g.id), { st: 'on', at: F.serverTimestamp(), ['who.' + net.uid]: myCard() });
export const decline = (g) => F.updateDoc(F.doc(db, 'games', g.id), { st: 'no', open: [g.from] });
export const withdraw = (g) => F.deleteDoc(F.doc(db, 'games', g.id));
/** This player has seen how it ended. The last one to look removes the record. */
export const clear = (id) => F.updateDoc(F.doc(db, 'games', id), { open: F.arrayRemove(net.uid) }).then(() => F.getDoc(F.doc(db, 'games', id))).then((s) => (s.exists() && !s.data().open.length ? F.deleteDoc(F.doc(db, 'games', id)) : null)).catch(() => {});

/** One running game. on: {doc(game, pending), status(state, text)} */
export class CloudGame {
  constructor(id) { this.id = id; this.ref = F.doc(db, 'games', id); this.on = { doc() {}, status() {} }; this.d = null; this.synced = offset !== null; this.key = 0; this.away = false; }
  now() { return Date.now() + (offset || 0); }
  open() {
    this.stop = F.onSnapshot(this.ref, { includeMetadataChanges: true }, (s) => {
      if (!s.exists()) { if (!s.metadata.fromCache) this.on.doc(null); return; } const pending = s.metadata.hasPendingWrites, d = tidy(this.id, s.data({ serverTimestamps: 'estimate' })); if (!d) return this.on.doc(null);
      // The server stamps our own hello, which shows how far this device's clock is off.
      if (this.sent && !pending && d.seen) { offset = d.seen - (this.sent + Date.now()) / 2; this.sent = 0; this.synced = true; }
      const away = s.metadata.fromCache && !pending; if (away !== this.away) { this.away = away; if (this.d) this.on.status(away ? 'lost' : 'open', away ? 'Connection lost. Reconnecting' : 'Connected'); } this.d = d; this.on.doc(d, pending);
    }, () => this.on.status('lost', 'This game could not be opened. Check your connection.'));
    this.sent = Date.now(); F.updateDoc(this.ref, { ['seen.' + net.uid]: F.serverTimestamp() }).catch(() => { this.sent = 0; this.synced = true; this.on.doc(this.d, false); });
  }
  move(i, m, clk) { return F.updateDoc(this.ref, { n: i + 1, moves: [...this.d.moves.slice(0, i), m].join(' ') + ' ', last: m, at: F.serverTimestamp(), draw: '', ...(clk ? { ['clk.' + this.d.color]: Math.max(0, Math.round(clk)) } : {}) }); }
  offer(yes) { return F.updateDoc(this.ref, { draw: yes ? net.uid : '' }); }
  emote(i) { return F.updateDoc(this.ref, { em: { by: net.uid, i, k: ++this.key + Date.now() % 1e6 } }); }
  /** Write the result unless the other side already has, then tick the game off for this player. */
  async finish(win, why) { if (this.d.st === 'on') await F.updateDoc(this.ref, { st: 'over', res: { win: win || '', why } }).catch(() => {}); await clear(this.id); }
  close() { this.stop?.(); this.stop = null; }
}
/** Remove everything about this player that friends could see. Running games are resigned. */
export async function vanish() {
  if (!cloud.uid || ['off', 'rules'].includes(net.state)) return; if (net.state !== 'ready') throw new Error('not ready');
  for (const g of net.games) { if (g.st === 'on') await F.updateDoc(F.doc(db, 'games', g.id), { st: 'over', res: { win: g.color === 'w' ? 'b' : 'w', why: 'resignation' } }).catch(() => {}); if (g.st === 'ask') await (g.from === net.uid ? withdraw(g) : decline(g)).catch(() => {}); else await clear(g.id); }
  for (const f of net.friends) await unfriend(f); if (store.friendCode) await F.deleteDoc(F.doc(db, 'codes', store.friendCode)); delete store.friendCode; coded = ''; save(true);
}
