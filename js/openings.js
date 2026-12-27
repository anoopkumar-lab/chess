// Named opening lines: code | name | moves. Used for opening names, the explorer, the trainer and bot books.
const RAW = `
B00|King's Pawn Opening|e4
A40|Queen's Pawn Opening|d4
A10|English Opening|c4
A04|Réti Opening|Nf3
A02|Bird Opening|f4
A01|Larsen's Opening|b3
A00|Sokolsky Opening|b4
C20|King's Pawn Game|e4 e5
C40|King's Knight Opening|e4 e5 Nf3
C23|Bishop's Opening|e4 e5 Bc4
C24|Bishop's Opening: Berlin Defence|e4 e5 Bc4 Nf6 d3 c6 Nf3 d5 Bb3
C25|Vienna Game|e4 e5 Nc3
C29|Vienna Gambit|e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Be7
C26|Vienna Game: Mieses|e4 e5 Nc3 Nf6 g3 d5 exd5 Nxd5 Bg2
C21|Danish Gambit|e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2
C22|Centre Game|e4 e5 d4 exd4 Qxd4 Nc6 Qe3 Nf6
C30|King's Gambit|e4 e5 f4
C34|King's Gambit Accepted|e4 e5 f4 exf4 Nf3 d6 d4 g5 h4 g4 Ng1
C31|Falkbeer Counter-Gambit|e4 e5 f4 d5 exd5 e4 d3 Nf6
C41|Philidor Defence|e4 e5 Nf3 d6 d4 Nf6 Nc3 Nbd7 Bc4 Be7 O-O O-O
C42|Petrov's Defence|e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3
C43|Petrov's Defence: Steinitz Attack|e4 e5 Nf3 Nf6 d4 Nxe4 Bd3 d5 Nxe5 Nd7
C44|Ponziani Opening|e4 e5 Nf3 Nc6 c3 Nf6 d4 Nxe4 d5
C45|Scotch Game|e4 e5 Nf3 Nc6 d4 exd4 Nxd4
C45|Scotch Game: Classical|e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3 Nge7
C45|Scotch Game: Mieses|e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5
C44|Scotch Gambit|e4 e5 Nf3 Nc6 d4 exd4 Bc4 Nf6 e5 d5 Bb5 Ne4
C46|Three Knights Opening|e4 e5 Nf3 Nc6 Nc3
C47|Four Knights Game|e4 e5 Nf3 Nc6 Nc3 Nf6
C48|Four Knights: Spanish|e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O d3 d6
C47|Four Knights: Scotch|e4 e5 Nf3 Nc6 Nc3 Nf6 d4 exd4 Nxd4 Bb4 Nxc6 bxc6 Bd3 d5
C50|Italian Game|e4 e5 Nf3 Nc6 Bc4
C50|Italian Game: Giuoco Pianissimo|e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 c3 d6 O-O O-O Re1 a6
C53|Italian Game: Classical|e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5
C51|Evans Gambit|e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O
C55|Two Knights Defence|e4 e5 Nf3 Nc6 Bc4 Nf6
C55|Two Knights: Modern|e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O Re1 d6
C57|Two Knights: Fried Liver Attack|e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3
C58|Two Knights: Main Line|e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2 h6
C57|Two Knights: Traxler|e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5
C60|Ruy Lopez|e4 e5 Nf3 Nc6 Bb5
C65|Ruy Lopez: Berlin Defence|e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8
C65|Ruy Lopez: Anti-Berlin|e4 e5 Nf3 Nc6 Bb5 Nf6 d3 Bc5 c3 O-O O-O d6
C68|Ruy Lopez: Exchange|e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O f6 d4 exd4 Nxd4 c5
C78|Ruy Lopez: Morphy Defence|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O
C80|Ruy Lopez: Open|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 d4 b5 Bb3 d5 dxe5 Be6
C84|Ruy Lopez: Closed|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3
C89|Ruy Lopez: Marshall Attack|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 exd5 Nxd5
C63|Ruy Lopez: Schliemann|e4 e5 Nf3 Nc6 Bb5 f5 Nc3 fxe4 Nxe4 Nf6
B20|Sicilian Defence|e4 c5
B21|Sicilian: Smith-Morra Gambit|e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 e6
B21|Sicilian: Grand Prix Attack|e4 c5 Nc3 Nc6 f4 g6 Nf3 Bg7 Bc4 e6
B22|Sicilian: Alapin|e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6
B23|Sicilian: Closed|e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6
B30|Sicilian: Rossolimo|e4 c5 Nf3 Nc6 Bb5 g6 Bxc6 dxc6 d3 Bg7
B51|Sicilian: Moscow|e4 c5 Nf3 d6 Bb5+ Bd7 Bxd7+ Qxd7 O-O Nc6
B33|Sicilian: Sveshnikov|e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Bg5 a6 Na3 b5
B34|Sicilian: Accelerated Dragon|e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 Nc3 Bg7 Be3 Nf6 Bc4 O-O
B40|Sicilian: French Variation|e4 c5 Nf3 e6
B41|Sicilian: Kan|e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 Bd3 Nf6 O-O Qc7
B46|Sicilian: Taimanov|e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7 Be3 a6
B54|Sicilian: Open|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3
B56|Sicilian: Classical|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Bg5 e6 Qd2
B70|Sicilian: Dragon|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6
B76|Sicilian: Dragon, Yugoslav Attack|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 O-O-O
B80|Sicilian: Scheveningen|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6 Be3 a6
B90|Sicilian: Najdorf|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6
B90|Sicilian: Najdorf, English Attack|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7
B96|Sicilian: Najdorf, Main Line|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4 Be7 Qf3 Qc7
C00|French Defence|e4 e6
C00|French Defence: King's Indian Attack|e4 e6 d3 d5 Nd2 Nf6 Ngf3 c5 g3 Nc6
C01|French Defence: Exchange|e4 e6 d4 d5 exd5 exd5 Nf3 Nf6 Bd3 Bd6
C02|French Defence: Advance|e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6
C03|French Defence: Tarrasch|e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6
C10|French Defence: Rubinstein|e4 e6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Nf3 Ngf6
C11|French Defence: Classical|e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7 Bxe7 Qxe7
C18|French Defence: Winawer|e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7
B10|Caro-Kann Defence|e4 c6
B12|Caro-Kann: Advance|e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5
B13|Caro-Kann: Exchange|e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4
B14|Caro-Kann: Panov Attack|e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Bb4
B18|Caro-Kann: Classical|e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7
B17|Caro-Kann: Karpov|e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Nf3 Ngf6
B11|Caro-Kann: Two Knights|e4 c6 Nf3 d5 Nc3 Bg4 h3 Bxf3 Qxf3 e6
B01|Scandinavian Defence|e4 d5
B01|Scandinavian: Main Line|e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5
B01|Scandinavian: Modern|e4 d5 exd5 Nf6 d4 Nxd5 Nf3 g6
B07|Pirc Defence|e4 d6 d4 Nf6 Nc3 g6
B09|Pirc: Austrian Attack|e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 O-O
B06|Modern Defence|e4 g6 d4 Bg7 Nc3 d6
B02|Alekhine's Defence|e4 Nf6
B04|Alekhine's Defence: Modern|e4 Nf6 e5 Nd5 d4 d6 Nf3 Bg4 Be2 e6
B00|Nimzowitsch Defence|e4 Nc6
B00|Owen's Defence|e4 b6
D00|Closed Game|d4 d5
D02|London System|d4 d5 Nf3 Nf6 Bf4 c5 e3 Nc6 c3 e6 Nbd2 Bd6
D00|London System: Early Bishop|d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2
D00|Blackmar-Diemer Gambit|d4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Nxf3
D05|Colle System|d4 d5 Nf3 Nf6 e3 e6 Bd3 c5 c3 Nc6 Nbd2 Bd6
D01|Veresov / Jobava|d4 d5 Nc3 Nf6 Bf4 c5 e3
D06|Queen's Gambit|d4 d5 c4
D20|Queen's Gambit Accepted|d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6
D30|Queen's Gambit Declined|d4 d5 c4 e6
D35|Queen's Gambit Declined: Exchange|d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 c6 Bd3 O-O
D37|Queen's Gambit Declined: Classical|d4 d5 c4 e6 Nc3 Nf6 Nf3 Be7 Bf4 O-O e3 c5
D58|Queen's Gambit Declined: Tartakower|d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6
D32|Tarrasch Defence|d4 d5 c4 e6 Nc3 c5 cxd5 exd5 Nf3 Nc6 g3 Nf6 Bg2 Be7
D08|Albin Counter-Gambit|d4 d5 c4 e5 dxe5 d4 Nf3 Nc6
D07|Chigorin Defence|d4 d5 c4 Nc6 Nf3 Bg4
D10|Slav Defence|d4 d5 c4 c6
D17|Slav Defence: Main Line|d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4
D13|Slav Defence: Exchange|d4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Nf3 Nc6 Bf4 Bf5
D45|Semi-Slav Defence|d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Bd3 dxc4 Bxc4 b5
D43|Semi-Slav: Moscow|d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 Bg5 h6 Bxf6 Qxf6
E00|Catalan Opening|d4 Nf6 c4 e6 g3 d5 Bg2
E06|Catalan: Closed|d4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O dxc4 Qc2 a6
A45|Indian Defence|d4 Nf6
A45|Trompowsky Attack|d4 Nf6 Bg5 Ne4 Bf4 d5 e3
E20|Nimzo-Indian Defence|d4 Nf6 c4 e6 Nc3 Bb4
E32|Nimzo-Indian: Classical|d4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O a3 Bxc3+ Qxc3 b6
E46|Nimzo-Indian: Rubinstein|d4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5
E12|Queen's Indian Defence|d4 Nf6 c4 e6 Nf3 b6 g3 Ba6 b3 Bb4+ Bd2 Be7
E11|Bogo-Indian Defence|d4 Nf6 c4 e6 Nf3 Bb4+ Bd2 Qe7
E60|King's Indian Defence|d4 Nf6 c4 g6 Nc3 Bg7
E92|King's Indian: Classical|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7
E80|King's Indian: Sämisch|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 e5
E76|King's Indian: Four Pawns|d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4 O-O Nf3 c5
E62|King's Indian: Fianchetto|d4 Nf6 c4 g6 Nf3 Bg7 g3 O-O Bg2 d6 O-O Nbd7
D80|Grünfeld Defence|d4 Nf6 c4 g6 Nc3 d5
D85|Grünfeld: Exchange|d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5 Rb1 O-O
D97|Grünfeld: Russian|d4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7 Qb3 dxc4 Qxc4 O-O e4
A60|Modern Benoni|d4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 Nf3 Bg7
A57|Benko Gambit|d4 Nf6 c4 c5 d5 b5 cxb5 a6 bxa6 Bxa6 Nc3 d6
A52|Budapest Gambit|d4 Nf6 c4 e5 dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+
A53|Old Indian Defence|d4 Nf6 c4 d6 Nc3 e5
A80|Dutch Defence|d4 f5
A87|Dutch: Leningrad|d4 f5 g3 Nf6 Bg2 g6 Nf3 Bg7 O-O O-O c4 d6
A90|Dutch: Stonewall|d4 f5 g3 Nf6 Bg2 e6 Nf3 d5 O-O Bd6 c4 c6
A43|Old Benoni|d4 c5 d5 e5
A40|Englund Gambit|d4 e5 dxe5 Nc6 Nf3 Qe7
A20|English: Reversed Sicilian|c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5 Bg2 Nb6
A30|English: Symmetrical|c4 c5 Nf3 Nf6 g3 b6 Bg2 Bb7 O-O e6
A13|English: Agincourt|c4 e6 Nf3 d5 g3 Nf6 Bg2 Be7 O-O O-O
A15|English: Anglo-Indian|c4 Nf6 Nc3 e6 e4 d5 e5 d4
A09|Réti Gambit|Nf3 d5 c4 d4 b4 g6 Bb2 Bg7
A07|King's Indian Attack|Nf3 d5 g3 Nf6 Bg2 c6 O-O Bg4 d3 Nbd7 Nbd2 e5
A06|Nimzo-Larsen Attack|Nf3 d5 b3 Bg4 Bb2 Nd7 e3 Ngf6
A03|Bird Opening: Dutch|f4 d5 Nf3 Nf6 e3 g6 Be2 Bg7 O-O O-O
A02|From's Gambit|f4 e5 fxe5 d6 exd6 Bxd6 Nf3 g5
`;
export const OPENINGS = RAW.trim().split('\n').map((l) => { const [eco, name, moves] = l.split('|'); return { eco, name, moves: moves.split(' ') }; });

const key = (fen) => fen.split(' ').slice(0, 4).join(' ');
let names, book;
/** Index every position in the lines. Needs a Game class and a rules core; takes a few milliseconds. */
export function buildBook(Game, core) {
  names = new Map(); book = new Map();
  for (const o of OPENINGS) {
    const g = new Game(core);
    for (const san of o.moves) {
      const k = key(g.fen()), h = g.move(san);
      if (!h) throw new Error(`${o.name}: ${san} is not legal`);
      const row = book.get(k) || new Map(); const e = row.get(h.uci) || { san: h.san, uci: h.uci, n: 0, lines: [] };
      e.n++; if (e.lines.length < 40) e.lines.push(o.name); row.set(h.uci, e); book.set(k, row);
    }
    const end = key(g.fen()), old = names.get(end); if (!old) names.set(end, o);
  }
}
export const bookMoves = (fen) => [...(book.get(key(fen))?.values() || [])].sort((a, b) => b.n - a.n);
/** Deepest named position reached by a list of FENs. */
export function nameOf(fens) { for (let i = Math.min(fens.length - 1, 40); i > 0; i--) { const o = names.get(key(fens[i])); if (o) return o; } return null; }
export const inBook = (fen) => names.has(key(fen)) || book.has(key(fen));
