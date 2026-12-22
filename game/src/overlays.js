// overlays.js — the keypad dial, the painting close-up that reveals
// the clue, and the escape card. Each dims the room but never hides
// it: the single frame stays readable behind every panel.

import { panel, label, glowDot } from "./draw-helpers.js";
import { formatTime } from "./hud.js";

export const KEYPAD_KEYS = [];
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 3; c++) {
    const value = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "↵"][r * 3 + c];
    KEYPAD_KEYS.push({ value, x: 548 + c * 76, y: 348 + r * 66, w: 64, h: 54 });
  }
}

function dim(ctx) {
  ctx.fillStyle = "rgba(4,6,14,0.62)";
  ctx.fillRect(0, 58, 1280, 582);
}

export function drawKeypad(ctx, s) {
  dim(ctx);
  panel(ctx, 508, 150, 264, 478, "#101826", "#51e08a", 18);
  glowDot(ctx, 640, 220, 130, "rgba(81,224,138,0.8)", 0.4);
  label(ctx, "DOOR KEYPAD", 640, 188, 24, "#f4e9d4", "center", 800);
  label(ctx, "lock 3 · four gold numerals", 640, 216, 15, "#9db4bd", "center", 400);
  panel(ctx, 548, 238, 184, 64, "#0d2417", "#2e7d4f", 10);
  const shown = s.keypadEntry.padEnd(4, "·").split("").join(" ");
  label(ctx, shown, 640, 271, 36, "#7be0a8", "center", 800);
  label(ctx, s.codeKnown ? "you read: 4 · 1 · 7 · 9" : "the code hides in plain sight…", 640, 326, 15, s.codeKnown ? "#ffd97a" : "#ffb3bd", "center", 400);
  for (const key of KEYPAD_KEYS) {
    const action = key.value === "C" || key.value === "↵";
    panel(ctx, key.x, key.y, key.w, key.h, action ? "#2c3542" : "#1d2a3a", action ? "#7d8b96" : "#51e08a", 12);
    label(ctx, key.value, key.x + key.w / 2, key.y + key.h / 2 + 1, 25, action ? "#cfe0ea" : "#f4e9d4", "center", 800);
  }
  label(ctx, "click digits or type · Esc closes", 640, 612, 14, "#9db4bd", "center", 400);
}

export function drawPaintingCloseup(ctx, s) {
  dim(ctx);
  panel(ctx, 300, 132, 680, 452, "#101826", "#c08a2d", 18);
  label(ctx, "THE PAINTING, CLOSE", 640, 172, 25, "#f4e9d4", "center", 800);
  label(ctx, "“The house that is its own roof.” — and above it, the wallpaper border:", 640, 204, 16, "#cfe0ea", "center", 400);
  // the border, enlarged: silver numerals, four of them gold
  panel(ctx, 344, 232, 592, 96, "#0a1a24", "#d6b26a", 12);
  const border = ["8", "4", "2", "1", "6", "7", "3", "9", "5", "0"];
  const gold = new Set(["4", "1", "7", "9"]);
  border.forEach((digit, i) => {
    const x = 392 + i * 55;
    const isGold = gold.has(digit);
    if (isGold) glowDot(ctx, x, 280, 36, "rgba(255,196,64,0.95)", 0.75);
    label(ctx, digit, x, 281, isGold ? 44 : 34, isGold ? "#ffc440" : "#8fa5ad", "center", 800);
    if (isGold) label(ctx, "✦", x + 22, 252, 17, "#ffd97a");
  });
  label(ctx, "Four numerals are gold. The rest are silver.", 640, 368, 19, "#ffe9b0");
  label(ctx, "Read the gold ones left to right:", 640, 404, 17, "#cfe0ea", "center", 400);
  label(ctx, "4  ·  1  ·  7  ·  9", 640, 452, 46, "#ffc440", "center", 800);
  label(ctx, "✦ code added to your inventory ✦", 640, 500, 16, "#7be0a8");
  label(ctx, "click anywhere or press Esc to step back", 640, 548, 14, "#9db4bd", "center", 400);
}

export function drawWin(ctx, s) {
  // a card low in the frame; the open, light-filled door stays visible
  panel(ctx, 340, 392, 600, 196, "rgba(10,16,28,0.95)", "#ffc440", 18);
  glowDot(ctx, 640, 452, 170, "rgba(255,210,110,0.9)", 0.45);
  label(ctx, "✦ YOU ESCAPED ✦", 640, 438, 40, "#ffe9b0", "center", 800);
  label(ctx, "Three locks chained, one ceiling walked, one room outwitted.", 640, 478, 17, "#cfe0ea", "center", 400);
  const time = formatTime(s.finishedAt - s.startedAt);
  label(ctx, `time ${time}   ·   gravity flips ${s.flips}   ·   locks 3/3`, 640, 514, 19, "#7be0a8", "center", 700);
  label(ctx, "press R or click to play again", 640, 552, 15, "#9db4bd", "center", 400);
}

export function drawIntroCard(ctx, s, now) {
  // only in the first seconds: names the mechanic, then gets out of the way
  if (now - s.startedAt > 9000 || s.flips > 0 || s.overlay) return;
  panel(ctx, 36, 452, 330, 132, "rgba(10,14,26,0.92)", "#d6b26a", 14);
  label(ctx, "You wake in a locked study.", 56, 482, 18, "#f4e9d4", "left", 700);
  label(ctx, "The key is on the ceiling.", 56, 510, 17, "#ffd97a", "left", 700);
  label(ctx, "SPACE flips gravity — walk the ceiling,", 56, 538, 15, "#cfe0ea", "left", 400);
  label(ctx, "chain 3 locks, and escape.", 56, 560, 15, "#cfe0ea", "left", 400);
}
