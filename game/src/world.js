// Emberlight Cottage — game state and point-and-click puzzle logic.
// One room, one small quest: light the lantern, find the brass key,
// open the storm door. Clicking is the whole game.

import { DIALOGUE, HOTSPOTS, INVENTORY, SCENES } from './config.js';
import { playChime, playClick, playCreak, playPickup } from './audio.js';

export function createWorld(seed) {
  return {
    seed,
    scene: SCENES.title,
    lanternLit: false,
    hasKey: false,
    doorOpen: false,
    won: false,
    hover: null, // hotspot id under the cursor
    selected: null, // inventory item id selected ('matches' | 'key' | null)
    dialogue: DIALOGUE.intro,
    dialogueUntil: 0, // performance.now() ms; 0 = show until replaced
    moves: 0,
    startedAt: 0,
  };
}

export function startGame(world) {
  world.scene = SCENES.room;
  world.startedAt = performance.now();
  world.dialogue = DIALOGUE.intro;
}

export function hotspotAt(world, x, y) {
  if (world.scene !== SCENES.room) return null;
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) {
      return spot;
    }
  }
  return null;
}

function setDialogue(world, text) {
  world.dialogue = text;
  world.dialogueUntil = performance.now() + 6000;
}

function useMatchesOnLantern(world) {
  world.lanternLit = true;
  playChime();
  setDialogue(world, DIALOGUE.lanternLit);
  checkWin(world);
}

function checkWin(world) {
  if (world.lanternLit && world.doorOpen && !world.won) {
    world.won = true;
    world.scene = SCENES.won;
    setDialogue(world, DIALOGUE.win);
  }
}

export function clickHotspot(world, spot) {
  if (!spot || world.scene !== SCENES.room) return;
  world.moves += 1;
  playClick();
  switch (spot.id) {
    case 'lantern': {
      if (world.lanternLit) {
        setDialogue(world, DIALOGUE.lanternLit);
      } else if (world.selected === INVENTORY.matches.id) {
        useMatchesOnLantern(world);
      } else {
        setDialogue(world, DIALOGUE.lanternDark);
      }
      break;
    }
    case 'bookshelf': {
      if (!world.hasKey) {
        world.hasKey = true;
        playPickup();
        setDialogue(world, DIALOGUE.keyFound);
      } else {
        setDialogue(world, DIALOGUE.shelfEmpty);
      }
      break;
    }
    case 'door': {
      if (world.doorOpen) {
        setDialogue(world, DIALOGUE.doorUnlocked);
      } else if (world.hasKey && world.selected === INVENTORY.key.id) {
        world.doorOpen = true;
        playCreak();
        setDialogue(world, DIALOGUE.doorUnlocked);
        checkWin(world);
      } else if (world.hasKey) {
        setDialogue(world, 'The key is in my pocket. I should select it, then use it on the door.');
      } else {
        setDialogue(world, DIALOGUE.doorLocked);
      }
      break;
    }
    case 'window': {
      setDialogue(world, DIALOGUE.windowRain);
      break;
    }
    case 'cat': {
      setDialogue(world, DIALOGUE.catAsleep);
      break;
    }
    default:
      break;
  }
}

// Inventory strip: two slots. Clicking a slot selects / deselects the item.
// Returns the slot rects in room coordinates for hit-testing.
export function inventorySlots(world) {
  const slots = [{ item: INVENTORY.matches, x: 560, y: 651, w: 115, h: 52 }];
  if (world.hasKey) slots.push({ item: INVENTORY.key, x: 685, y: 651, w: 115, h: 52 });
  return slots;
}

export function clickInventory(world, x, y) {
  for (const slot of inventorySlots(world)) {
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) {
      world.selected = world.selected === slot.item.id ? null : slot.item.id;
      playClick();
      return true;
    }
  }
  return false;
}

export function restart(world) {
  const fresh = createWorld(world.seed);
  Object.assign(world, fresh);
}
