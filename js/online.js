// Friend games over a direct browser-to-browser link (WebRTC). PeerJS's public service only introduces the two
// browsers; moves travel directly. Everything received is treated as untrusted and checked.
const PREFIX = 'tabiya-chess-v1-', ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => ABC[b % ABC.length]).join('');
export const cleanCode = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
let lib; const load = () => (lib ||= new Promise((ok, no) => { if (window.Peer) return ok(); const s = document.createElement('script'); s.src = new URL('./peerjs.min.js', import.meta.url); s.onload = ok; s.onerror = () => { lib = null; no(new Error('Could not load the connection library.')); }; document.head.append(s); }));

export class Link {
  /** on: {status(state, text), message(data)} ; state: waiting | open | lost | failed */
  constructor(on) { this.on = on; this.alive = true; this.tries = 0; }
  async host(code) {
    this.code = code; this.isHost = true; await load(); if (!this.alive) return;
    const p = (this.peer = new window.Peer(PREFIX + code));
    p.on('open', () => this.on.status('waiting', 'Waiting for your friend to join'));
    p.on('connection', (c) => { if (this.conn?.open && this.last > Date.now() - 6000) { c.on('open', () => { c.send({ t: 'busy' }); setTimeout(() => c.close(), 300); }); return; } this.use(c); });
    p.on('disconnected', () => { if (this.alive) setTimeout(() => { if (this.alive && !p.destroyed) p.reconnect(); }, 1500); });
    p.on('error', (e) => this.err(e));
  }
  async join(code) {
    this.code = code; await load(); if (!this.alive) return;
    const p = (this.peer = new window.Peer()); this.on.status('waiting', 'Connecting');
    p.on('open', () => this.dial()); p.on('error', (e) => this.err(e));
    p.on('disconnected', () => { if (this.alive) setTimeout(() => { if (this.alive && !p.destroyed) p.reconnect(); }, 1500); });
  }
  dial() { if (!this.alive || this.conn?.open) return; if (this.peer.disconnected) this.peer.reconnect(); this.use(this.peer.connect(PREFIX + this.code, { reliable: true })); clearTimeout(this.redial); this.redial = setTimeout(() => { if (this.alive && !this.conn?.open) { if (++this.tries > 12) this.on.status('failed', 'Could not reach your friend. Check that their app is open, or try another network.'); else this.dial(); } }, 6000); }
  err(e) {
    if (!this.alive) return;
    if (e.type === 'peer-unavailable') { clearTimeout(this.redial); if (++this.tries > 8) this.on.status('failed', 'No game found for that code. Ask your friend to open the invite again.'); else { this.on.status('waiting', 'Looking for your friend'); this.redial = setTimeout(() => this.dial(), 2500); } }
    else if (e.type === 'unavailable-id') this.on.status('failed', 'That code is in use. Create a new invite.');
    else if (['network', 'server-error', 'socket-error', 'browser-incompatible'].includes(e.type)) this.on.status(this.conn?.open ? 'open' : 'failed', 'The connection service cannot be reached. Check your internet connection.');
  }
  use(c) {
    this.conn = c;
    c.on('open', () => { this.tries = 0; this.last = Date.now(); this.on.status('open', 'Connected'); clearInterval(this.beat); this.beat = setInterval(() => { this.send({ t: 'ping' }); if (Date.now() - this.last > 9000) this.drop(c); }, 3000); });
    c.on('data', (d) => { if (c !== this.conn) return; this.last = Date.now(); if (d && typeof d === 'object' && typeof d.t === 'string' && d.t !== 'ping') this.on.message(d); });
    c.on('close', () => this.drop(c)); c.on('error', () => this.drop(c));
  }
  drop(c) { if (!this.alive || c !== this.conn) return; clearInterval(this.beat); this.conn = null; try { c.close(); } catch { /* already closed */ } this.on.status('lost', 'Connection lost. Reconnecting'); if (!this.isHost) { this.tries = 0; this.redial = setTimeout(() => this.dial(), 1200); } }
  send(d) { if (this.conn?.open) { this.conn.send(d); return true; } return false; }
  close() { this.alive = false; clearInterval(this.beat); clearTimeout(this.redial); try { this.peer?.destroy(); } catch { /* nothing to close */ } }
}
