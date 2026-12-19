// Lit cockpit foreground: dashboard, gauges with needles, yoke, nose, prop, canopy.
function gauge(ctx, cx, cy, r, label, valueText, frac, color) {
  ctx.fillStyle = "#141a26"; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  ctx.strokeStyle = "#c8a24a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    ctx.strokeStyle = "#e8eef7"; ctx.lineWidth = i % 5 === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 12), cy + Math.sin(a) * (r - 12));
    ctx.lineTo(cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4)); ctx.stroke();
  }
  const na = Math.PI * 0.75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
  ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.beginPath();
  ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(na) * (r - 16), cy + Math.sin(na) * (r - 16)); ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, 7); ctx.fill();
  ctx.font = "900 14px Arial"; ctx.textAlign = "center"; ctx.fillStyle = "#9fd8ff";
  ctx.fillText(label, cx, cy + r - 22);
  ctx.font = "900 22px Arial"; ctx.fillStyle = "#ffffff";
  ctx.fillText(valueText, cx, cy + r - 2);
}
function artificialHorizon(ctx, cx, cy, r, pitch, roll) {
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
  ctx.translate(cx, cy); ctx.rotate(-roll * 0.8); ctx.translate(0, pitch * 70);
  ctx.fillStyle = "#2ea8e8"; ctx.fillRect(-r * 1.6, -r * 1.6, r * 3.2, r * 1.6);
  ctx.fillStyle = "#b4622e"; ctx.fillRect(-r * 1.6, 0, r * 3.2, r * 1.6);
  ctx.fillStyle = "#fff"; ctx.fillRect(-r * 1.6, -2, r * 3.2, 4);
  ctx.restore();
  ctx.strokeStyle = "#c8a24a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  ctx.strokeStyle = "#ffe94d"; ctx.lineWidth = 6; ctx.beginPath(); // fixed aircraft symbol
  ctx.moveTo(cx - 42, cy); ctx.lineTo(cx - 13, cy); ctx.lineTo(cx, cy + 11); ctx.lineTo(cx + 13, cy); ctx.lineTo(cx + 42, cy); ctx.stroke();
  ctx.font = "900 16px Arial"; ctx.textAlign = "center"; ctx.fillStyle = "#9fd8ff";
  ctx.fillText("HORIZON", cx, cy + r - 8);
}
export function drawCockpitFrameAndInstruments(ctx, state) {
  const f = state.flight;
  // Canopy pillars + reflections
  ctx.fillStyle = "#232b38";
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(42, 0); ctx.lineTo(96, 720); ctx.lineTo(0, 720); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1280, 0); ctx.lineTo(1238, 0); ctx.lineTo(1184, 720); ctx.lineTo(1280, 720); ctx.fill();
  ctx.fillRect(0, 0, 1280, 22);
  ctx.fillStyle = "rgba(190,235,255,0.12)";
  ctx.beginPath(); ctx.moveTo(240, 34); ctx.lineTo(360, 34); ctx.lineTo(230, 430); ctx.lineTo(165, 430); ctx.fill();
  ctx.beginPath(); ctx.moveTo(930, 34); ctx.lineTo(1000, 34); ctx.lineTo(1090, 400); ctx.lineTo(1030, 400); ctx.fill();
  // Wing tips with nav lights
  ctx.fillStyle = "#e8323e";
  ctx.beginPath(); ctx.moveTo(0, 676); ctx.lineTo(300, 600); ctx.lineTo(330, 632); ctx.lineTo(60, 720); ctx.lineTo(0, 720); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1280, 676); ctx.lineTo(980, 600); ctx.lineTo(950, 632); ctx.lineTo(1220, 720); ctx.lineTo(1280, 720); ctx.fill();
  ctx.fillStyle = "#ff2222"; ctx.beginPath(); ctx.arc(38, 682, 13, 0, 7); ctx.fill();
  ctx.fillStyle = "#22ff66"; ctx.beginPath(); ctx.arc(1242, 682, 13, 0, 7); ctx.fill();
  // Nose + spinning prop (blur disc + blades)
  const propA = state.time * 42;
  ctx.fillStyle = "#d63a2e";
  ctx.beginPath(); ctx.ellipse(640, 622, 118, 54, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#f4f6f8"; ctx.beginPath(); ctx.ellipse(640, 600, 52, 26, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "rgba(40,40,50,0.16)"; ctx.beginPath(); ctx.ellipse(640, 578, 128, 92, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(25,25,35,0.55)"; ctx.lineWidth = 12;
  for (let i = 0; i < 3; i++) {
    const a = propA + (i * Math.PI * 2) / 3;
    ctx.beginPath(); ctx.moveTo(640, 578);
    ctx.lineTo(640 + Math.cos(a) * 118, 578 + Math.sin(a) * 84); ctx.stroke();
  }
  ctx.fillStyle = "#ffd23e"; ctx.beginPath(); ctx.arc(640, 578, 16, 0, 7); ctx.fill();
  // Dashboard
  const dash = ctx.createLinearGradient(0, 540, 0, 720);
  dash.addColorStop(0, "#2c3646"); dash.addColorStop(1, "#121722");
  ctx.fillStyle = dash;
  ctx.beginPath(); ctx.moveTo(120, 720); ctx.lineTo(185, 606); ctx.quadraticCurveTo(640, 558, 1095, 606);
  ctx.lineTo(1160, 720); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#c8a24a"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(185, 606); ctx.quadraticCurveTo(640, 558, 1095, 606); ctx.stroke();
  // Warning lamps
  const lamps = [
    ["STALL", f.stalled, "#ff2222"], ["OVERSPEED", f.overspeed, "#ff8c1a"],
    ["LOW FUEL", state.fh.fuel < 18, "#ffe94d"], ["GEAR", f.gearDown, "#22ff66"],
    ["CARGO", state.fh.cargoAboard, "#4dd8ff"],
  ];
  lamps.forEach(([label, on, col], i) => {
    const lx = 330 + i * 155;
    ctx.fillStyle = on ? col : "#2a3242";
    ctx.beginPath(); ctx.arc(lx, 590, 12, 0, 7); ctx.fill();
    ctx.font = "900 14px Arial"; ctx.textAlign = "center";
    ctx.fillStyle = on ? "#fff" : "#7c8aa0"; ctx.fillText(label, lx, 620);
  });
  // Gauges row — big needles, big numbers
  gauge(ctx, 300, 668, 42, "SPD KT", String(Math.round(f.speedKts)), f.speedKts / 220, "#4dffea");
  artificialHorizon(ctx, 440, 668, 44, f.pitch, f.roll);
  gauge(ctx, 580, 668, 42, "ALT FT", String(Math.round(f.alt * 3)), f.alt / 2400, "#ffe94d");
  gauge(ctx, 720, 668, 42, "HDG", String(Math.round(f.headingDeg)).padStart(3, "0") + "°", f.headingDeg / 360, "#ffffff");
  gauge(ctx, 860, 668, 42, "V/S", (f.verticalSpeed >= 0 ? "+" : "") + Math.round(f.verticalSpeed * 60), 0.5 + f.verticalSpeed / 60, "#7dff6a");
  gauge(ctx, 992, 668, 40, "FUEL", String(Math.round(state.fh.fuel)), state.fh.fuel / state.fh.maxFuel, "#ff9d4d");
  // Throttle lever + yoke
  ctx.fillStyle = "#0d1119"; ctx.fillRect(196, 632, 24, 80);
  ctx.fillStyle = "#e8323e"; ctx.fillRect(189, 632 + (1 - f.throttle) * 62, 38, 18);
  ctx.font = "900 14px Arial"; ctx.fillStyle = "#9fd8ff"; ctx.textAlign = "center";
  ctx.fillText("THR", 208, 626);
  ctx.save(); ctx.translate(640, 776); ctx.rotate(f.roll * 0.7);
  ctx.strokeStyle = "#0d1119"; ctx.lineWidth = 17;
  ctx.beginPath(); ctx.arc(0, 0, 62, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  ctx.fillStyle = "#e8323e"; ctx.beginPath(); ctx.arc(0, -58, 13, 0, 7); ctx.fill();
  ctx.restore();
}
