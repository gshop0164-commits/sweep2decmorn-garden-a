// Kebun Mentari: konfigurasi tanaman, musim dan ekonomi kebun petak.
export const VIEW = { width: 1280, height: 800 };
export const GRID = { cols: 4, rows: 3, x: 60, y: 170, cell: 150, gap: 14 };
export const SEASONS = [
  { name: 'Semi', color: '#8fd694', sky: '#aee7ff', fav: 'stroberi', days: 7 },
  { name: 'Panas', color: '#ffd66b', sky: '#ffe9a8', fav: 'tomat', days: 7 },
  { name: 'Gugur', color: '#f2a65a', sky: '#ffd9a0', fav: 'labu', days: 7 },
  { name: 'Dingin', color: '#a8c8e8', sky: '#d7e8f7', fav: 'wortel', days: 7 },
];
export const CROPS = {
  tomat: { name: 'Tomat', seed: 4, sell: 11, days: 3, color: '#e23b2e', leaf: '#2e7d32', regrow: false, icon: '🍅' },
  wortel: { name: 'Wortel', seed: 2, sell: 6, days: 2, color: '#ff7f1a', leaf: '#3d9b4f', regrow: false, icon: '🥕' },
  labu: { name: 'Labu', seed: 6, sell: 18, days: 5, color: '#ff8c1a', leaf: '#2f7d32', regrow: false, icon: '🎃' },
  stroberi: { name: 'Stroberi', seed: 5, sell: 9, days: 4, color: '#f5426b', leaf: '#2e8b57', regrow: true, icon: '🍓' },
};
export const CROP_KEYS = ['tomat', 'wortel', 'labu', 'stroberi'];
export const TOOLS = [
  { id: 'plant', name: 'Benih', key: '1', hint: 'klik petak kosong' },
  { id: 'water', name: 'Siram', key: '2', hint: 'klik tanaman' },
  { id: 'harvest', name: 'Panen', key: '3', hint: 'klik yg matang' },
  { id: 'clear', name: 'Cangkul', key: '4', hint: 'klik petak' },
];
export const START_COINS = 30;
export const START_SEEDS = { tomat: 3, wortel: 4, labu: 2, stroberi: 2 };
export const YEAR_DAYS = 28;

/** Deterministic RNG so screenshots are reproducible. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
