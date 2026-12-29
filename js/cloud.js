// Optional sign-in. Progress is kept in one private record per player and merged, never overwritten.
import CONFIG from './cloud-config.js';
import { store, save, fresh, adopt } from './store.js';
import { merge, trim, canon } from './merge.js';
const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-', KEY = 'chess-rivals.sync', LIMIT = 900000, GAP = 60000, MENUS = ['', 'home', 'bots', 'echo', 'puzzles', 'path', 'learn', 'trainer', 'you', 'settings'];
let cfg = CONFIG, S = {}, sdk = null, auth = null, site = null, fire = null,  user = null, busy = null, timer = 0, sentAt = 0, onChange = () => {};
try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { S = {}; }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { try { localStorage.setItem(KEY, JSON.stringify({ ...S, base: null, pend: null })); } catch { /* storage is full; the next sync still merges */ } } };
export const cloud = { get on() { return !!cfg; }, get user() { return user && { email: user.email || 'Signed in' }; }, get uid() { return user?.uid || ''; }, get waiting() { return !!S.in && !user; }, state: '', get at() { return S.at || 0; } };
const tell = (state) => { cloud.state = state; onChange(); dispatchEvent(new Event('chess-user')); };
/** Load Google's sign-in library. Fetched on the screens that offer sign-in, and at start for people who are signed in. */
export function ready() {
  if (!cfg) return Promise.reject(new Error('off'));
  return (sdk ||= (async () => { const [A, B] = await Promise.all([import(SDK + 'app.js'), import(SDK + 'auth.js')]); site = A.initializeApp(cfg); auth = B.getAuth(site); await auth.authStateReady(); return B; })().catch((e) => { sdk = null; throw e; }));
}
/** The live database, for friends and their games. */
export function firestore() {
  return (fire ||= (async () => { await ready(); const F = await import(SDK + 'firestore.js'), db = F.getFirestore(site); if (cfg.emulator) F.connectFirestoreEmulator(db, '127.0.0.1', cfg.emulator, { mockUserToken: { sub: user.uid, user_id: user.uid } }); return { F, db }; })().catch((e) => { fire = null; throw e; }));
}
const WORDS = { 'auth/popup-blocked': 'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.', 'auth/network-request-failed': 'No connection. Try again when you are online.', 'auth/unauthorized-domain': 'This web address is not allowed to sign in yet.', 'auth/operation-not-supported-in-this-environment': 'Sign-in does not work here. Open the app in your browser and try again.' };
/** Returns '' when signed in, or a sentence that says what went wrong. ask() decides whether another account may replace the progress here. */
export async function signIn(ask) {
  let B; try { B = await ready(); } catch { return 'Sign-in could not load. Check your connection and try again.'; }
  try { const p = new B.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); const r = await B.signInWithPopup(auth, p); if (S.uid && S.uid !== r.user.uid) { if (!await ask()) { await B.signOut(auth); return 'You are not signed in. Nothing changed.'; } await start(r.user, true); return 'swap'; } else await start(r.user); return cloud.state === 'error' ? 'You are signed in, but your progress could not be saved online yet. It will try again.' : ''; }
  catch (e) { return ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code) ? 'Sign-in was closed.' : WORDS[e.code] || 'Sign-in did not work. Please try again.'; }
}
async function start(u, swap) { user = u; const other = S.uid !== u.uid; if (other) S = {}; S.uid = u.uid; S.in = 1; keep(); await sync({ swap, force: true }); }
/** Progress stays on this device after signing out. */
export async function signOut() { if (timer) await sync({ force: true }); clearTimeout(timer); timer = 0; try { const B = await ready(); await B.signOut(auth); } finally { user = null; S.in = 0; keep(); tell(''); } }
/** Remove the online copy, then sign out. */
export async function forget(first) { await first?.(); if (busy) await busy.catch(() => {}); const r = await call('DELETE'); if (!r.ok && r.status !== 404) throw new Error('delete'); S = { uid: S.uid, in: 1 }; clearTimeout(timer); timer = 0; await signOut(); }
async function call(method, query = '', body) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 20000);
  try { return await fetch(`https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/(default)/documents/players/${user.uid}${query}`, { method, signal: ctl.signal, headers: { Authorization: 'Bearer ' + await user.getIdToken(), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(body) }); } finally { clearTimeout(t); }
}
const inMenu = () => MENUS.includes(location.hash.slice(1).split('/')[0]) && !document.querySelector('.scrim .end');
/** Bring this device and the online copy together. swap: take the online copy as it is. */
export function sync({ swap = false, force = false } = {}) {
  if (!user) return Promise.resolve(); if (busy) return busy; if (!force && !inMenu()) return Promise.resolve();
  tell('busy'); return (busy = (async () => {
    for (let go = 0; go < 4; go++) {
      const r = await call('GET'); let far = null, stamp = null, log = []; if (r.ok) { const d = await r.json(), f = d.fields; stamp = d.updateTime; if (+f.v.integerValue > 1) throw Object.assign(new Error('newer'), { newer: 1 }); far = JSON.parse(f.data.stringValue); log = (f.log?.stringValue || '').split(','); if (far?.v !== 1) throw new Error('unreadable'); } else if (r.status !== 404) throw new Error('read ' + r.status);
      // Did our last upload arrive even though the answer never did? Then that upload is what both sides agreed on.
      if (S.pend) { if (log.includes(S.pend.id)) S.base = S.pend.data; S.pend = null; }
      const all = swap ? { ...fresh(), ...far } : far ? merge(store, far, S.base || null, fresh()) : store, up = trim(all); let text = JSON.stringify(up);
      while (new Blob([text]).size > LIMIT && up.games.length > 20) { up.games = up.games.slice(0, Math.floor(up.games.length * 0.8)); text = JSON.stringify(up); }
      // Take the merged progress first, measured against the copy it came from. Whatever happens to the upload, nothing is counted twice.
      if (all !== store) adopt(all); S.base = far; const mine = JSON.parse(text), news = !far || canon(mine) !== canon(far); if (news) S.pend = { id: Math.random().toString(36).slice(2, 10), data: mine }; keep(); save(true); swap = false;
      if (news) { const w = await call('PATCH', stamp ? '?currentDocument.updateTime=' + encodeURIComponent(stamp) : '?currentDocument.exists=false', { fields: { v: { integerValue: '1' }, data: { stringValue: text }, log: { stringValue: [...log, S.pend.id].filter(Boolean).slice(-40).join(',') }, at: { timestampValue: new Date().toISOString() } } }); if ([400, 409, 412].includes(w.status) && go < 3) continue; if (!w.ok) throw new Error('write ' + w.status); sentAt = Date.now(); S.base = mine; S.pend = null; }
      S.at = Date.now(); keep(); return;
    }
    throw new Error('busy');
  })().then(() => { tell('ok'); }, (e) => { tell(e.newer ? 'newer' : 'error'); }).finally(() => { busy = null; }));
}
function later() { if (!user) return; clearTimeout(timer); timer = setTimeout(async () => { timer = 0; if (!inMenu()) return later(); await sync(); }, Math.max(4000, GAP - (Date.now() - sentAt))); }
/** Called once at start. Someone who has never signed in sends nothing to the account service. */
export function begin(changed) {
  onChange = changed; if (!cfg) return; addEventListener('chess-saved', () => { if (user && !busy && !timer) later(); });
  const back = async () => { if (!S.in || document.hidden || !navigator.onLine) return; if (!user) { try { await ready(); } catch { return; } if (!auth.currentUser) { S.in = 0; keep(); return tell(''); } if (auth.currentUser.uid !== S.uid) { S = { uid: auth.currentUser.uid, in: 1 }; } user = auth.currentUser; tell(''); return sync(); } if (Date.now() - (S.at || 0) > 5000) sync(); };
  addEventListener('online', back); document.addEventListener('visibilitychange', () => (document.hidden ? user && timer && sync() : back())); setTimeout(back, 1200);
}
/** For the browser tests only: they supply a pretend project. */
if (['localhost', '127.0.0.1'].includes(location.hostname)) try { const t = localStorage.getItem('chess-rivals.test-config'); if (t) cfg = JSON.parse(t); } catch { /* none */ }
