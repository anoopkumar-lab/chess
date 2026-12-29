// Runs every browser test, three at a time. Start the app first with: npm run serve
import { spawn } from 'node:child_process';
const T = ['lessons', 'casual', 'puzzles', 'bot', 'local', 'online', 'offline', 'color', 'path', 'report', 'cloud', 'friends']; let bad = 0;
const one = (t) => new Promise((ok) => { let o = ''; const c = spawn(process.execPath, [`tests/ui/${t}.mjs`]); c.stdout.on('data', (d) => (o += d)); c.stderr.on('data', (d) => (o += d)); c.on('close', (k) => { if (k) bad++; console.log(o.trim()); ok(); }); });
await Promise.all([0, 1, 2].map(async () => { while (T.length) await one(T.shift()); })); console.log(bad ? `${bad} files failed` : 'All browser tests passed'); process.exitCode = bad ? 1 : 0;
