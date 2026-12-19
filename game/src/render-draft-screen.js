// Draft 1-of-3 relic cards over the cockpit scene between sorties.
export function drawDraftScreen(ctx, state) {
  ctx.fillStyle = "rgba(12,10,44,0.50)"; ctx.fillRect(110, 120, 1060, 430);
  ctx.strokeStyle = "#4dffea"; ctx.lineWidth = 5; ctx.strokeRect(110, 120, 1060, 430);
  ctx.textAlign = "center";
  ctx.font = "900 52px Arial"; ctx.fillStyle = "#ffe94d";
  ctx.lineWidth = 9; ctx.strokeStyle = "rgba(60,20,0,0.95)";
  ctx.strokeText("SORTIE COMPLETE — DRAFT 1 RELIC", 640, 188);
  ctx.fillText("SORTIE COMPLETE — DRAFT 1 RELIC", 640, 188);
  ctx.font = "900 24px Arial"; ctx.fillStyle = "#ffffff";
  ctx.fillText(`Collected ${state.ownedUpgrades.length}/16: ${state.ownedNames.join(" · ") || "none yet"}`, 640, 228);
  const cols = ["#ff9d2e", "#4dffea", "#ff5c8a"];
  state.draftChoices.forEach((u, i) => {
    const x = 150 + i * 345, y = 256, w = 315, h = 218;
    ctx.fillStyle = "rgba(18,24,52,0.95)";
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.fill();
    ctx.strokeStyle = cols[i]; ctx.lineWidth = 6; ctx.stroke();
    ctx.font = "900 74px Arial"; ctx.fillStyle = cols[i];
    ctx.fillText(u.icon, x + w / 2, y + 92);
    ctx.font = "900 27px Arial"; ctx.fillStyle = "#ffffff";
    wrapText(ctx, u.name, x + w / 2, y + 138, w - 28, 32);
    ctx.font = "700 23px Arial"; ctx.fillStyle = "#c9f2ff";
    wrapText(ctx, u.effect, x + w / 2, y + 196, w - 28, 28);
    ctx.font = "900 30px Arial"; ctx.fillStyle = "#ffe94d";
    ctx.fillText("KEY " + (i + 1), x + w / 2, y + h + 38);
  });
  ctx.font = "900 24px Arial"; ctx.fillStyle = "#eaf6ff";
  ctx.fillText(`Plane: thrust x${state.thrustPower.toFixed(2)} · cannon ${state.cannonDamage} · hull ${Math.round(state.fh.hull)}/${state.fh.maxHull} · fuel ${Math.round(state.fh.fuel)}/${state.fh.maxFuel}`, 640, 540);
}
function wrapText(ctx, text, cx, y, maxW, lineH) {
  const words = text.split(" "); let line = "", yy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW && line) { ctx.fillText(line.trim(), cx, yy); yy += lineH; line = ""; }
    line += word + " ";
  }
  ctx.fillText(line.trim(), cx, yy);
}
