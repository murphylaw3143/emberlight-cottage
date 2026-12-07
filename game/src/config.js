// Emberlight Cottage — configuration: canvas size, palette, hotspots, dialogue.
// Original point-and-click adventure: Mira returns to her grandmother's
// cottage at dusk and must light the lantern, find the brass key and open
// the storm door before the rain arrives.

export const VIEW = { width: 1280, height: 720 };

export const PALETTE = {
  skyTop: '#2b3a5e',
  skyMid: '#7a5a7d',
  skyLow: '#e08a4e',
  sea: '#33456b',
  wall: '#6b4a33',
  wallDark: '#4e3423',
  floor: '#7d5a3c',
  floorDark: '#5f4229',
  wood: '#8a6238',
  woodDark: '#6d4a26',
  brass: '#e8b64c',
  brassDark: '#b98a2e',
  ember: '#ffb347',
  emberHot: '#ffd27a',
  cream: '#f7ead0',
  ink: '#241a12',
  dialogueBg: 'rgba(24, 16, 10, 0.88)',
  dialogueLine: '#e8b64c',
};

export const SCENES = {
  title: 'title',
  room: 'room',
  won: 'won',
};

// Hotspots in room coordinates (1280x720 space). Each one looks usable:
// a soft pulsing outline and a label on hover.
export const HOTSPOTS = [
  {
    id: 'lantern',
    label: 'Brass Lantern',
    hint: 'The old brass lantern. It needs a flame.',
    x: 470, y: 300, w: 120, h: 150,
  },
  {
    id: 'bookshelf',
    label: 'Bookshelf',
    hint: 'Dusty books. Something glints between them.',
    x: 880, y: 180, w: 190, h: 300,
  },
  {
    id: 'door',
    label: 'Storm Door',
    hint: 'The heavy oak door. It is locked.',
    x: 130, y: 190, w: 170, h: 300,
  },
  {
    id: 'window',
    label: 'Window',
    hint: 'Rain on the glass. The sea is turning grey.',
    x: 620, y: 120, w: 180, h: 150,
  },
  {
    id: 'cat',
    label: 'Sleeping Cat',
    hint: 'Miso the cat, asleep by the hearth.',
    x: 700, y: 520, w: 130, h: 70,
  },
];

export const DIALOGUE = {
  intro: 'Home at last. The storm is coming — I should light the lantern and open the storm door.',
  lanternDark: 'The lantern is cold. I need a flame — good thing I carry matches.',
  lanternLit: 'There. Warm light fills the cottage. Grandmother would approve.',
  shelfEmpty: 'Just old books and dust… wait. Something brass glints behind the atlas!',
  keyFound: 'The brass key! It was hidden behind the atlas all along.',
  doorLocked: 'Locked tight. The brass key must be somewhere in this room.',
  doorUnlocked: 'The key turns! The storm door swings open to the lamplit porch.',
  windowRain: 'Rain streaks the glass. The sea is turning grey — best be quick.',
  catAsleep: 'Miso, asleep by the hearth. Even the storm cannot wake him.',
  win: 'The lantern glows, the door stands open, and home is safe from the storm.',
};

export const INVENTORY = {
  matches: { id: 'matches', label: 'Matches', color: '#c0392b' },
  key: { id: 'key', label: 'Brass Key', color: '#e8b64c' },
};
