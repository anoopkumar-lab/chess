import { store, save, dayStreak } from './store.js';
import { BOTS } from './bots.js';
import { COURSES } from './lessons/index.js';
import { play } from './sound.js';
import { pathTotals, levelStars } from './path.js';
import { LEVELS } from './path-plan.js';
import { toast, day } from './ui.js';
const wins = () => Object.values(store.beaten).reduce((a, b) => a + (b[0] > 0), 0);
const camp = (c) => BOTS.filter((b) => b.camp === c).every((b) => store.beaten[b.id]?.[0]);
const lessons = () => Object.values(store.lessons).filter((l) => l.done).length;
export const BADGES = [
  ['first', 'First steps', 'Finish a game', () => store.games.length > 0], ['win', 'On the board', 'Beat any bot', () => wins() > 0], ['camp1', 'Out of the Meadow', 'Beat every bot in the Meadow', () => camp('meadow')], ['camp3', 'Across the river', 'Beat every bot at River Crossing', () => camp('river')],
  ['camp4', 'High Pass', 'Beat every bot in the High Pass', () => camp('pass')], ['master', 'Master slayer', 'Beat a bot rated 2200 or more', () => BOTS.some((b) => b.r >= 2200 && store.beaten[b.id]?.[0])], ['summit', 'Summit', 'Beat Ada Sterling', () => !!store.beaten.zenith?.[0]],
  ['giant', 'Giant killer', 'Beat an opponent rated 300 above you', (c) => c?.mine === 1 && c.game.rated && c.game.opp.r - (store.ratings[c.game.pool]?.r || 0) > 270], ['mini', 'Miniature', 'Win by checkmate within 20 moves', (c) => c?.mine === 1 && c.game.result.reason === 'checkmate' && c.game.game.ply <= 40],
  ['echo5', 'Hall of mirrors', 'Beat Echo five times', () => store.echo.lost >= 5], ['p10', 'Sharp eye', 'Solve 10 puzzles', () => store.puzzles.solved >= 10], ['p100', 'Tactician', 'Solve 100 puzzles', () => store.puzzles.solved >= 100], ['p1000', 'Thousand sails', 'Solve 1,000 puzzles', () => store.puzzles.solved >= 1000],
  ['s10', 'On fire', 'Solve 10 puzzles in a row', () => store.puzzles.bestStreak >= 10], ['rush', 'Rush hour', 'Score 20 in Puzzle Rush', () => Math.max(0, ...Object.values(store.puzzles.rush)) >= 20], ['fix', 'No repeat', 'Fix 5 of your own mistakes', () => (store.puzzles.fixed || 0) >= 5],
  ['path1', 'On the path', 'Pass the first stage of the Puzzle Path', () => pathTotals().stages >= 1], ['path4', 'Halfway up', 'Pass four stages of the Puzzle Path', () => pathTotals().stages >= 4], ['path7', 'Pathfinder', 'Finish the Puzzle Path', () => pathTotals().stages >= 7], ['stars', 'Star collector', 'Get three stars on ten path levels', () => LEVELS.filter((l) => levelStars(l.id) === 3).length >= 10],
  ['l5', 'Student', 'Finish 5 lessons', () => lessons() >= 5], ['l30', 'Scholar', 'Finish 30 lessons', () => lessons() >= 30], ['lall', 'Graduate', 'Finish every lesson', () => COURSES.every((c) => c.lessons.every((l) => store.lessons[l.id]?.done))], ['w1', 'Seven days', 'Play seven days in a row', () => dayStreak(day()) >= 7],
].map(([id, name, how, test]) => ({ id, name, how, test }));
export function award(app, ctx) { for (const b of BADGES) if (!store.badges[b.id] && b.test(ctx)) { store.badges[b.id] = Date.now(); save(); setTimeout(() => { toast(`Badge earned: ${b.name}`); play('good'); }, 1800); } }
