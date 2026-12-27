// Small DOM helpers shared by every screen.
export const $ = (s, el = document) => el.querySelector(s);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
/** Delegate clicks on [data-act] inside root to a map of handlers. */
export function acts(root, map) {
  root.addEventListener('click', (e) => { const t = e.target.closest('[data-act]'); if (!t || !root.contains(t) || t.disabled) return; const f = map[t.dataset.act]; if (f) { e.stopPropagation(); f(t.dataset, t, e); } });
}
const P = {
  play: '<path d="M7 4.500v15l12-7.500z"/>', puzzle: '<path d="M4 8h4.200a2.300 2.300 0 1 1 4.300 0H17v4.300a2.300 2.300 0 1 1 0 4.400V21H4z"/>', learn: '<path d="M3 6.500 12 3l9 3.500L12 10zM6.500 8.500v6c3 2.700 8 2.700 11 0v-6M21 6.500v7"/>',
  review: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5M8 10.500h5M10.500 8v5"/>', you: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.6-4.600 4-7 8-7s7.400 2.400 8 7"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', first: '<path d="M17 5l-7 7 7 7M7 5v14"/>', last: '<path d="M7 5l7 7-7 7M17 5v14"/>', flip: '<path d="M7 4v14M7 18l-3-3M7 18l3-3M17 20V6M17 6l-3 3M17 6l3 3"/>',
  undo: '<path d="M8 5 4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11H9"/>', hint: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.600 10.800c.6.5.9 1.300.9 2.200h5.400c0-.9.3-1.700.9-2.200A6 6 0 0 0 12 3z"/>', flag: '<path d="M6 21V4M6 4.500c4-2 8 2 12 0V13c-4 2-8-2-12 0"/>', draw: '<path d="M5 9h14M5 15h14"/>',
  gear: '<path d="M4 7h9M17.500 7H20M4 17h2.500M11 17h9"/><circle cx="15.200" cy="7" r="2.300"/><circle cx="8.800" cy="17" r="2.300"/>', share: '<path d="M12 15V3M12 3 8 7M12 3l4 4M5 12v8h14v-8"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.500 2M9 2.500h6"/>', bolt: '<path d="M13 2.500 5 13.500h6l-1 8 8-11h-6z"/>', bullet: '<path d="M5 12h10M5 7h6M5 17h6M15 7l5 5-5 5"/>', infinite: '<path d="M7.500 8.500c-5 0-5 7 0 7 4 0 5-7 9-7 5 0 5 7 0 7-4 0-5-7-9-7z"/>',
  mountain: '<path d="m2.500 19 6.500-11 3.500 5.500L15 10l6.500 9z"/>', target: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><circle cx="12" cy="12" r=".8"/>', people: '<circle cx="8.500" cy="8.500" r="3.500"/><circle cx="16.500" cy="9.500" r="2.800"/><path d="M2.500 19.500c.5-3.700 3-5.500 6-5.500s5.500 1.800 6 5.500M15.500 14c3-.4 5.500 1.500 6 5"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.500 8.500h.01M15.500 15.500h.01M12 12h.01M15.500 8.500h.01M8.500 15.500h.01"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400"/>', fire: '<path d="M12 21c-4 0-6.500-2.700-6.500-6 0-4.500 4-6 4.500-11.500 3.500 1.500 5 4.500 5 7 1-.5 1.500-1.500 1.500-2.500 1.500 2 2 4 2 7 0 3.300-2.500 6-6.500 6z"/>', book: '<path d="M12 6c-2-1.700-5-2-8-2v14c3 0 6 .300 8 2 2-1.700 5-2 8-2V4c-3 0-6 .300-8 2zM12 6v14"/>', edit: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', smile: '<circle cx="12" cy="12" r="9"/><path d="M8.500 14.500c1.800 2.500 5.200 2.500 7 0M9 9.500h.01M15 9.500h.01"/>', trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>', crown: '<path d="M4 18h16M4.500 15 3 7l5 3.500L12 5l4 5.500L21 7l-1.500 8z"/>', eye: '<path d="M2.500 12c5-8 14-8 19 0-5 8-14 8-19 0z"/><circle cx="12" cy="12" r="3"/>',
};
export const icon = (n, s = 22) => `<svg class="ic" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

let toastT;
export function toast(msg) { let t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

/** Bottom sheet. Returns {el, close}. onClose runs once, however it is dismissed. */
export function sheet(html, handlers = {}, { onClose, locked, cls = '' } = {}) {
  const back = document.activeElement;
  const s = el(`<div class="scrim"><section class="sheet ${cls}" role="dialog" aria-modal="true" tabindex="-1">${locked ? '' : `<button class="icon-btn sheet-x" data-act="x" aria-label="Close">${icon('close')}</button>`}${html}</section></div>`);
  let open = true;
  const close = () => { if (!open) return; open = false; s.classList.add('out'); removeEventListener('keydown', key, true); setTimeout(() => s.remove(), 180); onClose?.(); back?.focus?.({ preventScroll: true }); };
  const key = (e) => {
    if (s !== [...document.querySelectorAll('.scrim:not(.out)')].at(-1)) return;
    if (e.key === 'Escape' && !locked) { e.stopPropagation(); close(); }
    if (e.key === 'Tab') { const f = [...s.querySelectorAll('button:not(:disabled),input,select,textarea,a[href]')]; if (!f.length) return; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
  };
  addEventListener('keydown', key, true);
  s.addEventListener('pointerdown', (e) => { if (e.target === s && !locked) close(); });
  acts(s, { x: close, ...Object.fromEntries(Object.entries(handlers).map(([k, f]) => [k, (d, t, e) => { if (f(d, t, e, close) !== false) close(); }])) });
  document.body.append(s); $('.sheet', s).focus({ preventScroll: true });
  return { el: s, close };
}
export const confirmSheet = (title, text, yes, no = 'Cancel') => new Promise((ok) => { let r = false; sheet(`<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="row"><button class="btn" data-act="no">${esc(no)}</button><button class="btn primary" data-act="yes">${esc(yes)}</button></div>`, { yes() { r = true; }, no() {} }, { onClose: () => ok(r) }); });
export const seg = (name, opts, val) => `<div class="seg" role="radiogroup" aria-label="${esc(name)}">${opts.map(([v, l]) => `<button type="button" role="radio" aria-checked="${String(v) === String(val)}" data-act="seg" data-k="${esc(name)}" data-v="${esc(v)}">${l}</button>`).join('')}</div>`;
/** Update a segmented control in place. */
export const setSeg = (t) => { for (const b of t.parentElement.children) b.setAttribute('aria-checked', String(b === t)); };
export async function copy(text, done = 'Copied') { try { await navigator.clipboard.writeText(text); toast(done); } catch { sheet(`<h2>Copy this</h2><textarea rows="8" readonly>${esc(text)}</textarea>`); } }
export const mmss = (ms) => { ms = Math.max(0, ms); const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, p = (n) => String(n).padStart(2, '0'); return h ? `${h}:${p(m)}:${p(s % 60)}` : ms < 20000 ? `${m}:${p(s % 60)}.${Math.floor(ms / 100) % 10}` : `${m}:${p(s % 60)}`; };
export const day = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

/** One-series line chart with a crosshair readout. points: [[x, y]], label(i) -> text. */
export function lineChart(points, { height = 130, label, name = 'Chart' }) {
  const W = 340, H = height, L = 38, R = 8, T = 10, B = 10;
  const ys = points.map((p) => p[1]); let lo = Math.min(...ys), hi = Math.max(...ys); const pad = Math.max(20, (hi - lo) * 0.15); lo = Math.floor((lo - pad) / 10) * 10; hi = Math.ceil((hi + pad) / 10) * 10;
  const X = (i) => L + (points.length < 2 ? 0.5 : i / (points.length - 1)) * (W - L - R), Y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('');
  const c = el(`<figure class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(name)}: from ${ys[0]} to ${ys.at(-1)}">${[hi, Math.round((hi + lo) / 2), lo].map((v) => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" class="grid"/><text x="${L - 6}" y="${Y(v) + 3.5}" text-anchor="end">${v}</text>`).join('')}<path d="${d}" class="line"/><line class="cross" y1="${T}" y2="${H - B}" visibility="hidden"/><circle class="dot" r="4" cx="${X(points.length - 1)}" cy="${Y(ys.at(-1))}"/></svg><figcaption>${label(points.length - 1)}</figcaption></figure>`);
  const move = (e) => { const r = c.firstChild.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * W, i = Math.max(0, Math.min(points.length - 1, Math.round(((x - L) / (W - L - R)) * (points.length - 1)))); const cr = $('.cross', c); cr.setAttribute('visibility', 'visible'); cr.setAttribute('x1', X(i)); cr.setAttribute('x2', X(i)); $('.dot', c).setAttribute('cx', X(i)); $('.dot', c).setAttribute('cy', Y(points[i][1])); $('figcaption', c).textContent = label(i); };
  c.addEventListener('pointermove', move); c.addEventListener('pointerdown', move);
  return c;
}
