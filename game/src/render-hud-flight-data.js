// Huge HUD: SCORE, CHAIN, ALT/SPD/HDG, HULL/FUEL, objective, boss bar, warnings.
import { objectiveText } from "./sim-sorties-missions.js";
import { bossPhaseName } from "./sim-boss-airship-phases.js";
import { flightWarnings } from "./sim-flight-model.js";
function hudBox(ctx, x, y, w, label, value, color) {
  ctx.fillStyle = "rgba(10,16,34,0.78)";
  ctx.beginPath(); ctx.roundRect(x, y, w, 66, 12); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.stroke();
  ctx.font = "900 17px Arial"; ctx.textAlign = "center"; ctx.fillStyle = "#9fd8ff";
  ctx.fillText(label, x + w / 2, y + 22);
  ctx.font = "900 36px Arial"; ctx.fillStyle = color;
  ctx.fillText(value, x + w / 2, y + 58);
}
export function drawFlightHud(ctx, state) {
  const f = state.flight;
  hudBox(ctx, 108, 42, 196, "SCORE", String(state.combo.score), "#ffe94d");
  hudBox(ctx, 314, 42, 164, "CHAIN", "x" + state.combo.chain, "#4dffea");
  hudBox(ctx, 488, 42, 150, "ALT FT", String(Math.round(f.alt * 3)), "#ffffff");
  hudBox(ctx, 648, 42, 140, "SPD KT", String(Math.round(f.speedKts)), "#7dff6a");
  hudBox(ctx, 798, 42, 140, "HDG", String(Math.round(f.headingDeg)).padStart(3, "0") + "°", "#ffffff");
  hudBox(ctx, 948, 42, 104, "HULL", String(Math.round(state.fh.hull)), state.fh.hull < 30 ? "#ff4d4d" : "#ffb35c");
  hudBox(ctx, 1062, 42, 104, "FUEL", String(Math.round(state.fh.fuel)), state.fh.fuel < 18 ? "#ff4d4d" : "#ff9d4d");
  // Objective banner
  ctx.fillStyle = "rgba(10,16,34,0.82)";
  ctx.beginPath(); ctx.roundRect(120, 116, 1040, 46, 12); ctx.fill();
  ctx.strokeStyle = "#ffe94d"; ctx.lineWidth = 3; ctx.stroke();
  ctx.font = "900 24px Arial"; ctx.textAlign = "center"; ctx.fillStyle = "#ffffff";
  ctx.fillText(objectiveText(state.sorties), 640, 148);
  // Upgrades + flares + cargo strip
  ctx.font = "900 21px Arial"; ctx.fillStyle = "#c9f2ff";
  ctx.lineWidth = 5; ctx.strokeStyle = "rgba(10,16,34,0.85)";
  const strip = `RELICS ${state.ownedUpgrades.length}/16   FLARES ${state.fh.flares} (F)   CARGO ${state.fh.cargoAboard ? state.fh.cargoKg + "kg" : "DROPPED"} (X)`;
  ctx.strokeText(strip, 640, 188); ctx.fillText(strip, 640, 188);
  // Boss bar
  if (state.boss.alive && state.sorties.index >= 5) {
    ctx.fillStyle = "rgba(40,6,16,0.85)";
    ctx.beginPath(); ctx.roundRect(290, 198, 700, 58, 12); ctx.fill();
    ctx.strokeStyle = "#ff3860"; ctx.lineWidth = 3; ctx.stroke();
    ctx.font = "900 23px Arial"; ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
    ctx.fillText(`${state.boss.name} — ${bossPhaseName(state.boss)}`, 640, 226);
    ctx.fillStyle = "#3a0a18"; ctx.fillRect(312, 236, 656, 13);
    ctx.fillStyle = "#ff3860"; ctx.fillRect(312, 236, 656 * Math.max(0, state.boss.hp / state.boss.maxHp), 13);
  }
  // Warnings, huge and flashing
  const warnings = flightWarnings(f, state.fh.fuel);
  if (warnings.length && Math.floor(state.time * 3) % 2 === 0) {
    ctx.font = "900 44px Arial"; ctx.textAlign = "center";
    ctx.lineWidth = 9; ctx.strokeStyle = "rgba(60,0,0,0.9)";
    ctx.strokeText(warnings[0], 640, 330);
    ctx.fillStyle = "#ff3131"; ctx.fillText(warnings[0], 640, 330);
  }
  // Gunsight
  ctx.strokeStyle = "#4dffea"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(640, 360, 34, 0, 7); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(640, 312); ctx.lineTo(640, 338); ctx.moveTo(640, 382); ctx.lineTo(640, 408);
  ctx.moveTo(592, 360); ctx.lineTo(618, 360); ctx.moveTo(662, 360); ctx.lineTo(688, 360); ctx.stroke();
  ctx.fillStyle = "#ffe94d"; ctx.beginPath(); ctx.arc(640, 360, 5, 0, 7); ctx.fill();
}
