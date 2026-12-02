// Kebun Mentari: keadaan kebun dan aturan mainnya (tanam, siram, tumbuh, panen, musim).
import { CROPS, CROP_KEYS, GRID, SEASONS, START_COINS, START_SEEDS, YEAR_DAYS, mulberry32 } from './config.js';

export function createWorld(seed) {
  const rng = mulberry32(seed || 1);
  const plots = [];
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) plots.push({ crop: null, growth: 0, watered: false, ready: false });
  return {
    rng, plots, coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: { tomat: 0, wortel: 0, labu: 0, stroberi: 0 },
    earned: 0, harvested: 0, planted: 0,
    day: 1, tool: 'plant', crop: 'tomat',
    message: 'Selamat datang di Kebun Mentari! Pilih benih, klik petak, lalu siram.',
    over: false, waterLeft: 12,
  };
}

export function seasonOf(day) {
  const idx = Math.floor(((day - 1) % YEAR_DAYS) / 7);
  return { ...SEASONS[idx], index: idx, dayInSeason: ((day - 1) % 7) + 1 };
}

export function plotAt(world, x, y) {
  for (let i = 0; i < world.plots.length; i += 1) {
    const col = i % GRID.cols, row = Math.floor(i / GRID.cols);
    const px = GRID.x + col * (GRID.cell + GRID.gap), py = GRID.y + row * (GRID.cell + GRID.gap);
    if (x >= px && x <= px + GRID.cell && y >= py && y <= py + GRID.cell) return i;
  }
  return -1;
}

export function buySeed(world, key) {
  const crop = CROPS[key];
  if (world.coins < crop.seed) { world.message = `Koin kurang untuk benih ${crop.name} ($${crop.seed}). Panen dulu!`; return false; }
  world.coins -= crop.seed; world.seeds[key] += 1;
  world.message = `Beli 1 benih ${crop.name} seharga $${crop.seed}.`;
  return true;
}

export function plantSeed(world, index) {
  const plot = world.plots[index];
  if (!plot || plot.crop) { world.message = plot && plot.crop ? 'Petak ini sudah ditanami.' : 'Petak tidak ada.'; return false; }
  if (world.seeds[world.crop] <= 0) { world.message = `Benih ${CROPS[world.crop].name} habis — beli di toko benih!`; return false; }
  plot.crop = world.crop; plot.growth = 0; plot.watered = false; plot.ready = false;
  world.seeds[world.crop] -= 1; world.planted += 1;
  world.message = `Menanam ${CROPS[world.crop].name}. Siram setiap hari supaya tumbuh!`;
  return true;
}

export function waterPlot(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.crop) { world.message = 'Tidak ada tanaman untuk disiram di sini.'; return false; }
  if (plot.watered) { world.message = 'Tanaman ini sudah disiram hari ini.'; return false; }
  if (world.waterLeft <= 0) { world.message = 'Air habis! Lanjut ke hari berikutnya untuk isi ulang.'; return false; }
  plot.watered = true; world.waterLeft -= 1;
  world.message = `Menyiram ${CROPS[plot.crop].name} dengan penyiram. 💧`;
  return true;
}

export function harvestPlot(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.crop || !plot.ready) { world.message = 'Belum ada yang bisa dipanen di sini.'; return false; }
  const crop = CROPS[plot.crop];
  const season = seasonOf(world.day);
  const bonus = season.fav === plot.crop ? 3 : 0;
  const gain = crop.sell + bonus;
  world.coins += gain; world.earned += gain; world.harvested += 1;
  world.harvest[plot.crop] += 1;
  world.message = `Panen ${crop.name} +$${gain}${bonus ? ' (bonus musim!)' : ''}.`;
  if (crop.regrow) { plot.growth = 1; plot.ready = false; plot.watered = false; }
  else { plot.crop = null; plot.growth = 0; plot.watered = false; plot.ready = false; }
  return true;
}

export function clearPlot(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.crop) return false;
  plot.crop = null; plot.growth = 0; plot.watered = false; plot.ready = false;
  world.message = 'Petak dicangkul bersih, siap ditanami lagi.';
  return true;
}

/** Satu hari berlalu: tanaman yang disiram tumbuh, air diisi ulang, musim berjalan. */
export function nextDay(world) {
  if (world.over) return;
  for (const plot of world.plots) {
    if (!plot.crop) continue;
    if (plot.watered && !plot.ready) {
      plot.growth += 1;
      if (plot.growth >= CROPS[plot.crop].days) plot.ready = true;
    }
    plot.watered = false;
  }
  world.day += 1; world.waterLeft = 12;
  const season = seasonOf(world.day);
  world.message = `Hari ${world.day} — musim ${season.name} hari ke-${season.dayInSeason}. Tanaman favorit musim ini: ${CROPS[season.fav].name}.`;
  if (world.day > YEAR_DAYS) {
    world.over = true;
    world.message = `Musim tanam selesai! Panen total ${world.harvested} buah, penghasilan $${world.earned}.`;
  }
}

export function useTool(world, x, y) {
  const index = plotAt(world, x, y);
  if (index < 0) return false;
  if (world.tool === 'plant') return plantSeed(world, index);
  if (world.tool === 'water') return waterPlot(world, index);
  if (world.tool === 'harvest') return harvestPlot(world, index);
  return clearPlot(world, index);
}

/** Pilihan tanaman yang paling menguntungkan untuk ditanam sekarang. */
export function bestCropNow(world) {
  let best = CROP_KEYS[0], bestScore = -1;
  for (const key of CROP_KEYS) {
    const c = CROPS[key];
    const score = (c.sell - c.seed) / c.days + (seasonOf(world.day).fav === key ? 0.8 : 0);
    if (score > bestScore) { bestScore = score; best = key; }
  }
  return best;
}
