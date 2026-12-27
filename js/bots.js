// The Ascent: 28 opponents from the meadow to the summit. Ratings are on the scale measured by tools/calibrate.mjs.
// look: portrait recipe for avatar(). style: percent weights for king attack and piece mobility. likes: opening names.
export const CAMPS = [
  { id: 'meadow', name: 'The Meadow', note: 'New to chess' }, { id: 'woods', name: 'The Woods', note: 'Beginner' },
  { id: 'river', name: 'River Crossing', note: 'Casual player' }, { id: 'pass', name: 'The High Pass', note: 'Club player' },
  { id: 'glacier', name: 'The Glacier', note: 'Expert' }, { id: 'ridge', name: 'The Ridge', note: 'Master' }, { id: 'summit', name: 'The Summit', note: 'Grandmaster and beyond' },
];
const b = (id, name, camp, r, look, line, bio, style = {}, likes = []) => ({ id, name, camp, r, look, line, bio, style, likes });
export const BOTS = [
  b('pip', 'Pip', 'meadow', 200, 'mouse #cdb7c9 #f3a5b5', 'I learned the knight today!', 'A mouse who has just learned the rules. Pip forgets to look at your threats.'),
  b('clover', 'Clover', 'meadow', 300, 'rabbit #e9e1d6 #e79aa8', 'Pawns first, plans later.', 'Clover hops forward with every pawn she can reach.', { attack: 60 }),
  b('puddle', 'Puddle', 'meadow', 400, 'duck #f4cf57 #e88a2d', 'Is this the horse one?', 'Cheerful and careless. Puddle trades anything for anything.', { mobility: 60 }),
  b('bramble', 'Bramble', 'meadow', 500, 'hedgehog #8d6b52 #e9d3b8', 'Mind the spikes.', 'Curls up behind pawns and waits for you to make a mistake.', { attack: 40, mobility: 70 }),
  b('fern', 'Fern', 'woods', 600, 'frog #7fb069 #dff0c8', 'Leap before you look.', 'Loves knights and jumps them into your camp early.', { attack: 140 }, ['Vienna', 'Four Knights']),
  b('biscuit', 'Biscuit', 'woods', 700, 'dog #c98f56 #f3dfc4', 'Fetch the queen!', 'A loyal opponent who chases your queen everywhere.', { attack: 160 }, ['Italian', 'Scandinavian']),
  b('mallow', 'Mallow', 'woods', 800, 'sheep #f2eee6 #5a4a52', 'I follow the main line.', 'Copies good opening moves, then gets lost.', {}, ['Italian', 'Queen\'s Gambit']),
  b('tansy', 'Tansy', 'woods', 900, 'cat #e6a04e #fff0d9', 'I meant to do that.', 'Pretends every blunder was a plan. Some of them are.', { attack: 120 }, ['Scotch', 'Sicilian']),
  b('rusty', 'Rusty', 'river', 1000, 'fox #d9693a #fbe7d3', 'Fell for it?', 'Sets simple traps. Look twice at every gift.', { attack: 150 }, ['Danish', 'Englund', 'Fried Liver']),
  b('odette', 'Odette', 'river', 1100, 'otter #8a6a55 #e8d4bf', 'Go with the flow.', 'Plays quick, natural moves and keeps pieces active.', { mobility: 140 }, ['Italian', 'Caro-Kann']),
  b('scout', 'Scout', 'river', 1200, 'raccoon #8f97a3 #e9ecef', 'Finders, keepers.', 'Grabs loose pawns and dares you to prove it wrong.', { attack: 70 }, ['Queen\'s Gambit Accepted', 'Petrov']),
  b('burdock', 'Burdock', 'river', 1300, 'badger #4c4a55 #f2f0ee', 'Not one step back.', 'A stubborn defender with a very solid shell.', { attack: 60, mobility: 90 }, ['London', 'French']),
  b('capra', 'Capra', 'pass', 1400, 'goat #dcd6cc #a68c6d', 'Higher ground wins.', 'Fights for outposts and never leaves them.', {}, ['Caro-Kann', 'English']),
  b('juniper', 'Juniper', 'pass', 1500, 'deer #b8845a #f0dcc3', 'Quiet moves travel far.', 'Graceful positional play. Punishes weak pawns.', { attack: 80, mobility: 120 }, ['Réti', 'Slav']),
  b('grit', 'Grit', 'pass', 1600, 'boar #6d5348 #d9b8a4', 'Straight at the king.', 'Charges at castled kings and rarely turns around.', { attack: 190 }, ['King\'s Gambit', 'Grand Prix', 'Dragon']),
  b('sable', 'Sable', 'pass', 1700, 'wolf #6b7686 #dfe5ec', 'The pack is patient.', 'Builds pressure move by move before the bite.', { attack: 130, mobility: 120 }, ['Ruy Lopez', 'Najdorf']),
  b('mira', 'Mira', 'glacier', 1800, 'lynx #c7a27c #f5e8d8', 'I saw that three moves ago.', 'Sharp tactics and a clear eye for loose pieces.', { attack: 140 }, ['Scotch', 'Sveshnikov']),
  b('noctis', 'Noctis', 'glacier', 1900, 'owl #7d6a8f #e6dbe9', 'Let us talk about the endgame.', 'Swaps queens early and outplays you afterwards.', { attack: 60, mobility: 110 }, ['Berlin', 'Exchange', 'Catalan']),
  b('orso', 'Orso', 'glacier', 2000, 'bear #6e5040 #d8b796', 'No rush.', 'Heavy, slow and very hard to move.', { attack: 90 }, ['Queen\'s Gambit Declined', 'Closed']),
  b('vesper', 'Vesper', 'glacier', 2100, 'bat #4b4460 #a898c4', 'Blind spots are my home.', 'Finds the move you did not consider.', { attack: 150, mobility: 130 }, ['Benko', 'Alekhine', 'King\'s Indian']),
  b('aquila', 'Aquila', 'ridge', 2200, 'eagle #7a5638 #f6f1e6', 'Altitude is an advantage.', 'Controls space, then drops on a weakness.', { mobility: 130 }, ['Queen\'s Gambit', 'Nimzo-Indian']),
  b('tala', 'Tala', 'ridge', 2300, 'tiger #e08a3c #fff1dc', 'One leap is enough.', 'A ferocious attacker who sacrifices with pleasure.', { attack: 170 }, ['Najdorf', 'Marshall', 'Sämisch']),
  b('isolde', 'Isolde', 'ridge', 2400, 'swan #f6f5f2 #e88a2d', 'Elegance is efficiency.', 'Classical chess without visible effort.', {}, ['Catalan', 'Ruy Lopez', 'Slav']),
  b('khan', 'Khan', 'ridge', 2500, 'snow #cfd6dd #f7f9fb', 'You will not hear me coming.', 'A snow leopard with deep preparation and no mercy.', { attack: 120, mobility: 115 }, ['Grünfeld', 'Najdorf']),
  b('leona', 'Leona', 'summit', 2650, 'lion #d9a441 #f6dfae', 'Bring your best.', 'Grandmaster strength. Plays the whole board at once.', { attack: 115 }, ['Ruy Lopez', 'Nimzo-Indian']),
  b('ryu', 'Ryū', 'summit', 2800, 'dragon #3f8f86 #bfe6d8', 'I have waited a thousand years for a good game.', 'World-class strength, with a taste for complications.', { attack: 140 }, ['Dragon', 'King\'s Indian', 'Grünfeld']),
  b('aurora', 'Aurora', 'summit', 3000, 'phoenix #d2574b #f6c65b', 'Every loss burns. Rise again.', 'Beyond any human player.', {}, ['Berlin', 'Queen\'s Gambit Declined', 'Catalan']),
  b('zenith', 'Zenith', 'summit', 3200, 'yeti #dfe9f5 #7aa2c9', 'There is no higher camp.', 'The engine at full power, with nothing held back.', {}, []),
];
export const botById = (id) => BOTS.find((x) => x.id === id);

/** Flat, original portraits drawn from a short recipe: "animal main accent". */
export function avatar(look, size = 48) {
  const [kind, m, a] = look.split(' '), ink = '#2a2130';
  const tri = (x1, y1, x2, y2, x3, y3, c) => `<path d="M${x1} ${y1}L${x2} ${y2}L${x3} ${y3}Z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`;
  const c = (x, y, r, f, ry) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry ?? r}" fill="${f}"/>`;
  const eyes = (y = 33, d = 9, r = 2.7, f = ink) => c(32 - d, y, r, f) + c(32 + d, y, r, f) + c(32 - d + 0.9, y - 1, 0.9, '#fff') + c(32 + d + 0.9, y - 1, 0.9, '#fff');
  const nose = (y = 41, w = 3.4) => `<path d="M${32 - w} ${y}h${2 * w}l-${w} ${w}z" fill="${ink}" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>`;
  const head = c(32, 36, 20, m, 19), pointed = tri(13, 32, 14, 9, 30, 20, m) + tri(51, 32, 50, 9, 34, 20, m) + tri(17, 24, 18, 14, 25, 20, a) + tri(47, 24, 46, 14, 39, 20, a);
  const round = c(16, 19, 8, m) + c(48, 19, 8, m) + c(16, 19, 4.5, a) + c(48, 19, 4.5, a);
  const beak = (f) => `<path d="M26 38h12l-6 10z" fill="${f}" stroke="${f}" stroke-width="2" stroke-linejoin="round"/>`;
  const P = {
    mouse: () => c(14, 20, 11, m) + c(50, 20, 11, m) + c(14, 20, 7, a) + c(50, 20, 7, a) + head + eyes() + c(32, 43, 3, a) + `<path d="M20 43l-10-2M20 46l-9 3M44 43l10-2M44 46l9 3" stroke="${ink}" stroke-width="1"/>`,
    rabbit: () => c(23, 14, 6, m, 15) + c(41, 14, 6, m, 15) + c(23, 14, 3, a, 11) + c(41, 14, 3, a, 11) + head + eyes(34) + c(32, 42, 2.6, a) + `<path d="M30 48h4v5h-4z" fill="#fff"/>`,
    duck: () => c(32, 34, 20, m, 21) + tri(29, 14, 34, 5, 37, 14, m) + eyes(30, 9) + c(32, 42, 12, a, 5.5) + `<path d="M21 42h22" stroke="${ink}" stroke-width="1" opacity=".45"/>`,
    hedgehog: () => `<path d="M8 40l3-8-3-7 7-3 1-8 8 2 4-7 6 5 7-4 3 7 8 0 0 8 6 4-4 6 2 8z" fill="${m}" stroke="${m}" stroke-width="3" stroke-linejoin="round"/>` + c(32, 40, 16, a, 14) + eyes(38, 7) + c(32, 45, 3, ink),
    frog: () => c(19, 20, 9, m) + c(45, 20, 9, m) + c(32, 38, 22, m, 17) + c(19, 20, 5.5, '#fff') + c(45, 20, 5.5, '#fff') + c(19, 20, 3, ink) + c(45, 20, 3, ink) + `<path d="M18 41q14 11 28 0" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>` + c(17, 42, 3, a) + c(47, 42, 3, a),
    dog: () => head + c(12, 32, 7, '#7d5230', 14) + c(52, 32, 7, '#7d5230', 14) + c(32, 44, 10, a, 8) + eyes(32) + c(32, 40, 3.6, ink, 2.8) + `<path d="M32 43v4q-4 3-6 1M32 47q4 3 6 1" fill="none" stroke="${ink}" stroke-width="1.4" stroke-linecap="round"/>`,
    sheep: () => [[18, 18], [32, 12], [46, 18], [12, 30], [52, 30], [14, 43], [50, 43]].map(([x, y]) => c(x, y, 10, m)).join('') + c(32, 38, 14, a, 16) + c(16, 34, 6, a, 3.5) + c(48, 34, 6, a, 3.5) + c(26, 35, 2.8, '#fff') + c(38, 35, 2.8, '#fff') + c(26, 35, 1.5, ink) + c(38, 35, 1.5, ink) + `<path d="M29 46q3 2 6 0" stroke="#fff" stroke-width="1.4" fill="none"/>`,
    cat: () => pointed + head + c(32, 44, 9, a, 6.5) + eyes(33, 9, 3) + nose(40, 2.6) + `<path d="M18 42l-9-1M18 45l-8 3M46 42l9-1M46 45l8 3M32 17v7M27 18v5M37 18v5" stroke="${ink}" stroke-width="1.3" stroke-linecap="round"/>`,
    fox: () => pointed + `<path d="M11 30q21-16 42 0-4 20-21 26Q15 50 11 30z" fill="${m}"/><path d="M12 36q12 0 20 12 8-12 20-12-6 16-20 20-14-4-20-20z" fill="${a}"/>` + eyes(34, 9) + c(32, 51, 3.4, ink, 2.6),
    otter: () => c(14, 24, 5, m) + c(50, 24, 5, m) + head + c(32, 44, 13, a, 9) + eyes(31, 10) + c(32, 40, 4.5, ink, 3) + `<path d="M22 46l-10 1M42 46l10 1M23 49l-9 4M41 49l9 4" stroke="${ink}" stroke-width="1"/>`,
    raccoon: () => pointed + head + c(32, 45, 10, a, 7) + `<path d="M12 33q9-7 20 0 11-7 20 0-3 9-11 8-6-1-9-5-3 4-9 5-8 1-11-8z" fill="${ink}"/>` + c(23, 34, 2.8, '#fff') + c(41, 34, 2.8, '#fff') + c(23, 34, 1.5, ink) + c(41, 34, 1.5, ink) + c(32, 43, 3, ink, 2.4),
    badger: () => round + c(32, 36, 20, a, 19) + `<path d="M20 18q8 8 5 30-10-2-12-14 0-10 7-16zM44 18q-8 8-5 30 10-2 12-14 0-10-7-16z" fill="${m}"/>` + c(22, 34, 2.2, '#fff') + c(42, 34, 2.2, '#fff') + c(32, 47, 4, ink, 3),
    goat: () => `<path d="M22 20Q10 14 13 3q8 4 13 13zM42 20q12-6 9-17-8 4-13 13z" fill="${a}"/>` + c(11, 32, 7, m, 4) + c(53, 32, 7, m, 4) + c(32, 34, 17, m, 19) + tri(27, 51, 37, 51, 32, 62, m) + eyes(31, 8) + c(32, 45, 6, a, 4),
    deer: () => `<path d="M22 20Q14 12 16 2M18 11l-8-4M42 20q8-8 6-18M46 11l8-4" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>` + c(12, 28, 8, m, 4.5) + c(52, 28, 8, m, 4.5) + c(32, 37, 17, m, 20) + c(32, 48, 9, a, 7) + eyes(34, 9) + c(32, 45, 3.6, ink, 2.6),
    boar: () => tri(12, 26, 13, 12, 26, 20, m) + tri(52, 26, 51, 12, 38, 20, m) + head + c(32, 44, 10, a, 7) + c(28, 44, 1.8, ink) + c(36, 44, 1.8, ink) + eyes(31, 9) + tri(19, 49, 23, 49, 20, 41, '#fff') + tri(45, 49, 41, 49, 44, 41, '#fff'),
    wolf: () => pointed + `<path d="M10 32q22-20 44 0l-6 14-16 12-16-12z" fill="${m}"/><path d="M16 40l16-2 16 2-5 9-11 9-11-9z" fill="${a}"/>` + eyes(33, 9, 2.6, '#f2b84b') + c(23, 33, 1.2, ink) + c(41, 33, 1.2, ink) + c(32, 49, 4, ink, 3),
    lynx: () => pointed + `<path d="M14 10l-2-8M50 10l2-8" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>` + tri(12, 40, 14, 54, 24, 48, a) + tri(52, 40, 50, 54, 40, 48, a) + head + c(32, 45, 9, a, 6.5) + eyes(33, 9, 3.2, '#5d8f5a') + c(23, 33, 1.5, ink) + c(41, 33, 1.5, ink) + nose(41, 2.6),
    owl: () => tri(13, 24, 12, 8, 26, 17, m) + tri(51, 24, 52, 8, 38, 17, m) + c(32, 36, 21, m, 21) + c(22, 32, 10, a) + c(42, 32, 10, a) + c(22, 32, 5, '#f2b84b') + c(42, 32, 5, '#f2b84b') + c(22, 32, 2.6, ink) + c(42, 32, 2.6, ink) + `<path d="M29 38h6l-3 7z" fill="#e88a2d"/>`,
    bear: () => round + head + c(32, 44, 10, a, 7.5) + eyes(32) + c(32, 41, 4, ink, 3) + `<path d="M32 44v4" stroke="${ink}" stroke-width="1.5"/>`,
    bat: () => tri(10, 34, 8, 6, 28, 20, m) + tri(54, 34, 56, 6, 36, 20, m) + tri(14, 26, 13, 13, 23, 20, a) + tri(50, 26, 51, 13, 41, 20, a) + head + eyes(34, 9, 3.4, '#f2b84b') + c(23, 34, 1.4, ink) + c(41, 34, 1.4, ink) + c(32, 42, 3, a, 2) + tri(27, 47, 30, 47, 28.5, 52, '#fff') + tri(34, 47, 37, 47, 35.5, 52, '#fff'),
    eagle: () => c(32, 48, 20, m, 14) + c(32, 32, 18, a, 19) + `<path d="M18 27l11 4M46 27l-11 4" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>` + eyes(33, 8, 2.6) + `<path d="M25 37q7-4 14 0-1 6-7 13-6-7-7-13z" fill="#efae35"/>`,
    tiger: () => round + head + c(32, 45, 10, a, 7) + `<path d="M32 17v8M26 18l1 6M38 18l-1 6M12 34l8 1M13 41l7-1M52 34l-8 1M51 41l-7-1" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>` + eyes(33) + nose(41, 3),
    swan: () => `<path d="M16 60q-2-22 12-28" stroke="${m}" stroke-width="13" fill="none" stroke-linecap="round"/>` + c(34, 24, 15, m, 14) + `<path d="M46 20l15 7-15 5z" fill="${a}" stroke="${a}" stroke-width="2" stroke-linejoin="round"/><path d="M38 19l9 2-1 7z" fill="${ink}"/>` + c(35, 22, 2.4, ink),
    snow: () => round + head + c(32, 45, 10, a, 7) + [[20, 24], [44, 24], [32, 21], [15, 36], [49, 36], [26, 26], [38, 26]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="none" stroke="#6d7783" stroke-width="1.7"/>`).join('') + eyes(34, 9, 3, '#6aa7c9') + c(23, 34, 1.4, ink) + c(41, 34, 1.4, ink) + nose(41, 3),
    lion: () => Array.from({ length: 14 }, (_, i) => c(32 + 21 * Math.cos(i * 0.449), 35 + 21 * Math.sin(i * 0.449), 7.5, '#9a5f27')).join('') + c(32, 36, 18, m, 17) + c(32, 45, 9, a, 6.5) + eyes(33, 8) + nose(41, 3),
    dragon: () => tri(16, 24, 9, 4, 28, 18, '#f2c14e') + tri(48, 24, 55, 4, 36, 18, '#f2c14e') + `<path d="M11 32q21-22 42 0l-5 15q-16 14-32 0z" fill="${m}"/>` + c(32, 47, 11, a, 7) + c(28, 45, 1.6, ink) + c(36, 45, 1.6, ink) + tri(28, 21, 36, 21, 32, 11, a) + eyes(33, 10, 3.6, '#f2c14e') + c(22, 33, 1.2, ink, 3) + c(42, 33, 1.2, ink, 3),
    phoenix: () => `<path d="M32 22Q20 14 24 2q6 4 8 12 2-10 9-13 1 12-9 21z" fill="${a}"/>` + c(32, 37, 20, m, 20) + tri(12, 40, 6, 52, 20, 50, a) + tri(52, 40, 58, 52, 44, 50, a) + eyes(33, 9, 3) + beak(a),
    yeti: () => `<path d="M10 58Q6 14 32 10q26 4 22 48l-6-4-5 5-5-5-6 5-6-5-5 5-5-5z" fill="${m}"/>` + c(32, 35, 14, a, 13) + eyes(33, 6, 2.6, '#fff') + c(26, 33, 1.4, ink) + c(38, 33, 1.4, ink) + `<path d="M25 41q7 4 14 0" stroke="${ink}" stroke-width="2" fill="none"/>` + tri(27, 42, 30, 42, 28.5, 46, '#fff') + tri(34, 42, 37, 42, 35.5, 46, '#fff'),
    echo: () => c(32, 32, 22, m) + c(32, 32, 15, a) + c(32, 32, 9, m) + c(32, 32, 4, '#fff'),
    you: () => c(32, 25, 11, m) + `<path d="M12 58q2-20 20-20t20 20z" fill="${m}"/>`,
  };
  return `<svg class="avatar" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">${(P[kind] || P.you)()}</svg>`;
}
