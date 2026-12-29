// Friends list, challenges and running games: the screens, plus the notices that appear while the app is open.
import { cloud, signIn } from './cloud.js';
import { net, follow, gameById, cleanFriendCode, myCode, lookUp, befriend, acceptFriend, unfriend, challenge, accept, decline, withdraw, clear, CloudGame, oppFrom } from './net.js';
import { store } from './store.js';
import { avatar } from './bots.js';
import { playCloud, poolOf, liveGame } from './game.js';
import { options, last, swapSheet } from './screens.js';
import { NAME } from './name.js';
import { $, acts, icon, esc, sheet, toast, confirmSheet, copy, seg } from './ui.js';
import { play } from './sound.js';
const RULES = { standard: '', chess960: 'Chess960', koth: 'King of the Hill', threecheck: 'Three-check' };
const face = (card, n = 44) => avatar(oppFrom(card, 'rapid').look, n), nameOf = (card) => oppFrom(card, 'rapid').name, pool = (g) => poolOf(g.tc, g.variant);
const terms = (g) => [g.days ? `${g.days} day${g.days > 1 ? 's' : ''} a move` : g.tc ? g.tc.name.replace('+0', ' min') : 'No clock', RULES[g.variant]].filter(Boolean).join(', ');
const link = (code) => location.href.split('#')[0] + '#add/' + code;
const send = async (text, url) => { if (navigator.share) { try { await navigator.share({ title: NAME, text, url }); } catch { /* closed */ } } else copy(url, 'Link copied'); };
const oops = (e) => { console.warn(e?.code || e); toast(e?.code === 'permission-denied' ? 'That is not allowed any more. Ask your friend for a new link.' : 'That did not work. Check your connection and try again.'); };
const left = (g) => { const h = (g.at + g.days * 864e5 - Date.now()) / 36e5; return h < 1 ? 'less than an hour left' : h < 36 ? `${Math.round(h)} hours left` : `${Math.round(h / 24)} days left`; };
const status = (g) => (g.st === 'over' ? 'Finished. See the result' : g.st === 'no' ? 'Declined your challenge' : g.st === 'ask' ? (g.from === net.uid ? 'Waiting for an answer' : 'Challenges you') : (g.myTurn ? 'Your move' : 'Their move') + (g.days && g.n ? `, ${left(g)}` : ''));
const gameRow = (g) => `<div class="list-row net-g ${g.myTurn || g.st === 'over' ? 'hot' : ''}">${face(g.card)}<span><b>${esc(nameOf(g.card))}</b><small>${esc(terms(g))}</small><em>${status(g)}</em></span>${g.st === 'ask' ? (g.from === net.uid ? `<button class="btn" data-act="gx" data-id="${g.id}">Cancel</button>` : `<button class="btn" data-act="gn" data-id="${g.id}">No</button><button class="btn primary" data-act="gy" data-id="${g.id}">Accept</button>`) : g.st === 'no' ? `<button class="btn" data-act="gc" data-id="${g.id}">OK</button>` : `<button class="btn ${g.myTurn ? 'primary' : ''}" data-act="go-g" data-id="${g.id}">${g.st === 'over' ? 'See' : g.myTurn ? 'Play' : 'Open'}</button>`}</div>`;
const friendRow = (f) => `<div class="list-row">${face(f.card)}<span><b>${esc(nameOf(f.card))}</b><small>${f.ok ? esc(best(f.card)) : f.mine ? 'Has not answered yet' : 'Wants to be your friend'}</small></span>${f.ok ? `<button class="btn primary" data-act="fc" data-id="${f.uid}">Challenge</button>` : f.mine ? '' : `<button class="btn primary" data-act="fy" data-id="${f.uid}">Accept</button>`}<button class="icon-btn" data-act="fx" data-id="${f.uid}" aria-label="Remove ${esc(nameOf(f.card))}">${icon('close', 18)}</button></div>`;
const best = (card) => { for (const [p, l] of [['rapid', 'Rapid'], ['blitz', 'Blitz'], ['bullet', 'Bullet'], ['classical', 'No clock'], ['variants', 'Variants']]) if (Array.isArray(card?.r?.[p])) return `${l} ${oppFrom(card, p).r}`; return 'No rated games yet'; };
const by = (id) => net.friends.find((f) => f.uid === id);

/** What needs attention, for the home screen. */
export const homeGames = () => { const g = net.games.filter((x) => x.st !== 'no'), f = net.friends.filter((x) => !x.ok && !x.mine); return g.length || f.length ? `<div class="stack" id="net-home">${g.slice(0, 4).map(gameRow).join('')}${g.length > 4 ? `<button class="btn" data-act="friend">All ${g.length} games</button>` : ''}${f.map(friendRow).join('')}</div>` : ''; };
export const netActs = (app) => ({
  'go-g': (d) => app.openGame(d.id), gx: (d) => withdraw(gameById(d.id)).catch(oops), gn: (d) => decline(gameById(d.id)).catch(oops), gy: (d) => take(app, gameById(d.id)), gc: (d) => clear(d.id),
  fc: (d) => ask(app, by(d.id)), fy: (d) => acceptFriend(by(d.id)).then(() => toast('You are now friends'), oops), async fx(d) { const f = by(d.id); if (f && await confirmSheet(`Remove ${nameOf(f.card)}?`, f.ok ? 'You will not be able to challenge each other. A running game carries on.' : 'The request goes away.', 'Remove')) unfriend(f).catch(oops); },
});
/** The friends part of the "Play a friend" page. It redraws itself; the page around it stays put. */
export function friendsBox(app, box) {
  if (!cloud.on) return () => {}; let code = '', busy = false;
  const draw = () => {
    if (box.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
    if (!cloud.user) { box.innerHTML = `<h2>Friends</h2><p class="fine">Sign in to keep a list of friends, challenge them with one tap and carry on a game later. Your friend needs an account too.</p><button class="btn primary" data-act="in" ${busy || cloud.waiting ? 'disabled' : ''}>${icon('you')} ${busy || cloud.waiting ? 'Signing in' : 'Sign in with Google'}</button>`; return; }
    if (net.state !== 'ready') { box.innerHTML = `<h2>Friends</h2><p class="fine">${net.state === 'rules' ? 'Friends are being set up. Please try again later.' : net.state === 'error' ? 'Your friends could not be loaded. Check your connection and open this page again.' : 'Loading your friends'}</p>`; return; }
    if (!code) { code = '…'; myCode().then((c) => { code = c; draw(); }, () => { code = ''; const e = $('#mycode', box); if (e) e.textContent = 'Not available'; }); }
    box.innerHTML = `${net.games.length ? `<h2>Games</h2><div class="stack">${net.games.map(gameRow).join('')}</div>` : ''}<h2>Friends</h2><div class="stack">${net.friends.slice().sort((a, b) => (a.ok || a.mine) - (b.ok || b.mine)).map(friendRow).join('') || '<p class="fine">No friends here yet. Send your friend link to start.</p>'}</div>
      <div class="fcode"><span><small>Your friend code</small><b class="num" id="mycode">${code}</b></span><button class="btn primary" data-act="fs">${icon('share')} Share friend link</button></div>
      <div class="row"><input id="fcode" placeholder="Friend’s code" maxlength="10" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="Friend’s code"><button class="btn" data-act="fa">Add</button></div><button class="link" data-act="fr">Get a new code</button>`;
  };
  acts(box, { ...netActs(app), async in() { busy = true; draw(); const m = await signIn(swapSheet); busy = false; if (m === 'swap') return location.reload(); if (m) toast(m); draw(); },
    fs: () => code.length === 8 && send('Be my friend on ' + NAME, link(code)), fa() { const c = cleanFriendCode($('#fcode', box).value); if (c.length !== 8) return toast('A friend code has 8 characters'); app.go('add/' + c); },
    async fr() { if (await confirmSheet('Get a new code?', 'Your old code and link stop working. Your friends stay.', 'New code')) { try { code = await myCode(true); draw(); } catch (e) { oops(e); } } } });
  draw(); addEventListener('chess-net', draw); addEventListener('chess-user', draw); return () => { removeEventListener('chess-net', draw); removeEventListener('chess-user', draw); };
}
/** The page a friend link opens. */
export function addFriend(app, root, raw) {
  const code = cleanFriendCode(raw); let who = null, state = '', dead = false;
  root.innerHTML = `<div class="page"><header class="bar"><button class="icon-btn" data-act="back" aria-label="Back">${icon('back')}</button><div class="bar-t"><b>Add a friend</b></div></header><div class="invite" id="af"></div></div>`;
  const draw = () => { const b = $('#af', root); if (!cloud.on) b.innerHTML = '<p>Friends are not available here.</p>'; else if (!cloud.user) b.innerHTML = `<p>Someone wants to play chess with you. Sign in to become friends.</p><button class="btn primary big-b" data-act="in" ${cloud.waiting ? 'disabled' : ''}>Sign in with Google</button>`;
    else if (net.state === 'rules' || net.state === 'error') b.innerHTML = '<p>Friends could not be loaded. Please try again later.</p>'; else if (net.state !== 'ready' || !state) { b.innerHTML = '<p>Looking for your friend</p>'; if (net.state === 'ready') find(); }
    else if (state === 'none') b.innerHTML = '<p>No player has that code. Ask your friend for a new link.</p>'; else if (state === 'self') b.innerHTML = '<p>This is your own link. Send it to a friend.</p>';
    else b.innerHTML = `${face(who.card, 96)}<h2>${esc(nameOf(who.card))}</h2><p>${esc(best(who.card))}</p>${state === 'found' ? '<button class="btn primary big-b" data-act="yes">Ask to be friends</button>' : `<p class="ok">${state === 'friends' ? 'You are friends.' : 'Request sent. You can play once they accept.'}</p><button class="btn big-b" data-act="list">See my friends</button>`}`; };
  let looking = false; async function find() { if (looking) return; looking = true; try { who = code.length === 8 ? await lookUp(code) : null; const f = who && by(who.uid); state = !who ? 'none' : who.uid === net.uid ? 'self' : f?.ok ? 'friends' : f?.mine ? 'asked' : 'found'; } catch (e) { oops(e); state = 'none'; } if (!dead) draw(); }
  acts(root, { back: () => app.go('friend'), list: () => app.go('friend'), async in(d, t) { t.disabled = true; const m = await signIn(swapSheet); if (m === 'swap') return location.reload(); if (m) toast(m); if (!dead) draw(); }, async yes(d, t) { t.disabled = true; try { state = await befriend(code, who); } catch (e) { oops(e); } if (!dead) draw(); } });
  draw(); addEventListener('chess-net', draw); addEventListener('chess-user', draw); return () => { dead = true; removeEventListener('chess-net', draw); removeEventListener('chess-user', draw); };
}
/** Choose the terms and send a challenge. */
function ask(app, f) {
  if (!f) return; const o = { ...last(), days: 0 }, ui = options(o, { rated: false, extra: `<div class="field"><span>Pace</span>${seg('days', [[0, 'Live'], [1, '1 day'], [3, '3 days'], [7, '7 days']], 0)}</div><p class="fine">Live uses the clock above. With days, each of you has that long for every move, and the clock is not used.</p><p class="fine">Games between people never change your rating.</p>` });
  sheet(`<div class="bot-h">${face(f.card, 76)}<div><h2>Challenge ${esc(nameOf(f.card))}</h2><p>${esc(best(f.card))}</p></div></div>${ui.html}<button class="btn primary big-b" data-act="go">Send challenge</button>`, { ...ui.handlers, go(d, t, e, close) { t.disabled = true; ui.remember(); challenge(f.uid, o).then(() => { close(); sent(app, f); }, (x) => { t.disabled = false; oops(x); }); return false; } });
}
function sent(app, f) { app.go('friend'); sheet(`<h2>Challenge sent</h2><p>It pops up for ${esc(nameOf(f.card))} if the app is open. Otherwise it waits for them. You can also send a nudge.</p><div class="row"><button class="btn" data-act="x2">Done</button><button class="btn primary" data-act="nudge">${icon('share')} Send a nudge</button></div>`, { x2() {}, nudge() { send(`I challenged you on ${NAME}`, location.href.split('#')[0] + '#friend'); } }); }
async function take(app, g) { if (!g) return; try { await accept(g); app.openGame(g.id); } catch (e) { oops(e); } }

/** Watch for news while the app is open. */
export function watch(app, redraw) {
  const known = new Map(); let first = true, home = '';
  app.openGame = async (id) => { const g = gameById(id); if (!g) return toast('This game is no longer available'); if (store.games.some((x) => x.id === id)) { clear(id); return app.go('review/' + id); } playCloud(app, new CloudGame(id), g, oppFrom(g.card, pool(g))); };
  app.rematch = async (g) => { const f = by(g.foe); if (!f?.ok) return toast('You are not friends any more'); const back = net.games.find((x) => x.st === 'ask' && x.from === g.foe); if (back) return take(app, back); if (net.games.some((x) => x.st === 'ask' && x.foe === g.foe)) return toast('Your challenge is waiting for an answer'); try { await challenge(g.foe, { variant: g.variant, tc: g.tc?.name || '', days: g.days, color: g.color === 'w' ? 'b' : 'w' }); toast(`Rematch sent to ${g.opp.name}`); } catch (e) { oops(e); } };
  const playing = () => location.hash === '#game' && !!liveGame(), busy = () => document.body.classList.contains('focus') && !(location.hash === '#game' && !liveGame());
  let shown = null; const popped = new Set();
  const pop = () => {
    if (shown && gameById(shown.id)?.st !== 'ask') { shown.s.close(); shown = null; } if (shown || busy() || document.querySelector('.scrim .full, .promo')) return; const g = net.games.find((x) => x.st === 'ask' && x.from !== net.uid && !popped.has(x.id)); if (!g) return; popped.add(g.id); play('start');
    const s = sheet(`<div class="end">${face(g.card, 88)}<h2>${esc(nameOf(g.card))} challenges you</h2><p>${esc(terms(g))}. You play ${g.color === 'w' ? 'White' : 'Black'}.</p></div><div class="row"><button class="btn" data-act="no">Decline</button><button class="btn primary" data-act="yes">Accept</button></div>`, { yes: () => { take(app, g); }, no: () => { decline(g).catch(oops); } }, { onClose: () => { shown = null; } }); shown = { id: g.id, s };
  };
  addEventListener('chess-user', follow); addEventListener('hashchange', () => setTimeout(pop, 300));
  addEventListener('chess-net', () => {
    if (net.state !== 'ready') { known.clear(); first = true; } else {
      for (const g of net.games) { const k = known.get(g.id), here = location.hash === '#game' && liveGame()?.id === g.id; known.set(g.id, { st: g.st, n: g.n }); if (first || here) continue; const name = nameOf(g.card);
        if (!k && g.st === 'ask' && g.from !== net.uid && busy()) toast(`${name} challenges you. You will find it on the Play tab.`);
        if (k?.st === 'ask' && g.st === 'on' && g.from === net.uid) { if (busy() || playing() || g.days) toast(`${name} accepted your challenge`); else { for (const s of document.querySelectorAll('.scrim')) s.remove(); app.openGame(g.id); } }
        if (k?.st === 'ask' && g.st === 'no') toast(`${name} declined your challenge`); if (k?.st === 'on' && g.st === 'on' && g.n > k.n && g.myTurn) { toast(`${name} moved. It is your turn.`); play('tick'); } if (k?.st === 'on' && g.st === 'over') toast(`Your game with ${name} has finished`); }
      for (const id of known.keys()) if (!gameById(id)) known.delete(id); first = false; pop();
    }
    const h = homeGames(); if (h !== home) { home = h; redraw(); }
  });
  follow();
}
