// Crash / lose screen that reads as what happened, plus landing verdict.
export function drawCrashOrLandingVerdict(ctx, state) {
  ctx.textAlign = "center";
  if (state.mode === "lose") {
    ctx.fillStyle = "rgba(52,6,10,0.72)"; ctx.fillRect(190, 150, 900, 360);
    ctx.strokeStyle = "#ff3860"; ctx.lineWidth = 6; ctx.strokeRect(190, 150, 900, 360);
    ctx.font = "900 72px Arial"; ctx.fillStyle = "#ff4d4d";
    ctx.lineWidth = 11; ctx.strokeStyle = "rgba(40,0,0,0.95)";
    ctx.strokeText("PLANE DOWN", 640, 248); ctx.fillText("PLANE DOWN", 640, 248);
    ctx.font = "900 36px Arial"; ctx.fillStyle = "#ffffff";
    ctx.fillText(state.loseCause || state.flight.crashCause, 640, 316);
    ctx.font = "900 28px Arial"; ctx.fillStyle = "#ffd98a";
    ctx.fillText(`Score ${state.combo.score} · Sortie ${state.sorties.index + 1}/7 · Max chain x${state.combo.maxChain}`, 640, 372);
    ctx.font = "900 36px Arial"; ctx.fillStyle = "#ffe94d";
    ctx.fillText("PRESS R — RETRY THE RESCUE", 640, 446);
  } else if (state.flight.landed && state.landingBanner > 0) {
    ctx.font = "900 46px Arial"; ctx.fillStyle = "#7dff6a";
    ctx.lineWidth = 9; ctx.strokeStyle = "rgba(4,40,16,0.95)";
    const text = `SMOOTH LANDING +${state.flight.landingScore}`;
    ctx.strokeText(text, 640, 300); ctx.fillText(text, 640, 300);
  } else if (state.mode === "pause") {
    ctx.fillStyle = "rgba(12,10,44,0.7)"; ctx.fillRect(390, 240, 500, 190);
    ctx.strokeStyle = "#4dffea"; ctx.lineWidth = 5; ctx.strokeRect(390, 240, 500, 190);
    ctx.font = "900 62px Arial"; ctx.fillStyle = "#ffffff"; ctx.fillText("PAUSED", 640, 330);
    ctx.font = "900 26px Arial"; ctx.fillStyle = "#c9f2ff";
    ctx.fillText("P resume · R restart · M mute", 640, 384);
  }
}
