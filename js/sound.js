// Synthesised sounds: wooden taps for moves, short tones for events. No audio files.
import { store } from './store.js';
let ctx, out;
function on() { if (!store.set.sound) return null; try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (!out) { out = ctx.createGain(); out.connect(ctx.destination); } if (ctx.state === 'suspended') ctx.resume(); out.gain.value = store.set.volume; return ctx; } catch { return null; } }
function knock(t, f, g, len = 0.07) {
  const n = Math.floor(ctx.sampleRate * len), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 5;
  const s = ctx.createBufferSource(); s.buffer = b; const q = ctx.createBiquadFilter(); q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 2.2; const a = ctx.createGain(); a.gain.value = g; s.connect(q).connect(a).connect(out); s.start(t);
  tone(t, f * 0.32, 0.06, g * 0.35, 'sine');
}
function tone(t, f, len, g, type = 'triangle') { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = type; o.frequency.value = f; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + 0.008); a.gain.exponentialRampToValueAtTime(0.0005, t + len); o.connect(a).connect(out); o.start(t); o.stop(t + len + 0.02); }
const seq = (fs, gap, len, g, type) => { const t = ctx.currentTime; fs.forEach((f, i) => tone(t + i * gap, f, len, g, type)); };
const S = {
  move: () => knock(ctx.currentTime, 620, 1.6), capture: () => { knock(ctx.currentTime, 900, 2); knock(ctx.currentTime + 0.045, 420, 1.8, 0.1); }, castle: () => { knock(ctx.currentTime, 620, 1.5); knock(ctx.currentTime + 0.11, 560, 1.5); },
  check: () => { knock(ctx.currentTime, 700, 1.6); tone(ctx.currentTime + 0.02, 880, 0.22, 0.16); }, promote: () => { knock(ctx.currentTime, 620, 1.4); seq([523, 659, 784], 0.07, 0.25, 0.15); },
  start: () => seq([392, 523], 0.11, 0.3, 0.16), win: () => seq([523, 659, 784, 1047], 0.12, 0.5, 0.18), lose: () => seq([392, 330, 262], 0.16, 0.5, 0.15), draw: () => seq([440, 440], 0.17, 0.35, 0.14),
  good: () => seq([659, 988], 0.08, 0.3, 0.15), bad: () => seq([220, 185], 0.1, 0.28, 0.16), low: () => seq([988, 988], 0.12, 0.09, 0.14, 'square'), tick: () => tone(ctx.currentTime, 1200, 0.04, 0.06), illegal: () => tone(ctx.currentTime, 150, 0.12, 0.16),
};
export function play(n) { if (on()) S[n]?.(); }
export function moveSound(h, over) { if (over) return; play(h.check ? 'check' : h.promo ? 'promote' : h.castle ? 'castle' : h.capture ? 'capture' : 'move'); }
export function buzz(p = 12) { if (store.set.haptics) navigator.vibrate?.(p); }
addEventListener('pointerdown', () => { if (store.set.sound) on(); }, { once: true });
