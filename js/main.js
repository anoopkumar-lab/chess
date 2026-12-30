// App shell: loads the rules core, routes between screens and keeps the tab bar in step.
import { NAME } from './name.js';
import { loadEngine, Game } from './chess.js';
import { Engine } from './engine.js';
import { buildBook } from './openings.js';
import { store, save } from './store.js';
import { $, acts, icon, toast } from './ui.js';
import * as S from './screens.js';
import { gameScreen, liveGame, resume } from './game.js';
import { loadPieces, forcedDark } from './paint.js';
import { pathScreen, levelScreen } from './path.js';
import { puzzleHome, puzzleScreen, coordsScreen } from './puzzles.js';
import { learnHome, lessonScreen, trainerHome, trainScreen } from './learn.js';
import { addFriend, watch } from './friends.js';
import { begin as beginCloud, cloud } from './cloud.js';
import { reviewScreen, analysisScreen } from './review.js';

const app = { version: '1.5.3', engine: new Engine(), core: null, go, theme };
const TABS = [['home', 'play', 'Play'], ['puzzles', 'puzzle', 'Puzzles'], ['learn', 'learn', 'Learn'], ['analysis', 'review', 'Analyse'], ['you', 'you', 'You']];
const ROUTES = {
  home: [S.home, 'home'], bots: [S.bots, 'home'], echo: [S.echo, 'home'], friend: [S.friend, 'home'], join: [S.join, 'home'], add: [addFriend, 'home'], game: [gameScreen], puzzles: [puzzleHome, 'puzzles'], puzzle: [puzzleScreen], path: [pathScreen, 'puzzles'], level: [levelScreen], coords: [coordsScreen],
  learn: [learnHome, 'learn'], lesson: [lessonScreen], trainer: [trainerHome, 'learn'], train: [trainScreen], review: [reviewScreen], analysis: [analysisScreen, 'analysis'], you: [S.you, 'you'], settings: [S.settings, 'you'],
};
let leave = null, cur = '', scroll = {};
function go(route, force) { if (location.hash.slice(1) === route) { if (force) render(); } else { location.hash = route; } }
function render() {
  const route = location.hash.slice(1) || 'home', [name, ...rest] = route.split('/'), R = ROUTES[name] || ROUTES.home, main = $('#main');
  scroll[cur] = main.scrollTop; leave?.(); leave = null; for (const s of document.querySelectorAll('.scrim')) if (!s.querySelector('.full')) s.remove();
  cur = route; app.board = null; const root = document.createElement('div'); root.className = 'screen'; main.replaceChildren(root); document.body.classList.toggle('focus', !R[1]);
  for (const b of document.querySelectorAll('nav button')) { const on = b.dataset.r === R[1]; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); }
  if (name === 'game' && !liveGame()) resume(app);
  leave = R[0](app, root, rest.join('/')) || null; main.scrollTop = R[1] === name ? scroll[route] || 0 : 0;
}
const dark = matchMedia('(prefers-color-scheme: dark)');
const forced = forcedDark(); // a browser that darkens pages itself gets our own dark theme, which needs no darkening
function theme() { const d = store.set.theme === 'dark' || (store.set.theme === 'auto' && (dark.matches || forced)); $('meta[name=color-scheme]').content = d ? 'only dark' : 'only light'; document.documentElement.dataset.theme = d ? 'dark' : 'light'; $('meta[name=theme-color]').content = d ? '#1b1421' : '#f4eff6'; }
dark.addEventListener('change', theme); theme();
$('nav').innerHTML = TABS.map(([r, i, l]) => `<button data-act="tab" data-r="${r}">${icon(i, 24)}<span>${l}</span></button>`).join(''); acts($('nav'), { tab: (d) => go(d.r, true) });
try {
  const bytes = await fetch(new URL('./engine.wasm', import.meta.url)).then((r) => { if (!r.ok) throw new Error(); return r.arrayBuffer(); });
  [app.core] = await Promise.all([loadEngine(bytes, 0), loadPieces()]); buildBook(Game, app.core); addEventListener('hashchange', render); render(); $('#boot')?.remove(); if (!store.onboarded) S.welcome(app);
  watch(app, () => { if ((cur || 'home') === 'home' && !document.querySelector('.scrim')) render(); });
  let seen = ''; beginCloud(() => { dispatchEvent(new Event('chess-cloud')); if (cloud.state !== 'ok') return; app.theme(); const now = [store.games.length, store.puzzles.solved, store.name, store.look, Object.keys(store.lessons).length].join(); if (now !== seen && ['home', 'you', 'puzzles', 'learn', 'path'].includes(cur || 'home') && !document.querySelector('.scrim')) render(); seen = now; });
} catch (e) { console.error(e); $('#boot').innerHTML = `<p>${NAME} could not start.</p><p>Check your connection and reload the page.</p>`; }
addEventListener('unhandledrejection', (e) => console.error(e.reason));
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').then((r) => r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) toast(`An update is ready. It applies next time you open ${NAME}.`); }); })).catch(() => {});
let lock; const awake = async () => { try { if (!document.hidden && document.body.classList.contains('focus')) lock = await navigator.wakeLock?.request('screen'); else { await lock?.release(); lock = null; } } catch { /* not supported */ } }; addEventListener('hashchange', awake); document.addEventListener('visibilitychange', awake);
window.tabiya = app; void save;
