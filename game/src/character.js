// character.js — the keeper: a small hooded figure with a lantern,
// drawn upright on the floor and upside down on the ceiling, rotating
// through the flip so anti-gravity reads in a single screenshot.

import { glowDot } from "./draw-helpers.js";

export function drawKeeper(ctx, s, time) {
  const flipping = s.flipT < 1;
  const angle = flipping
    ? (s.gravity === -1 ? Math.PI * easeInOut(s.flipT) : Math.PI * (1 - easeInOut(s.flipT)))
    : (s.gravity === -1 ? Math.PI : 0);
  const bob = s.moving && !flipping ? Math.abs(Math.sin(s.walkPhase)) * 4 : Math.sin(time * 0.003) * 1.6;
  const x = s.x;
  const feetY = s.y;

  // soft shadow on whichever surface gravity calls down
  ctx.save();
  ctx.globalAlpha = flipping ? 0.18 : 0.34;
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.ellipse(x, feetY + (s.gravity === 1 ? 4 : -4), 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  glowDot(ctx, x + s.facing * 34, feetY - 52 * s.gravity, 92, "rgba(255,196,90,0.9)", 0.42);

  ctx.save();
  ctx.translate(x, feetY);
  ctx.rotate(angle);
  ctx.translate(0, -bob);
  ctx.scale(s.facing, 1);

  const stride = s.moving && !flipping ? Math.sin(s.walkPhase) * 13 : 0;
  // legs and boots
  ctx.strokeStyle = "#26324a";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-6, -38);
  ctx.lineTo(-6 + stride, -8);
  ctx.moveTo(8, -38);
  ctx.lineTo(8 - stride, -8);
  ctx.stroke();
  ctx.fillStyle = "#171d2b";
  ctx.beginPath();
  ctx.ellipse(-4 + stride, -5, 11, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(10 - stride, -5, 11, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // coat: teal with a gold hem, flaring as it falls upward
  const flare = flipping ? 10 * Math.sin(s.flipT * Math.PI) : 0;
  ctx.beginPath();
  ctx.moveTo(-17 - flare, -34);
  ctx.quadraticCurveTo(-20, -78, -8, -88);
  ctx.lineTo(14, -88);
  ctx.quadraticCurveTo(22, -70, 19 + flare, -34);
  ctx.quadraticCurveTo(0, -26, -17 - flare, -34);
  ctx.closePath();
  const coat = ctx.createLinearGradient(0, -92, 0, -28);
  coat.addColorStop(0, "#2e7d8c");
  coat.addColorStop(1, "#17424e");
  ctx.fillStyle = coat;
  ctx.fill();
  ctx.strokeStyle = "#d6b26a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-17 - flare, -36);
  ctx.quadraticCurveTo(0, -28, 19 + flare, -36);
  ctx.stroke();
  // scarf, streaming against gravity
  ctx.strokeStyle = "#c23b4e";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-4, -84);
  ctx.quadraticCurveTo(-26, -78 + Math.sin(time * 0.008) * 4, -34, -62 + flare);
  ctx.stroke();
  // head and hood
  ctx.beginPath();
  ctx.arc(3, -98, 17, 0, Math.PI * 2);
  ctx.fillStyle = "#f0c8a0";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1, -102, 20, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(24, -92, 16, -84);
  ctx.quadraticCurveTo(2, -92, -14, -84);
  ctx.quadraticCurveTo(-20, -94, -18, -104);
  ctx.closePath();
  ctx.fillStyle = "#1d5a68";
  ctx.fill();
  ctx.strokeStyle = "#d6b26a";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // eyes look toward travel; a determined brow
  ctx.fillStyle = "#221a2e";
  ctx.beginPath();
  ctx.arc(9, -97, 2.6, 0, Math.PI * 2);
  ctx.arc(17, -97, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#221a2e";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(5, -104);
  ctx.lineTo(12, -102);
  ctx.stroke();
  // arm holding the lantern out front
  ctx.strokeStyle = "#1d5a68";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(12, -76);
  ctx.quadraticCurveTo(28, -68, 34, -56);
  ctx.stroke();
  ctx.strokeStyle = "#8a643c";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(34, -56);
  ctx.lineTo(34, -48);
  ctx.stroke();
  ctx.fillStyle = "#2a2135";
  ctx.fillRect(25, -48, 18, 24);
  ctx.fillStyle = "#ffd97a";
  ctx.fillRect(29, -44, 10, 16);
  glowDot(ctx, 34, -36, 30, "rgba(255,210,110,0.95)", 0.8);
  ctx.restore();

  // gravity arrow beside the keeper: the mechanic, labelled
  const ay = feetY - 132 * s.gravity;
  ctx.save();
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = s.gravity === 1 ? "#8fa5ad" : "#ffc440";
  ctx.beginPath();
  const dir = s.gravity;
  ctx.moveTo(x - 52, ay - 12 * dir);
  ctx.lineTo(x - 40, ay - 12 * dir);
  ctx.lineTo(x - 40, ay + 4 * dir);
  ctx.lineTo(x - 32, ay + 4 * dir);
  ctx.lineTo(x - 46, ay + 20 * dir);
  ctx.lineTo(x - 60, ay + 4 * dir);
  ctx.lineTo(x - 52, ay + 4 * dir);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}
