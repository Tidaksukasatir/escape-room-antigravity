// hud.js — top bar (title, objective, three lock pips, timer, gravity)
// and the bottom inventory tray. Both stay on screen always, so any
// screenshot shows what has been found and which locks remain.

import { panel, label, lockBadge } from "./draw-helpers.js";
import { objective, locksOpen, inventory, hintReady } from "./state.js";
import { drawKeyIcon, drawFuseIcon } from "./room.js";

export function formatTime(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const sec = total % 60;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

export function drawHud(ctx, s, now) {
  ctx.fillStyle = "rgba(8,11,22,0.96)";
  ctx.fillRect(0, 0, 1280, 58);
  ctx.fillStyle = "#d6b26a";
  ctx.fillRect(0, 58, 1280, 2);
  label(ctx, "THE UPSIDE-DOWN STUDY", 18, 22, 21, "#f4e9d4", "left", 800);
  label(ctx, "an anti-gravity escape room", 18, 44, 13, "#9db4bd", "left", 400);
  // objective, centred and always current
  panel(ctx, 318, 8, 644, 42, "rgba(20,48,60,0.95)", "rgba(214,178,106,0.65)", 10);
  label(ctx, objective(s), 640, 30, objective(s).length > 78 ? 14.5 : 16, "#ffe9b0");
  // lock pips
  const locks = locksOpen(s);
  locks.forEach((open, i) => lockBadge(ctx, 1006 + i * 62, 29, open, i + 1));
  const elapsed = (s.escaped ? s.finishedAt : now) - s.startedAt;
  label(ctx, `time ${formatTime(elapsed)}`, 1258, 20, 16, "#f4e9d4", "right", 700);
  label(ctx, s.gravity === 1 ? "↓ floor" : "↑ CEILING", 1258, 43, 15, s.gravity === 1 ? "#9db4bd" : "#ffc440", "right", 800);
}

export function drawInventory(ctx, s, now) {
  ctx.fillStyle = "rgba(8,11,22,0.97)";
  ctx.fillRect(0, 640, 1280, 80);
  ctx.fillStyle = "#d6b26a";
  ctx.fillRect(0, 640, 1280, 2);
  label(ctx, "INVENTORY", 18, 662, 15, "#d6b26a", "left", 800);
  label(ctx, "what you have found", 18, 686, 12, "#9db4bd", "left", 400);
  const items = inventory(s);
  items.forEach((item, i) => {
    const x = 150 + i * 196;
    const held = item.held;
    panel(ctx, x, 650, 182, 60, held ? "rgba(46,74,60,0.95)" : "rgba(24,30,44,0.9)", held ? "#7be0a8" : "#39424e", 10);
    ctx.save();
    if (!held) ctx.globalAlpha = 0.32;
    if (item.id === "key") drawKeyIcon(ctx, x + 34, 680, 0.95);
    else if (item.id === "fuse") drawFuseIcon(ctx, x + 34, 680, 0.85);
    else if (item.id === "code") label(ctx, held ? "4·1·7·9" : "✦?✦", x + 33, 681, held ? 15 : 18, "#ffc440", "center", 800);
    else label(ctx, "◎", x + 34, 680, 34, item.held ? "#51e08a" : "#c23b4e");
    ctx.restore();
    label(ctx, held ? item.label : "— not found —", x + 112, 672, 14.5, held ? "#f4e9d4" : "#66727d");
    label(ctx, held ? (item.used ? "✓ used" : "in hand") : "still hidden", x + 112, 694, 12.5, held ? (item.used ? "#7be0a8" : "#ffd97a") : "#4d5866", "center", 400);
  });
  // controls + hint, right side
  const ready = hintReady(s, now) && !s.escaped;
  panel(ctx, 962, 650, 300, 60, ready ? "rgba(92,64,18,0.95)" : "rgba(24,30,44,0.9)", ready ? "#ffc440" : "#39424e", 10);
  label(ctx, ready ? "HINT READY — press H" : "A/D walk · SPACE flip gravity", 1112, 668, 15, ready ? "#ffd97a" : "#cfe0ea");
  label(ctx, "E interact · click objects · H hint · M mute · R restart", 1112, 692, 12.5, "#9db4bd", "center", 400);
}

export function drawToast(ctx, s, now) {
  const text = s.hintText || (now < s.toastUntil ? s.toast : "");
  if (!text) return;
  ctx.font = "600 17px Georgia, serif";
  const w = Math.min(980, ctx.measureText(text).width + 56);
  panel(ctx, 640 - w / 2, 584, w, 44, "rgba(10,14,26,0.94)", "#d6b26a", 12);
  label(ctx, text, 640, 607, 17, s.hintText ? "#ffd97a" : "#f4e9d4");
}

export function drawPrompt(ctx, s, hotspot) {
  if (!hotspot || s.overlay || s.escaped) return;
  const [x, y, w] = hotspot.rect;
  const cx = x + w / 2;
  const cy = hotspot.surface === -1 ? y + hotspot.rect[3] + 26 : y - 24;
  const text = `[E] ${hotspot.name}`;
  ctx.font = "700 16px Georgia, serif";
  const tw = ctx.measureText(text).width + 34;
  panel(ctx, cx - tw / 2, cy - 17, tw, 34, "rgba(10,14,26,0.94)", "#ffc440", 17);
  label(ctx, text, cx, cy + 1, 16, "#ffe9b0");
  ctx.strokeStyle = "rgba(255,196,64,0.75)";
  ctx.lineWidth = 2.5;
  ctx.setLineDash([7, 6]);
  ctx.strokeRect(hotspot.rect[0], hotspot.rect[1], hotspot.rect[2], hotspot.rect[3]);
  ctx.setLineDash([]);
}
