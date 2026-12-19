// Floating score/damage popups and the objective direction arrow.
export function drawScoreDamagePopups(ctx, state) {
  ctx.textAlign = "center";
  for (const p of state.combo.popups) {
    ctx.font = p.big ? "900 42px Arial" : "900 30px Arial";
    ctx.lineWidth = 8; ctx.strokeStyle = "rgba(16,8,36,0.9)";
    ctx.globalAlpha = Math.min(1, p.life);
    ctx.strokeText(p.text, p.x, p.y);
    ctx.fillStyle = p.color; ctx.fillText(p.text, p.x, p.y);
    ctx.globalAlpha = 1;
  }
}
export function drawObjectiveArrow(ctx, state, bearingDeg, distanceM) {
  let rel = ((bearingDeg - state.flight.headingDeg + 540) % 360) - 180;
  const a = (rel * Math.PI) / 180;
  const cx = 640 + Math.sin(a) * 165, cy = 360 - Math.cos(a) * 108;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
  ctx.fillStyle = "#ffe94d"; ctx.strokeStyle = "#7a4a00"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(19, 16); ctx.lineTo(0, 5); ctx.lineTo(-19, 16);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.font = "900 24px Arial"; ctx.textAlign = "center";
  ctx.lineWidth = 6; ctx.strokeStyle = "rgba(16,8,36,0.9)";
  const label = Math.round(distanceM) + "m";
  ctx.strokeText(label, cx + 92, cy + 10); ctx.fillStyle = "#ffffff"; ctx.fillText(label, cx + 92, cy + 10);
}
