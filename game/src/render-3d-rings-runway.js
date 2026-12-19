// Glowing gates, rescue beacons, raider planes, balloon and the boss airship.
import { projectWorldPoint } from "./render-3d-canyon-terrain.js";
export function drawTargetsRingsAndBeacons(ctx, state) {
  for (const t of state.targets) {
    if (t.done) continue;
    const p = projectWorldPoint(state, t.x, t.z, t.alt);
    if (!p || p.forward > 4200) continue;
    const r = Math.max(14, t.radius * p.scale * 0.9);
    if (t.kind === "gate") {
      ctx.strokeStyle = "#00ffcc"; ctx.lineWidth = Math.max(4, 11 * p.scale);
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.stroke();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.82, 0, 7); ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + state.time * 1.4;
        ctx.fillStyle = "#ffe94d";
        ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, Math.max(2.5, 6 * p.scale), 0, 7); ctx.fill();
      }
    } else {
      const col = t.kind === "rescue" ? "#ff3860" : "#ffffff";
      ctx.fillStyle = t.kind === "rescue" ? "rgba(255,56,96,0.3)" : "rgba(255,255,255,0.3)";
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.stroke();
      // Light pillar so the objective reads at a glance
      const grad = ctx.createLinearGradient(0, p.y - 260 * p.scale, 0, p.y);
      grad.addColorStop(0, "rgba(255,233,77,0)"); grad.addColorStop(1, "rgba(255,233,77,0.85)");
      ctx.fillStyle = grad; ctx.fillRect(p.x - 5, p.y - 260 * p.scale, 10, 260 * p.scale);
      ctx.fillStyle = "#ff2038";
      const cs = Math.max(9, 30 * p.scale);
      ctx.fillRect(p.x - cs / 3, p.y - cs, cs * 0.66, cs * 2);
      ctx.fillRect(p.x - cs, p.y - cs / 3, cs * 2, cs * 0.66);
    }
    if (p.forward < 1700) {
      ctx.font = "900 21px Arial"; ctx.textAlign = "center";
      ctx.lineWidth = 5; ctx.strokeStyle = "rgba(20,10,40,0.85)";
      ctx.strokeText(t.label, p.x, p.y - r - 12);
      ctx.fillStyle = "#ffffff"; ctx.fillText(t.label, p.x, p.y - r - 12);
    }
  }
}
export function drawRaiderPlane(ctx, x, y, s, name, hpFrac) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = "#e8323e"; // fuselage
  ctx.beginPath(); ctx.ellipse(0, 0, 46, 13, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#8f1620"; // wings
  ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(-52, 34); ctx.lineTo(-30, 38); ctx.lineTo(16, 8); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(-52, -34); ctx.lineTo(-30, -38); ctx.lineTo(16, -8); ctx.fill();
  ctx.fillStyle = "#ffd23e"; ctx.beginPath(); ctx.ellipse(16, -5, 17, 9, -0.2, 0, 7); ctx.fill(); // canopy
  ctx.fillStyle = "#222"; ctx.fillRect(-50, -20, 9, 40); // tail
  ctx.strokeStyle = "rgba(30,30,30,0.55)"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(48, 0, 7, 34, 0, 0, 7); ctx.stroke(); // prop blur
  ctx.restore();
  ctx.font = "900 19px Arial"; ctx.textAlign = "center";
  ctx.lineWidth = 5; ctx.strokeStyle = "rgba(20,10,40,0.9)";
  ctx.strokeText(name, x, y - 46 * s - 8); ctx.fillStyle = "#ffb3b3"; ctx.fillText(name, x, y - 46 * s - 8);
  ctx.fillStyle = "rgba(0,0,0,0.6)"; ctx.fillRect(x - 42, y + 40 * s, 84, 9);
  ctx.fillStyle = "#ff4d4d"; ctx.fillRect(x - 42, y + 40 * s, 84 * Math.max(0, hpFrac), 9);
}
export function drawRaidersBalloonAndBoss(ctx, state) {
  // Escort balloon
  const bp = projectWorldPoint(state, 240, state.flight.z + 1500, 520);
  if (bp && state.sorties.index === 3) {
    const s = Math.min(1.5, bp.scale * 1.6);
    ctx.fillStyle = "#ff8c1a"; ctx.beginPath(); ctx.ellipse(bp.x, bp.y, 52 * s, 64 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(bp.x, bp.y, 20 * s, 64 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#7a4a21"; ctx.fillRect(bp.x - 16 * s, bp.y + 74 * s, 32 * s, 20 * s);
    ctx.font = "900 18px Arial"; ctx.textAlign = "center"; ctx.fillStyle = "#fff";
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(20,10,40,0.85)";
    ctx.strokeText("ESCORT BALLOON", bp.x, bp.y - 78 * s); ctx.fillText("ESCORT BALLOON", bp.x, bp.y - 78 * s);
  }
  for (const r of state.raiders) {
    if (!r.alive) continue;
    const p = projectWorldPoint(state, r.x, r.z, r.alt);
    if (!p || p.forward > 3800) continue;
    drawRaiderPlane(ctx, p.x, p.y, Math.max(0.2, Math.min(1.7, p.scale * 1.5)), r.name, r.hp / r.maxHp);
  }
  drawBossAirship(ctx, state);
}
export function drawBossAirship(ctx, state) {
  const boss = state.boss;
  if (!boss.alive) return;
  const p = projectWorldPoint(state, boss.x, boss.z, boss.alt);
  if (!p) return;
  const s = Math.max(0.16, Math.min(2.6, p.scale * 2.1));
  ctx.save(); ctx.translate(p.x, p.y); ctx.scale(s, s);
  if (boss.shieldUp) { // shield bubble, phase 1
    ctx.strokeStyle = "rgba(80,220,255,0.9)"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(0, 0, 255, 118, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = "rgba(80,200,255,0.14)"; ctx.beginPath(); ctx.ellipse(0, 0, 255, 118, 0, 0, 7); ctx.fill();
  }
  const hull = ctx.createLinearGradient(0, -95, 0, 95);
  hull.addColorStop(0, "#6b7f9e"); hull.addColorStop(0.45, "#aebfd6"); hull.addColorStop(1, "#46586f");
  ctx.fillStyle = hull; ctx.beginPath(); ctx.ellipse(0, 0, 240, 92, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#e8323e"; ctx.fillRect(-240, -16, 480, 32); // war stripe
  ctx.fillStyle = "#fff"; ctx.font = "900 34px Arial"; ctx.textAlign = "center";
  ctx.fillText("IRON LEVIATHAN", 0, 12);
  for (let i = -3; i <= 3; i++) { // portholes + gun turrets
    ctx.fillStyle = "#ffe94d"; ctx.beginPath(); ctx.arc(i * 58, -46, 11, 0, 7); ctx.fill();
    ctx.fillStyle = "#232b38"; ctx.fillRect(i * 58 - 13, 52, 26, 26);
    ctx.fillRect(i * 58 - 4, 74, 8, 34);
  }
  ctx.fillStyle = "#c0392b"; // tail fins
  ctx.beginPath(); ctx.moveTo(-228, 0); ctx.lineTo(-310, -92); ctx.lineTo(-262, 0); ctx.lineTo(-310, 92); ctx.fill();
  ctx.fillStyle = "#232b38"; ctx.fillRect(-70, 82, 150, 34); // gondola
  ctx.fillStyle = "#4dd8ff"; for (let i = 0; i < 5; i++) ctx.fillRect(-58 + i * 28, 92, 18, 13);
  // Shield generators (phase 1 targets)
  for (const gx of [-150, 150]) {
    ctx.fillStyle = boss.shieldUp ? "#00e5ff" : "#555";
    ctx.beginPath(); ctx.arc(gx, -78, 21, 0, 7); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(gx, -78, 27, 0, 7); ctx.stroke();
  }
  if (boss.burning) { // phase 3 fire + smoke
    for (let i = 0; i < 7; i++) {
      const fx = -170 + i * 52, fh = 44 + ((i * 37) % 40);
      ctx.fillStyle = i % 2 ? "#ff7b1c" : "#ffc21c";
      ctx.beginPath(); ctx.moveTo(fx - 20, -70); ctx.lineTo(fx, -70 - fh); ctx.lineTo(fx + 20, -70); ctx.fill();
      ctx.fillStyle = "rgba(50,50,60,0.55)";
      ctx.beginPath(); ctx.arc(fx + 26, -120 - fh * 0.5, 24, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
}
export function drawTracersAndFlares(ctx, state) {
  ctx.strokeStyle = "#ffe94d"; ctx.lineWidth = 4;
  for (const t of state.tracers) {
    ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(t.x + t.vx * 0.05, t.y + t.vy * 0.05); ctx.stroke();
  }
  for (const fl of state.flareFx) {
    const g = ctx.createRadialGradient(fl.x, fl.y, 2, fl.x, fl.y, 42);
    g.addColorStop(0, "rgba(255,255,220,1)"); g.addColorStop(1, "rgba(255,140,30,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(fl.x, fl.y, 42, 0, 7); ctx.fill();
  }
}
