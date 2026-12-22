// room.js — paints the single-frame study: floor below, ceiling above,
// and every lock, clue and hotspot visible at once. The room answers
// itself: what glints on the ceiling opens what waits on the floor.

import { rr, panel, label, glowDot, lockBadge } from "./draw-helpers.js";
import { powerOn, FLOOR_Y, CEILING_Y } from "./state.js";

export const HOTSPOTS = [
  { id: "shelf", name: "Ceiling shelf", x: 425, surface: -1, rect: [330, 92, 190, 78] },
  { id: "valve", name: "Ceiling valve", x: 820, surface: -1, rect: [752, 92, 140, 96] },
  { id: "books", name: "Bookshelf", x: 160, surface: 1, rect: [66, 300, 188, 304] },
  { id: "desk", name: "Desk drawer", x: 385, surface: 1, rect: [292, 398, 196, 206] },
  { id: "painting", name: "Painting", x: 610, surface: 1, rect: [516, 196, 188, 176] },
  { id: "fusebox", name: "Fuse box", x: 955, surface: 1, rect: [918, 292, 76, 118] },
  { id: "keypad", name: "Door keypad", x: 1028, surface: 1, rect: [1002, 322, 54, 96] },
  { id: "door", name: "Exit door", x: 1138, surface: 1, rect: [1066, 196, 148, 408] },
];

const GOLD = new Set(["4", "1", "7", "9"]);
const BORDER = ["8", "4", "2", "1", "6", "7", "3", "9", "5", "0"];

function drawWalls(ctx, s, time) {
  const wall = ctx.createLinearGradient(0, 58, 0, FLOOR_Y);
  wall.addColorStop(0, "#1b3d47");
  wall.addColorStop(0.55, "#14303c");
  wall.addColorStop(1, "#0d222e");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 58, 1280, FLOOR_Y - 58);
  // damask dots, faint
  ctx.fillStyle = "rgba(214,178,106,0.10)";
  for (let x = 34; x < 1280; x += 64) {
    for (let y = 196; y < 540; y += 58) {
      ctx.beginPath();
      ctx.arc(x + ((y / 58) % 2) * 32, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // ceiling: dark planks and beams — the keeper's second floor
  ctx.fillStyle = "#241a2e";
  ctx.fillRect(0, 58, 1280, CEILING_Y - 58);
  ctx.fillStyle = "#31223d";
  for (let x = 0; x < 1280; x += 160) ctx.fillRect(x, 58, 18, CEILING_Y - 58);
  ctx.fillStyle = "#d6b26a";
  ctx.fillRect(0, CEILING_Y - 3, 1280, 3);
  label(ctx, "↑  CEILING — WALKABLE WHEN GRAVITY FLIPS  ↑", 640, 76, 15, "rgba(244,233,212,0.75)");
  // wallpaper numeral border: the clue, hidden in plain sight
  ctx.fillStyle = "rgba(9,20,28,0.72)";
  ctx.fillRect(0, 128, 1280, 44);
  ctx.fillStyle = "rgba(214,178,106,0.5)";
  ctx.fillRect(0, 128, 1280, 2);
  ctx.fillRect(0, 170, 1280, 2);
  // positions thread the gaps between shelf, valve and pipe so every
  // numeral — gold ones especially — stays readable in the room itself
  const borderX = [110, 205, 285, 548, 640, 735, 902, 988, 1062, 1180];
  BORDER.forEach((digit, i) => {
    const x = borderX[i];
    const gold = GOLD.has(digit);
    if (gold) glowDot(ctx, x, 150, 30, "rgba(255,196,64,0.85)", s.codeKnown ? 0.8 : 0.4);
    label(ctx, digit, x, 151, gold ? 34 : 28, gold ? "#ffc440" : "#8fa5ad", "center", 800);
    if (gold) label(ctx, "✦", x + 26, 136, 15, "#ffd97a");
  });
  // wainscot and floor
  ctx.fillStyle = "#10262f";
  ctx.fillRect(0, 512, 1280, FLOOR_Y - 512);
  ctx.fillStyle = "rgba(214,178,106,0.35)";
  ctx.fillRect(0, 512, 1280, 3);
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, 640);
  floor.addColorStop(0, "#4a3220");
  floor.addColorStop(1, "#2c1c12");
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, 1280, 36);
  ctx.strokeStyle = "rgba(0,0,0,0.45)";
  ctx.lineWidth = 2;
  for (let x = 40; x < 1280; x += 92) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y);
    ctx.lineTo(x - 18, 640);
    ctx.stroke();
  }
  // rug: a compass rose pointing both ways
  ctx.save();
  ctx.translate(640, 620);
  ctx.scale(1, 0.24);
  ctx.beginPath();
  ctx.arc(0, 0, 252, 0, Math.PI * 2);
  ctx.fillStyle = "#5c2438";
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = "#d6b26a";
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 168, 0, Math.PI * 2);
  ctx.lineWidth = 5;
  ctx.strokeStyle = "rgba(244,233,212,0.55)";
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + time * 0.00002;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 150, Math.sin(a) * 150);
    ctx.strokeStyle = "rgba(214,178,106,0.7)";
    ctx.lineWidth = 7;
    ctx.stroke();
  }
  ctx.restore();
}

function drawWindow(ctx, time) {
  panel(ctx, 724, 196, 164, 216, "#0a1626", "#6b4a2a", 8);
  glowDot(ctx, 806, 270, 150, "rgba(150,190,255,0.8)", 0.35);
  ctx.beginPath();
  ctx.arc(852, 244, 27, 0, Math.PI * 2);
  ctx.fillStyle = "#f2ead2";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(840, 236, 24, 0, Math.PI * 2);
  ctx.fillStyle = "#0a1626";
  ctx.fill();
  ctx.fillStyle = "#dfe9ff";
  for (let i = 0; i < 26; i++) {
    const x = 736 + ((i * 53) % 140);
    const y = 208 + ((i * 37) % 188);
    ctx.globalAlpha = 0.45 + 0.4 * Math.sin(time * 0.002 + i);
    ctx.fillRect(x, y, 2.4, 2.4);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = "#6b4a2a";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(806, 196);
  ctx.lineTo(806, 412);
  ctx.moveTo(724, 304);
  ctx.lineTo(888, 304);
  ctx.stroke();
  // moonlight shaft
  ctx.save();
  ctx.globalAlpha = 0.13;
  ctx.fillStyle = "#bcd4ff";
  ctx.beginPath();
  ctx.moveTo(730, 412);
  ctx.lineTo(882, 412);
  ctx.lineTo(1010, FLOOR_Y);
  ctx.lineTo(790, FLOOR_Y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  label(ctx, "MOON WINDOW", 806, 430, 14, "rgba(244,233,212,0.65)");
}

function drawBookshelf(ctx) {
  panel(ctx, 66, 300, 188, 304, "#3a2718", "#20150c", 6);
  const spineColors = ["#7a2e3a", "#27586b", "#c08a2d", "#3f6b46", "#5b3a7a", "#94502a", "#2e4a7a"];
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 330 + shelf * 92;
    let x = 82;
    for (let i = 0; x < 228; i++) {
      const w = 15 + ((i * 7 + shelf * 3) % 9);
      const h = 56 + ((i * 11 + shelf) % 16);
      ctx.fillStyle = spineColors[(i + shelf * 2) % spineColors.length];
      rr(ctx, x, y + 66 - h, w, h, 2);
      ctx.fill();
      ctx.fillStyle = "rgba(244,233,212,0.75)";
      ctx.fillRect(x + 3, y + 66 - h + 8, w - 6, 3);
      x += w + 4;
    }
    ctx.fillStyle = "#54371f";
    ctx.fillRect(74, y + 66, 172, 9);
  }
  label(ctx, "BOOKS OF UPS & DOWNS", 160, 622, 13, "rgba(244,233,212,0.7)");
}

function drawDesk(ctx, s, time) {
  // lamp glow first, so the desk sits in its own pool of light
  glowDot(ctx, 330, 392, 130, "rgba(255,190,90,0.9)", 0.4 + 0.05 * Math.sin(time * 0.006));
  panel(ctx, 292, 452, 196, 152, "#4a3220", "#2a1c10", 6);
  ctx.fillStyle = "#5d4028";
  ctx.fillRect(282, 438, 216, 18);
  // drawer front, open or padlocked
  if (s.drawerOpen) {
    panel(ctx, 312, 478, 156, 58, "#1c120a", "#8a643c", 5);
    ctx.fillStyle = "#6e4c2a";
    ctx.fillRect(300, 536, 180, 14);
    if (!s.hasFuse) {
      glowDot(ctx, 390, 506, 42, "rgba(140,230,255,0.9)", 0.65);
      drawFuseIcon(ctx, 390, 506, 1.15);
    }
    label(ctx, "DRAWER OPEN", 390, 566, 15, "#7be0a8");
  } else {
    panel(ctx, 312, 478, 156, 74, "#5d4028", "#2a1c10", 5);
    ctx.beginPath();
    ctx.arc(390, 500, 7, 0, Math.PI * 2);
    ctx.fillStyle = "#d6b26a";
    ctx.fill();
    lockBadge(ctx, 390, 532, false, 1);
    label(ctx, "PADLOCKED DRAWER", 390, 576, 14, "#ffb3bd");
  }
  // lamp
  ctx.strokeStyle = "#2a2135";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(330, 438);
  ctx.lineTo(330, 398);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(306, 398);
  ctx.lineTo(354, 398);
  ctx.lineTo(342, 366);
  ctx.lineTo(318, 366);
  ctx.closePath();
  ctx.fillStyle = "#e8a33d";
  ctx.fill();
  // scattered papers and an ink pot
  ctx.save();
  ctx.translate(436, 430);
  ctx.rotate(-0.08);
  ctx.fillStyle = "#e9dfc8";
  ctx.fillRect(-34, -8, 68, 16);
  ctx.strokeStyle = "rgba(42,33,53,0.6)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-26, -3 + i * 5);
    ctx.lineTo(24 - i * 8, -3 + i * 5);
    ctx.stroke();
  }
  ctx.restore();
  label(ctx, "DESK · LOCK 1", 390, 622, 14, "rgba(244,233,212,0.8)");
}

export function drawFuseIcon(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  rr(ctx, -7, -20, 14, 40, 7);
  ctx.fillStyle = "rgba(170,235,255,0.85)";
  ctx.fill();
  ctx.strokeStyle = "#dff6ff";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = "#ffcf5e";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -15);
  ctx.lineTo(-4, -4);
  ctx.lineTo(4, 5);
  ctx.lineTo(0, 15);
  ctx.stroke();
  ctx.fillStyle = "#9aa7b4";
  ctx.fillRect(-8, -26, 16, 7);
  ctx.fillRect(-8, 19, 16, 7);
  ctx.restore();
}

export function drawKeyIcon(ctx, x, y, scale = 1, angle = -0.5) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.strokeStyle = "#ffc440";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(-16, 0, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(26, 0);
  ctx.moveTo(18, 0);
  ctx.lineTo(18, 10);
  ctx.moveTo(26, 0);
  ctx.lineTo(26, 13);
  ctx.stroke();
  ctx.restore();
}

function drawPainting(ctx, s, time) {
  panel(ctx, 516, 196, 188, 176, "#0e2a3a", "#c08a2d", 6);
  panel(ctx, 528, 208, 164, 152, "#123a4d", null, 4);
  // a house that is also its own reflection: roof up, roof down
  ctx.fillStyle = "#e9dfc8";
  ctx.fillRect(580, 268, 60, 44);
  ctx.beginPath();
  ctx.moveTo(570, 268);
  ctx.lineTo(610, 238);
  ctx.lineTo(650, 268);
  ctx.closePath();
  ctx.fillStyle = "#a83a4a";
  ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.75;
  ctx.translate(0, 580);
  ctx.scale(1, -1);
  ctx.fillStyle = "#cdbfa4";
  ctx.fillRect(580, 268, 60, 44);
  ctx.beginPath();
  ctx.moveTo(570, 268);
  ctx.lineTo(610, 238);
  ctx.lineTo(650, 268);
  ctx.closePath();
  ctx.fillStyle = "#7e2c3a";
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#ffd97a";
  ctx.fillRect(602, 284, 16, 28);
  glowDot(ctx, 610, 284, 46, "rgba(255,200,80,0.9)", 0.45);
  ctx.beginPath();
  ctx.arc(552, 232, 13, 0, Math.PI * 2);
  ctx.fillStyle = "#f2ead2";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(668, 336, 13, 0, Math.PI * 2);
  ctx.fill();
  if (!s.codeKnown) {
    const pulse = 0.55 + 0.35 * Math.sin(time * 0.004);
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = "#ffc440";
    ctx.lineWidth = 3;
    rr(ctx, 510, 190, 200, 188, 10);
    ctx.stroke();
    ctx.restore();
  }
  label(ctx, s.codeKnown ? "PAINTING — CODE READ" : "PAINTING · EXAMINE [E]", 610, 392, 14, s.codeKnown ? "#7be0a8" : "#ffd97a");
}

function drawCeilingShelf(ctx, s, time) {
  ctx.fillStyle = "#54371f";
  ctx.fillRect(330, 158, 190, 13);
  ctx.fillRect(344, CEILING_Y, 10, 42);
  ctx.fillRect(496, CEILING_Y, 10, 42);
  // jars that hang by their lids — gravity here is a suggestion
  for (const [x, c] of [[362, "#7a2e3a"], [398, "#27586b"], [478, "#3f6b46"]]) {
    rr(ctx, x - 14, 122, 28, 36, 6);
    ctx.fillStyle = c;
    ctx.fill();
    ctx.fillStyle = "#d6b26a";
    ctx.fillRect(x - 15, 154, 30, 6);
  }
  if (!s.hasKey) {
    const bob = Math.sin(time * 0.005) * 3;
    glowDot(ctx, 438, 140 + bob, 58, "rgba(255,196,64,0.95)", 0.75);
    drawKeyIcon(ctx, 438, 140 + bob, 1.25);
    label(ctx, "BRASS KEY ✦", 438, 190, 16, "#ffd97a");
  } else {
    label(ctx, "CEILING SHELF", 425, 190, 14, "rgba(244,233,212,0.65)");
  }
}

function drawValve(ctx, s, time) {
  // pipe along the ceiling, valve wheel hanging from it
  ctx.fillStyle = "#5a6a72";
  ctx.fillRect(700, 96, 250, 20);
  ctx.fillStyle = "#42525a";
  for (let x = 716; x < 940; x += 56) ctx.fillRect(x, 92, 10, 28);
  ctx.fillStyle = "#5a6a72";
  ctx.fillRect(812, 112, 16, 34);
  const turned = s.valveTurned;
  ctx.save();
  ctx.translate(820, 162);
  ctx.rotate(turned ? time * 0.0012 : 0.4);
  ctx.strokeStyle = turned ? "#3fae6a" : "#c23b4e";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 7;
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 30, Math.sin(a) * 30);
    ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(820, 162, 9, 0, Math.PI * 2);
  ctx.fillStyle = "#d6b26a";
  ctx.fill();
  if (turned) {
    // steam curls once the valve is open
    ctx.save();
    ctx.strokeStyle = "rgba(220,240,255,0.55)";
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      const sway = Math.sin(time * 0.004 + i * 2) * 8;
      ctx.beginPath();
      ctx.moveTo(884 + i * 18, 116);
      ctx.quadraticCurveTo(884 + i * 18 + sway, 150, 884 + i * 18 - sway, 186);
      ctx.stroke();
    }
    ctx.restore();
  }
  label(ctx, turned ? "VALVE OPEN" : "VALVE WHEEL · LOCK 2", 820, 212, 15, turned ? "#7be0a8" : "#ffb3bd");
}

function drawFuseBox(ctx, s, time) {
  panel(ctx, 918, 292, 76, 118, "#2c3542", "#12181f", 8);
  label(ctx, "FUSE", 956, 312, 15, "#cfe0ea");
  if (s.fuseIn) {
    glowDot(ctx, 956, 352, 44, "rgba(140,230,255,0.95)", 0.7);
    drawFuseIcon(ctx, 956, 352, 0.95);
  } else {
    rr(ctx, 944, 326, 24, 54, 10);
    ctx.strokeStyle = "#7d8b96";
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
    label(ctx, "?", 956, 354, 24, "#93a5b1");
  }
  const on = powerOn(s);
  ctx.beginPath();
  ctx.arc(956, 394, 7, 0, Math.PI * 2);
  ctx.fillStyle = on ? "#51e08a" : "#5a2c34";
  ctx.fill();
  if (on) glowDot(ctx, 956, 394, 26, "rgba(81,224,138,0.9)", 0.8);
  label(ctx, on ? "POWER ON" : "NO POWER", 956, 428, 14, on ? "#7be0a8" : "#ffb3bd");
  lockBadge(ctx, 918, 282, on, 2);
}

function drawDoorAndKeypad(ctx, s, time) {
  const on = powerOn(s);
  // keypad beside the door
  panel(ctx, 1002, 322, 54, 96, on ? "#14301f" : "#1a1f28", on ? "#51e08a" : "#39424e", 8);
  if (on) glowDot(ctx, 1029, 370, 62, "rgba(81,224,138,0.85)", 0.5);
  panel(ctx, 1010, 332, 38, 20, on ? "#0d2417" : "#0c0f14", null, 4);
  label(ctx, on ? (s.doorOpen ? "OPEN" : "····") : "dark", 1029, 343, 13, on ? "#7be0a8" : "#5d6a75");
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      ctx.beginPath();
      ctx.arc(1016 + c * 13, 364 + r * 15, 4.6, 0, Math.PI * 2);
      ctx.fillStyle = on ? "#cfe8d8" : "#39424e";
      ctx.fill();
    }
  }
  label(ctx, "KEYPAD", 1029, 436, 13, on ? "#7be0a8" : "rgba(244,233,212,0.6)");
  label(ctx, "LOCK 3", 1029, 454, 13, on ? "#7be0a8" : "#ffb3bd");
  // the door itself, light spilling once open
  if (s.doorOpen) {
    const spill = ctx.createLinearGradient(1066, 0, 1214, 0);
    spill.addColorStop(0, "#ffe9b0");
    spill.addColorStop(1, "#ffb84d");
    ctx.fillStyle = spill;
    ctx.fillRect(1066, 196, 148, FLOOR_Y - 196);
    glowDot(ctx, 1140, 400, 210, "rgba(255,210,110,0.95)", 0.65);
    label(ctx, "✦ ESCAPE ✦", 1168, 300, 25, "#7a4a12", "center", 800);
    label(ctx, "walk out [E]", 1168, 336, 17, "#7a4a12");
    // swung-open door leaf, narrow enough to leave the light unobstructed
    ctx.save();
    ctx.translate(1066, 196);
    ctx.transform(0.2, 0.04, 0, 1, 0, 0);
    panel(ctx, 0, 0, 148, FLOOR_Y - 196, "#5d4028", "#2a1c10", 6);
    ctx.restore();
  } else {
    panel(ctx, 1066, 196, 148, FLOOR_Y - 196, "#4a3220", "#241708", 6);
    panel(ctx, 1084, 222, 112, 150, "#54371f", "#2a1c10", 5);
    panel(ctx, 1084, 398, 112, 168, "#54371f", "#2a1c10", 5);
    ctx.beginPath();
    ctx.arc(1092, 404, 9, 0, Math.PI * 2);
    ctx.fillStyle = "#d6b26a";
    ctx.fill();
    // three bolts, one per lock, sliding as the chain resolves
    const bolts = [s.drawerOpen, on, s.doorOpen];
    bolts.forEach((open, i) => {
      const y = 262 + i * 64;
      ctx.fillStyle = open ? "#3fae6a" : "#8a2f3e";
      rr(ctx, 1144 + (open ? 20 : 0), y, 44, 16, 5);
      ctx.fill();
      label(ctx, open ? "✓" : "✕", 1166 + (open ? 20 : 0), y + 9, 15, "#fff4dc");
    });
    lockBadge(ctx, 1140, 232, false, 3);
    label(ctx, "EXIT — 3 LOCKS", 1140, 622, 14, "rgba(244,233,212,0.85)");
  }
}

function drawClockAndPlant(ctx, time) {
  ctx.beginPath();
  ctx.arc(276, 238, 34, 0, Math.PI * 2);
  ctx.fillStyle = "#e9dfc8";
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#6b4a2a";
  ctx.stroke();
  // hands stopped at 4:17 — atmosphere, not the code
  ctx.strokeStyle = "#2a2135";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(276, 238);
  ctx.lineTo(276 + Math.cos(-0.9) * 17, 238 + Math.sin(-0.9) * 17);
  ctx.moveTo(276, 238);
  ctx.lineTo(276 + Math.cos(0.55) * 25, 238 + Math.sin(0.55) * 25);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(276, 238, 4, 0, Math.PI * 2);
  ctx.fillStyle = "#a83a4a";
  ctx.fill();
  // plant that grows toward whichever way is down
  ctx.fillStyle = "#8a4a2a";
  ctx.beginPath();
  ctx.moveTo(892, FLOOR_Y);
  ctx.lineTo(900, 556);
  ctx.lineTo(936, 556);
  ctx.lineTo(944, FLOOR_Y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#3f8a52";
  ctx.lineWidth = 5;
  for (let i = 0; i < 6; i++) {
    const sway = Math.sin(time * 0.0016 + i) * 5;
    ctx.beginPath();
    ctx.moveTo(918, 558);
    ctx.quadraticCurveTo(892 + i * 11 + sway, 516, 878 + i * 17 + sway, 486 - (i % 3) * 14);
    ctx.stroke();
  }
}

function drawDust(ctx, time) {
  ctx.fillStyle = "rgba(244,233,212,0.5)";
  for (let i = 0; i < 42; i++) {
    const x = (i * 173 + time * 0.012 * (1 + (i % 3))) % 1280;
    const y = 190 + ((i * 97 + Math.sin(time * 0.0007 + i) * 26) % 380);
    ctx.globalAlpha = 0.12 + 0.16 * Math.abs(Math.sin(time * 0.001 + i * 1.7));
    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawRoom(ctx, s, time) {
  drawWalls(ctx, s, time);
  drawWindow(ctx, time);
  drawBookshelf(ctx);
  drawPainting(ctx, s, time);
  drawClockAndPlant(ctx, time);
  drawDesk(ctx, s, time);
  drawCeilingShelf(ctx, s, time);
  drawValve(ctx, s, time);
  drawFuseBox(ctx, s, time);
  drawDoorAndKeypad(ctx, s, time);
  drawDust(ctx, time);
  // vignette for unease
  const v = ctx.createRadialGradient(640, 350, 380, 640, 350, 820);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(4,6,14,0.55)");
  ctx.fillStyle = v;
  ctx.fillRect(58, 58, 1164, 582);
}
