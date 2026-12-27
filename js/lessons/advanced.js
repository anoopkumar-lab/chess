const S = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export default [
{ id: 'endgames', name: 'Endgames', level: 'Beginner to advanced', blurb: 'Fewer pieces, exact answers. The best value for study time.', lessons: [
  { id: 'square', name: 'The rule of the square', steps: [
    { fen: '8/8/8/5k2/P7/8/8/7K b - - 0 1', say: 'Can the king catch the pawn? Picture a square from the pawn to its promotion row, here a4 to e8. If the king can step into it, he gets there in time.', marks: 'a4 a8 e8 e4' },
    { say: 'Black to move. Step into the square.', side: 'b', play: 'Ke6', alt: ['Ke5', 'Ke4'], good: 'The pawn is caught.' },
    { quiz: 'What if it were White’s move here?', opts: ['Black still catches the pawn', 'The pawn runs home'], a: 1, why: 'After a5 the square shrinks and the king stands outside it.' } ] },
  { id: 'opposition', name: 'The opposition', steps: [
    { fen: '8/8/4k3/8/4K3/8/4P3/8 w - - 0 1', say: 'When kings face each other with one square between them, the player who must move has to give way. That is the opposition. White wants Black to be the one to move.' },
    { say: 'Use your spare pawn move to hand Black the turn.', play: 'e3', reply: 'Kd6', good: 'Now Black has to step aside.' },
    { say: 'Walk around the other way.', play: 'Kf5', reply: 'Ke7', good: 'Your king leads, the pawn follows.' },
    { say: 'Take the opposition again.', play: 'Ke5', good: 'Black must give way once more, and the pawn will get home.' },
    { say: 'Win it against the engine.', drill: { fen: '8/8/4k3/8/4K3/8/4P3/8 w - - 0 1', goal: 'win' } } ] },
  { id: 'kpdraw', name: 'Holding king against pawn', steps: [
    { fen: '4k3/8/3KP3/8/8/8/8/8 b - - 0 1', side: 'b', say: 'You are a pawn down and must hold. When pushed back, step to the square directly opposite the enemy king.', play: 'Kd8', reply: 'e7+', good: 'Only this move draws.' },
    { say: 'One more accurate step.', side: 'b', play: 'Ke8', reply: 'Ke6', good: 'Stalemate. A half point saved.' },
    { say: 'Hold a similar ending yourself.', drill: { fen: '4k3/8/8/4K3/4P3/8/8/8 b - - 0 1', goal: 'draw' } } ] },
  { id: 'breakthrough', name: 'The pawn breakthrough', steps: [
    { fen: '7k/ppp5/8/PPP5/8/8/8/7K w - - 0 1', say: 'Three against three, and the kings are far away. White wins by force. Which pawn goes first?', play: 'b6', reply: 'axb6', good: 'The middle pawn. If Black takes with the other pawn, you play a6.' },
    { say: 'Again!', play: 'c6', reply: 'bxc6', good: 'A second sacrifice.' }, { say: 'And now run.', play: 'a6', good: 'Nobody can catch it.' } ] },
  { id: 'lucena', name: 'Rook endings: Lucena’s bridge', steps: [
    { fen: '1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1', say: 'The most important winning method in rook endings. Your king is stuck in front of the pawn. First push the enemy king one column away.', play: 'Rd1+', reply: 'Ke7', good: 'Now the king can come out, but he needs shelter from checks.' },
    { say: 'Prepare the shelter: put the rook on the fourth row.', play: 'Rd4', reply: 'Ra1', good: 'This is the start of the bridge.' },
    { say: 'Come out.', play: 'Kc7', reply: 'Rc1+', good: 'Checks begin.' }, { say: 'Walk towards the bridge.', play: 'Kb6', reply: 'Rb1+', good: 'Keep going.' },
    { say: 'Again.', play: 'Kc6', reply: 'Rc1+', good: 'Black runs out of checks soon.', loose: true }, { say: 'Down one more.', play: 'Kb5', reply: 'Rb1+', good: 'Now use the bridge.' },
    { say: 'Block with the rook.', play: 'Rb4', good: 'The pawn promotes. You have built Lucena’s bridge.' },
    { say: 'Do it alone.', drill: { fen: '1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1', goal: 'win' } } ] },
  { id: 'philidor', name: 'Rook endings: Philidor’s defence', steps: [
    { fen: '4k3/R7/8/3KP3/8/8/8/1r6 b - - 0 1', side: 'b', say: 'Now you defend. Keep the rook on the sixth row, so that White’s king can never step onto it.', play: 'Rb6', reply: 'e6', good: 'White can only progress by pushing the pawn.' },
    { say: 'The pawn has moved, so the king has no shelter there any more. Go far away and check from behind.', side: 'b', play: 'Rb1', reply: 'Kd6', good: 'Exactly in time.' },
    { say: 'Start checking.', side: 'b', play: 'Rd1+', good: 'White cannot hide. It is a draw.' },
    { say: 'Hold it yourself.', drill: { fen: '4k3/R7/8/3KP3/8/8/8/1r6 b - - 0 1', goal: 'draw' } } ] },
  { id: 'rookprinciples', name: 'Rook endings: active rooks', steps: [
    { fen: '6k1/5ppp/8/P7/8/8/5PPP/R5K1 w - - 0 1', quiz: 'Where does a rook belong when there is a passed pawn?', opts: ['In front of it', 'Behind it', 'Beside it'], a: 1, why: 'Behind it, whether it is yours or your opponent’s. As the pawn advances, the rook gains room.' },
    { say: 'Practise rook endings from real games.', practice: 'rookEndgame' } ] },
  { id: 'reti', name: 'Réti’s famous study', steps: [
    { fen: '7K/8/k1P5/7p/8/8/8/8 w - - 0 1', say: 'White seems lost: the h pawn is two steps ahead of the king and Black’s king is next to your pawn. But a king can walk two ways at once. Go diagonally!', play: 'Kg7', reply: 'h4', good: 'Closer to both pawns.' },
    { say: 'Keep both ideas alive.', play: 'Kf6', reply: 'Kb6', good: 'Black has to spend a move on your pawn.' }, { say: 'Again.', play: 'Ke5', reply: 'h3', good: 'If Black takes on c6 you catch the h pawn.' },
    { say: 'Now help your own pawn.', play: 'Kd6', good: 'Both sides queen, and it is a draw. Published by Richard Réti in 1921.' } ] },
  { id: 'opposite', name: 'Opposite-coloured bishops', steps: [
    { fen: '8/5k2/4b3/4P3/3P1K2/8/6B1/8 w - - 0 1', say: 'One bishop on light squares, one on dark: they can never fight for the same square. Such endings are often drawn even two pawns down.' },
    { quiz: 'You are a pawn down in the endgame and want a draw. Which trade is attractive?', opts: ['One that leaves opposite-coloured bishops', 'One that leaves only pawns'], a: 0, why: 'Pure pawn endings are where an extra pawn wins most often.' },
    { quiz: 'And with queens still on the board, opposite-coloured bishops favour…', opts: ['The defender', 'The attacker'], a: 1, why: 'The attacker has an extra piece on his colour that nobody can challenge.' } ] },
  { id: 'queenpawn', name: 'Queen against a pawn', steps: [
    { fen: 'K2Q4/8/8/8/8/8/3pk3/8 w - - 0 1', say: 'The pawn is one step from promotion. The queen forces the king in front of it with checks and pins, and each time that happens your own king gets a free move closer.', drill: { fen: 'K2Q4/8/8/8/8/8/3pk3/8 w - - 0 1', goal: 'win' } },
    { quiz: 'Against which pawns on the seventh row can the lone defender usually draw?', opts: ['Central pawns', 'Rook and bishop pawns', 'Knight pawns'], a: 1, why: 'They have stalemate tricks in the corner.' } ] },
  { id: 'minormates', name: 'Two bishops, bishop and knight', steps: [
    { say: 'Two bishops side by side make a wall. Push the king to a corner, with your own king helping.', fen: '8/8/8/3k4/8/8/8/2B1KB2 w - - 0 1', drill: { fen: '8/8/8/3k4/8/8/8/2B1KB2 w - - 0 1', goal: 'win' } },
    { say: 'The hardest basic mate. The king must be driven to a corner of the bishop’s colour. It can take over 30 moves, and the fifty-move rule is counting.', fen: '8/8/8/3k4/8/8/8/2B1K1N1 w - - 0 1', drill: { fen: '8/8/8/3k4/8/8/8/2B1K1N1 w - - 0 1', goal: 'win' } } ] },
  { id: 'pawnpractice', name: 'Endgame practice', steps: [
    { fen: '8/8/4k3/8/4K3/8/4P3/8 w - - 0 1', say: 'Pawn endings from real games.', practice: 'pawnEndgame' }, { say: 'Knight and bishop endings.', practice: 'knightEndgame' }, { say: 'Queen endings.', practice: 'queenEndgame' } ] },
] },
{ id: 'advanced', name: 'Advanced play', level: 'Advanced', blurb: 'Calculation, defence and the moves other players miss.', lessons: [
  { id: 'calc', name: 'Candidate moves', steps: [
    { fen: S, say: 'Strong players do not look at one move deeply first. They list two to four candidate moves, then compare them. Order: checks, captures, threats, then quiet moves.' },
    { quiz: 'You found a good move. What next?', opts: ['Play it at once', 'Look for a better one, then check your opponent’s best reply'], a: 1, why: 'Most blunders are moves whose reply was never examined.' },
    { say: 'Long combinations. Write down the line in your head before you touch a piece.', practice: 'veryLong' } ] },
  { id: 'zwischen', name: 'The in-between move', steps: [
    { fen: S, say: 'You expect a recapture, but a stronger threat comes first. That is an intermezzo, or zwischenzug. Before every automatic recapture, look for one.', practice: 'intermezzo' } ] },
  { id: 'zugzwang', name: 'Zugzwang', steps: [
    { fen: '8/8/8/3pK3/2kP4/8/8/8 w - - 0 1', say: 'Zugzwang means having to move is the problem. In this position each king guards his pawn, and whoever moves loses it.', marks: 'd4 d5' },
    { quiz: 'It is White’s turn here. Who wins?', opts: ['White', 'Black', 'Nobody'], a: 1, why: 'White’s king must step off e5, and Black takes on d4.' },
    { say: 'Practise.', practice: 'zugzwang' } ] },
  { id: 'exchange', name: 'The exchange sacrifice', steps: [
    { fen: 'r1bq1rk1/pp2ppbp/2np1np1/8/3NP3/2N1BP2/PPPQ2PP/2KR1B1R b - - 0 9', say: 'Giving a rook for a knight or bishop can be positional, not only tactical. In the Sicilian, Black often gives the c8 rook for the knight on c3 to break White’s king shelter and take the e4 pawn.', arrows: 'a8c8 c8c3' },
    { quiz: 'What usually justifies it?', opts: ['A lasting advantage, such as a wrecked king or a dominant minor piece', 'Being ahead on the clock'], a: 0, why: 'The compensation must last, because the rook will matter more as the board empties.' },
    { say: 'Practise sacrifices.', practice: 'sacrifice' } ] },
  { id: 'defence', name: 'Defending difficult positions', steps: [
    { fen: S, say: 'Good defence is active: swap attackers, return material to break the attack, and always look for counter-threats. In these positions only one move holds.', practice: 'defensiveMove' },
    { say: 'Save the game: find the way to equality.', practice: 'equality' } ] },
  { id: 'xray', name: 'X-rays and trapped pieces', steps: [
    { fen: S, say: 'An x-ray attack works through another piece.', practice: 'xRayAttack' }, { say: 'Pieces with no safe squares can be hunted.', practice: 'trappedPiece' } ] },
  { id: 'underpromo', name: 'Underpromotion', steps: [
    { fen: '8/2P5/8/k7/8/8/8/K7 w - - 0 1', say: 'Usually you promote to a queen. Sometimes a knight gives check, or a rook avoids stalemate.', practice: 'underPromotion' } ] },
  { id: 'fortress', name: 'Fortresses', steps: [
    { fen: '7k/8/6KP/8/5B2/8/8/8 w - - 0 1', say: 'A fortress is a setup the stronger side cannot break. White is a bishop and pawn up, but the bishop does not control h8, the promotion corner. Black simply shuffles between g8 and h8.', marks: 'h8 g8' },
    { quiz: 'What colour bishop would win here?', opts: ['A light-squared one', 'A dark-squared one'], a: 1, why: 'h8 is a dark square, so a dark-squared bishop can cover it. In the picture the bishop is dark-squared, so White actually wins! Always check the corner’s colour yourself.' } ] },
  { id: 'master', name: 'Master level mix', steps: [ { fen: S, say: 'Positions taken from titled players’ own games.', practice: 'master' }, { say: 'Mates in four or more.', practice: 'mateIn4' } ] },
] },
{ id: 'openings', name: 'Openings explained', level: 'All levels', blurb: 'The ideas behind the moves. Drill the lines in the opening trainer.', lessons: [
  { id: 'italian', name: 'Italian Game', trainer: 'Italian', steps: [
    { fen: S, say: 'A great first opening: fast development and an eye on f7.', moves: 'e4 e5 Nf3 Nc6' }, { say: 'Place the bishop on its best diagonal.', play: 'Bc4', reply: 'Bc5', good: 'Both sides develop naturally.', loose: true },
    { say: 'Prepare the d4 push.', play: 'c3', alt: ['d3', 'O-O', 'b4'], reply: 'Nf6', good: 'The pawn supports a big centre.', loose: true }, { say: 'The modern way is slow: keep the centre solid first.', play: 'd3', alt: ['d4'], good: 'Next come castling, Re1, and the knight tour b1, d2, f1, g3.', loose: true } ] },
  { id: 'ruy', name: 'Ruy Lopez', trainer: 'Ruy Lopez', steps: [
    { fen: S, say: 'The Spanish opening puts pressure on the knight that guards e5. It has been played by every world champion.', moves: 'e4 e5 Nf3 Nc6 Bb5 a6' }, { say: 'Do you have to take? No. Taking and then grabbing e5 fails to ...Qd4. Keep the tension.', play: 'Ba4', alt: ['Bxc6'], reply: 'Nf6', good: 'The main road.', loose: true },
    { say: 'Castle, leaving the e4 pawn as bait.', play: 'O-O', reply: 'Be7', good: 'If Black takes on e4, the open e-file favours you.', loose: true }, { say: 'Now defend it properly.', play: 'Re1', good: 'White’s plan is c3 and d4. Black plays b5 and d6.', loose: true } ] },
  { id: 'scotch', name: 'Scotch and King’s Gambit', trainer: 'Scotch', steps: [
    { fen: S, say: 'The Scotch opens the centre at once.', moves: 'e4 e5 Nf3 Nc6' }, { say: 'Strike.', play: 'd4', reply: 'exd4', good: 'Open lines suit players who like activity.', loose: true }, { say: 'Take back.', play: 'Nxd4', good: 'A centralised knight and free play for both sides.', loose: true },
    { fen: S, say: 'The King’s Gambit offers a pawn to open the f-file. It is risky and great fun.', moves: 'e4 e5 f4 exf4 Nf3' } ] },
  { id: 'sicilian', name: 'Sicilian Defence', trainer: 'Sicilian', side: 'b', steps: [
    { fen: S, say: 'The most popular answer to e4 among strong players. Black fights for d4 from the side and gets an unbalanced game.', moves: 'e4' }, { say: 'Play it.', side: 'b', play: 'c5', reply: 'Nf3', good: 'You trade a side pawn for a centre pawn.', loose: true },
    { say: 'Support your centre and open the bishop’s path.', side: 'b', play: 'd6', alt: ['Nc6', 'e6'], reply: 'd4', good: 'Also good: Nc6 or e6, each leading to a different family.', loose: true }, { say: 'Make the trade.', side: 'b', play: 'cxd4', reply: 'Nxd4', good: 'You now have an extra centre pawn, and the half-open c-file.', loose: true }, { say: 'Hit e4.', side: 'b', play: 'Nf6', reply: 'Nc3', good: 'White must defend.', loose: true },
    { say: 'Choose your weapon: a6 is the Najdorf, g6 the Dragon, e6 the Scheveningen, Nc6 the Classical.', side: 'b', play: 'a6', alt: ['g6', 'e6', 'Nc6'], good: 'All are respected at the highest level.', loose: true } ] },
  { id: 'french', name: 'French Defence', trainer: 'French', steps: [
    { fen: S, side: 'b', say: 'Black lets White build a centre, then attacks its base. Solid, with one problem piece: the bishop on c8.', moves: 'e4 e6 d4 d5 e5' }, { say: 'Hit the base of the pawn chain.', side: 'b', play: 'c5', reply: 'c3', good: 'Always attack a chain at its base.', loose: true }, { say: 'Increase the pressure on d4.', side: 'b', play: 'Nc6', alt: ['Qb6'], reply: 'Nf3', good: 'Everything aims at d4.', loose: true }, { say: 'One more attacker.', side: 'b', play: 'Qb6', good: 'It also eyes b2.', loose: true } ] },
  { id: 'caro', name: 'Caro-Kann Defence', trainer: 'Caro-Kann', steps: [
    { fen: S, side: 'b', say: 'As solid as the French, but the light-squared bishop gets out.', moves: 'e4 c6 d4 d5 e5' }, { say: 'Free the bishop before closing the door with e6.', side: 'b', play: 'Bf5', alt: ['c5'], reply: 'Nf3', good: 'This is the point of the opening.', loose: true }, { say: 'Now it is fine to lock the chain.', side: 'b', play: 'e6', good: 'Next comes c5, just as in the French.', loose: true } ] },
  { id: 'qg', name: 'Queen’s Gambit', trainer: 'Queen\'s Gambit', steps: [
    { fen: S, say: 'White offers a wing pawn to pull Black’s centre pawn away.', moves: 'd4 d5' }, { say: 'Offer it.', play: 'c4', reply: 'e6', good: 'If Black takes, you win the pawn back easily and own the centre.', loose: true }, { say: 'Add pressure to d5.', play: 'Nc3', alt: ['Nf3', 'cxd5'], reply: 'Nf6', good: 'Now the pin idea appears.', loose: true }, { say: 'Which developing move fits best?', play: 'Bg5', alt: ['Nf3', 'cxd5', 'Bf4'], good: 'Classical, and still tested by world champions.', loose: true } ] },
  { id: 'london', name: 'London System', trainer: 'London', steps: [
    { fen: S, say: 'One setup against almost everything: a pawn triangle on c3, d4, e3 with the bishop outside it.', moves: 'd4 d5' }, { say: 'Bishop out before e3.', play: 'Bf4', alt: ['Nf3'], reply: 'Nf6', good: 'Otherwise it would be stuck behind the pawns.', loose: true }, { say: 'Build the triangle.', play: 'e3', alt: ['Nf3'], reply: 'c5', good: 'Solid.', loose: true }, { say: 'Complete it.', play: 'c3', alt: ['Nf3', 'Nc3'], good: 'Then Nd2, Ngf3, Bd3 and castle. Your attack comes on the kingside.', loose: true } ] },
  { id: 'slav', name: 'Slav Defence', trainer: 'Slav', steps: [
    { fen: S, side: 'b', say: 'Black guards d5 with the c pawn, which keeps the c8 bishop free.', moves: 'd4 d5 c4' }, { say: 'Support d5.', side: 'b', play: 'c6', reply: 'Nf3', good: 'One of the most reliable defences.', loose: true }, { say: 'Develop.', side: 'b', play: 'Nf6', reply: 'Nc3', good: 'Now Black really threatens to take on c4.', loose: true }, { say: 'Take, and make White work to win it back.', side: 'b', play: 'dxc4', alt: ['e6', 'a6'], good: 'White usually plays a4, and your bishop comes to f5.', loose: true } ] },
  { id: 'kid', name: 'King’s Indian and Grünfeld', trainer: 'King\'s Indian', steps: [
    { fen: S, side: 'b', say: 'Let White take the whole centre, then blow it up.', moves: 'd4 Nf6 c4' }, { say: 'Aim the bishop at the long diagonal.', side: 'b', play: 'g6', reply: 'Nc3', good: 'Now two paths: ...Bg7 is the King’s Indian, ...d5 the Grünfeld.', loose: true }, { say: 'Go into the King’s Indian.', side: 'b', play: 'Bg7', alt: ['d5'], reply: 'e4', good: 'White has a broad centre.', loose: true }, { say: 'Stop e5.', side: 'b', play: 'd6', alt: ['O-O'], good: 'Then castle and strike with e5 or c5. Black often attacks on the kingside with f5.', loose: true } ] },
  { id: 'nimzo', name: 'Nimzo-Indian and Queen’s Indian', trainer: 'Nimzo-Indian', steps: [
    { fen: S, side: 'b', say: 'Black controls e4 with pieces instead of pawns.', moves: 'd4 Nf6 c4 e6 Nc3' }, { say: 'Pin the knight that wants to support e4.', side: 'b', play: 'Bb4', alt: ['d5'], good: 'Black may give the bishop to double White’s pawns, then play against them.', loose: true } ] },
  { id: 'english', name: 'English, Réti and flank openings', trainer: 'English', steps: [
    { fen: S, say: 'You can fight for the centre from the side.', play: 'c4', alt: ['Nf3'], reply: 'e5', good: 'It is a Sicilian with an extra move for White.', loose: true }, { say: 'Control d5.', play: 'Nc3', alt: ['g3'], reply: 'Nf6', good: 'Next, g3 and Bg2 put a second piece on the long diagonal.', loose: true }, { say: 'Prepare the fianchetto.', play: 'g3', alt: ['Nf3'], good: 'Flexible, and full of transpositions.', loose: true } ] },
  { id: 'scandi', name: 'Scandinavian and other surprises', trainer: 'Scandinavian', steps: [
    { fen: S, side: 'b', say: 'The Scandinavian challenges e4 at once and needs little theory.', moves: 'e4' }, { say: 'Challenge.', side: 'b', play: 'd5', reply: 'exd5', good: 'White almost always takes.', loose: true }, { say: 'Take back.', side: 'b', play: 'Qxd5', alt: ['Nf6'], reply: 'Nc3', good: 'The queen is out early, and she can be attacked.', loose: true }, { say: 'Find her a safe and useful square.', side: 'b', play: 'Qa5', alt: ['Qd6', 'Qd8'], good: 'From a5 she stays active and may pin the knight later.', loose: true } ] },
] },
{ id: 'classics', name: 'Classic games', level: 'All levels', blurb: 'Sit in the winner’s chair and find the moves yourself.', lessons: [
  { id: 'opera', name: 'Morphy at the opera, 1858', steps: [
    { fen: S, say: 'Paul Morphy played this in a Paris opera box against two noblemen. Every move develops a piece.', moves: 'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5' },
    { say: 'Black’s king is still in the centre. Break in.', play: 'Nxb5', reply: 'cxb5', good: 'A knight for two pawns and open lines.', loose: true }, { say: 'Continue.', play: 'Bxb5+', reply: 'Nbd7', good: 'Now the knight is pinned.' }, { say: 'Bring a rook with tempo.', play: 'O-O-O', reply: 'Rd8', good: 'King safe and rook active in one move.', loose: true },
    { say: 'Destroy the defender.', play: 'Rxd7', reply: 'Rxd7', good: 'Give material, gain time.', loose: true }, { say: 'The last piece joins.', play: 'Rd1', reply: 'Qe6', good: 'Every white piece is in the attack.', loose: true }, { say: 'Clear the way.', play: 'Bxd7+', reply: 'Nxd7', good: 'Now see the finish.', loose: true }, { say: 'The most famous queen sacrifice of all.', play: 'Qb8+', reply: 'Nxb8', good: 'Forced.' }, { say: 'Mate.', play: 'Rd8#', good: 'Played in 17 moves.' } ] },
  { id: 'retitart', name: 'Réti against Tartakower, 1910', steps: [
    { fen: S, say: 'A short game from Vienna.', moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Qd3 e5 dxe5 Qa5+ Bd2 Qxe5 O-O-O Nxe4' }, { say: 'Do not take the knight back. There is much better.', play: 'Qd8+', reply: 'Kxd8', good: 'The king is lured onto the d-file.' }, { say: 'Double check!', play: 'Bg5+', reply: 'Kc7', good: 'A double check forces the king to move.' }, { say: 'Mate.', play: 'Bd8#', good: 'If the king had gone to e8, Rd8 would be mate.' } ] },
  { id: 'immortal', name: 'The Immortal Game, 1851', steps: [
    { fen: S, say: 'Adolf Anderssen against Lionel Kieseritzky. White gives up a bishop, both rooks and the queen.', moves: 'e4 e5 f4 exf4 Bc4 Qh4+ Kf1 b5 Bxb5 Nf6 Nf3 Qh6 d3 Nh5 Nh4 Qg5 Nf5 c6 g4 Nf6 Rg1 cxb5 h4 Qg6 h5 Qg5 Qf3 Ng8 Bxf4 Qf6 Nc3 Bc5 Nd5 Qxb2 Bd6 Bxg1' },
    { say: 'Black’s queen can defend from afar along the long diagonal. Shut her out.', play: 'e5', reply: 'Qxa1+', good: 'A quiet move, two rooks down.', loose: true }, { say: 'Step out of check.', play: 'Ke2', loose: true, reply: 'Na6', good: 'Now it is mate in three.' }, { say: 'Begin.', play: 'Nxg7+', reply: 'Kd8', good: 'The king has one square.' }, { say: 'And the queen too.', play: 'Qf6+', reply: 'Nxf6', good: 'The knight is pulled away from e7.' }, { say: 'Mate with the bishop.', play: 'Be7#', good: 'Three minor pieces mate while Black keeps nearly everything.' } ] },
  { id: 'evergreen', name: 'The Evergreen Game, 1852', steps: [
    { fen: S, say: 'Anderssen again, this time against Jean Dufresne, with the Evans Gambit.', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O d3 Qb3 Qf6 e5 Qg6 Re1 Nge7 Ba3 b5 Qxb5 Rb8 Qa4 Bb6 Nbd2 Bb7 Ne4 Qf5 Bxd3 Qh5 Nf6+ gxf6 exf6 Rg8 Rad1 Qxf3' },
    { say: 'Black threatens mate on g2, so every move must be forcing.', play: 'Rxe7+', reply: 'Nxe7', good: 'The first blow.', loose: true }, { say: 'The queen goes next.', play: 'Qxd7+', reply: 'Kxd7', good: 'Lured into a double check.' }, { say: 'Double check.', play: 'Bf5+', reply: 'Ke8', good: 'The king runs.' }, { say: 'Again.', play: 'Bd7+', reply: 'Kf8', good: 'One move left.' }, { say: 'Mate.', play: 'Bxe7#', good: 'Steinitz called it the evergreen in the victor’s laurels.' } ] },
  { id: 'lasker', name: 'Lasker’s two bishops, 1889', steps: [
    { fen: S, say: 'Emanuel Lasker, a future world champion, against Johann Bauer in Amsterdam.', moves: 'f4 d5 e3 Nf6 b3 e6 Bb2 Be7 Bd3 b6 Nf3 Bb7 Nc3 Nbd7 O-O O-O Ne2 c5 Ng3 Qc7 Ne5 Nxe5 Bxe5 Qc6 Qe2 a6 Nh5 Nxh5' }, { say: 'Do not recapture yet.', play: 'Bxh7+', reply: 'Kxh7', good: 'The first bishop.', loose: true }, { say: 'Now with check.', play: 'Qxh5+', reply: 'Kg8', good: 'The queen has arrived.' }, { say: 'The second bishop!', play: 'Bxg7', reply: 'Kxg7', good: 'The king has no shelter left.' }, { say: 'Drive him onto the open file.', play: 'Qg4+', reply: 'Kh7', good: 'Only the rook is missing.' }, { say: 'Bring it.', play: 'Rf3', reply: 'e5', good: 'Mate on h3 is threatened.' }, { say: 'Check.', play: 'Rh3+', reply: 'Qh6', good: 'Black has to give the queen.' }, { say: 'Take it.', play: 'Rxh6+', reply: 'Kxh6', good: 'And there is one last point.' }, { say: 'Fork both bishops.', play: 'Qd7', good: 'Lasker wins a bishop as well. This double sacrifice now carries his name.' } ] },
  { id: 'rubinstein', name: 'Rubinstein’s immortal, 1907', side: 'b', steps: [
    { fen: S, side: 'b', say: 'Georg Rotlewi against Akiba Rubinstein in Łódź. You play Black.', moves: 'd4 d5 Nf3 e6 e3 c5 c4 Nc6 Nc3 Nf6 dxc5 Bxc5 a3 a6 b4 Bd6 Bb2 O-O Qd2 Qe7 Bd3 dxc4 Bxc4 b5 Bd3 Rd8 Qe2 Bb7 O-O Ne5 Nxe5 Bxe5 f4 Bc7 e4 Rac8 e5 Bb6+ Kh1 Ng4 Be4 Qh4 g3' },
    { side: 'b', say: 'Your queen is attacked. Ignore it.', play: 'Rxc3', reply: 'gxh4', good: 'It removes a guard of e4.' }, { side: 'b', say: 'Another rook joins, and it can be taken too.', play: 'Rd2', reply: 'Qxd2', good: 'White’s queen is dragged away from e4.' }, { side: 'b', say: 'Open the long diagonal.', play: 'Bxe4+', reply: 'Qg2', good: 'The queen is pinned.' }, { side: 'b', say: 'The quiet finish.', play: 'Rh3', good: 'Mate on h2 cannot be stopped. White resigned.' } ] },
  { id: 'century', name: 'Fischer at thirteen, 1956', side: 'b', steps: [
    { fen: S, side: 'b', say: 'Donald Byrne against 13-year-old Bobby Fischer in New York. You are Fischer.', moves: 'Nf3 Nf6 c4 g6 Nc3 Bg7 d4 O-O Bf4 d5 Qb3 dxc4 Qxc4 c6 e4 Nbd7 Rd1 Nb6 Qc5 Bg4 Bg5' },
    { side: 'b', say: 'A stunning knight move, offering it to the c3 knight.', play: 'Na4', reply: 'Qa3', good: 'If White takes, ...Nxe4 wins the material back with interest.' }, { side: 'b', say: 'Trade.', play: 'Nxc3', reply: 'bxc3', good: 'Now e4 is loose.' }, { side: 'b', say: 'Take it.', play: 'Nxe4', reply: 'Bxe7', good: 'The files are opening towards White’s king.' }, { side: 'b', say: 'Activate.', play: 'Qb6', reply: 'Bc4', good: 'Development beats material here.', loose: true }, { side: 'b', say: 'Strike.', play: 'Nxc3', reply: 'Bc5', good: 'White counter-attacks the queen.', loose: true }, { side: 'b', say: 'Bring the rook with check.', play: 'Rfe8+', reply: 'Kf1', good: 'The king is stuck.', loose: true },
    { side: 'b', say: 'The move that made the game famous. Leave the queen to be taken.', play: 'Be6', reply: 'Bxb6', good: 'If White takes the bishop instead, there is a smothered mate.', loose: true }, { side: 'b', say: 'Collect.', play: 'Bxc4+', reply: 'Kg1', good: 'Now the windmill.' }, { side: 'b', say: 'Check.', play: 'Ne2+', reply: 'Kf1', good: 'Every knight move uncovers the bishop.' }, { side: 'b', say: 'Take with a discovered check.', play: 'Nxd4+', reply: 'Kg1', good: 'Rook and two bishops will be more than enough for the queen.' }, { side: 'b', say: 'Go back with check.', play: 'Ne2+', reply: 'Kf1', good: 'Again.' , loose: true }, { side: 'b', say: 'Once more, hitting the rook.', play: 'Nc3+', reply: 'Kg1', good: 'And now the bishop on b6 falls.', loose: true }, { side: 'b', say: 'Take it.', play: 'axb6', good: 'Fischer mated 24 moves later. It is known as the Game of the Century.' } ] },
] },
];
