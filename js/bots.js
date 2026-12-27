// The Ascent: 28 invented opponents from the meadow to the summit, some shaped by the great eras of chess. Ratings are on the scale measured by tools/calibrate.mjs.
// look: portrait recipe for avatar(). style: percent weights for king attack and piece mobility. likes: opening names.
import { FACES, person } from './faces.js';
export const CAMPS = [
  { id: 'meadow', name: 'The Meadow', note: 'New to chess' }, { id: 'woods', name: 'The Woods', note: 'Beginner' },
  { id: 'river', name: 'River Crossing', note: 'Casual player' }, { id: 'pass', name: 'The High Pass', note: 'Club player' },
  { id: 'glacier', name: 'The Glacier', note: 'Expert' }, { id: 'ridge', name: 'The Ridge', note: 'Master' }, { id: 'summit', name: 'The Summit', note: 'Grandmaster and beyond' },
];
const b = (id, name, camp, r, look, line, bio, style = {}, likes = []) => ({ id, name, camp, r, look, line, bio, style, likes });
export const BOTS = [
  b('pip', 'Toby Finch', 'meadow', 200, 'pip #9fd0ee #e0533f', 'I learned the knight today!', 'Seven years old and three weeks into chess. Toby forgets to look at your threats.'),
  b('clover', 'Rosie Bell', 'meadow', 300, 'clover #f6c667 #7a4fa0', 'Pawns first, plans later.', 'The keenest member of the school chess club. Rosie pushes every pawn she can reach.', { attack: 60 }),
  b('puddle', 'Gus Barlow', 'meadow', 400, 'puddle #b4d69a #3f6ea8', 'Is this the horse one?', 'Learned the rules to play with his kids, and now loses to all three. Gus trades anything for anything.', { mobility: 60 }),
  b('bramble', 'Grace Adeyemi', 'meadow', 500, 'bramble #eeb0b6 #5b4a8a', 'Take your time, dear.', 'A retired teacher who hides behind her pawns and waits for you to rush.', { attack: 40, mobility: 70 }),
  b('fern', 'Leo Santos', 'woods', 600, 'fern #c3b0ea #e08a2e', 'Knights are the coolest.', 'Skips homework for chess. Leo jumps his knights into your camp early.', { attack: 140 }, ['Vienna', 'Four Knights']),
  b('biscuit', 'Danny Flynn', 'woods', 700, 'biscuit #93d3c4 #3f4a5e', 'Your queen looks lonely.', 'A student who learned from late-night videos. Danny chases your queen everywhere.', { attack: 160 }, ['Italian', 'Scandinavian']),
  b('mallow', 'Priya Menon', 'woods', 800, 'mallow #f3b892 #3f7d5a', 'I follow the main line.', 'Studies openings on the train. Priya plays the first moves well, then the book runs out.', {}, ['Italian', 'Queen\'s Gambit']),
  b('tansy', 'Chloe Marsh', 'woods', 900, 'tansy #9fb2d4 #2f3a56', 'I meant to do that.', 'Streams her games to eleven loyal viewers. Every blunder was a plan, and some of them really were.', { attack: 120 }, ['Scotch', 'Sicilian']),
  b('rusty', 'Frankie Doyle', 'river', 1000, 'rusty #a9cbe0 #a8483a', 'Fell for it?', 'Has hustled the same park table for forty years. Look twice at every gift.', { attack: 150 }, ['Danish', 'Englund', 'Fried Liver']),
  b('odette', 'Amara Cole', 'river', 1100, 'odette #f6c667 #6b3f86', 'Feel the rhythm.', 'A jazz drummer who plays quick, natural moves and keeps her pieces busy.', { mobility: 140 }, ['Italian', 'Caro-Kann']),
  b('scout', 'Hana Mori', 'river', 1200, 'scout #b4d69a #8a3b46', 'That pawn was free, yes?', 'An accountant who counts everything. Hana takes loose pawns and dares you to prove it wrong.', { attack: 70 }, ['Queen\'s Gambit Accepted', 'Petrov']),
  b('burdock', 'Walter Stone', 'river', 1300, 'burdock #eeb0b6 #36577e', 'Not one step back.', 'Drove night trains for thirty years. A stubborn defender with a very solid shell.', { attack: 60, mobility: 90 }, ['London', 'French']),
  b('capra', 'Sofia Ricci', 'pass', 1400, 'capra #c3b0ea #d9822e', 'Good squares, good life.', 'Captain of her local club. Sofia fights for outposts and never leaves them.', {}, ['Caro-Kann', 'English']),
  b('juniper', 'Tomas Havel', 'pass', 1500, 'juniper #93d3c4 #3c3a48', 'Why hurry into the centre?', 'A dreamer from the coffee houses of the 1920s. Attacks your centre from far away.', { attack: 80, mobility: 120 }, ['Réti', 'Slav']),
  b('grit', 'Jasper Thorne', 'pass', 1600, 'grit #f3b892 #3a5a46', 'Material is for cowards.', 'A gambler from the romantic age, when kings were hunted. Jasper charges and never turns around.', { attack: 190 }, ['King\'s Gambit', 'Grand Prix', 'Dragon']),
  b('sable', 'Nadia Orlova', 'pass', 1700, 'sable #9fb2d4 #2f3a56', 'I can wait.', 'Raised on training camps and long winters. Builds pressure move by move until you crack.', { attack: 130, mobility: 120 }, ['Ruy Lopez', 'Najdorf']),
  b('mira', 'Mei Tan', 'glacier', 1800, 'mira #9fd0ee #c94a4a', 'I saw that three moves ago.', 'Fourteen, and already beating the grown-ups. Sharp tactics and a clear eye for loose pieces.', { attack: 140 }, ['Scotch', 'Sveshnikov']),
  b('noctis', 'Rafael Montoya', 'glacier', 1900, 'noctis #f0cf86 #4a3b56', 'It is all quite simple.', 'The gentleman champion of the 1920s. Swaps queens with a smile and wins the endgame.', { attack: 60, mobility: 110 }, ['Berlin', 'Exchange', 'Catalan']),
  b('orso', 'Boris Melnik', 'glacier', 2000, 'orso #b4d69a #5a5048', 'No rush.', 'An engineer who plays chess like one. Heavy, exact and very hard to move.', { attack: 90 }, ['Queen\'s Gambit Declined', 'Closed']),
  b('vesper', 'Zara Quinn', 'glacier', 2100, 'vesper #eeb0b6 #2f6f86', 'Rules are for opening books.', 'Punk guitarist by night, giant killer by weekend. Finds the move you did not consider.', { attack: 150, mobility: 130 }, ['Benko', 'Alekhine', 'King\'s Indian']),
  b('aquila', 'Emil Strand', 'ridge', 2200, 'aquila #c3b0ea #5a3f36', 'First restrain, then destroy.', 'A stern professor who wrote the book, then argued with it. Controls space and drops on a weakness.', { mobility: 130 }, ['Queen\'s Gambit', 'Nimzo-Indian']),
  b('tala', 'Juris Kalve', 'ridge', 2300, 'tala #a9c6bd #2f2b38', 'Two plus two can be five.', 'Those eyes have frightened grandmasters. Juris sacrifices first and explains later.', { attack: 170 }, ['Najdorf', 'Marshall', 'Sämisch']),
  b('isolde', 'Eszter Lakatos', 'ridge', 2400, 'isolde #f3b892 #2f6b56', 'Beauty is accuracy.', 'A prodigy who beat the men’s champions before she turned sixteen. Classical chess without visible effort.', {}, ['Catalan', 'Ruy Lopez', 'Slav']),
  b('khan', 'Davit Barsamov', 'ridge', 2500, 'khan #9fb2d4 #2a3350', 'I prepared this at home.', 'A storm in a suit. Deep preparation, relentless attack and no mercy.', { attack: 120, mobility: 115 }, ['Grünfeld', 'Najdorf']),
  b('leona', 'Robbie Falk', 'summit', 2650, 'leona #d7c6a4 #5b4632', 'I like the moment they break.', 'A lone genius from the 1970s who taught himself in a tiny flat. Plays every game to win.', { attack: 115 }, ['Ruy Lopez', 'Nimzo-Indian']),
  b('ryu', 'Vikram Iyer', 'summit', 2800, 'ryu #f6c667 #345f8f', 'Already? I was enjoying this.', 'The fastest mind in the game, and the friendliest. World-class, with a taste for complications.', { attack: 140 }, ['Dragon', 'King\'s Indian', 'Grünfeld']),
  b('aurora', 'Soren Halvik', 'summit', 3000, 'aurora #b9cfda #2f3e5a', 'There is still something here.', 'The modern champion. Turns a tiny edge into a win, for hours if he must. Beyond almost any human.', {}, ['Berlin', 'Queen\'s Gambit Declined', 'Catalan']),
  b('zenith', 'Ada Sterling', 'summit', 3200, 'zenith #4a4a7a #dfe6f2', 'I have already seen this game.', 'No one knows where she trained. The engine at full power, with nothing held back.', {}, []),
];
export const botById = (id) => BOTS.find((x) => x.id === id);

/** A small portrait. look: "name #background #clothes", where name is a recipe in faces.js, the plain "you" figure or Echo's rings. */
export function avatar(look, size = 48, mood = '') {
  const [kind, m, a] = look.split(' '); if (Object.hasOwn(FACES, kind)) return person(kind, m, a, size, mood);
  const c = (r, f) => `<circle cx="32" cy="32" r="${r}" fill="${f}"/>`;
  return `<svg class="avatar" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">${kind === 'echo' ? c(22, m) + c(15, a) + c(9, m) + c(4, '#fff') : `<circle cx="32" cy="25" r="11" fill="${m}"/><path d="M12 58q2-20 20-20t20 20z" fill="${m}"/>`}</svg>`;
}
/** Before 1.1.0 the bots were animals. Their ids are unchanged, so records carry over; this updates names in saved games. */
export function renameOld(opp) { const x = opp?.name && botById(opp.name.normalize('NFD').replace(/[^A-Za-z]/g, '').toLowerCase()); return x ? { ...opp, name: x.name, look: x.look } : opp; }
