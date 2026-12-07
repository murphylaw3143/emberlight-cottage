// Emberlight Cottage — painted scene renderer (2D canvas, no images).
// Everything on screen is drawn in code: dusk sky, rain, the cottage room,
// Mira the keeper, the cat, and the warm lantern glow.

import { DIALOGUE, HOTSPOTS, PALETTE, SCENES, VIEW } from './config.js';
import { makeRandom } from './random.js';
import { inventorySlots } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function grain(ctx, random, w, h, count, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#fff8e0';
  for (let i = 0; i < count; i += 1) {
    const x = random() * w;
    const y = random() * h;
    ctx.fillRect(x, y, 1.5, 1.5);
  }
  ctx.restore();
}

function drawSkyAndSea(ctx, t, random) {
  const sky = ctx.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, 330);
  // Low sun sinking into the sea.
  const sun = ctx.createRadialGradient(1010, 285, 6, 1010, 285, 120);
  sun.addColorStop(0, 'rgba(255, 214, 130, 0.95)');
  sun.addColorStop(0.4, 'rgba(255, 170, 90, 0.55)');
  sun.addColorStop(1, 'rgba(255, 170, 90, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(860, 140, 300, 290);
  ctx.fillStyle = '#ffd682';
  ctx.beginPath();
  ctx.arc(1010, 285, 34, 0, Math.PI * 2);
  ctx.fill();
  // Sea with slow rolling bands.
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(0, 300, VIEW.width, 30);
  ctx.fillStyle = 'rgba(255, 214, 130, 0.35)';
  for (let i = 0; i < 5; i += 1) {
    const y = 306 + i * 5;
    const w = 180 + ((i * 137) % 260);
    const x = ((t * 12 + i * 311) % (VIEW.width + 300)) - 150;
    ctx.fillRect(x, y, w, 2);
  }
  grain(ctx, random, VIEW.width, 330, 60, 0.25);
}

function drawWindow(ctx, world) {
  const { x, y, w, h } = HOTSPOTS.find((s) => s.id === 'window');
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  drawSkyAndSea(ctx, world.time, world.random);
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(220, 235, 255, 0.5)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 14; i += 1) {
    const rx = x + ((i * 53 + world.time * 40) % w);
    const ry = y + ((i * 97 + world.time * 160) % h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 4, ry + 16);
    ctx.stroke();
  }
  ctx.restore();
  // Window frame.
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 10;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  // Curtains.
  ctx.fillStyle = '#7d3b4f';
  ctx.fillRect(x - 26, y - 8, 26, h + 16);
  ctx.fillRect(x + w, y - 8, 26, h + 16);
}

function drawDoor(ctx, world) {
  const { x, y, w, h } = HOTSPOTS.find((s) => s.id === 'door');
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 8, y - 8, w + 16, h + 8);
  ctx.fillStyle = world.doorOpen ? '#1d2b45' : PALETTE.wood;
  ctx.fillRect(x, y, w, h);
  if (world.doorOpen) {
    // Open doorway: lamplit porch and the dusk beyond.
    const glow = ctx.createLinearGradient(x, y, x + w, y + h);
    glow.addColorStop(0, '#ffd27a');
    glow.addColorStop(1, '#2b3a5e');
    ctx.fillStyle = glow;
    ctx.fillRect(x + 12, y + 12, w - 24, h - 12);
    // A warm porch lamp glowing in the doorway.
    const lamp = ctx.createRadialGradient(x + w / 2, y + 90, 2, x + w / 2, y + 90, 44);
    lamp.addColorStop(0, 'rgba(255, 220, 140, 0.95)');
    lamp.addColorStop(1, 'rgba(255, 220, 140, 0)');
    ctx.fillStyle = lamp;
    ctx.fillRect(x + w / 2 - 44, y + 46, 88, 88);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 90, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(x + w / 2 - 2, y + 78, 4, 8);
  } else {
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w / 2, y + h);
    ctx.stroke();
    ctx.strokeRect(x + 10, y + 14, w - 20, h / 2 - 20);
    ctx.strokeRect(x + 10, y + h / 2 + 6, w - 20, h / 2 - 20);
    // Brass handle and keyhole.
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x + w - 34, y + h / 2, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(x + w - 34, y + h / 2 + 34, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + w - 37, y + h / 2 + 36, 6, 12);
  }
}

function drawBookshelf(ctx, world) {
  const { x, y, w, h } = HOTSPOTS.find((s) => s.id === 'bookshelf');
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x, y, w, h);
  const shelfColors = ['#a34a3a', '#3f6b4f', '#4a5a8a', '#8a6d3b', '#6b4a7d', '#b0703a'];
  for (let row = 0; row < 3; row += 1) {
    const sy = y + 16 + row * 96;
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(x + 8, sy + 78, w - 16, 8);
    for (let i = 0; i < 7; i += 1) {
      const bw = 18 + ((i * 7 + row * 13) % 10);
      const bh = 62 + ((i * 11 + row * 5) % 14);
      ctx.fillStyle = shelfColors[(i + row * 2) % shelfColors.length];
      ctx.fillRect(x + 14 + i * 25, sy + 78 - bh, bw, bh);
    }
  }
  // The glinting brass key, visible until Mira takes it.
  if (!world.hasKey) {
    const pulse = 0.55 + 0.45 * Math.sin(world.time * 3);
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(x + 96, y + 130, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // A small framed picture of the lighthouse on top.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(x + w / 2 - 30, y - 44, 60, 40);
  ctx.fillStyle = '#dfe9f2';
  ctx.fillRect(x + w / 2 - 25, y - 39, 50, 30);
  ctx.fillStyle = '#33456b';
  ctx.fillRect(x + w / 2 - 25, y - 39, 50, 18);
  ctx.fillStyle = '#f7ead0';
  ctx.fillRect(x + w / 2 - 4, y - 36, 8, 24);
}

function drawFireplaceAndCat(ctx, world) {
  // Stone hearth on the right of the door.
  ctx.fillStyle = '#5a5a62';
  ctx.fillRect(330, 380, 130, 130);
  ctx.fillStyle = '#3a3a42';
  ctx.fillRect(350, 410, 90, 80);
  ctx.fillStyle = world.lanternLit ? '#ff9a3c' : '#241a12';
  ctx.beginPath();
  ctx.moveTo(360, 490);
  ctx.quadraticCurveTo(375, 440, 395, 462);
  ctx.quadraticCurveTo(410, 435, 430, 490);
  ctx.closePath();
  ctx.fill();
  // Sleeping cat, curled by the hearth.
  const { x, y } = HOTSPOTS.find((s) => s.id === 'cat');
  ctx.fillStyle = '#c97e3f';
  ctx.beginPath();
  ctx.ellipse(x + 65, y + 40, 58, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 118, y + 26, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 104, y + 10);
  ctx.lineTo(x + 110, y - 8);
  ctx.lineTo(x + 118, y + 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + 30, y + 44, 22, 0.3, Math.PI - 0.4);
  ctx.stroke();
}

function drawLanternTable(ctx, world) {
  const { x, y, w, h } = HOTSPOTS.find((s) => s.id === 'lantern');
  // Wooden table.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x - 30, y + h - 14, w + 60, 16);
  ctx.fillRect(x - 16, y + h + 2, 12, 90);
  ctx.fillRect(x + w - 4, y + h + 2, 12, 90);
  // Brass lantern.
  const cx = x + w / 2;
  const cy = y + 70;
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 34, cy - 46, 68, 10);
  ctx.fillRect(cx - 6, cy - 62, 12, 18);
  ctx.beginPath();
  ctx.arc(cx, cy - 62, 10, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = world.lanternLit ? 'rgba(255, 210, 122, 0.95)' : 'rgba(200, 210, 220, 0.55)';
  ctx.fillRect(cx - 26, cy - 36, 52, 66);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 5;
  ctx.strokeRect(cx - 30, cy - 40, 60, 74);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 34, cy + 34, 68, 10);
  if (world.lanternLit) {
    const flicker = 0.75 + 0.25 * Math.sin(world.time * 7) * Math.sin(world.time * 3.1);
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 260 * flicker);
    glow.addColorStop(0, 'rgba(255, 190, 90, 0.5)');
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 280, cy - 280, 560, 560);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 6, 7, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMira(ctx, world) {
  // Mira, the keeper: teal cloak, auburn hair, standing by the table.
  const bx = 600;
  const by = 560;
  const bob = Math.sin(world.time * 1.6) * 2;
  ctx.save();
  ctx.translate(bx, by + bob);
  // Cloak.
  ctx.fillStyle = '#2e6b6b';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.quadraticCurveTo(-40, -90, -12, -108);
  ctx.lineTo(12, -108);
  ctx.quadraticCurveTo(40, -90, 34, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3f8a8a';
  ctx.fillRect(-34, -6, 68, 8);
  // Head and hair.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -126, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a4a2b';
  ctx.beginPath();
  ctx.arc(0, -132, 21, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-21, -132, 8, 34);
  ctx.fillRect(13, -132, 8, 34);
  // Eyes.
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(-8, -128, 3, 4);
  ctx.fillRect(5, -128, 3, 4);
  // Arm reaching toward the lantern.
  ctx.strokeStyle = '#2e6b6b';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -88);
  ctx.quadraticCurveTo(-52, -78, -72, -104);
  ctx.stroke();
  ctx.restore();
}

function drawHotspots(ctx, world) {
  const pulse = 0.45 + 0.35 * Math.sin(world.time * 2.4);
  for (const spot of HOTSPOTS) {
    const active = world.hover === spot.id;
    ctx.save();
    ctx.globalAlpha = active ? 0.95 : pulse;
    ctx.strokeStyle = active ? '#ffe9a8' : PALETTE.brass;
    ctx.lineWidth = active ? 4 : 2.5;
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = -world.time * 14;
    roundRect(ctx, spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 14);
    ctx.stroke();
    ctx.restore();
    if (active) {
      ctx.save();
      ctx.font = 'bold 17px Georgia, serif';
      const label = spot.label;
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = 'rgba(24, 16, 10, 0.85)';
      roundRect(ctx, spot.x + spot.w / 2 - tw / 2 - 12, spot.y - 34, tw + 24, 26, 8);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, spot.x + spot.w / 2, spot.y - 20);
      ctx.restore();
    }
  }
}

function drawDialogue(ctx, world) {
  const text = world.dialogue;
  if (!text) return;
  ctx.save();
  ctx.fillStyle = PALETTE.dialogueBg;
  roundRect(ctx, 90, 596, 1100, 44, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueLine;
  ctx.lineWidth = 2;
  roundRect(ctx, 90, 596, 1100, 44, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('MIRA', 112, 612);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '17px Georgia, serif';
  ctx.fillText(text, 176, 619);
  ctx.restore();
}

function drawInventory(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(24, 16, 10, 0.8)';
  roundRect(ctx, 440, 646, 400, 62, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  roundRect(ctx, 440, 646, 400, 62, 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', 456, 664);
  for (const slot of inventorySlots(world)) {
    const selected = world.selected === slot.item.id;
    ctx.fillStyle = selected ? 'rgba(232, 182, 76, 0.35)' : 'rgba(247, 234, 208, 0.12)';
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffe9a8' : PALETTE.brassDark;
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.stroke();
    // Item icon: matches = red box with sticks; key = brass key.
    if (slot.item.id === 'matches') {
      ctx.fillStyle = '#c0392b';
      ctx.fillRect(slot.x + 10, slot.y + 12, 24, 28);
      ctx.fillStyle = '#f7ead0';
      ctx.fillRect(slot.x + 10, slot.y + 12, 24, 8);
      ctx.strokeStyle = '#f7ead0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(slot.x + 42, slot.y + 16);
      ctx.lineTo(slot.x + 50, slot.y + 36);
      ctx.moveTo(slot.x + 48, slot.y + 14);
      ctx.lineTo(slot.x + 56, slot.y + 34);
      ctx.stroke();
    } else {
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(slot.x + 20, slot.y + 20, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(slot.x + 28, slot.y + 26);
      ctx.lineTo(slot.x + 48, slot.y + 42);
      ctx.moveTo(slot.x + 40, slot.y + 34);
      ctx.lineTo(slot.x + 46, slot.y + 28);
      ctx.moveTo(slot.x + 46, slot.y + 40);
      ctx.lineTo(slot.x + 52, slot.y + 34);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '12px Georgia, serif';
    ctx.fillText(slot.item.label, slot.x + 58, slot.y + 27);
  }
  ctx.restore();
}

function drawRoom(ctx, world, chrome = true) {
  // Walls and floor.
  ctx.fillStyle = PALETTE.wall;
  ctx.fillRect(0, 0, VIEW.width, 560);
  ctx.fillStyle = PALETTE.wallDark;
  ctx.fillRect(0, 0, VIEW.width, 8);
  ctx.fillRect(0, 552, VIEW.width, 8);
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, 560, VIEW.width, 160);
  ctx.fillStyle = PALETTE.floorDark;
  for (let i = 0; i < 8; i += 1) {
    ctx.fillRect(0, 576 + i * 18, VIEW.width, 2);
  }
  // Rug.
  ctx.fillStyle = '#7d3b4f';
  roundRect(ctx, 420, 580, 440, 90, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  roundRect(ctx, 434, 590, 412, 70, 8);
  ctx.stroke();

  drawWindow(ctx, world);
  drawDoor(ctx, world);
  drawFireplaceAndCat(ctx, world);
  drawBookshelf(ctx, world);
  drawLanternTable(ctx, world);
  drawMira(ctx, world);
  if (chrome) drawHotspots(ctx, world);

  // Dusk dimming until the lantern is lit.
  if (!world.lanternLit) {
    ctx.fillStyle = 'rgba(20, 26, 54, 0.18)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  // Dust motes drifting in the lantern light.
  if (world.lanternLit) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 220, 150, 0.7)';
    for (let i = 0; i < 24; i += 1) {
      const mx = 530 + ((i * 47 + world.time * 9) % 320);
      const my = 300 + ((i * 89 + world.time * 5) % 200);
      ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(world.time + i));
      ctx.fillRect(mx, my, 2, 2);
    }
    ctx.restore();
  }
  // Vignette.
  const vig = ctx.createRadialGradient(640, 360, 300, 640, 360, 760);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(10, 8, 4, 0.4)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  if (chrome) {
    drawDialogue(ctx, world);
    drawInventory(ctx, world);
  }
}

function drawTitle(ctx, world) {
  drawRoom(ctx, { ...world, scene: 'room', dialogue: '' }, false);
  ctx.fillStyle = 'rgba(12, 10, 18, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd27a';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('EMBERLIGHT', 640, 250);
  ctx.fillText('COTTAGE', 640, 322);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('A point-and-click tale of one lantern, one key, and one storm.', 640, 372);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 22px Georgia, serif';
  const blink = 0.6 + 0.4 * Math.sin(world.time * 3);
  ctx.globalAlpha = blink;
  ctx.fillText('— Click anywhere to begin —', 640, 452);
  ctx.restore();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Click the glowing hotspots. Use Matches on the lantern. Find the brass key. Open the storm door.', 640, 690);
}

function drawWon(ctx, world) {
  drawRoom(ctx, { ...world, scene: 'room' }, false);
  ctx.fillStyle = 'rgba(12, 10, 18, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd27a';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('HOME IS LIT', 640, 280);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText(DIALOGUE.win, 640, 330);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`Finished in ${world.moves} clicks — click anywhere to play again`, 640, 420);
  ctx.restore();
}

export function render(ctx, world) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (world.scene === SCENES.title) drawTitle(ctx, world);
  else if (world.scene === SCENES.won) drawWon(ctx, world);
  else drawRoom(ctx, world);
}

// Pre-seeded grain for the room backdrop (deterministic per seed).
export function createBackdropRandom(seed) {
  return makeRandom(seed * 7919 + 13);
}
