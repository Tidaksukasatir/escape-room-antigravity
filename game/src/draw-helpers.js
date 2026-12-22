// draw-helpers.js — small canvas primitives shared by every painter.

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, fill, stroke, r = 12) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

export function label(ctx, text, x, y, size, color, align = "center", weight = 700) {
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function glowDot(ctx, x, y, r, color, alpha = 0.55) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function lockBadge(ctx, x, y, open, number) {
  // A numbered padlock medallion: red-shut or green-open, readable shrunk.
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, 17, 0, Math.PI * 2);
  ctx.fillStyle = open ? "#1d5c3a" : "#6e2230";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = open ? "#7be0a8" : "#ff9aa8";
  ctx.stroke();
  ctx.strokeStyle = "#f4e9d4";
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (open) ctx.arc(x + 3, y - 4, 6, Math.PI, Math.PI * 1.85);
  else ctx.arc(x, y - 4, 6, Math.PI, 0);
  ctx.stroke();
  rr(ctx, x - 8, y - 4, 16, 13, 3);
  ctx.fillStyle = "#f4e9d4";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y + 2, 2.6, 0, Math.PI * 2);
  ctx.fillStyle = "#2a2135";
  ctx.fill();
  label(ctx, String(number), x + 24, y + 1, 17, open ? "#7be0a8" : "#ffb3bd", "left", 800);
  ctx.restore();
}
