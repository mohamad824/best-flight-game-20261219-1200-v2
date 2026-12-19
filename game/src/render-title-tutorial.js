// Title + tutorial over the live cockpit scene, runway ahead.
import { SORTIES_7 } from "./sim-sorties-missions.js";
export function drawTitleTutorial(ctx, state) {
  ctx.fillStyle = "rgba(12,10,44,0.48)"; ctx.fillRect(150, 116, 980, 450);
  ctx.strokeStyle = "#ffe94d"; ctx.lineWidth = 5; ctx.strokeRect(150, 116, 980, 450);
  ctx.textAlign = "center";
  ctx.font = "900 84px Arial";
  ctx.lineWidth = 12; ctx.strokeStyle = "rgba(60,20,0,0.95)";
  ctx.strokeText("DAWN CANYON", 640, 182);
  const grad = ctx.createLinearGradient(300, 110, 980, 190);
  grad.addColorStop(0, "#ffe94d"); grad.addColorStop(0.6, "#ff9d2e"); grad.addColorStop(1, "#ff5c39");
  ctx.fillStyle = grad; ctx.fillText("DAWN CANYON", 640, 182);
  ctx.font = "900 62px Arial"; ctx.fillStyle = "#4dffea";
  ctx.strokeText("R E S C U E", 640, 248); ctx.fillText("R E S C U E", 640, 248);
  ctx.font = "900 27px Arial"; ctx.fillStyle = "#ffffff";
  ctx.fillText("Cockpit rescue flight — 7 sorties, then THE IRON LEVIATHAN", 640, 292);
  ctx.font = "900 25px Arial"; ctx.fillStyle = "#7dff6a";
  ctx.fillText("WIN: finish 7 sorties + down the airship      LOSE: crash / hull 0 / dry tank", 640, 332);
  ctx.font = "700 24px Arial"; ctx.fillStyle = "#eaf6ff";
  ctx.fillText("W/S throttle · ↑↓ pitch · A/D or ←→ roll · mouse steers · SPACE cannon", 640, 372);
  ctx.fillText("F flare decoy · X drop cargo to climb · P pause · R restart · M mute", 640, 404);
  ctx.fillText("Rescue = SLOW + LOW pass. Land gentle: slow, level, low sink.", 640, 436);
  ctx.font = "900 20px Arial"; ctx.fillStyle = "#ffd98a";
  ctx.fillText(SORTIES_7.slice(0, 4).map((s) => `${s.n}.${s.name}`).join("   "), 640, 466);
  ctx.fillText(SORTIES_7.slice(4).map((s) => `${s.n}.${s.name}`).join("   "), 640, 494);
  if (Math.floor(state.time * 2) % 2 === 0) {
    ctx.font = "900 38px Arial"; ctx.fillStyle = "#ffe94d";
    ctx.fillText("PRESS ENTER — TAKE OFF AT DAWN", 640, 530);
  }
}
