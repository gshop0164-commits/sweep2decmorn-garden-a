// Kebun Mentari: menggambar seluruh kebun ke canvas (petak, tanaman, HUD, kalender musim).
import { CROPS, CROP_KEYS, GRID, SEASONS, TOOLS, VIEW, YEAR_DAYS } from './config.js';
import { seasonOf } from './state.js';

export const NEXT_DAY_BTN = { x: 1080, y: 700, w: 160, h: 56 };
export const SHOP_RECT = { x: 940, y: 170, w: 300, h: 300 };
const TOOL_RECT = { x: 940, y: 490, w: 300, h: 190 };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function drawPlant(ctx, x, y, size, cropKey, growth, ready) {
  const crop = CROPS[cropKey];
  const cx = x + size / 2;
  const stage = ready ? 3 : growth === 0 ? 0 : growth < crop.days / 2 ? 1 : 2;
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(cx - 3, y + size - 26, 6, 22);
  if (stage === 0) {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.arc(cx - 7, y + size - 30, 6, 0, Math.PI * 2); ctx.arc(cx + 7, y + size - 30, 6, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 1) {
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, y + size - 24); ctx.lineTo(cx, y + size - 62); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(cx - 12, y + size - 52, 13, 6, -0.5, 0, Math.PI * 2); ctx.ellipse(cx + 12, y + size - 48, 13, 6, 0.5, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 2) {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(cx, y + size - 55, 26, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(cx - 10, y + size - 50, 6, 0, Math.PI * 2); ctx.arc(cx + 11, y + size - 62, 6, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(cx, y + size - 58, 30, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.color;
    const spots = [[-14, -48], [12, -66], [0, -40], [16, -46], [-6, -70]];
    for (const [dx, dy] of spots) { ctx.beginPath(); ctx.arc(cx + dx, y + size + dy, 9, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#fff8';
    ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('✦ SIAP PANEN', cx, y + size - 88);
  }
}

function drawWateringCan(ctx, x, y, scale) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#3f8fdb'; ctx.strokeStyle = '#2b6cb0'; ctx.lineWidth = 3;
  roundRect(ctx, 0, 10, 46, 34, 8); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(46, 18); ctx.lineTo(72, 4); ctx.lineTo(76, 12); ctx.lineTo(48, 28); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7ec8f7';
  for (let i = 0; i < 4; i += 1) { ctx.beginPath(); ctx.arc(80 + i * 3, 6 + i * 5, 2.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.arc(12, 8, 8, Math.PI, 0); ctx.stroke();
  ctx.restore();
}

export function drawWorld(ctx, world, mouse) {
  const season = seasonOf(world.day);
  const sky = ctx.createLinearGradient(0, 0, 0, 800);
  sky.addColorStop(0, season.sky); sky.addColorStop(0.55, '#cdeec0'); sky.addColorStop(1, '#8fd694');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Matahari dan awan
  ctx.fillStyle = '#ffd93b'; ctx.beginPath(); ctx.arc(1200, 70, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffffcc';
  for (const [ax, ay] of [[220, 60], [560, 44], [900, 78]]) {
    ctx.beginPath(); ctx.ellipse(ax, ay, 52, 18, 0, 0, Math.PI * 2); ctx.ellipse(ax + 34, ay + 6, 38, 14, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Header
  ctx.fillStyle = '#2e5d23'; roundRect(ctx, 24, 16, 1232, 64, 14); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('🌻 KEBUN MENTARI', 44, 57);
  ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'right';
  ctx.fillText(`💰 $${world.coins}   💧 ${world.waterLeft} air   🌾 panen ${world.harvested}`, 1236, 56);
  // Kalender musim 28 hari
  ctx.fillStyle = '#fffdf4'; roundRect(ctx, 24, 92, 1232, 58, 12); ctx.fill();
  ctx.fillStyle = '#2e5d23'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(`📅 Hari ${world.day}/${YEAR_DAYS} • Musim ${season.name} (hari ke-${season.dayInSeason}) • favorit: ${CROPS[season.fav].name} +$3`, 40, 116);
  for (let d = 1; d <= YEAR_DAYS; d += 1) {
    const sIdx = Math.floor((d - 1) / 7);
    const bx = 560 + (d - 1) * 23, by = 100;
    ctx.fillStyle = d === world.day ? '#e23b2e' : SEASONS[sIdx].color;
    roundRect(ctx, bx, by, 19, 30, 5); ctx.fill();
    ctx.fillStyle = d === world.day ? '#fff' : '#333'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(String(d), bx + 9, by + 20);
  }
  ctx.fillStyle = '#2e5d23'; ctx.font = '14px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('Semi', 560, 148); ctx.fillText('Panas', 722, 148); ctx.fillText('Gugur', 884, 148); ctx.fillText('Dingin', 1046, 148);
  // Petak kebun
  for (let i = 0; i < world.plots.length; i += 1) {
    const col = i % GRID.cols, row = Math.floor(i / GRID.cols);
    const px = GRID.x + col * (GRID.cell + GRID.gap), py = GRID.y + row * (GRID.cell + GRID.gap);
    const plot = world.plots[i];
    ctx.fillStyle = '#6b4226'; roundRect(ctx, px - 5, py - 5, GRID.cell + 10, GRID.cell + 10, 12); ctx.fill();
    ctx.fillStyle = plot.watered ? '#5a3a22' : '#8a5a33'; roundRect(ctx, px, py, GRID.cell, GRID.cell, 10); ctx.fill();
    ctx.strokeStyle = '#00000022'; ctx.lineWidth = 2;
    for (let l = 1; l < 3; l += 1) { ctx.beginPath(); ctx.moveTo(px + 8, py + l * 50); ctx.lineTo(px + GRID.cell - 8, py + l * 50); ctx.stroke(); }
    if (plot.crop) {
      drawPlant(ctx, px + 12, py + 12, GRID.cell - 24, plot.crop, plot.growth, plot.ready);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(`${CROPS[plot.crop].name} ${plot.ready ? '✓' : `${plot.growth}/${CROPS[plot.crop].days} hari`}${plot.watered ? ' 💧' : ' (haus!)'}`, px + 8, py + 20);
    } else {
      ctx.fillStyle = '#ffffff88'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('petak kosong', px + GRID.cell / 2, py + GRID.cell / 2);
      ctx.fillText('klik untuk menanam', px + GRID.cell / 2, py + GRID.cell / 2 + 22);
    }
    if (mouse && mouse.x >= px && mouse.x <= px + GRID.cell && mouse.y >= py && mouse.y <= py + GRID.cell) {
      ctx.strokeStyle = '#ffd93b'; ctx.lineWidth = 4; roundRect(ctx, px - 2, py - 2, GRID.cell + 4, GRID.cell + 4, 12); ctx.stroke();
    }
  }
  // Toko benih (kanan atas)
  ctx.fillStyle = '#fffdf4'; roundRect(ctx, SHOP_RECT.x, SHOP_RECT.y, SHOP_RECT.w, SHOP_RECT.h, 12); ctx.fill();
  ctx.fillStyle = '#2e5d23'; ctx.font = 'bold 19px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('🌱 TOKO BENIH — klik beli', SHOP_RECT.x + 14, SHOP_RECT.y + 30);
  CROP_KEYS.forEach((key, i) => {
    const c = CROPS[key]; const y = SHOP_RECT.y + 52 + i * 56;
    ctx.fillStyle = '#eef7e6'; roundRect(ctx, SHOP_RECT.x + 10, y, SHOP_RECT.w - 20, 46, 8); ctx.fill();
    ctx.font = '24px sans-serif'; ctx.fillText(c.icon, SHOP_RECT.x + 16, y + 33);
    ctx.fillStyle = '#222'; ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`${c.name} — $${c.seed}/benih, jual $${c.sell}`, SHOP_RECT.x + 50, y + 19);
    ctx.fillStyle = '#555'; ctx.font = '13px sans-serif';
    ctx.fillText(`${c.days} hari${c.regrow ? ' • tumbuh lagi' : ''} • punya ${world.seeds[key]}`, SHOP_RECT.x + 50, y + 38);
  });
  // Perkakas — penyiram di tangan
  ctx.fillStyle = '#fffdf4'; roundRect(ctx, TOOL_RECT.x, TOOL_RECT.y, TOOL_RECT.w, TOOL_RECT.h, 12); ctx.fill();
  ctx.fillStyle = '#2e5d23'; ctx.font = 'bold 19px sans-serif';
  ctx.fillText('🧰 PERKAKAS (tombol 1–4)', TOOL_RECT.x + 14, TOOL_RECT.y + 30);
  TOOLS.forEach((t, i) => {
    const y = TOOL_RECT.y + 44 + i * 34;
    const active = world.tool === t.id;
    ctx.fillStyle = active ? '#ffd93b' : '#eef7e6'; roundRect(ctx, TOOL_RECT.x + 10, y, TOOL_RECT.w - 20, 28, 7); ctx.fill();
    ctx.fillStyle = '#222'; ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`[${t.key}] ${t.name} — ${t.hint}`, TOOL_RECT.x + 18, y + 20);
  });
  // Penyiram di tangan (selalu terlihat, di samping keranjang panen)
  drawWateringCan(ctx, 660, 706, 0.9);
  ctx.fillStyle = '#2e5d23'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('💧 penyiram', 716, 728);
  ctx.fillText('di tangan', 716, 748);
  // Keranjang panen
  ctx.fillStyle = '#fffdf4'; roundRect(ctx, 60, 700, 560, 56, 12); ctx.fill();
  ctx.fillStyle = '#2e5d23'; ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'left';
  const basket = CROP_KEYS.map((k) => `${CROPS[k].icon}${world.harvest[k]}`).join('  ');
  ctx.fillText(`🧺 PANEN:  ${basket}`, 76, 724);
  ctx.fillText(`💵 penghasilan musim ini: $${world.earned}`, 76, 748);
  // Tombol hari berikutnya
  ctx.fillStyle = world.over ? '#999' : '#e23b2e'; roundRect(ctx, NEXT_DAY_BTN.x, NEXT_DAY_BTN.y, NEXT_DAY_BTN.w, NEXT_DAY_BTN.h, 12); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(world.over ? 'SELESAI ✓' : '➜ HARI BERIKUTNYA', NEXT_DAY_BTN.x + 80, NEXT_DAY_BTN.y + 36);
  // Pesan
  ctx.fillStyle = '#2e5d23ee'; roundRect(ctx, 60, 648, 860, 40, 10); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(world.message.slice(0, 95), 76, 674);
  if (world.over) {
    ctx.fillStyle = '#00000088'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#fffdf4'; roundRect(ctx, 340, 260, 600, 220, 16); ctx.fill();
    ctx.fillStyle = '#2e5d23'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🌻 MUSIM TANAM SELESAI!', 640, 330);
    ctx.font = '22px sans-serif';
    ctx.fillText(`Panen ${world.harvested} buah • penghasilan $${world.earned}`, 640, 380);
    ctx.fillText('Tekan R untuk berkebun lagi', 640, 420);
  }
}
