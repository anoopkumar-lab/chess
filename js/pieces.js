// Original piece drawings on a 45-unit grid. Two sets: "carved" (outlined) and "flat" (solid silhouettes).
const B = {
  p: `<path d="M22.5 9.5a5.6 5.6 0 0 0-4 9.5c-2.4 1.2-3.7 2.8-3.7 4.3h4.4c-.3 4.6-2.2 8.2-5.9 10.7v3.5h18.4V34c-3.700-2.500-5.600-6.100-5.900-10.700h4.400c0-1.500-1.300-3.100-3.700-4.300a5.600 5.600 0 0 0-4-9.500z"/>`,
  r: `<path d="M12 9.500h5v3.200h3V9.500h5v3.200h3V9.500h5v8l-3.300 2.700.9 11.300 3.400 2.700v3.300H11v-3.300l3.400-2.700.9-11.300L12 17.500z"/><path d="M15.300 20.200h14.400M14.400 31.500h16.200" class="d"/>`,
  n: `<path d="M20.500 8.500l1.700 3.300c8.500 1 12.600 8.600 11.900 25.700H13.500c.2-6.300 6.200-8.300 7.200-13.700-2.400 2-5 2.300-6.600 4.600-1.200 1.500-3.100 1.700-4.500.4-1.500-1.300-1.500-3 0-5 2.400-3.300 3.400-8.300 6.700-11.200l.6-3.900z"/><path d="M27.500 17c3 4.500 3.500 11 3.200 17" class="d"/><circle cx="17.700" cy="17.200" r="1.300" class="e"/>`,
  b: `<circle cx="22.500" cy="8.300" r="2.400"/><path d="M22.500 10.700c-5.200 3.900-8 8-8 12 0 3 1.500 5.300 3.700 6.600l-1.200 3.700h11l-1.200-3.700c2.200-1.300 3.700-3.600 3.700-6.600 0-4-2.800-8.100-8-12z"/><path d="M11 37.500c0-2.300 2.600-4.300 6-4.500h11c3.400.2 6 2.200 6 4.500z"/><path d="M22.500 16.500v7M19 20h7M18.200 29.300h8.600" class="d"/>`,
  q: `<path d="M11 15.500l5.200 9.500.6-13.300 5.700 12.200 5.700-12.200.600 13.300 5.200-9.500-2.700 16.500 1.700 2.200v3.300H12v-3.300l1.700-2.200z"/><circle cx="10.600" cy="13.600" r="2.200"/><circle cx="16.800" cy="9.900" r="2.200"/><circle cx="22.500" cy="8.900" r="2.300"/><circle cx="28.200" cy="9.900" r="2.200"/><circle cx="34.400" cy="13.600" r="2.200"/><path d="M13.700 32c5.800-1.700 11.800-1.700 17.600 0" class="d"/>`,
  k: `<path d="M21 5.500h3v2.700h2.800v3H24v3.600h-3v-3.600h-2.800v-3H21z"/><path d="M22.500 14.800c-2.400 0-4 1.700-4 3.900-4.400-1.900-9.500.6-9.500 5.500 0 3.300 2 6 4.500 8L12 34.200v3.300h21v-3.300l-1.500-2c2.500-2 4.500-4.700 4.500-8 0-4.900-5.100-7.400-9.500-5.500 0-2.200-1.600-3.900-4-3.900z"/><path d="M22.500 18.500v11M13.500 32.200c5.900-2.300 12.100-2.300 18 0" class="d"/>`,
};
const SETS = {
  carved: { w: ['#fffaf0', '#33263b', '#33263b'], b: ['#4a3a55', '#1c1322', '#e6d6ea'], width: 1.6 },
  flat: { w: ['#ffffff', '#6d5a78', '#a895b3'], b: ['#2c2034', '#2c2034', '#8d7a99'], width: 0.8 },
  ember: { w: ['#ffeccb', '#6b3417', '#a4562a'], b: ['#8a2f2a', '#3d100f', '#f3b38f'], width: 1.5 },
};
const cache = new Map();
/** Data URI for a piece such as "wk". */
export function pieceUrl(id, set = 'carved') {
  const k = set + id; if (cache.has(k)) return cache.get(k);
  const s = SETS[set] || SETS.carved, [fill, line, detail] = s[id[0]];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="4 3 37 37"><style>.d{fill:none;stroke:${detail};stroke-width:1.300}.e{fill:${detail};stroke:none}</style><g fill="${fill}" stroke="${line}" stroke-width="${s.width}" stroke-linejoin="round" stroke-linecap="round">${B[id[1]]}</g></svg>`;
  const u = `data:image/svg+xml,${encodeURIComponent(svg)}`; cache.set(k, u); return u;
}
export const PIECE_SETS = { carved: 'Carved', flat: 'Flat', ember: 'Ember' };
