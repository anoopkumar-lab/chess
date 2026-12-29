# Chess Rivals

A chess app that runs in any modern browser and installs to a phone's home screen. No accounts, no adverts, no server.

**Play:** https://anoopkumar-lab.github.io/chess/ (once GitHub Pages is on)

## What is in it

- **28 bots** from 200 (first game) to 3200, in seven camps, each an invented person with a face, a style and favourite openings.
- **Echo**, a rival that learns: it adjusts its strength, remembers which openings worked against you, and tries small style changes, keeping the ones that hold up.
- **Glicko-2 ratings** for bullet, blitz, rapid, no clock, variants and puzzles.
- **Two players** on one device, or an **online friend** through an invite link.
- **Chess960, King of the Hill and Three-check**, and 12 clock settings.
- **Optional sign-in** with Google through Firebase. Progress from several devices is merged, never overwritten (`js/cloud.js`, `js/merge.js`; the project settings are in `js/cloud-config.js`).
- **Friends** for signed-in players: friend codes, challenges, and live or slow games (1, 3 or 7 days a move) kept in Firestore. Games between people are never rated, so friends cannot trade wins (`js/net.js`, `js/friends.js`). `firestore.rules` must be published in the Firebase console whenever it changes.
- **Game report** after every game: a coach's comment, accuracy, a rough rating, good finds, move grades, time use and running strengths by area (`js/report.js`; the scale is measured by `tools/accuracy.mjs`).
- **Puzzle Path** for beginners: 7 stages and 36 levels with stars, stage tests and badges, from mate in one with each piece to mate in three. Built by `tools/path-candidates.py` and `tools/path.mjs`; the plan is `js/path-plan.js`.
- **23,823 puzzles** in 25 difficulty levels and 61 themes: rated, daily, rush, survival, by theme, and your own mistakes.
- **85 lessons** in 10 courses, and an opening trainer with 149 lines and spaced repetition.
- Game review with accuracy and move grades, an analysis board, PGN and FEN import and export.
- Works offline.

## The engine

Written for this app in AssemblyScript and compiled to `js/engine.wasm` (about 35 KB). It uses bitboards and an alpha-beta search, with evaluation weights tuned on its own self-play games. No third-party engine code is included.

The strength table was fitted against Stockfish at set strengths, 60 games per test. The levels tested from 1600 to 2800 landed within 65 points of their label, each with an error of about 90 points. Levels below 1200 were measured by playing the bots against each other and are estimates. Since 1.4.1 every bot plays above that table (`lift` in `js/brain.js`: about 150 points from 600 to 2000, less at both ends), because people found them soft for their rating. None of this is a FIDE rating. Matching one needs results from players who have one.

## Online play

Two devices connect directly with WebRTC. The free public PeerJS service introduces them, then moves go straight between them. Some mobile networks block direct links; try Wi-Fi if a game will not connect.

Before an app store release, online play should move to a server of your own, for three reasons: matchmaking with strangers, ratings that cannot be edited on the device, and a relay for networks that block direct links.

## Work on it

```
npm install
npm run serve        # http://localhost:8123
npm test             # rules, ratings and every lesson
npm run test:ui      # plays the app in Chrome; needs the server running and internet for the online test
npm run test:rules   # database rules and a real two-player game on Google's Firestore emulator; needs the server running,
                     # the emulator jar at tools/out/emu/fs.jar and a Java 25 runtime unpacked in tools/out/emu/jre
npm run build:engine # after changing engine/
```

The app's name is set in `js/name.js`, `index.html`, `manifest.json` and `privacy.html`. Saved data, caches and invite codes keep an older internal name (`tabiya`) so that nobody loses progress when the name changes.

There is no build step for the app itself. Raise `VERSION` in `sw.js` with every release, or phones keep the old files.

| Folder | What it holds |
| --- | --- |
| `engine/` | Engine source |
| `js/` | App code; `js/lessons/` holds the lesson text |
| `data/puzzles/` | Puzzles by level (`b4` to `b28`) and by theme (`t-...`) |
| `tools/` | Engine tuning, bot calibration, puzzle and icon building |
| `tests/` | Rules tests, and browser tests in `tests/ui/` |

## App stores

The app is a set of static files, so a wrapper such as Capacitor can package it for Android and iOS. Still needed: developer accounts, signing, store screenshots, a check that the name "Chess Rivals" is free to use, and the online server above.

## Credits

Puzzles: Lichess puzzle database (CC0). Fonts: Bricolage Grotesque and Instrument Sans (SIL Open Font Licence). Connections: PeerJS (MIT). Pieces, portraits, lessons, sounds and engine are original to this app.
