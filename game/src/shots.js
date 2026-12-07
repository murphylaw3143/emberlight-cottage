// Screenshot scenes (?shot=...&seed=...): deterministic states the maker
// photographs for the entry. Each sets the world, then signals readiness
// with window.__shotReady once the scene has rendered.

import { DIALOGUE, SCENES } from './config.js';
import { clickHotspot, startGame } from './world.js';

function hotspotById(world, id) {
  return { id };
}

export function stageShot(world, shot, seed) {
  world.seed = seed;
  if (shot === 'start') {
    world.scene = SCENES.title;
    world.dialogue = DIALOGUE.intro;
    return;
  }
  startGame(world);
  if (shot === 'play') {
    // Mid-game: lantern lit, key found and selected, Mira at the door.
    world.lanternLit = true;
    world.hasKey = true;
    world.selected = 'key';
    world.hover = 'door';
    world.dialogue = DIALOGUE.keyFound;
    world.moves = 4;
    return;
  }
  if (shot === 'complete') {
    // The moment the door opens: key used, lantern lit, dialogue showing.
    world.lanternLit = true;
    world.hasKey = true;
    world.selected = 'key';
    world.doorOpen = true;
    world.dialogue = DIALOGUE.doorUnlocked;
    world.moves = 7;
    return;
  }
  if (shot === 'end') {
    // Win screen.
    world.lanternLit = true;
    world.hasKey = true;
    world.doorOpen = true;
    world.won = true;
    world.scene = SCENES.won;
    world.dialogue = DIALOGUE.win;
    world.moves = 8;
    return;
  }
  // Unknown shot: plain room.
  world.scene = SCENES.room;
}

export function markShotReady() {
  window.__shotReady = true;
}

// Exposed for the headless autopilot test: play the whole quest by clicks.
export function playThrough(world) {
  startGame(world);
  clickHotspot(world, hotspotById(world, 'bookshelf'));
  world.selected = 'matches';
  clickHotspot(world, hotspotById(world, 'lantern'));
  world.selected = 'key';
  clickHotspot(world, hotspotById(world, 'door'));
  return world;
}
