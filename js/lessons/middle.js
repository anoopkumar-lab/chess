const S = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export default [
{ id: 'mates', name: 'Checkmate patterns', level: 'Beginner to intermediate', blurb: 'Learn the shapes, and you will see them coming.', lessons: [
  { id: 'ladder', name: 'The ladder mate', steps: [
    { fen: '8/8/8/4k3/8/8/R7/1R4K1 w - - 0 1', say: 'Two rooks mate without any help. One rook holds a row while the other checks on the next. Fence the king off at row 4 first.', play: 'Ra4', reply: 'Kd5', good: 'The king cannot cross row 4.', loose: true },
    { say: 'Check on the next row.', play: 'Rb5+', reply: 'Kc6', good: 'But the king now attacks this rook.', loose: true },
    { say: 'When the king comes close, slide the rook to the far side of the board and keep its row.', play: 'Rh5', reply: 'Kb6', good: 'Same row, safe distance.', loose: true },
    { say: 'Move the other rook far away as well, still on its row, then climb.', play: 'Rg4', reply: 'Kc6', good: 'Now the ladder is ready.', loose: true },
    { say: 'Climb.', play: 'Rg6+', reply: 'Kd7', good: 'One more row.', loose: true }, { say: 'And again.', play: 'Rh7+', reply: 'Ke8', good: 'The king is on the edge.', loose: true }, { say: 'Mate.', play: 'Rg8#', good: 'That is the ladder.' },
    { say: 'Now do it yourself against the engine.', drill: { fen: '8/8/8/4k3/8/8/R7/1R4K1 w - - 0 1', goal: 'win' } } ] },
  { id: 'queenmate', name: 'King and queen', steps: [
    { fen: '8/8/8/8/3k4/8/1Q6/K7 b - - 0 1', say: 'The queen pushes the king to the edge by standing a knight’s move away from him. Then your own king walks up to help.', marks: 'd4' },
    { fen: '4k3/8/4K3/8/8/8/7Q/8 w - - 0 1', say: 'The kings face each other. Now the queen can mate on the edge.', play: 'Qh8#', alt: ['Qb8#'], good: 'Your king guards every escape square.' },
    { fen: '7k/8/6K1/8/8/8/5Q2/8 w - - 0 1', say: 'Careful: if the enemy king has no move and is not in check, it is a draw. Find mate, not stalemate.', play: 'Qf8#', alt: ['Qb2+', 'Qa7', 'Qh2+'], good: 'Always leave a square or give check.', loose: true },
    { say: 'Try the whole thing.', drill: { fen: '8/8/8/3k4/8/8/1Q6/K7 w - - 0 1', goal: 'win' } } ] },
  { id: 'rookmate', name: 'King and rook', steps: [
    { fen: '4k3/8/4K3/8/8/8/8/7R w - - 0 1', say: 'With a rook you need the two kings directly opposite each other. Then a check along the edge is mate.', play: 'Rh8#', good: 'Your king covers all three squares in front.' },
    { fen: '3k4/8/4K3/8/8/8/8/7R w - - 0 1', say: 'If the kings are not yet opposite, make a waiting move with the rook and let him step into it.', play: 'Rh7', alt: ['Rg1', 'Rh2', 'Rh3', 'Rh4', 'Rh5', 'Rh6', 'Rf1', 'Kd6'], good: 'Shrink the box, wait, then check. That is the whole method.', loose: true },
    { say: 'Now practise it. It takes about 16 moves at most.', drill: { fen: '8/8/8/3k4/8/8/8/R3K3 w - - 0 1', goal: 'win' } } ] },
  { id: 'backrank', name: 'Back-row mate', steps: [
    { fen: '3r2k1/5ppp/8/8/8/8/3R1PPP/3R2K1 w - - 0 1', say: 'A castled king behind three unmoved pawns has no air. Trade the guard and mate.', play: 'Rxd8#', good: 'One pawn move such as h3 prevents all this. Players call it making luft.' },
    { say: 'Practise back-row mates from real games.', practice: 'backRankMate' } ] },
  { id: 'smothered', name: 'Smothered mate', steps: [
    { fen: '5r1k/6pp/7N/8/2Q5/8/5PPP/6K1 w - - 0 1', say: 'The king is boxed in by his own pieces. The knight on h6 is ready. Give up the queen to block his last square.', play: 'Qg8+', reply: 'Rxg8', good: 'The rook has to take. The king could not, because the knight guards g8.' },
    { say: 'Now the knight.', play: 'Nf7#', good: 'Smothered. This pattern is over 500 years old.' },
    { say: 'Practise smothered mates.', practice: 'smotheredMate' } ] },
  { id: 'arabian', name: 'Arabian and Anastasia mates', steps: [
    { fen: '7k/1R6/5N2/8/8/8/8/6K1 w - - 0 1', say: 'Arabian mate: the knight guards g8 and protects the rook on h7.', play: 'Rh7#', good: 'Rook and knight cooperate best in the corner.' },
    { fen: '5r2/4Nppk/8/8/8/3R4/6PP/6K1 w - - 0 1', say: 'Anastasia’s mate: the knight on e7 takes g8 and g6, and the rook checks on the side.', play: 'Rh3#', good: 'The board’s edge does the rest.' },
    { say: 'Practise.', practice: 'arabianMate' }, { say: 'And Anastasia’s.', practice: 'anastasiaMate' } ] },
  { id: 'scholar', name: 'Scholar’s mate, and stopping it', steps: [
    { fen: S, say: 'Beginners meet this trap often. White aims the queen and bishop at f7.', moves: 'e4 e5 Bc4 Nc6 Qh5' },
    { say: 'Play as Black. White threatens mate on f7. Defend and gain time.', play: 'g6', reply: 'Qf3', good: 'The queen must move, and now she eyes f7 again.', loose: true },
    { say: 'Block it with a developing move.', play: 'Nf6', good: 'Black is comfortable, and White’s queen is a target.', loose: true } ] },
  { id: 'sacmates', name: 'Mating nets', steps: [
    { say: 'These positions need two accurate moves. Look at every check first, then every capture.', fen: '6k1/5ppp/8/8/8/8/8/K3R3 w - - 0 1', practice: 'mateIn2' },
    { say: 'Longer ones. Take your time.', practice: 'mateIn3' } ] },
] },
{ id: 'principles', name: 'Opening principles', level: 'Beginner', blurb: 'Good first moves without memorising anything.', lessons: [
  { id: 'centre', name: 'Take the centre', steps: [
    { fen: S, say: 'The four central squares matter most. A piece in the centre reaches more of the board.', marks: 'd4 d5 e4 e5' },
    { say: 'Claim some of it with a pawn.', play: 'e4', alt: ['d4', 'c4', 'Nf3'], good: 'It also opens lines for your bishop and queen.', loose: true },
    { fen: '4k3/8/8/8/8/8/8/N3K3 w - - 0 1', quiz: 'A knight in the corner reaches 2 squares. How many can it reach from the centre?', opts: ['4', '6', '8'], a: 2, why: 'Four times as many. That is why centre squares are valuable.' } ] },
  { id: 'develop', name: 'Bring out your pieces', steps: [
    { fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', say: 'Each opening move should bring a new piece into play. Develop with a threat: attack e5.', play: 'Nf3', reply: 'Nc6', good: 'Knights usually come out before bishops.', loose: true },
    { say: 'Bring the bishop to an active square.', play: 'Bb5', alt: ['Bc4', 'd4', 'Nc3'], reply: 'Nf6', good: 'Active and useful.', loose: true },
    { say: 'Now make the king safe.', play: 'O-O', good: 'Three rules: centre, development, king safety.', loose: true },
    { quiz: 'What is usually wrong with bringing the queen out on move two?', opts: ['She can be chased, which costs time', 'It is illegal', 'Queens are weak'], a: 0, why: 'Your opponent develops while attacking her.' } ] },
  { id: 'kingsafe', name: 'Castle in time', steps: [
    { fen: 'r1bq1rk1/ppppbppp/2n2n2/4p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQ - 0 1', say: 'With lines about to open, a king in the middle is in danger. Get him out of there.', play: 'O-O', good: 'Aim to castle within the first ten moves.', loose: true },
    { quiz: 'You have castled kingside. Which pawn moves weaken your king most?', opts: ['a and b pawns', 'f and g pawns', 'd and e pawns'], a: 1, why: 'The pawns in front of your king are his shield.' } ] },
  { id: 'legal', name: 'Famous traps: Légal’s mate', steps: [
    { fen: S, say: 'Black pins the knight and forgets that a pin on the queen can be ignored.', moves: 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6' },
    { say: 'Break the pin!', play: 'Nxe5', reply: 'Bxd1', good: 'Black takes the queen, and loses.' },
    { say: 'Check.', play: 'Bxf7+', reply: 'Ke7', good: 'Only one square.' }, { say: 'And mate.', play: 'Nd5#', good: 'Three minor pieces beat a queen. If Black had taken the knight instead, you would simply be a pawn up.' } ] },
  { id: 'friedliver', name: 'Famous traps: the Fried Liver', steps: [
    { fen: S, say: 'In the Two Knights Defence, White jumps at f7.', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5' },
    { say: 'Taking back on d5 with the knight is risky. Show why.', play: 'Nxf7', alt: ['d4'], reply: 'Kxf7', good: 'The king is dragged out.', loose: true },
    { say: 'Attack the king and the knight at once.', play: 'Qf3+', reply: 'Ke6', good: 'Black must defend d5 with the king himself.' },
    { say: 'Add another attacker.', play: 'Nc3', good: 'White has a fierce attack. Black should play 5...Na5 instead of taking on d5.', loose: true } ] },
] },
{ id: 'strategy', name: 'Strategy', level: 'Intermediate', blurb: 'What to do when there is nothing to take.', lessons: [
  { id: 'activity', name: 'Improve your worst piece', steps: [
    { fen: 'r4rk1/pp3ppp/2pb4/3p4/3P4/2PB4/PP3PPP/R4RK1 w - - 0 1', say: 'With no tactics on the board, ask which of your pieces does the least. Here both rooks are asleep and one file is open. Use it.', play: 'Rfe1', alt: ['Rae1'], good: 'Rooks belong on open files.', loose: true },
    { quiz: 'What is an open file?', opts: ['A column with no pawns', 'A column with no pieces', 'Any column next to the king'], a: 0, why: 'With one side’s pawn still there it is called half-open.' } ] },
  { id: 'outposts', name: 'Outposts', steps: [
    { fen: 'r2q1rk1/pp3ppp/3p1b2/2p1p3/4P3/2NP4/PPP2PPP/R2Q1RK1 w - - 0 1', say: 'An outpost is a square no enemy pawn can ever attack. Black’s c and e pawns have moved on, so d5 is one. Occupy it.', marks: 'd5', play: 'Nd5', good: 'A knight on a central outpost can be worth as much as a rook.' },
    { quiz: 'What creates an outpost for you?', opts: ['Enemy pawns that have advanced past the square', 'Your own doubled pawns', 'Castling'], a: 0, why: 'Pawns cannot move back, so every advance leaves squares behind.' } ] },
  { id: 'bishops', name: 'Good and bad bishops', steps: [
    { fen: '4k3/1b3p2/p3p1p1/1p1pP2p/3P1P1P/P1PB2P1/1P6/4K3 w - - 0 1', say: 'Black’s bishop is blocked by its own pawns, all fixed on light squares. White’s bishop is on light squares too, but its pawns stand on dark ones, so it roams freely.', marks: 'b7 d3' },
    { quiz: 'You have one bishop, on dark squares. Where should your fixed pawns go?', opts: ['Dark squares', 'Light squares', 'It makes no difference'], a: 1, why: 'Then they do not get in the bishop’s way.' },
    { fen: '4k3/pp3ppp/8/8/8/8/PP3PPP/2B1KB2 w - - 0 1', say: 'Two bishops together cover both colours. In open positions the pair is worth about an extra half pawn.' } ] },
  { id: 'structure', name: 'Pawn structure', steps: [
    { fen: 'r1bq1rk1/pp3ppp/2n1pn2/8/1b1P4/2NB1N2/PP3PPP/R1BQ1RK1 w - - 0 1', say: 'White’s d4 pawn has no neighbours. An isolated pawn like this gives space and active pieces now, but it may become a target in the endgame.', marks: 'd4' },
    { quiz: 'You play against an isolated pawn. What is the classic plan?', opts: ['Rush your king forward', 'Block it, swap pieces, then attack it', 'Ignore it'], a: 1, why: 'The square in front of it is a perfect home for a knight.' },
    { fen: '4k3/pp3ppp/2p5/8/8/2P5/P1P2PPP/4K3 w - - 0 1', say: 'White’s c pawns are doubled. They cannot protect each other, and White effectively plays a pawn short on that side.', marks: 'c2 c3' },
    { fen: '4k3/5ppp/8/3P4/8/8/5PPP/4K3 w - - 0 1', say: 'The d5 pawn is passed: no enemy pawn can stop it. Passed pawns must be pushed, or at least feared.', arrows: 'd5d8' } ] },
  { id: 'files', name: 'The seventh row', steps: [
    { fen: '6k1/pp3ppp/8/8/8/8/PP3PPP/2R3K1 w - - 0 1', say: 'A rook on the seventh row attacks pawns from the side and traps the king. Go there.', play: 'Rc7', alt: ['Rc8#', 'Rc8+'], good: 'Did you also see that Rc8 is mate at once? Always check the forcing moves first!', loose: true },
    { fen: '6k1/pp3pp1/7p/8/8/8/PP3PPP/2R3K1 w - - 0 1', say: 'Now Black has made an escape square. The seventh row is the best you can do.', play: 'Rc7', alt: ['Rc8+'], good: 'The b7 pawn falls or Black becomes passive.', loose: true } ] },
  { id: 'trades', name: 'When to trade', steps: [
    { quiz: 'You are a rook ahead. What should you do?', fen: '4k3/pp3ppp/2n5/8/8/2N5/PP3PPP/3RK3 w - - 0 1', opts: ['Swap pieces, keep pawns', 'Swap pawns, keep pieces', 'Avoid all trades'], a: 0, why: 'Fewer pieces make your extra one count for more. Pawns are how you will win at the end.' },
    { quiz: 'You are cramped, with little space. Trades are…', opts: ['Bad for you', 'Good for you', 'Irrelevant'], a: 1, why: 'Fewer pieces need less room.' },
    { fen: '3r2k1/5ppp/8/8/8/2N5/1P3PPP/3R2K1 w - - 0 1', say: 'You are a knight and a pawn up. Simplify.', play: 'Rxd8#', good: 'A simple trade turned out to be mate, because the king has no air.' } ] },
  { id: 'prophylaxis', name: 'What does my opponent want?', steps: [
    { fen: '4r1k1/5ppp/8/8/8/P7/1P3PPP/3R2K1 w - - 0 1', say: 'Prophylaxis means stopping a plan before it starts. Ask what Black would do with a free move. If your rook leaves the back row, Re1 is mate. Remove that worry for good.', play: 'h3', alt: ['g3', 'h4', 'Kf1', 'f3', 'g4', 'f4'], good: 'One quiet pawn move, and your rook is free to roam.', loose: true },
    { quiz: 'When is a quiet safety move most useful?', opts: ['When there is a winning tactic', 'When nothing is forced and it frees your pieces', 'Never'], a: 1, why: 'Tactics come first. Then improve.' } ] },
  { id: 'minority', name: 'Plans: the minority attack', steps: [
    { fen: 'r1bqr1k1/pp1nbppp/2p2n2/3p2B1/3P4/2NBPN2/PPQ2PPP/R4RK1 w - - 0 11', say: 'In this common structure White has two pawns against three on the queenside. White pushes b4 and b5 to swap one off and leave Black with a weak pawn on c6.', arrows: 'b2b4 b4b5 b5c6' },
    { say: 'Prepare it. Put the rook behind the b pawn.', play: 'Rab1', alt: ['a3', 'b4', 'Rfb1', 'Rae1', 'h3'], good: 'A plan that needs no tactics, only patience.', loose: true } ] },
] },
{ id: 'attack', name: 'Attacking the king', level: 'Intermediate to advanced', blurb: 'Sacrifices that work, and how to tell.', lessons: [
  { id: 'greekgift', name: 'The Greek gift', steps: [
    { fen: 'rnbq1rk1/pppnbppp/4p3/3pP3/3P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 1', say: 'A bishop on d3, a knight ready for g5, a queen that reaches h5, and a pawn on e5 keeping defenders off f6. That is the recipe for the most famous sacrifice in chess.', arrows: 'd3h7 f3g5 d1h5' },
    { say: 'Start it.', play: 'Bxh7+', reply: 'Kxh7', good: 'The king is pulled out of his shelter.', loose: true },
    { say: 'Next attacker, with check.', play: 'Ng5+', reply: 'Kg8', good: 'Going back is natural, and it loses.', loose: true },
    { say: 'Bring the queen.', play: 'Qh5', good: 'The threat is Qh7 mate, and Black’s knight cannot reach f6. Black must give up a great deal.', loose: true },
    { quiz: 'What usually refutes a Greek gift?', opts: ['Black can defend h7 with a bishop or a knight on f6', 'White has castled', 'Black is a pawn up'], a: 0, why: 'Check that square before you sacrifice.' } ] },
  { id: 'storm', name: 'Opposite-side castling', steps: [
    { fen: 'r2q1rk1/pp1bppbp/2np1np1/8/3NP3/2N1BP2/PPPQ2PP/2KR1B1R w - - 5 10', say: 'When the kings castle on opposite sides, both players throw pawns at each other. Speed is everything. Start the storm.', play: 'h4', alt: ['g4', 'Kb1', 'Bc4', 'Bh6'], good: 'The aim is h5 and an open h-file. Your own king’s pawns stay at home.', loose: true },
    { quiz: 'In such a race, what matters most?', opts: ['Winning pawns', 'Being one move faster', 'Having two bishops'], a: 1, why: 'Count the moves each side needs.' } ] },
  { id: 'f7', name: 'Weak points near the king', steps: [
    { fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 0 1', say: 'At the start, f7 and f2 are guarded only by the king. Two attackers on that square are already a threat.', marks: 'f7 f2', arrows: 'g5f7 c4f7' },
    { say: 'Practise attacks on f7 and f2.', practice: 'attackingF2F7' } ] },
  { id: 'exposed', name: 'Hunting an exposed king', steps: [
    { fen: '4k3/8/8/8/8/8/8/3QK3 w - - 0 1', say: 'Against a king in the open, checks are not the goal. Take away his escape squares, then check. These positions come from real games.', practice: 'exposedKing' },
    { say: 'Sometimes the strongest move is quiet.', practice: 'quietMove' } ] },
  { id: 'clearance', name: 'Clearance and interference', steps: [
    { fen: '4k3/8/8/8/8/8/8/3QK3 w - - 0 1', say: 'Clearance means moving your own piece out of the way, even by sacrificing it.', practice: 'clearance' },
    { say: 'Interference means cutting the line between two defenders.', practice: 'interference' } ] },
] },
];
