// Canvas 3D projection + dawn canyon: red-rock walls, river, mesas, town, runway.
export function projectWorldPoint(state, wx, wz, walt) {
  const f = state.flight;
  const rad = (f.headingDeg * Math.PI) / 180;
  const dx = wx - f.x, dz = wz - f.z;
  const right = dx * Math.cos(rad) - dz * Math.sin(rad);
  const forward = dx * Math.sin(rad) + dz * Math.cos(rad);
  if (forward < 12) return null;
  const horizon = 318 + f.pitch * 190;
  const scale = 760 / forward;
  return { x: 640 + right * scale, y: horizon - (walt - f.alt) * scale, scale, forward };
}
function poly(ctx, pts, fill) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
export function drawDawnSkyAndCanyon(ctx, state) {
  const f = state.flight;
  const horizon = 318 + f.pitch * 190;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon + 80);
  sky.addColorStop(0, "#1e9be0"); sky.addColorStop(0.45, "#6fd3f2");
  sky.addColorStop(0.8, "#ffd98a"); sky.addColorStop(1, "#ffb35c");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
  // Sun with glow, offset by heading so turning moves the world.
  const sunX = 980 - ((f.headingDeg % 360) / 360) * 500;
  const glow = ctx.createRadialGradient(sunX, 128, 8, sunX, 128, 190);
  glow.addColorStop(0, "rgba(255,252,210,0.95)"); glow.addColorStop(0.25, "rgba(255,214,110,0.75)");
  glow.addColorStop(1, "rgba(255,180,80,0)");
  ctx.fillStyle = glow; ctx.fillRect(sunX - 200, -60, 400, 400);
  ctx.fillStyle = "#fff7cf"; ctx.beginPath(); ctx.arc(sunX, 128, 44, 0, 7); ctx.fill();
  // Clouds
  ctx.fillStyle = "rgba(255,255,255,0.88)";
  for (let i = 0; i < 9; i++) {
    const cx = ((i * 271 - f.z * 0.12 - f.headingDeg * 2.2) % 1500 + 1500) % 1500 - 110;
    const cy = 52 + (i % 4) * 38;
    ctx.beginPath(); ctx.ellipse(cx, cy, 86, 21, 0, 0, 7); ctx.ellipse(cx + 52, cy + 8, 62, 17, 0, 0, 7); ctx.fill();
  }
  // Distant mesas (flat-top silhouettes, parallax with heading)
  const mesaCols = ["#c65a35", "#b44a2e", "#d06a3a", "#a8432a"];
  for (let i = 0; i < 7; i++) {
    const mx = ((i * 330 - f.headingDeg * 4.5) % 1750 + 1750) % 1750 - 260;
    const mw = 300 + (i % 3) * 90, mh = 96 + (i % 4) * 30;
    poly(ctx, [[mx, horizon + 6], [mx + 46, horizon - mh], [mx + mw - 46, horizon - mh], [mx + mw, horizon + 6]], mesaCols[i % 4]);
    ctx.fillStyle = "rgba(255,205,140,0.55)"; ctx.fillRect(mx + 46, horizon - mh, mw - 92, 9);
  }
  // Desert floor
  const gnd = ctx.createLinearGradient(0, horizon, 0, 720);
  gnd.addColorStop(0, "#e8a65c"); gnd.addColorStop(0.5, "#d97f3e"); gnd.addColorStop(1, "#a8542a");
  ctx.fillStyle = gnd; ctx.fillRect(0, horizon, 1280, 720 - horizon);
  // Canyon walls left/right rushing past (strata bands)
  const wallShift = (f.z * 0.6) % 130;
  for (const side of [-1, 1]) {
    const baseX = side < 0 ? 0 : 1280;
    const tipX = side < 0 ? 255 : 1025;
    poly(ctx, [[baseX, 150], [tipX, horizon + 26], [tipX - side * 60, 560], [baseX, 720]], side < 0 ? "#9e3d24" : "#8f3520");
    for (let b = 0; b < 6; b++) {
      const y = 205 + b * 74 + (wallShift % 74) * 0.4;
      ctx.strokeStyle = b % 2 ? "rgba(255,190,120,0.5)" : "rgba(90,30,16,0.45)";
      ctx.lineWidth = 9; ctx.beginPath();
      ctx.moveTo(baseX, y); ctx.lineTo(tipX - side * 30, horizon + 40 + b * 44); ctx.stroke();
    }
    // Rock spires on the rim
    for (let sIdx = 0; sIdx < 4; sIdx++) {
      const sx = baseX + side * -(40 + sIdx * 78);
      poly(ctx, [[sx, 250 - sIdx * 12], [sx + side * 26, 128 - sIdx * 16], [sx + side * 58, 252 - sIdx * 12]], "#b44a2e");
    }
  }
  // Winding river catching dawn light
  ctx.beginPath();
  for (let i = 0; i <= 10; i++) {
    const t = i / 10, y = horizon + 14 + t * t * 360;
    const x = 640 + Math.sin(t * 5.2 + f.z * 0.004) * (30 + t * 210) - f.roll * 60 * t;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = "#35c8e8"; ctx.lineWidth = 7; ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 2.5; ctx.stroke();
  // Ground speed stripes
  ctx.fillStyle = "rgba(120,52,22,0.35)";
  for (let i = 0; i < 8; i++) {
    const t = ((i / 8 + (f.z % 260) / 260 / 8) % 1);
    const y = horizon + 20 + t * t * 380;
    ctx.fillRect(300 - t * 260, y, 680 + t * 520, 3 + t * 9);
  }
  drawDesertTownAndRunway(ctx, state, horizon);
}
function drawDesertTownAndRunway(ctx, state, horizon) {
  // Desert town: white adobe boxes with red roofs near the strip.
  for (let i = 0; i < 10; i++) {
    const p = projectWorldPoint(state, -420 + (i % 5) * 95, 900 + Math.floor(i / 5) * 260, 0);
    if (!p || p.scale > 2.4) continue;
    const w = Math.max(7, 62 * p.scale), h = Math.max(6, 44 * p.scale);
    ctx.fillStyle = "#fff3dc"; ctx.fillRect(p.x - w / 2, p.y - h, w, h);
    ctx.fillStyle = "#c0392b"; ctx.beginPath();
    ctx.moveTo(p.x - w / 2 - 3, p.y - h); ctx.lineTo(p.x, p.y - h - h * 0.5); ctx.lineTo(p.x + w / 2 + 3, p.y - h); ctx.fill();
    ctx.fillStyle = "#2b6cb0"; ctx.fillRect(p.x - w * 0.14, p.y - h * 0.62, w * 0.28, h * 0.62);
  }
  // Runway strip with threshold markings + edge lights.
  const corners = [[-72, 260], [72, 260], [72, 1500], [-72, 1500]].map(([x, z]) => projectWorldPoint(state, x, z, 0));
  if (corners.every(Boolean)) {
    poly(ctx, corners.map((p) => [p.x, p.y]), "#2b3342");
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(corners[0].x, corners[0].y); ctx.lineTo(corners[3].x, corners[3].y); ctx.moveTo(corners[1].x, corners[1].y); ctx.lineTo(corners[2].x, corners[2].y); ctx.stroke();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; ctx.setLineDash([16, 14]);
    const a = projectWorldPoint(state, 0, 300, 0), b = projectWorldPoint(state, 0, 1460, 0);
    if (a && b) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    ctx.setLineDash([]);
    for (let i = 0; i < 6; i++) { // threshold bars
      const p = projectWorldPoint(state, -42 + i * 17, 300, 0);
      if (p) { ctx.fillStyle = "#fff"; ctx.fillRect(p.x - 3, p.y - 12 * p.scale, 6, 22 * p.scale); }
    }
    for (let i = 0; i < 9; i++) { // edge lights
      for (const sx of [-62, 62]) {
        const p = projectWorldPoint(state, sx, 300 + i * 145, 4);
        if (p) { ctx.fillStyle = "#ffe94d"; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(2, 6 * p.scale), 0, 7); ctx.fill(); }
      }
    }
    const label = projectWorldPoint(state, 0, 1150, 0);
    if (label && label.scale < 1.6) {
      ctx.fillStyle = "#fff"; ctx.font = `900 ${Math.max(11, 44 * label.scale)}px Arial`;
      ctx.textAlign = "center"; ctx.fillText("RWY 36", label.x, label.y);
    }
  }
  void horizon;
}
