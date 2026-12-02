// Kebun Mentari: adegan screenshot (?shot=start|play|end) — memainkan aturan asli
// maju beberapa hari dengan autopilot sederhana, jadi tiap frame adalah kebun sungguhan.
import { CROP_KEYS, CROPS } from './config.js';
import { bestCropNow, buySeed, harvestPlot, nextDay, plantSeed, waterPlot } from './state.js';

function tendDay(world) {
  // Beli benih supaya kebun selalu penuh, lalu panen, tanam, siram.
  for (const key of CROP_KEYS) {
    while (world.seeds[key] < 3 && world.coins >= CROPS[key].seed) buySeed(world, key);
  }
  // Panen yang matang, tanam di petak kosong, siram semua.
  for (let i = 0; i < world.plots.length; i += 1) {
    const p = world.plots[i];
    if (p.crop && p.ready) harvestPlot(world, i);
  }
  for (let i = 0; i < world.plots.length; i += 1) {
    const p = world.plots[i];
    if (!p.crop) {
      world.crop = bestCropNow(world);
      if (world.seeds[world.crop] > 0) plantSeed(world, i);
      else { world.crop = CROP_KEYS.find((k) => world.seeds[k] > 0) || world.crop; plantSeed(world, i); }
    }
  }
  for (let i = 0; i < world.plots.length; i += 1) waterPlot(world, i);
}

export function stageShot(name, world) {
  if (name === 'play') {
    for (let d = 0; d < 9; d += 1) { tendDay(world); nextDay(world); }
    tendDay(world);
    world.tool = 'water';
    world.message = 'Hari 10 — kebun rimbun! Siram yang haus, panen yang matang.';
    return 'play';
  }
  if (name === 'end') {
    for (let d = 0; d < 20; d += 1) { tendDay(world); nextDay(world); }
    tendDay(world);
    // Biarkan beberapa tanaman matang menunggu panen untuk frame akhir yang ramai.
    for (let i = 0; i < world.plots.length; i += 1) {
      const p = world.plots[i];
      if (p.crop) { p.growth = 99; p.ready = true; }
    }
    world.tool = 'harvest';
    world.message = 'Akhir musim — semua matang! Panen besar-besaran sebelum musim dingin.';
    return 'play';
  }
  // start: hari pertama, beberapa benih sudah ditanam dan disiram.
  world.crop = 'tomat'; plantSeed(world, 0); plantSeed(world, 1);
  world.crop = 'wortel'; plantSeed(world, 4); plantSeed(world, 5);
  world.crop = 'stroberi'; plantSeed(world, 8);
  world.crop = 'labu'; plantSeed(world, 10);
  for (let i = 0; i < world.plots.length; i += 1) waterPlot(world, i);
  world.tool = 'water';
  world.message = 'Hari 1 — benih ditanam! Siram dengan penyiram, lalu lanjut ke hari berikutnya.';
  return 'play';
}
