// Lesson steps: fen (omit to continue), say, arrows, marks, moves (played for you), play (you find it),
// reply (opponent's answer), hint, good, alt (also accepted), quiz/opts/a/why, stars (visit squares), drill.
export default [
{ id: 'first-steps', name: 'First steps', level: 'New to chess', blurb: 'How every piece moves, and how a game is won.', lessons: [
  { id: 'board', name: 'The board and the goal', steps: [
    { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', say: 'This is the starting position. White always moves first, then the players take turns. You win by trapping the enemy king so it cannot escape. That is called checkmate.', marks: 'e1 e8' },
    { say: 'Every square has a name: its column letter, then its row number. The marked square is e4. Move notation is built from these names.', marks: 'e4' },
    { quiz: 'What is the name of the marked square?', marks: 'c6', opts: ['f3', 'c6', 'c3'], a: 1, why: 'Column c, row 6.' },
    { say: 'Set up check: a light square sits in each player’s bottom right corner, and each queen starts on her own colour.', marks: 'h1 d1 d8' } ] },
  { id: 'rook', name: 'The rook', steps: [
    { fen: '7k/8/8/8/3R4/8/8/K7 w - - 0 1', say: 'The rook slides any distance along a row or a column. It cannot jump over pieces.', arrows: 'd4d8 d4d1 d4a4 d4h4' },
    { fen: '7k/8/8/8/3R4/8/8/K7 w - - 0 1', say: 'Visit both stars with the rook.', stars: 'd7 b7' },
    { fen: '7k/8/8/3p4/8/8/3R4/K7 w - - 0 1', say: 'You capture by landing on an enemy piece. Take the pawn.', play: 'Rxd5', good: 'Captured. The pawn leaves the board for good.' } ] },
  { id: 'bishop', name: 'The bishop', steps: [
    { fen: '7k/8/8/8/3B4/8/8/1K6 w - - 0 1', say: 'The bishop slides along diagonals. It stays on one colour for the whole game, which is why you start with two.', arrows: 'd4a7 d4g7 d4a1 d4g1' },
    { fen: 'k7/8/8/8/8/8/8/2B1K3 w - - 0 1', say: 'Visit all three stars.', stars: 'g5 d8 a5' },
    { fen: 'k7/8/5n2/8/8/8/1B6/K7 w - - 0 1', say: 'The bishop can take something on its long diagonal.', play: 'Bxf6', good: 'Long diagonals make bishops powerful.' } ] },
  { id: 'queen', name: 'The queen', steps: [
    { fen: '7k/8/8/8/3Q4/8/8/K7 b - - 0 1', say: 'The queen moves like a rook and a bishop combined. She is your strongest piece, so do not lose her cheaply.', arrows: 'd4d8 d4h4 d4a4 d4a7 d4g7 d4g1' },
    { fen: '8/7k/8/8/8/8/8/K2Q4 w - - 0 1', say: 'Visit the stars. Each one is a single move away.', stars: 'a4 e8 e3' },
    { quiz: 'Which pieces does the queen combine?', opts: ['Rook and knight', 'Bishop and knight', 'Rook and bishop'], a: 2, why: 'Straight lines like a rook, diagonals like a bishop.' } ] },
  { id: 'knight', name: 'The knight', steps: [
    { fen: '7k/8/8/8/3N4/8/8/K7 w - - 0 1', say: 'The knight moves in an L: two squares one way, then one to the side. It always lands on the opposite colour.', marks: 'b3 b5 c2 c6 e2 e6 f3 f5' },
    { fen: '7k/8/8/8/8/8/8/K5N1 w - - 0 1', say: 'Hop to the stars.', stars: 'f3 e5 c6' },
    { fen: '7k/8/8/2q5/2PP4/2PN4/8/K7 w - - 0 1', say: 'Knights are the only pieces that can jump over others. Take the queen with your knight.', play: 'Nxc5', good: 'Pawns in the way do not matter to a knight.' } ] },
  { id: 'king', name: 'The king and check', steps: [
    { fen: '7k/8/8/8/3K4/8/8/8 w - - 0 1', say: 'The king moves one square in any direction. He may never step onto an attacked square.', marks: 'c3 c4 c5 d3 d5 e3 e4 e5' },
    { fen: '4r2k/8/8/8/8/8/3P4/4K3 w - - 0 1', say: 'Your king is attacked. That is check, and you must deal with it at once: move away, block, or capture the attacker. Step out of check.', play: 'Kf2', alt: ['Kd1', 'Kf1'], good: 'Safe again.' },
    { fen: '4r2k/8/8/1B6/8/8/3P1P2/3RKR2 w - - 0 1', say: 'Your king has no free square now. Something else can stop the check. Capture the attacker!', play: 'Bxe8', alt: ['Be2'], good: 'Capturing the checking piece is often the best answer. Blocking with Be2 also works.' } ] },
  { id: 'pawn', name: 'The pawn', steps: [
    { fen: '7k/8/8/8/8/8/4P3/K7 w - - 0 1', say: 'Pawns move straight ahead, one square at a time. From its starting square a pawn may step two.', arrows: 'e2e3 e2e4' },
    { fen: '7k/8/8/3p1n2/4P3/8/3K4/8 w - - 0 1', say: 'Pawns capture diagonally, one square forward. Two captures are possible here. Take the more valuable piece.', play: 'exf5', good: 'A knight is worth about three pawns.' },
    { fen: '8/4P3/8/8/8/8/1k6/7K w - - 0 1', say: 'A pawn that reaches the far side becomes any piece you like. This is promotion. Make a queen.', play: 'e8=Q', good: 'One small pawn can decide a game.' } ] },
  { id: 'special', name: 'Castling and en passant', steps: [
    { fen: '4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1', say: 'Castling tucks the king away and brings a rook out in one move. The king goes two squares towards the rook, and the rook hops over. Castle now by moving the king two squares.', play: 'O-O', good: 'You may castle only if neither piece has moved, nothing stands between them, and the king is not in, passing through, or landing in check.' },
    { fen: '4k3/8/8/8/8/8/8/R3K3 w Q - 0 1', say: 'You can castle on the queen’s side too. The king still moves two squares.', play: 'O-O-O', good: 'The rook lands beside the king, here on d1.' },
    { fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', say: 'En passant: Black’s pawn just jumped two squares from d7 and landed beside yours. For this one move you may capture it as if it had moved one square.', play: 'exd6', good: 'If you wait a move, the chance is gone.' } ] },
  { id: 'endings', name: 'Checkmate, stalemate and draws', steps: [
    { fen: '6k1/5ppp/8/8/8/8/8/K3R3 w - - 0 1', say: 'Checkmate means the king is in check with no way out. Black’s own pawns block the escape here. Deliver mate.', play: 'Re8#', good: 'Checkmate. The game ends at once.' },
    { fen: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1', say: 'Black is not in check but has no legal move. That is stalemate, and the game is a draw. Be careful of it when you are winning.', marks: 'g8 g7 h7' },
    { fen: '7k/8/5QK1/8/8/8/8/8 b - - 0 1', say: 'Black is in check here and can only shuffle to g8, after which Qg7 is mate.', moves: 'Kg8' },
    { say: 'Finish the game.', play: 'Qg7#', alt: ['Qd8#'], good: 'Mate, not stalemate.' },
    { quiz: 'Which of these is not a draw?', opts: ['The same position three times', 'Fifty moves each with no capture or pawn move', 'Losing your queen'], a: 2, why: 'You can still fight on without a queen. The other two are draws.' } ] },
  { id: 'values', name: 'What the pieces are worth', steps: [
    { fen: '4k3/8/8/8/8/8/8/RNBQK3 w - - 0 1', say: 'A rough price list: pawn 1, knight 3, bishop 3, rook 5, queen 9. The king is priceless. Use it to judge trades.' },
    { quiz: 'You can give a rook and win a knight and a bishop. Is it a good trade?', opts: ['Yes, 6 for 5', 'No, 5 for 6', 'It is always equal'], a: 0, why: 'Two minor pieces usually beat a rook.' },
    { fen: '3r3k/6pp/8/3q4/8/4N3/6PP/3R3K w - - 0 1', say: 'Black’s queen is defended by the rook. Is there a capture that wins material anyway?', play: 'Nxd5', alt: ['Rxd5'], good: 'Either way you win a queen for a much cheaper piece.' } ] },
] },
{ id: 'tactics', name: 'Winning material', level: 'Beginner', blurb: 'The short combinations that decide most games.', lessons: [
  { id: 'hanging', name: 'Free pieces', steps: [
    { fen: 'r1bqkb1r/pppp1ppp/2n5/4p3/4n3/2N2N2/PPPP1PPP/R1BQKB1R w KQkq - 0 1', say: 'Before every move ask two questions. What can I take? What can be taken from me? Black has just grabbed your e4 pawn.', play: 'Nxe4', good: 'The knight was undefended, so it is free.' },
    { fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', say: 'Not every capture is good. The e5 pawn is guarded by the knight on c6, so taking it costs you a knight for a pawn.', arrows: 'c6e5' },
    { say: 'Now some real positions from players’ games. Find what is free.', practice: 'hangingPiece' } ] },
  { id: 'forks', name: 'Forks', steps: [
    { fen: 'r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1', say: 'A fork attacks two things at once, and your opponent can only save one. Find the square that attacks the king and the rook together.', play: 'Nc7+', reply: 'Kd7', good: 'The king must move.' },
    { say: 'Now collect.', play: 'Nxa8', good: 'A whole rook won.' },
    { fen: 'r5k1/6pp/8/8/8/8/5PPP/3Q2K1 w - - 0 1', say: 'Queens fork too, from far away. Find a check that also hits the loose rook.', play: 'Qd5+', good: 'Loose pieces drop to double attacks.' },
    { fen: '4k3/8/2n1b3/8/3P4/8/8/4K3 w - - 0 1', say: 'Even a pawn can fork.', play: 'd5', good: 'One of the two pieces must fall.' },
    { say: 'Practise forks from real games.', practice: 'fork' } ] },
  { id: 'pins', name: 'Pins', steps: [
    { fen: '4k3/8/4n3/8/3P4/8/8/4RK2 w - - 0 1', say: 'The knight on e6 is pinned. If it moved, the king would be exposed, so it may not move at all. Attack it again with something cheap.', arrows: 'e1e8', play: 'd5', good: 'The knight cannot run away.' },
    { fen: 'rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 2 4', say: 'A piece can also be pinned to the queen. Moving it is legal but costly. Pin the f6 knight.', play: 'Bg5', loose: true, good: 'This pin is a main idea of the Queen’s Gambit.' },
    { say: 'Practise pins from real games.', practice: 'pin' } ] },
  { id: 'skewers', name: 'Skewers', steps: [
    { fen: '8/8/8/1q2k3/8/8/6K1/7R w - - 0 1', say: 'A skewer is a pin turned around: the more valuable piece stands in front. When it moves, you take what is behind.', play: 'Rh5+', reply: 'Kd6', good: 'The king has to step aside.' },
    { say: 'Take the prize behind it.', play: 'Rxb5', good: 'A queen for nothing.' },
    { fen: '7r/8/8/4k3/8/8/8/K1B5 w - - 0 1', say: 'Bishops skewer along diagonals. The king and the rook share one.', play: 'Bb2+', reply: 'Kd5', good: 'The rook in the corner cannot be saved.' },
    { say: 'Collect it.', play: 'Bxh8', good: 'Clean.' },
    { say: 'Practise skewers from real games.', practice: 'skewer' } ] },
  { id: 'discovered', name: 'Discovered attacks', steps: [
    { fen: '4k3/8/8/2q5/4N3/8/8/4RK2 w - - 0 1', say: 'When a piece moves away and uncovers another piece’s line, you make two threats in one move. Move the knight so it does something useful while the rook gives check.', arrows: 'e1e8', play: 'Nxc5+', good: 'The knight takes the queen, and Black has to answer the check.' },
    { fen: '3q2k1/5ppp/8/8/8/3B4/8/3R2K1 w - - 0 1', say: 'Your bishop hides your rook from Black’s queen. Move it with check.', play: 'Bxh7+', reply: 'Kxh7', good: 'The king has to respond, and the queen is left behind.' },
    { say: 'Now take her.', play: 'Rxd8', good: 'Discovered attacks are among the strongest tactics.' },
    { say: 'Practise from real games.', practice: 'discoveredAttack' } ] },
  { id: 'defender', name: 'Removing the defender', steps: [
    { fen: '3r2k1/5ppp/5n2/8/8/5B2/5PPP/3RR1K1 w - - 0 1', say: 'If something is protected, deal with the protector. Black’s back row is guarded by the rook on d8. Swap it off.', play: 'Rxd8+', reply: 'Ne8', good: 'The last defender has been dragged in.' },
    { say: 'Finish it.', play: 'Rexe8#', alt: ['Rdxe8#'], good: 'Mate on the back row.' },
    { say: 'Practise from real games.', practice: 'capturingDefender' } ] },
  { id: 'counting', name: 'Counting captures', steps: [
    { fen: '3r2k1/3r1ppp/8/3p4/8/8/3R1PPP/3R2K1 w - - 0 1', say: 'To take on a defended square, compare numbers. Two rooks attack d5 and two defend it. Start this exchange and you give a rook for a pawn.', arrows: 'd2d5 d7d5' },
    { quiz: 'All else equal, how many attackers do you need to win a defended pawn?', opts: ['The same number as defenders', 'One more than the defenders', 'Two more'], a: 1, why: 'The attacker needs to have the last word.' },
    { fen: '3r2k1/3r1ppp/8/3p4/8/1B6/3R1PPP/3R2K1 w - - 0 1', say: 'Now three pieces attack d5. Capture in the right order: cheapest first.', play: 'Bxd5', good: 'Starting with the cheapest attacker risks the least.' } ] },
  { id: 'deflect', name: 'Deflection and decoys', steps: [
    { fen: '3q2k1/5ppp/8/8/8/8/5PPP/3QR1K1 w - - 0 1', say: 'A deflection pulls a defender off its job. Black’s queen is the only guard of e8. Take her, and when nothing can recapture, the back row collapses.', play: 'Qxd8#', good: 'Look for pieces that are doing an important job alone.' },
    { say: 'In these positions a defender is overworked. Drag it away.', practice: 'deflection' },
    { say: 'A decoy is the reverse: you lure a piece onto a bad square.', practice: 'attraction' } ] },
] },
];
