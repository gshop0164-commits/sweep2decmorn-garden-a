// Kebun Mentari: titik masuk — buka game, gambar tiap frame, dukung ?shot= & ?seed=.
import { createWorld } from './state.js';
import { drawWorld } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '7');
const world = createWorld(seed);
const input = attachInput(canvas, world, () => drawWorld(ctx, world, input.getMouse()));
if (params.get('shot')) stageShot(params.get('shot'), world);
drawWorld(ctx, world, { x: -1, y: -1 });
document.getElementById('status').textContent = `Kebun Mentari hari ${world.day}, koin $${world.coins}.`;
