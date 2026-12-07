// Mouse and keyboard input: converts page coordinates to room (1280x720)
// coordinates, tracks the hovered hotspot, and dispatches clicks.

import { SCENES, VIEW } from './config.js';
import { clickHotspot, clickInventory, hotspotAt, startGame } from './world.js';
import { ensureAudio } from './audio.js';

export function toRoom(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = VIEW.width / rect.width;
  const scaleY = VIEW.height / rect.height;
  return {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY,
  };
}

export function attachInput(canvas, world, onRestart) {
  canvas.addEventListener('mousemove', (event) => {
    const pos = toRoom(canvas, event.clientX, event.clientY);
    const spot = hotspotAt(world, pos.x, pos.y);
    world.hover = spot ? spot.id : null;
    canvas.style.cursor = spot ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (event) => {
    ensureAudio();
    const pos = toRoom(canvas, event.clientX, event.clientY);
    if (world.scene === SCENES.title) {
      startGame(world);
      return;
    }
    if (world.scene === SCENES.won) {
      onRestart();
      return;
    }
    if (clickInventory(world, pos.x, pos.y)) return;
    const spot = hotspotAt(world, pos.x, pos.y);
    if (spot) clickHotspot(world, spot);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === '1') world.selected = world.selected === 'matches' ? null : 'matches';
    if (event.key === '2' && world.hasKey) world.selected = world.selected === 'key' ? null : 'key';
    if (event.key === 'Escape') world.selected = null;
    if (event.key === ' ' || event.key === 'Enter') {
      if (world.scene === SCENES.title) startGame(world);
      else if (world.scene === SCENES.won) onRestart();
    }
  });
}
