// Original illustrated people, drawn from short recipes. No face copies a real person.
// A look is "name #background #clothes"; the name picks a recipe below. Eyes blink through CSS (.blink) and
// glance at the board while a bot thinks (.pup).
const SK = ['#fbdcc4', '#f3c6a5', '#e2a87f', '#c98a5e', '#9c6440', '#70452c'], SH = ['#e9b596', '#dc9f7a', '#c4835b', '#a96b43', '#7b4a2d', '#52301e'];
const INK = '#2b1f2b';
// Hair: [behind the head, in front of it]. h is the hair colour.
const HAIR = {
  none: () => ['', ''],
  short: (h) => ['', `<path d="M18.500 29C16.500 14 24 9 33 9s14.500 6 12.500 20C44.500 25 43.500 21.500 41 19.500 35 21.500 27 21 23 18.500 20.500 21 19.500 25 18.500 29Z" fill="${h}"/>`],
  messy: (h) => ['', `<path d="M18 29l-1.500-8 2-1.500-1-5.500 4.500.5 1-5 5 2L32 7l4 3.500 5-2 1 5 4.500 1-1.500 5 2 2-1.500 7.500C44 25 43 22 40 20l-4 1.800-3-2.300-4 2.300-4-2.800C21 21.500 19.500 25 18 29Z" fill="${h}" stroke="${h}" stroke-linejoin="round"/>`],
  part: (h) => ['', `<path d="M18.500 28C16.500 13 25 8.500 33 8.500S47.500 15 45.500 28C44.500 23 43 19.500 40 18 33 19 27 17.500 24.500 14.800 24 18.500 20.500 22 18.500 28Z" fill="${h}"/>`],
  slick: (h) => ['', `<path d="M18.700 27C17.500 13 25 9 32 9s14.500 4 13.300 18C44 21.500 42 17.500 38 16.200L32 18.400l-6-2.200C22 17.500 20 21.500 18.700 27Z" fill="${h}"/><path d="M26 11.500q-3 2-4 5M32 10.500v4M38 11.500q3 2 4 5" stroke="#fff" stroke-opacity=".2" fill="none"/>`],
  receding: (h) => ['', `<path d="M18.500 30C16 16 22 10.300 32 10.300S48 16 45.500 30C44.500 24 44.300 19 40.500 15.300 36 13.200 28 13.200 23.500 15.300 19.700 19 19.500 24 18.500 30Z" fill="${h}"/>`],
  bald: (h) => ['', `<path d="M18.600 24q-3 5-.6 10.500l2-1.500.3-8zM45.400 24q3 5 .6 10.500l-2-1.500-.3-8z" fill="${h}" stroke="${h}" stroke-linejoin="round"/><path d="M26 15.500q3-2 6-1.800" stroke="#fff" stroke-opacity=".45" stroke-width="1.600" fill="none" stroke-linecap="round"/>`],
  curly: (h) => ['', [[20, 23, 4.2], [20.500, 17, 4.8], [25.500, 12.500, 5], [32, 10.800, 5.200], [38.500, 12.500, 5], [43.500, 17, 4.800], [44, 23, 4.200], [28, 16, 4], [35.500, 16, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${h}"/>`).join('')],
  afro: (h) => [`<circle cx="32" cy="22" r="19" fill="${h}"/>`, `<path d="M19 27C18 14 26 11 32 11s14 3 13 16C43 21 39 18.500 32 18.500S21 21 19 27Z" fill="${h}"/>`],
  long: (h) => [`<path d="M16 27C14 8 50 8 48 27l2.500 27H13.500Z" fill="${h}"/>`, `<path d="M18.300 31C15.500 12 26 8.500 32 9.500 38 8.500 48.500 12 45.700 31 44.500 24 40.500 18 32 13.500 23.500 18 19.500 24 18.300 31Z" fill="${h}"/>`],
  waves: (h) => [`<path d="M16 24C15 7 49 7 48 24q4 5 1.500 10 4 5 1 10 3 5-1 10h-35q-4-5-1-10-3-5 1-10-2.500-5 1.500-10Z" fill="${h}"/>`, `<path d="M18.300 30C15 12 25 8.500 34 9c9-.5 14 7 11.700 21C45 24 43 20 38 16.500 34 20 23 20 18.300 30Z" fill="${h}"/>`],
  bob: (h) => [`<path d="M15.500 28C13.500 7 50.500 7 48.500 28l1 13q-5 4-10 2H24.500q-5 2-10-2Z" fill="${h}"/>`, `<path d="M18 30C15.500 12 26 8.500 32 8.500S48.500 12 46 30l-2-7.500q-12 2-24 0Z" fill="${h}"/>`],
  sidebob: (h) => [`<path d="M15.500 28C13.500 7 50.500 7 48.500 28l.5 11q-5 4-9 3H24q-4 1-9-3Z" fill="${h}"/>`, `<path d="M18.200 30C15.500 12 26 8.500 33 8.500S48 13 45.800 30C44.500 23 42 19 39 16.500 34 21 24 21 18.200 30Z" fill="${h}"/>`],
  bun: (h) => [`<circle cx="32" cy="7.500" r="5.500" fill="${h}"/>`, `<path d="M18.600 28C17 13 25 9.500 32 9.500S47 13 45.400 28C44 21 40 16.500 32 16.500S20 21 18.600 28Z" fill="${h}"/><path d="M27 11q-4 2-5.500 6M37 11q4 2 5.500 6" stroke="#fff" stroke-opacity=".18" fill="none"/>`],
  tails: (h) => [`<ellipse cx="13" cy="30" rx="5" ry="9" fill="${h}" transform="rotate(14 13 30)"/><ellipse cx="51" cy="30" rx="5" ry="9" fill="${h}" transform="rotate(-14 51 30)"/><circle cx="17" cy="21" r="2.600" fill="#ff7d92"/><circle cx="47" cy="21" r="2.600" fill="#ff7d92"/>`, `<path d="M18 30C16 13 26 9.500 32 9.500S48 13 46 30L43.500 22 32 20.500 20.500 22Z" fill="${h}"/><path d="M32 10v7" stroke="#000" stroke-opacity=".18"/>`],
  pony: (h) => [`<path d="M42 12q13 1 10 17-1 8 2 14-9-1-10-12z" fill="${h}"/>`, `<path d="M18.500 28C17 13 25 9 32 9s15 4 13.500 19C44 21 41 17.500 37 16 31 19.500 23 19.500 18.500 28Z" fill="${h}"/>`],
  quiff: (h) => ['', `<path d="M18.500 28C17.500 21 18.500 17.500 20.500 16 19.500 10 28 5.500 36.500 7c7 0 11 7 9 21C44.500 23.500 43.500 20.500 41 18.500 36 20.500 32 18.500 29 16.500 27 19.500 21.500 20 18.500 28Z" fill="${h}"/><path d="M25 13q6-4 13-2" stroke="#fff" stroke-opacity=".22" fill="none" stroke-width="1.400" stroke-linecap="round"/>`],
  wild: (h) => [`<path d="M14 28l1-6-3-4 5-2-1-6 6 1 2-5 5 3 4-4 4 4 5-3 2 5 6-1-1 6 5 3-3 4 1 6z" fill="${h}" stroke="${h}" stroke-width="2" stroke-linejoin="round"/>`, `<path d="M18.300 28C17 14 25 10.500 32 10.500S47 14 45.700 28C44.500 22 42 18 38 16.200L32 17.500l-6-1.300C22 18 19.500 22 18.300 28Z" fill="${h}"/>`],
  under: (h) => [`<path d="M18.500 27q-.5-9 5-12M45.500 27q.5-9-5-12" stroke="${h}" stroke-opacity=".55" stroke-width="3" fill="none"/>`, `<path d="M20 20C18 9 30 4.500 39 7.500c9 1 9 12 7.500 22-1.500-4-3-7-5-9C35 21 27 17.500 20 20Z" fill="${h}"/>`],
  balding: (h) => ['', `<path d="M18.600 30q-2.600-8 .8-13 2-3.500 5.500-4.500-4 5-4 9.500zM45.400 30q2.600-8-.8-13-2-3.500-5.500-4.500 4 5 4 9.500z" fill="${h}"/><path d="M26 15.500q3-2 6-1.800" stroke="#fff" stroke-opacity=".4" stroke-width="1.500" fill="none" stroke-linecap="round"/>`],
};
const HATS = {
  cap: (c) => `<path d="M17.500 21C17 8 47 8 46.500 21q-14-4-29 0z" fill="${c}"/><path d="M17 21.500q14-6 33 .5 2 2-1 2.500-16-4-32-.5z" fill="${c}"/><path d="M17 21.500q14-6 33 .5 2 2-1 2.500-16-4-32-.5z" fill="#000" fill-opacity=".22"/>`,
  flat: (c) => `<path d="M16 21C15 9 27 7 36 8c9 0 13 6 12.500 13z" fill="${c}"/><path d="M16 21q16-6 33 0 1 3-2 3-14-4-29 0-3 0-2-3z" fill="${c}"/><path d="M16 21q16-6 33 0 1 3-2 3-14-4-29 0-3 0-2-3z" fill="#000" fill-opacity=".25"/>`,
  beanie: (c) => `<path d="M17.500 22C16 5 48 5 46.500 22z" fill="${c}"/><rect x="16.500" y="17.500" width="31" height="6" rx="3" fill="${c}"/><rect x="16.500" y="17.500" width="31" height="6" rx="3" fill="#fff" fill-opacity=".2"/>`,
  phones: (c) => `<path d="M17 29C14 4 50 4 47 29" fill="none" stroke="${c}" stroke-width="3"/><rect x="13.500" y="25" width="6" height="11" rx="3" fill="${c}"/><rect x="44.500" y="25" width="6" height="11" rx="3" fill="${c}"/>`,
};
const BEARD = {
  tache: (h) => `<path d="M25.500 38.500q3-3.200 6.500-1.500 3.500-1.700 6.500 1.500-3.500 1.200-6.500 0-3 1.200-6.500 0z" fill="${h}"/>`,
  handle: (h) => `<path d="M22 36q2.500 2.500 5.500 1 2.500-1.800 4.500-.3 2-1.500 4.500.3 3 1.500 5.500-1-.5 4.800-5 4.300-3-.2-5-1.800-2 1.600-5 1.800-4.500.5-5-4.300z" fill="${h}"/>`,
  goatee: (h) => `<path d="M26 38.300q3-2.600 6-1.300 3-1.300 6 1.300l.3 4q-1 5.500-6.300 6-5.300-.5-6.300-6zM28.800 39.500q3.200 2.800 6.400 0-3.200-.8-6.400 0z" fill="${h}" fill-rule="evenodd"/>`,
  full: (h) => `<path d="M19 29q1 6 3.500 6.500 3-.3 5-1.800 2-.9 4.500.2 2.500-1.100 4.500-.2 2 1.500 5 1.800Q44 35 45 29q1.500 10-2 15.500T32 51q-7.500-1-11-6.500T19 29zM28 39.300q4 3.200 8 0-4-1-8 0z" fill="${h}" fill-rule="evenodd"/>`,
  long: (h) => `<path d="M19 29q1 6 3.500 6.500 3-.3 5-1.800 2-.9 4.500.2 2.500-1.100 4.500-.2 2 1.500 5 1.800Q44 35 45 29q2 12-3 19-4 7-10 10-6-3-10-10-5-7-3-19zM28 39.300q4 3.200 8 0-4-1-8 0z" fill="${h}" fill-rule="evenodd"/><path d="M27 46q1 5 4 8M37 46q-1 5-4 8" stroke="#000" stroke-opacity=".14" fill="none"/>`,
  burns: (h) => `<path d="M18.800 27q-.5 9 3 14.500 3.500-.5 4-3-3-4-3.500-10zM45.200 27q.5 9-3 14.500-3.500-.5-4-3 3-4 3.500-10z" fill="${h}"/>`,
  stubble: (h) => `<path d="M19.500 33q1 3 4 3.500 4-2.500 8.500-2 4.500-.5 8.500 2 3-.5 4-3-1 9-5 11.500T32 47q-4.500 0-7.500-2.500T19.500 33z" fill="${h}" fill-opacity=".22"/>`,
};
const MOUTH = {
  smile: 'M27.800 39.500q4.200 3.600 8.400 0', soft: 'M28.500 40q3.500 1.900 7 0', flat: 'M28.500 40.300h7', smirk: 'M28.500 40.500q4 1 7.500-1.800', frown: 'M28.300 41.500q3.700-2.800 7.400 0',
};
const CLOTHES = {
  tee: (c, s) => `<path d="M8 66q0-15 17-17 7 5 14 0 17 2 17 17z" fill="${c}"/><path d="M25 49q7 6.500 14 0" stroke="#000" stroke-opacity=".18" stroke-width="1.600" fill="none"/>`,
  hoodie: (c) => `<path d="M7 66q0-15 17-17.500h16Q57 51 57 66z" fill="${c}"/><path d="M22 47q-3 5 10 10 13-5 10-10-10 6-20 0z" fill="#000" fill-opacity=".2"/><path d="M28.500 55v6M35.500 55v6" stroke="#fff" stroke-opacity=".75" stroke-width="1.300" stroke-linecap="round"/>`,
  suit: (c, s, tie = '#b23a48') => `<path d="M7 66q0-15 18-17h14q18 2 18 17z" fill="${c}"/><path d="M25 48.500L32 62l7-13.500z" fill="#fff"/><path d="M30.500 51.500h3l1.300 9L32 64l-2.800-3.500z" fill="${tie}"/><path d="M25 48l-4 5 5 1.500-2 3 7 7M39 48l4 5-5 1.500 2 3-7 7" fill="${c}" stroke="#000" stroke-opacity=".25"/>`,
  bow: (c, s, tie = '#231a26') => `<path d="M7 66q0-15 18-17h14q18 2 18 17z" fill="${c}"/><path d="M25 48.500L32 64l7-15.500z" fill="#fff"/><path d="M32 52.500l-5-2.700v5.400zM32 52.500l5-2.700v5.400z" fill="${tie}" stroke="${tie}" stroke-linejoin="round"/><path d="M25 48l-4 5 5 1.500-2 3 6 7M39 48l4 5-5 1.500 2 3-6 7" fill="${c}" stroke="#000" stroke-opacity=".25"/>`,
  shirt: (c) => `<path d="M8 66q0-15 17-17h14q17 2 17 17z" fill="${c}"/><path d="M25 47.500l7 6-4.500 4.500-5-7.500zM39 47.500l-7 6 4.500 4.500 5-7.500z" fill="${c}" stroke="#000" stroke-opacity=".28" stroke-linejoin="round"/><path d="M32 54v10" stroke="#000" stroke-opacity=".2"/>`,
  roll: (c) => `<path d="M8 66q0-14 17-17h14q17 3 17 17z" fill="${c}"/><rect x="24.500" y="44.500" width="15" height="7.500" rx="3" fill="${c}"/><rect x="24.500" y="44.500" width="15" height="7.500" rx="3" fill="#fff" fill-opacity=".14"/>`,
  vneck: (c, s) => `<path d="M8 66q0-15 16.500-17L32 60l7.500-11Q56 51 56 66z" fill="${c}"/>`,
  pearls: (c, s) => `<path d="M8 66q0-14 14-16.500 10 9 20 0Q56 52 56 66z" fill="${c}"/>${[24, 26.500, 29.200, 32, 34.800, 37.500, 40].map((x) => `<circle cx="${x}" cy="${(53.500 - ((x - 32) / 8) ** 2 * 3.500).toFixed(1)}" r="1.300" fill="#fffaf0"/>`).join('')}`,
};
const F = (skin, hair, hc, wear, o = {}) => ({ skin, hair, hc, wear, eye: '#4a3222', mouth: 'smile', ...o });
/** kid: rounder, lower features. old: lines. brow: thickness. lash: eyelashes. lips: colour. */
export const FACES = {
  // ---- the 28 bots ----
  pip: F(1, 'messy', '#9a5a2c', 'tee', { kid: 1, gap: 1, freckle: 1, eye: '#3f6b4a' }),
  clover: F(4, 'tails', '#2a1a16', 'tee', { kid: 1, lash: 1, teeth: 1 }),
  puddle: F(0, 'balding', '#a8713d', 'shirt', { beard: 'tache', wide: 1, mouth: 'smile', blush: 1, eye: '#4a7aa0' }),
  bramble: F(4, 'bun', '#cfc9cf', 'pearls', { old: 1, glasses: 'round', lips: '#a14a4c' }),
  fern: F(3, 'curly', '#33211a', 'hoodie', { hat: ['cap', '#d9483b'], teen: 1, mouth: 'smirk' }),
  biscuit: F(1, 'curly', '#c4602c', 'tee', { freckle: 1, teeth: 1, beard: 'stubble', eye: '#3f7a5a' }),
  mallow: F(3, 'long', '#1e1518', 'shirt', { lash: 1, glasses: 'square', mouth: 'soft', lips: '#a8484f' }),
  tansy: F(0, 'sidebob', '#e06a9f', 'hoodie', { lash: 1, hat: ['phones', '#3b3550'], mouth: 'smirk', lips: '#c9476a', eye: '#4a86a8' }),
  rusty: F(1, 'short', '#8b8078', 'shirt', { hat: ['flat', '#6d5a48'], beard: 'stubble', mouth: 'smirk', brow: 2.2, old: 1, wink: 1 }),
  odette: F(5, 'afro', '#241614', 'vneck', { lash: 1, hoops: '#f0c04c', lips: '#8f3344', teeth: 1 }),
  scout: F(0, 'bob', '#1c171f', 'shirt', { lash: 1, mouth: 'flat', eye: '#2e2220' }),
  burdock: F(5, 'bald', '#eae6e4', 'roll', { beard: 'full', bc: '#eae6e4', old: 1, mouth: 'flat', brow: 2.4 }),
  capra: F(2, 'waves', '#4a2a1c', 'vneck', { lash: 1, lips: '#b0404a', mouth: 'smile', hoops: '#e9d8b0' }),
  juniper: F(1, 'slick', '#3a2a24', 'bow', { mouth: 'soft', glasses: 'round', brow: 1.8 }),
  grit: F(0, 'part', '#8a4a22', 'suit', { beard: 'burns', beard2: 'handle', tie: '#2f5f4a', brow: 2.4, eye: '#4a7aa0', mouth: 'flat' }),
  sable: F(0, 'long', '#d9b877', 'roll', { lash: 1, mouth: 'flat', eye: '#5b8fb0', lips: '#b5525a' }),
  mira: F(1, 'pony', '#1b161d', 'tee', { lash: 1, teen: 1, mouth: 'soft', eye: '#2e2220' }),
  noctis: F(2, 'slick', '#17131a', 'suit', { mouth: 'smile', brow: 2, tie: '#7a2f3f', eye: '#33241c' }),
  orso: F(1, 'receding', '#77706f', 'suit', { glasses: 'heavy', wide: 1, old: 1, mouth: 'flat', tie: '#3d4a6b', brow: 2.2 }),
  vesper: F(2, 'under', '#5a45b8', 'vneck', { lash: 1, mouth: 'smirk', studs: 1, lips: '#5e2a4a', eye: '#3f8f7a', choker: 1 }),
  aquila: F(1, 'balding', '#b9b2ae', 'bow', { beard: 'goatee', old: 1, glasses: 'pince', mouth: 'flat', brow: 2 }),
  tala: F(1, 'wild', '#1a1418', 'suit', { brow: 2.8, stare: 1, mouth: 'smirk', tie: '#26222c', eye: '#3a2a20', thin: 1 }),
  isolde: F(0, 'waves', '#a8431f', 'pearls', { lash: 1, mouth: 'soft', lips: '#b33a45', eye: '#4d8a66' }),
  khan: F(2, 'short', '#241c20', 'suit', { brow: 3.2, mouth: 'frown', tie: '#8f2f38', wide: 1, eye: '#33241c' }),
  leona: F(0, 'part', '#6b4a30', 'suit', { brow: 2.2, thin: 1, stare: 1, mouth: 'flat', tie: '#c98a2e', eye: '#6a5a3a' }),
  ryu: F(4, 'part', '#1c1518', 'shirt', { glasses: 'thin', teeth: 1, brow: 2 }),
  aurora: F(0, 'quiff', '#d3a55c', 'shirt', { beard: 'stubble', mouth: 'flat', brow: 2.2, eye: '#4a7aa0' }),
  zenith: F(1, 'sidebob', '#e9edf5', 'roll', { lash: 1, mouth: 'soft', eye: '#35c4d8', lips: '#8f5a78', brow: 1.4, glow: 1 }),
  coach: F(3, 'part', '#5a4a44', 'roll', { glasses: 'round', beard: 'stubble', teeth: 1, brow: 1.8 }),
  // ---- faces for the player ----
  ana: F(3, 'waves', '#2a1a18', 'tee', { lash: 1, lips: '#a8484f' }), max: F(1, 'short', '#6b4528', 'hoodie', {}), ivy: F(0, 'bob', '#8a4a28', 'roll', { lash: 1, glasses: 'round', mouth: 'soft' }),
  dev: F(4, 'quiff', '#1c1518', 'shirt', { beard: 'full', brow: 2 }), noa: F(2, 'curly', '#3a241a', 'tee', { mouth: 'soft' }), kai: F(1, 'messy', '#1b161d', 'hoodie', { eye: '#2e2220' }),
  zoe: F(5, 'bun', '#1f1412', 'vneck', { lash: 1, hoops: '#f0c04c', teeth: 1 }), sam: F(0, 'part', '#d9b877', 'shirt', { eye: '#4a7aa0' }), eli: F(1, 'bald', '#8b8078', 'roll', { beard: 'full', bc: '#8b8078', old: 1 }),
  may: F(0, 'bun', '#d5d0d3', 'pearls', { lash: 1, old: 1, lips: '#b5525a', glasses: 'thin' }), joe: F(5, 'short', '#1a1212', 'suit', { teeth: 1 }), lea: F(3, 'long', '#1e1518', 'vneck', { lash: 1, lips: '#b0404a' }),
};
let seq = 0;
/** mood: '' | 'happy' | 'sad' changes the mouth and brows. */
export function person(name, bg, cloth, size, mood = '') {
  const o = FACES[name], s = SK[o.skin], d = SH[o.skin], id = 'fc' + ++seq, kid = o.kid, w = kid ? 14 : o.wide ? 14 : o.thin ? 12 : 13, chin = kid ? 45 : o.thin ? 47.500 : 46.500, j = kid ? 9 : o.wide ? 9.500 : o.lash ? 5.500 : 7.500;
  const ey = kid ? 31.500 : 29.800, ex = kid ? 6 : 5.500, er = kid ? 2.700 : o.teen || o.lash ? 2.350 : 2, bw = o.brow || (o.lash ? 1.200 : 1.600), hc = o.hc, brow = o.lash || kid || !/^#[c-f]/.test(hc) ? hc : '#a39a98';
  const head = `M${32 - w} 26C${32 - w} 9 ${32 + w} 9 ${32 + w} 26l-.4 7C${32 + w - 1} ${chin - 5} ${32 + j} ${chin} 32 ${chin}S${32 - w + 1} ${chin - 5} ${32 - w + 0.4} 33Z`;
  const [back, front] = HAIR[o.hair](hc), glass = { round: [4.600, 4.600, 1.200, '#4a3a30'], square: [5, 4, 1.400, '#2b2230'], heavy: [5.300, 4.200, 2.100, '#241d22'], thin: [5, 3.800, 0.800, '#59606b'], pince: [3.900, 3.900, 0.900, '#b08a3c'] }[o.glasses];
  const eye = (x) => (o.wink && x > 32 && mood !== 'sad' ? `<path d="M${x - 2.600} ${ey + 0.500}q2.600-2.400 5.200 0" stroke="${INK}" stroke-width="1.500" fill="none" stroke-linecap="round"/>` : `<ellipse cx="${x}" cy="${ey}" rx="${er + 1.100}" ry="${o.stare ? er + 0.500 : er + 0.150}" fill="#fff"/><g class="pup"><circle cx="${x}" cy="${ey + 0.100}" r="${er}" fill="${o.eye}"/><circle cx="${x}" cy="${ey + 0.100}" r="${er * 0.550}" fill="${INK}"/><circle cx="${x + 0.800}" cy="${ey - 0.800}" r=".75" fill="#fff"/></g><path d="M${x - er - 1.300} ${ey - 0.500}q${er + 1.300}-${er + 1.300} ${2 * er + 2.600} 0" stroke="${INK}" stroke-width="${o.lash ? 1.500 : 1}" fill="none" stroke-linecap="round"/>${o.lash ? `<path d="M${x < 32 ? x - er - 1.100 : x + er + 1.100} ${ey - 0.600}l${x < 32 ? -1.300 : 1.300}-1.300" stroke="${INK}" stroke-width="1.100" stroke-linecap="round"/>` : ''}`);
  const by = ey - er - 3, tilt = mood === 'sad' ? 1.400 : mood === 'happy' ? 0.200 : o.stare || (o.brow || 0) > 2.500 ? -1.200 : 0.200;
  const brows = `<path d="M${32 - ex - 3.300} ${by + tilt * 0.500}q3.300-1.700 6.200 ${-tilt}M${32 + ex + 3.300} ${by + tilt * 0.500}q-3.300-1.700-6.200 ${-tilt}" stroke="${brow}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>`;
  const mk = mood === 'happy' ? 'smile' : mood === 'sad' ? 'frown' : o.mouth, open = (o.teeth && mood !== 'sad') || (mood === 'happy' && !o.beard2 && o.beard !== 'tache'), lip = o.lips || (o.beard ? '#6e2f2f' : d);
  const mouth = open ? `<path d="M27.500 38.800q4.500 1 9 0-.6 4.600-4.500 4.600t-4.500-4.600z" fill="#7a2a32"/><path d="M28 39.100q4 .8 8 0l-.4 1.500q-3.600.7-7.200 0z" fill="#fff"/>${o.lips ? `<path d="M27.500 38.800q4.500 1 9 0-.6 4.600-4.500 4.600t-4.500-4.600z" fill="none" stroke="${o.lips}" stroke-width="1.100"/>` : ''}${o.gap ? '<path d="M32 39.300h1.300v1.500h-1.300z" fill="#7a2a32"/>' : ''}` : `<path d="${MOUTH[mk]}" stroke="${lip}" stroke-width="${o.lips ? 2.200 : 1.700}" fill="none" stroke-linecap="round"/>`;
  const b1 = o.beard ? BEARD[o.beard](o.bc || hc) : '', b2 = o.beard2 ? BEARD[o.beard2](hc) : '', low = o.beard === 'full' || o.beard === 'long' || o.beard === 'goatee' || o.beard === 'burns' || o.beard === 'stubble';
  return `<svg class="avatar person" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true"><defs><clipPath id="${id}"><rect width="64" height="64" rx="15"/></clipPath><clipPath id="${id}h"><path d="${head}"/></clipPath></defs><g clip-path="url(#${id})"><rect width="64" height="64" fill="${bg}"/><circle cx="32" cy="26" r="25" fill="#fff" fill-opacity=".13"/>${o.glow ? '<circle cx="32" cy="26" r="22" fill="none" stroke="#7fe9f5" stroke-opacity=".6" stroke-width="1.200"/>' : ''}<g class="sway">${back}
    <path d="M26 40h12v9.500q-6 6-12 0z" fill="${s}"/><path d="M26 44q6 5.500 12 0v3q-6 5-12 0z" fill="${d}"/>${CLOTHES[o.wear](cloth, s, o.tie)}${o.choker ? '<path d="M26 47.500q6 3.500 12 0" stroke="#1d1820" stroke-width="2" fill="none"/>' : ''}
    <ellipse cx="${32 - w}" cy="31" rx="2.600" ry="3.800" fill="${s}"/><ellipse cx="${32 + w}" cy="31" rx="2.600" ry="3.800" fill="${d}"/><path d="${head}" fill="${s}"/><path clip-path="url(#${id}h)" d="M38 8q8 20-1 40h12V8z" fill="${d}" fill-opacity=".28"/>
    ${kid || o.blush || o.lash ? `<ellipse cx="${32 - ex - 2.500}" cy="${ey + 5.300}" rx="2.700" ry="1.700" fill="#e8655f" fill-opacity=".28"/><ellipse cx="${32 + ex + 2.500}" cy="${ey + 5.300}" rx="2.700" ry="1.700" fill="#e8655f" fill-opacity=".28"/>` : ''}${o.freckle ? [[23.500, 34.500], [25.500, 36], [27, 34.300], [37, 34.300], [38.500, 36], [40.500, 34.500]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".6" fill="#b0683c" fill-opacity=".75"/>`).join('') : ''}
    ${o.old ? `<path d="M${32 - ex - 3} ${ey + 3.600}q3 1.500 5.600.2M${32 + ex + 3} ${ey + 3.600}q-3 1.500-5.600.2M27.500 20.800q4.500-1 9 0M25.300 36.500q-1.300 1.800-1 3.600M38.700 36.500q1.300 1.800 1 3.600" stroke="${d}" stroke-width="1" fill="none" stroke-linecap="round"/>` : ''}
    ${low ? b1 : ''}<path d="M${kid ? 31 : 31.300} ${ey + 1.800}q-1.700 3.600-1.200 4.500 1.700 1 3.500.2" stroke="${d}" stroke-width="1.400" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${mouth}${low ? '' : b1}${b2}
    <g class="blink" style="animation-delay:-${(seq * 1.370 % 5.300).toFixed(2)}s;transform-origin:32px ${ey}px">${eye(32 - ex)}${eye(32 + ex)}</g>${brows}${front}
    ${glass ? `<g fill="#fff" fill-opacity=".14" stroke="${glass[3]}" stroke-width="${glass[2]}">${o.glasses === 'round' || o.glasses === 'pince' ? `<circle cx="${32 - ex}" cy="${ey + 0.300}" r="${glass[0]}"/><circle cx="${32 + ex}" cy="${ey + 0.300}" r="${glass[0]}"/>` : `<rect x="${32 - ex - glass[0]}" y="${ey - glass[1]}" width="${2 * glass[0]}" height="${2 * glass[1]}" rx="2"/><rect x="${32 + ex - glass[0]}" y="${ey - glass[1]}" width="${2 * glass[0]}" height="${2 * glass[1]}" rx="2"/>`}<path d="M${32 - ex + glass[0]} ${ey}q${ex - glass[0]}-1.200 ${2 * (ex - glass[0])} 0${o.glasses === 'pince' ? '' : `M${32 - ex - glass[0]} ${ey}L${32 - w} ${ey - 0.500}M${32 + ex + glass[0]} ${ey}L${32 + w} ${ey - 0.500}`}" fill="none"/></g>` : ''}
    ${o.hoops ? `<circle cx="${32 - w - 0.500}" cy="37.500" r="2.600" fill="none" stroke="${o.hoops}" stroke-width="1.200"/><circle cx="${32 + w + 0.500}" cy="37.500" r="2.600" fill="none" stroke="${o.hoops}" stroke-width="1.200"/>` : ''}${o.studs ? '<g fill="#dfe6ee"><circle cx="18.500" cy="34" r=".9"/><circle cx="18" cy="31.500" r=".8"/><circle cx="45.500" cy="34" r=".9"/><circle cx="34.300" cy="36" r=".6"/></g>' : ''}${o.hat ? HATS[o.hat[0]](o.hat[1]) : ''}</g></g></svg>`;
}
