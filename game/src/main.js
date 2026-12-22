// main.js — boot, input and the interaction rules of The Upside-Down
// Study. Walk with A/D or click, flip gravity with SPACE to walk the
// ceiling, and press E (or click) at a hotspot to work the three locks.

import { createState, powerOn, nextHint, hintReady, markProgress, CODE, FLOOR_Y, CEILING_Y } from "./state.js";
import { drawRoom, HOTSPOTS } from "./room.js";
import { drawKeeper } from "./character.js";
import { drawHud, drawInventory, drawToast, drawPrompt } from "./hud.js";
import { drawKeypad, drawPaintingCloseup, drawWin, drawIntroCard, KEYPAD_KEYS } from "./overlays.js";
import { sfx, ensureAudio } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const status = document.getElementById("status");
let s = createState();
const keys = new Set();
let lastStepAt = 0;

function toast(text, ms = 4200) {
  s.toast = text;
  s.toastUntil = performance.now() + ms;
  status.textContent = text;
}

function progress(text, sound) {
  markProgress(s, performance.now());
  toast(text, 5200);
  if (sound) sfx(sound, s.muted);
}

function fail(text) {
  s.failedAttempts++;
  s.shake = 1;
  toast(text);
  sfx("deny", s.muted);
}

export function flipGravity() {
  if (s.flipT < 1 || s.overlay || s.escaped) return;
  s.gravity *= -1;
  s.flips++;
  s.flipFromY = s.y;
  s.flipToY = s.gravity === 1 ? FLOOR_Y : CEILING_Y;
  s.flipT = 0;
  s.targetX = null;
  sfx("flip", s.muted);
  toast(s.gravity === -1 ? "Gravity flips — the ceiling is your floor now. Mind the jars." : "Gravity flips back. The floor remembers you.", 3000);
}

function nearestHotspot() {
  if (s.flipT < 1) return null;
  let best = null;
  let bestDist = 118;
  for (const h of HOTSPOTS) {
    if (h.surface !== s.gravity) continue;
    const d = Math.abs(h.x - s.x);
    if (d < bestDist) { best = h; bestDist = d; }
  }
  return best;
}

function interact(h) {
  if (!h || s.escaped) return;
  ensureAudio();
  if (h.id === "shelf") {
    if (!s.hasKey) {
      s.hasKey = true;
      progress("✦ Brass key taken from the ceiling shelf. It fits a padlock below…", "pickup");
    } else toast("Jars of pickled moonlight. The shelf has given what it had.");
  } else if (h.id === "valve") {
    if (!s.valveTurned) {
      s.valveTurned = true;
      if (powerOn(s)) progress("The valve wheel turns, steam sighs — and the keypad wakes. POWER ON!", "power");
      else progress("The red valve wheel turns. Steam hisses in the pipe — but still no power.", "valve");
    } else toast("The valve is open; the pipe hums a low, contented note.");
  } else if (h.id === "books") {
    toast("“On Falling Upward”, “Ceilings I Have Known”, a cookbook bound upside down…");
    sfx("clunk", s.muted);
  } else if (h.id === "desk") {
    if (!s.drawerOpen) {
      if (s.hasKey) {
        s.drawerOpen = true;
        progress("🔓 Lock 1 open! The brass key turns; the drawer slides out.", "unlock");
      } else fail("Padlocked. The keyhole is brass, and something brass glints on the ceiling.");
    } else if (!s.hasFuse) {
      s.hasFuse = true;
      progress("✦ A glass fuse, warm as a held breath. The fuse box by the door is empty…", "pickup");
    } else toast("Papers, a dried inkwell, and a note: “the ceiling keeps what the floor forgets.”");
  } else if (h.id === "painting") {
    s.overlay = "painting";
    if (!s.codeKnown) {
      s.codeKnown = true;
      markProgress(s, performance.now());
      sfx("pickup", s.muted);
    }
  } else if (h.id === "fusebox") {
    if (!s.fuseIn) {
      if (s.hasFuse) {
        s.fuseIn = true;
        if (powerOn(s)) progress("The fuse seats with a click — and the keypad wakes. POWER ON!", "power");
        else progress("Fuse seated. A hopeful hum… then nothing. The ceiling valve is still shut.", "clunk");
      } else fail("An empty fuse slot, shaped exactly like a glass fuse you do not have. Yet.");
    } else toast(powerOn(s) ? "Power hums through the wall. The keypad glows green." : "Fuse in, valve shut. Half a circuit is no circuit.");
  } else if (h.id === "keypad") {
    if (!powerOn(s)) fail("The keypad is dark. No power reaches the door — fuse and valve, both.");
    else if (s.doorOpen) toast("The keypad rests, its work done. The door stands open.");
    else { s.overlay = "keypad"; s.keypadEntry = ""; sfx("beep", s.muted); }
  } else if (h.id === "door") {
    if (s.doorOpen) {
      s.escaped = true;
      s.finishedAt = performance.now();
      sfx("win", s.muted);
      status.textContent = "You escaped the Upside-Down Study.";
    } else {
      const missing = !s.drawerOpen ? "the drawer padlock" : !powerOn(s) ? "the dead power" : "the keypad code";
      fail(`Three bolts hold the door. The first thing between you and out: ${missing}.`);
    }
  }
}

function keypadPress(value) {
  sfx("beep", s.muted);
  if (value === "C") { s.keypadEntry = ""; return; }
  if (value === "↵") { submitCode(); return; }
  if (s.keypadEntry.length < 4) s.keypadEntry += value;
  if (s.keypadEntry.length === 4) submitCode();
}

function submitCode() {
  if (s.keypadEntry === CODE) {
    s.doorOpen = true;
    s.overlay = null;
    progress("🔓 Lock 3 open! Bolts slide, hinges sigh — daylight. Walk out.", "door");
  } else {
    s.keypadEntry = "";
    fail("The keypad buzzes red. Four gold numerals, left to right — no guessing.");
  }
}

function restart() {
  const muted = s.muted;
  s = createState();
  s.muted = muted;
  toast("The study resets. The key glints on the ceiling shelf…");
}

// ---- input ----
window.addEventListener("keydown", (e) => {
  ensureAudio();
  const k = e.key.toLowerCase();
  if ([" ", "arrowleft", "arrowright", "arrowup", "arrowdown"].includes(k)) e.preventDefault();
  if (s.overlay === "keypad") {
    if (/^[0-9]$/.test(k)) keypadPress(k);
    else if (k === "backspace") s.keypadEntry = s.keypadEntry.slice(0, -1);
    else if (k === "enter") submitCode();
    else if (k === "escape") s.overlay = null;
    return;
  }
  if (s.overlay === "painting") {
    if (k === "escape" || k === "e" || k === "enter") s.overlay = null;
    return;
  }
  keys.add(k);
  if (k === " " || k === "w" || k === "arrowup") flipGravity();
  else if (k === "e" || k === "enter") interact(nearestHotspot());
  else if (k === "h") {
    if (hintReady(s, performance.now())) { s.hintText = nextHint(s); sfx("beep", s.muted); }
    else toast("The room is not stalled yet. A hint comes after 40 quiet seconds — or 3 failures.");
  } else if (k === "m") { s.muted = !s.muted; toast(s.muted ? "Sound off." : "Sound on."); }
  else if (k === "r") restart();
});
window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));

function canvasPoint(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * 1280,
    y: ((e.clientY - rect.top) / rect.height) * 720,
  };
}

canvas.addEventListener("pointerdown", (e) => {
  ensureAudio();
  const p = canvasPoint(e);
  if (s.escaped) { restart(); return; }
  if (s.overlay === "painting") { s.overlay = null; return; }
  if (s.overlay === "keypad") {
    const key = KEYPAD_KEYS.find((k) => p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h);
    if (key) keypadPress(key.value);
    else if (p.x < 508 || p.x > 772 || p.y < 150) s.overlay = null;
    return;
  }
  const hit = HOTSPOTS.find((h) => p.x >= h.rect[0] && p.x <= h.rect[0] + h.rect[2] && p.y >= h.rect[1] && p.y <= h.rect[1] + h.rect[3]);
  if (hit) {
    if (hit.surface !== s.gravity) {
      toast(hit.surface === -1 ? `The ${hit.name.toLowerCase()} is on the ceiling. SPACE flips gravity.` : `The ${hit.name.toLowerCase()} is on the floor. SPACE flips gravity back.`);
      sfx("deny", s.muted);
    } else if (Math.abs(hit.x - s.x) <= 118) interact(hit);
    else { s.targetX = hit.x; s.pendingHotspot = hit; }
    return;
  }
  if (p.y > 640) return; // inventory tray is display only
  s.targetX = Math.max(56, Math.min(1224, p.x));
  s.pendingHotspot = null;
});

// ---- update ----
function update(dt, now) {
  if (s.flipT < 1) {
    s.flipT = Math.min(1, s.flipT + dt / 620);
    const t = s.flipT;
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    s.y = s.flipFromY + (s.flipToY - s.flipFromY) * eased;
    if (s.flipT >= 1) { s.y = s.flipToY; s.shake = Math.max(s.shake, 0.5); sfx("land", s.muted); }
  }
  let dir = 0;
  if (!s.overlay && !s.escaped && s.flipT >= 1) {
    if (keys.has("a") || keys.has("arrowleft")) dir -= 1;
    if (keys.has("d") || keys.has("arrowright")) dir += 1;
    if (dir !== 0) { s.targetX = null; s.pendingHotspot = null; }
    else if (s.targetX !== null && s.targetX !== undefined) {
      const dx = s.targetX - s.x;
      if (Math.abs(dx) < 6) {
        s.x = s.targetX;
        s.targetX = null;
        if (s.pendingHotspot) { const h = s.pendingHotspot; s.pendingHotspot = null; interact(h); }
      } else dir = Math.sign(dx);
    }
  }
  s.moving = dir !== 0;
  if (s.moving) {
    s.facing = dir;
    s.x = Math.max(56, Math.min(1224, s.x + dir * 0.34 * dt));
    s.walkPhase += dt * 0.016;
    if (now - lastStepAt > 260) { lastStepAt = now; sfx("step", s.muted); }
  }
  if (s.shake > 0) s.shake = Math.max(0, s.shake - dt / 320);
}

function draw(now) {
  ctx.save();
  if (s.shake > 0) ctx.translate((Math.random() - 0.5) * 7 * s.shake, (Math.random() - 0.5) * 5 * s.shake);
  drawRoom(ctx, s, now);
  drawKeeper(ctx, s, now);
  ctx.restore();
  drawPrompt(ctx, s, nearestHotspot());
  drawIntroCard(ctx, s, now);
  if (s.overlay === "keypad") drawKeypad(ctx, s);
  if (s.overlay === "painting") drawPaintingCloseup(ctx, s);
  if (s.escaped) drawWin(ctx, s);
  drawToast(ctx, s, now);
  drawHud(ctx, s, now);
  drawInventory(ctx, s, now);
}

let last = performance.now();
function frame(now) {
  update(Math.min(50, now - last), now);
  last = now;
  draw(now);
  requestAnimationFrame(frame);
}

// ---- screenshot presets: real states of the same game, for the dossier ----
function applyShotPreset(name) {
  const now = performance.now();
  s.startedAt = now - 75400; // 1:15 on the clock
  s.lastProgressAt = now;
  if (name === "cover") {
    Object.assign(s, { hasKey: true, drawerOpen: true, hasFuse: true, fuseIn: true, valveTurned: true, codeKnown: true, x: 752, facing: 1, flips: 3 });
    toast("Power on, code read — only the keypad stands between you and daylight.", 60000);
  } else if (name === "ceiling") {
    // mid-ceiling, clear of the shelf: the upside-down keeper reads at a glance,
    // brass key glinting to the left, red valve wheel to the right
    Object.assign(s, { gravity: -1, y: CEILING_Y, flipFromY: CEILING_Y, flipToY: CEILING_Y, x: 612, facing: -1, flips: 1 });
    toast("Gravity flipped: walk the ceiling to the brass key.", 60000);
  } else if (name === "keypad") {
    Object.assign(s, { hasKey: true, drawerOpen: true, hasFuse: true, fuseIn: true, valveTurned: true, codeKnown: true, x: 985, facing: 1, flips: 4, overlay: "keypad", keypadEntry: "41" });
  } else if (name === "escape") {
    Object.assign(s, { hasKey: true, drawerOpen: true, hasFuse: true, fuseIn: true, valveTurned: true, codeKnown: true, doorOpen: true, escaped: true, x: 1128, facing: 1, flips: 5 });
    s.finishedAt = now;
  }
}

const shot = new URLSearchParams(location.search).get("shot");
if (shot) applyShotPreset(shot);
requestAnimationFrame(frame);
window.__shotReady = true;
window.__gameState = () => s;
