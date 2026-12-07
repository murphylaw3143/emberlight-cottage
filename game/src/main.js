// Emberlight Cottage — boot and render loop.

import { VIEW } from './config.js';
import { createWorld, restart } from './world.js';
import { render, createBackdropRandom } from './render.js';
import { attachInput } from './input.js';
import { markShotReady, stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shot = params.get('shot') || '';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');

const world = createWorld(seed);
world.random = createBackdropRandom(seed);
world.time = 0;

attachInput(canvas, world, () => restart(world));

let startTime = performance.now();
let lastTime = startTime;

function frame(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  world.time = (now - startTime) / 1000;
  // Dialogue fades back to the intro line after a while.
  if (world.dialogueUntil && now > world.dialogueUntil) {
    world.dialogue = 'The rain drums on the roof. What should I do next?';
    world.dialogueUntil = 0;
  }
  render(ctx, world);
  requestAnimationFrame(frame);
}

if (shot) {
  // Screenshot mode: stage the scene, freeze time, render once, signal ready.
  stageShot(world, shot, seed);
  world.time = 2.5;
  render(ctx, world);
  requestAnimationFrame(() => {
    render(ctx, world);
    markShotReady();
  });
} else {
  requestAnimationFrame(frame);
}

// Exposed for headless tests.
window.__world = world;
window.__stageShot = stageShot;
