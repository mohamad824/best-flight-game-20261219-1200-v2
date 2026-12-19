// Radar minimap: targets, raiders, boss and the strip around the pilot.
export function drawRadarMinimap(ctx, state) {
  const cx = 1136, cy = 442, r = 76;
  ctx.fillStyle = "rgba(6,26,24,0.85)"; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  ctx.strokeStyle = "#2ee6a8"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  ctx.strokeStyle = "rgba(46,230,168,0.4)"; ctx.lineWidth = 2;
  for (const rr of [r * 0.66, r * 0.33]) { ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 7); ctx.stroke(); }
  const sweep = state.time * 1.8;
  ctx.strokeStyle = "rgba(120,255,200,0.8)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(sweep) * r, cy - Math.cos(sweep) * r); ctx.stroke();
  const plot = (wx, wz, color, size) => {
    const dx = (wx - state.flight.x) / 42, dz = (wz - state.flight.z) / 42;
    const rad = (state.flight.headingDeg * Math.PI) / 180;
    const rx = dx * Math.cos(rad) - dz * Math.sin(rad);
    const rz = dx * Math.sin(rad) + dz * Math.cos(rad);
    if (Math.hypot(rx, rz) > r - 6) return;
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(cx + rx, cy - rz, size, 0, 7); ctx.fill();
  };
  for (const t of state.targets) if (!t.done) plot(t.x, t.z, t.kind === "gate" ? "#00ffcc" : "#ff3860", 6);
  for (const ra of state.raiders) if (ra.alive) plot(ra.x, ra.z, "#ff2222", 6);
  if (state.boss.alive) plot(state.boss.x, state.boss.z, "#ff00aa", 10);
  plot(0, 800, "#ffffff", 5); // home strip
  ctx.fillStyle = "#ffe94d"; // own plane
  ctx.beginPath(); ctx.moveTo(cx, cy - 13); ctx.lineTo(cx + 9, cy + 10); ctx.lineTo(cx, cy + 4); ctx.lineTo(cx - 9, cy + 10); ctx.fill();
  ctx.font = "900 17px Arial"; ctx.textAlign = "center"; ctx.fillStyle = "#2ee6a8";
  ctx.fillText("RADAR", cx, cy + r + 22);
}
