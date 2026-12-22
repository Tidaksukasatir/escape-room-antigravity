// state.js — the puzzle chain of The Upside-Down Study, in one place.
// Three locks chain in order: the ceiling key opens the drawer (lock 1),
// the drawer's fuse plus the ceiling valve restore power (lock 2), and the
// powered keypad takes the wallpaper code to open the door (lock 3).
// Anti-gravity is the spine: the key and the valve live on the ceiling,
// so no lock opens until the keeper learns to walk upside down.

export const CODE = "4179";
export const FLOOR_Y = 604;
export const CEILING_Y = 118;

export function createState() {
  return {
    // keeper
    x: 640,
    y: FLOOR_Y,
    gravity: 1, // 1 = floor, -1 = ceiling
    flipT: 1, // 0..1 progress of a gravity flip
    flipFromY: FLOOR_Y,
    flipToY: FLOOR_Y,
    facing: 1,
    walkPhase: 0,
    moving: false,
    targetX: null,
    flips: 0,
    // puzzle chain
    hasKey: false,
    drawerOpen: false,
    hasFuse: false,
    fuseIn: false,
    valveTurned: false,
    codeKnown: false,
    doorOpen: false,
    escaped: false,
    // overlays and feedback
    overlay: null, // null | "keypad" | "painting"
    keypadEntry: "",
    toast: "The door is dead and locked. Something glints on the ceiling shelf…",
    toastUntil: 0,
    shake: 0,
    sparkleAt: null,
    // pacing
    startedAt: performance.now(),
    finishedAt: 0,
    lastProgressAt: performance.now(),
    failedAttempts: 0,
    hintText: "",
    muted: false,
  };
}

export function powerOn(s) {
  return s.fuseIn && s.valveTurned;
}

export function locksOpen(s) {
  return [
    s.drawerOpen,
    powerOn(s),
    s.doorOpen,
  ];
}

export function objective(s) {
  if (s.escaped) return "You escaped the Upside-Down Study.";
  if (!s.hasKey) return "Lock 1 · Find a way to the brass key on the ceiling shelf. [SPACE] flips gravity.";
  if (!s.drawerOpen) return "Lock 1 · The brass key fits the desk drawer's padlock.";
  if (!s.hasFuse) return "Lock 2 · Search the open drawer.";
  if (!s.fuseIn && !s.valveTurned) return "Lock 2 · No power: the fuse box is empty and the ceiling valve is shut.";
  if (!s.fuseIn) return "Lock 2 · Steam hisses above. The fuse box still needs its fuse.";
  if (!s.valveTurned) return "Lock 2 · Fuse seated, but the ceiling valve is still shut.";
  if (!s.codeKnown) return "Lock 3 · The keypad glows. Its code hides in plain sight — study the room.";
  if (!s.doorOpen) return "Lock 3 · Enter the four gold numerals on the keypad.";
  return "The door stands open. Walk out. [E]";
}

export function nextHint(s) {
  if (!s.hasKey) return "Hint: press SPACE. Gravity is a door too — the ceiling is a floor that keeps secrets.";
  if (!s.drawerOpen) return "Hint: stand at the desk on the floor and press E with the brass key.";
  if (!s.hasFuse) return "Hint: the open drawer is not empty. Press E at the desk again.";
  if (!s.fuseIn && !s.valveTurned) return "Hint: fuse into the wall box (floor), valve wheel on the ceiling pipe (flip first). Both, then power.";
  if (!s.fuseIn) return "Hint: the fuse box beside the door takes the glass fuse. E, on the floor.";
  if (!s.valveTurned) return "Hint: flip to the ceiling and turn the red valve wheel above the window.";
  if (!s.codeKnown) return "Hint: examine the painting. Four numerals in the wallpaper border are gold; the rest are silver.";
  if (!s.doorOpen) return "Hint: the gold numerals read left to right: 4 · 1 · 7 · 9. Click the keypad by the door.";
  return "Hint: walk to the open door and press E.";
}

export function hintReady(s, now) {
  // A hint only once the room has stalled: 40 quiet seconds or 3 failures.
  return now - s.lastProgressAt > 40000 || s.failedAttempts >= 3;
}

export function markProgress(s, now) {
  s.lastProgressAt = now;
  s.failedAttempts = 0;
  s.hintText = "";
}

export function inventory(s) {
  return [
    { id: "key", label: "Brass key", held: s.hasKey, used: s.drawerOpen },
    { id: "fuse", label: "Glass fuse", held: s.hasFuse, used: s.fuseIn },
    { id: "code", label: "Gold numerals", held: s.codeKnown, used: s.doorOpen },
    { id: "valve", label: "Valve turned", held: s.valveTurned, used: powerOn(s) },
  ];
}
