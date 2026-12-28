// The Puzzle Path: seven stages from a first checkmate to mates in three. Puzzles live in data/path.json (made by tools/path.mjs).
// from/to: puzzle ratings. lesson: a lesson to read first. tip: shown before the level.
const L = (id, name, from, to, lesson, tip) => ({ id, name, from, to, lesson, tip });
export const STAGES = [
  { id: 's1', name: 'First checkmates', blurb: 'One move ends the game. Meet each piece as a finisher.', levels: [
    L('queenmate', 'Queen mates', 399, 700, 'queen', 'The queen covers rows, columns and diagonals. Bring her close to the king, but only where a friend protects her.'),
    L('rookmate', 'Rook mates', 399, 750, 'rook', 'A rook rules a whole row. Look for a king that has no way to step off it.'),
    L('bishopmate', 'Bishop mates', 450, 950, 'bishop', 'A bishop strikes from far away. Find the diagonal that points at the king, then check that the escape squares are covered.'),
    L('knightmate', 'Knight mates', 450, 950, 'knight', 'Nothing can block a knight. Look for a king boxed in by its own pieces.'),
    L('pawnmate', 'Pawn mates', 500, 1150, 'pawn', 'Even a pawn can end the game. It gives check one square ahead, on the diagonal.') ] },
  { id: 's2', name: 'Take and stay safe', blurb: 'Collect what is free, and never leave your king in trouble.', levels: [
    L('free', 'Free pieces', 500, 850, 'hanging', 'Before every move, ask which enemy pieces have no defender. If one is free, take it.'),
    L('escape', 'Out of check', 500, 900, 'king', 'There are three ways out of check: move the king, block the line, or take the attacker. Try all three before you choose.'),
    L('choose', 'Pick the right capture', 600, 950, 'counting', 'Several captures are possible here, and only one is good. Count what you win and what you lose.'),
    L('defender', 'Remove the guard', 650, 1050, 'defender', 'If one piece is holding everything together, get rid of that piece first.') ] },
  { id: 's3', name: 'Two at once', blurb: 'Attack two things with one move. Your opponent can only save one.', levels: [
    L('knightfork', 'Knight forks', 600, 950, 'forks', 'Look for a square where your knight hits the king and something valuable together.'),
    L('otherfork', 'Forks by other pieces', 600, 950, 'forks', 'Queens, pawns, rooks, bishops and even kings can fork. Checks that also hit a loose piece are the best place to start.'),
    L('makepin', 'Make a pin', 650, 1050, 'pins', 'A pinned piece cannot move without exposing something bigger behind it. Line up a bishop, rook or queen.'),
    L('usepin', 'Use a pin', 650, 1050, 'pins', 'A pinned piece is a poor defender. Attack it again, or take what it only seems to guard.'),
    L('skewer', 'Skewers', 650, 1050, 'skewers', 'A skewer is a pin turned around: the big piece stands in front and must step aside.') ] },
  { id: 's4', name: 'Hidden attacks', blurb: 'The move you see is not always the one that hurts.', levels: [
    L('discovered', 'Discovered attacks', 700, 1100, 'discovered', 'Move one piece out of the way and the one behind it attacks. The moving piece gets a free turn.'),
    L('doublecheck', 'Discovered and double check', 650, 1100, 'discovered', 'When the uncovered attack is a check, your other piece can go almost anywhere. If both give check, the king has to move.'),
    L('trapped', 'Trap a piece', 750, 1150, 'xray', 'Some pieces have nowhere safe to go. Count the exits, then attack.'),
    L('backrow', 'The back row', 600, 1050, 'backrank', 'A castled king behind its own pawns can be caught on the last row by a rook or a queen.'),
    L('inbetween', 'The in-between move', 800, 1250, 'zwischen', 'Do not take back at once. First look for a check or a bigger threat your opponent must answer.') ] },
  { id: 's5', name: 'Special moves and escapes', blurb: 'Rare rules that win games, and ways to save lost ones.', levels: [
    L('newpiece', 'Pawn to queen', 650, 1050, 'pawn', 'A pawn close to the last row is worth much more than one point. Find a way to get it there.'),
    L('enpassant', 'En passant', 900, 1500, 'special', 'When a pawn jumps two squares and lands beside yours, you may take it as if it had moved only one. You have just one turn to do it.'),
    L('underpromo', 'Not always a queen', 700, 1500, 'underpromo', 'Sometimes a knight, rook or bishop is the better choice. Look for a knight check, and watch out for stalemate.'),
    L('perpetual', 'Save the draw', 700, 1500, 'endings', 'You are behind here, so half a point is a success. Find the move that wins enough back to hold the game.'),
    L('calm', 'Defend calmly', 650, 1150, 'defence', 'Find out what your opponent threatens before you look at your own ideas. Then stop it with the simplest move.'),
    L('fightback', 'Defend by attacking', 700, 1200, 'defence', 'A check or a pin at the right time can stop a threat and win you a move.') ] },
  { id: 's6', name: 'Patterns and endings', blurb: 'Shapes worth knowing by heart, and how to finish with few pieces.', levels: [
    L('smother', 'Smothered mate', 600, 1200, 'smothered', 'The king is buried by its own pieces, and a knight hops in.'),
    L('corridor', 'Rook and knight teamwork', 650, 1200, 'arabian', 'The knight takes away the escape squares and the rook delivers mate on the edge.'),
    L('bishops', 'Mates with bishops', 650, 1200, 'opera', 'Long diagonals cut through the king’s shelter while a rook, or a second bishop, finishes the job.'),
    L('pawnend', 'Pawn endings', 650, 1150, 'square', 'With only kings and pawns left, every single move counts. Think about who queens first.'),
    L('rookend', 'Rook endings', 700, 1150, 'rookprinciples', 'Keep your rook active. Look for checks that win a pawn or the other rook.'),
    L('queenend', 'Queen endings', 700, 1200, 'queenpawn', 'Queens fork from far away. Look for checks that also hit something loose.') ] },
  { id: 's7', name: 'Mate hunter', blurb: 'See further: one move, then two, then three.', levels: [
    L('quick1', 'Mate in one, busy boards', 700, 1050, 'scholar', 'More pieces, same question. Look at every check before you decide.'),
    L('two', 'Mate in two', 650, 1000, 'ladder', 'Your first move should leave the king almost nothing. Checks are the easiest to work out.'),
    L('overload', 'Pull the defender away', 800, 1200, 'deflect', 'Give a defender a job it cannot refuse, and its old job is left undone.'),
    L('giveup', 'Sacrifice for mate', 750, 1200, 'sacmates', 'Checkmate is worth more than any piece. Dare to give one away.'),
    L('three', 'Mate in three', 850, 1350, 'calc', 'Three moves deep. Say each reply out loud before you touch a piece.') ] },
];
export const RUN = 10, PASS = 7, TEST_N = 10, TEST_PASS = 8;
export const LEVELS = STAGES.flatMap((s) => s.levels.map((l) => ({ ...l, stage: s })));
LEVELS.forEach((l, i) => (l.no = i + 1));
export const starsOf = (n) => (n >= RUN ? 3 : n >= RUN - 1 ? 2 : n >= PASS ? 1 : 0);
/** Ten puzzles: ones not seen before come first, spread from easy to hard. */
export function choose(list, seen, n = RUN) {
  const rate = (x) => +x.split('|')[3], key = (x) => x.slice(0, x.indexOf('|')), fresh = list.filter((x) => !seen.includes(key(x))), old = list.filter((x) => seen.includes(key(x))).sort((a, b) => seen.indexOf(key(a)) - seen.indexOf(key(b)));
  const from = fresh.length >= n ? Array.from({ length: n }, (_, i) => fresh[Math.floor((i * fresh.length) / n)]) : [...fresh, ...old.slice(0, n - fresh.length)]; return from.sort((a, b) => rate(a) - rate(b));
}
