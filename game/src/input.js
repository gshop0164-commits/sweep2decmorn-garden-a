// Kebun Mentari: input mouse + keyboard (pilih perkakas, klik petak, beli benih, ganti hari).
import { CROPS, CROP_KEYS, TOOLS } from './config.js';
import { NEXT_DAY_BTN, SHOP_RECT } from './render.js';
import { buySeed, nextDay, useTool } from './state.js';

export function canvasPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return { x: (event.clientX - rect.left) * (canvas.width / rect.width), y: (event.clientY - rect.top) * (canvas.height / rect.height) };
}

export function attachInput(canvas, world, onChange) {
  let mouse = { x: -1, y: -1 };
  canvas.addEventListener('mousemove', (e) => { mouse = canvasPos(canvas, e); onChange(); });
  canvas.addEventListener('click', (e) => {
    const p = canvasPos(canvas, e);
    // Tombol hari berikutnya
    if (p.x >= NEXT_DAY_BTN.x && p.x <= NEXT_DAY_BTN.x + NEXT_DAY_BTN.w && p.y >= NEXT_DAY_BTN.y && p.y <= NEXT_DAY_BTN.y + NEXT_DAY_BTN.h) {
      nextDay(world); onChange(); return;
    }
    // Toko benih: klik baris tanaman untuk membeli
    if (p.x >= SHOP_RECT.x && p.x <= SHOP_RECT.x + SHOP_RECT.w && p.y >= SHOP_RECT.y + 52 && p.y <= SHOP_RECT.y + 52 + CROP_KEYS.length * 56) {
      const i = Math.floor((p.y - SHOP_RECT.y - 52) / 56);
      if (CROP_KEYS[i]) { buySeed(world, CROP_KEYS[i]); world.crop = CROP_KEYS[i]; world.tool = 'plant'; onChange(); }
      return;
    }
    // Perkakas: klik baris perkakas
    if (p.x >= 940 && p.x <= 1240 && p.y >= 534 && p.y <= 534 + TOOLS.length * 34) {
      const i = Math.floor((p.y - 534) / 34);
      if (TOOLS[i]) { world.tool = TOOLS[i].id; onChange(); }
      return;
    }
    useTool(world, p.x, p.y); onChange();
  });
  window.addEventListener('keydown', (e) => {
    const tool = TOOLS.find((t) => t.key === e.key);
    if (tool) { world.tool = tool.id; onChange(); return; }
    if (e.key === ' ') { nextDay(world); onChange(); }
    if (e.key === 'Tab') { e.preventDefault(); const i = CROP_KEYS.indexOf(world.crop); world.crop = CROP_KEYS[(i + 1) % CROP_KEYS.length]; world.tool = 'plant'; onChange(); }
    if (e.key.toLowerCase() === 'r' && world.over) { window.location.reload(); }
  });
  return { getMouse: () => mouse };
}
