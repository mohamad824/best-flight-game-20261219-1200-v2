// Victory grade S/A/B/C with full run stats over the landing strip.
import { runStats, victoryGrade } from "./sim-win-lose.js";
export function drawVictoryGrade(ctx, state) {
  const stats = runStats(state);
  const grade = victoryGrade(stats.score, stats.maxChain, stats.hullLeft, stats.seconds);
  ctx.fillStyle = "rgba(10,34,24,0.42)"; ctx.fillRect(190, 116, 900, 454);
  ctx.strokeStyle = "#7dff6a"; ctx.lineWidth = 6; ctx.strokeRect(190, 116, 900, 454);
  ctx.textAlign = "center";
  ctx.font = "900 58px Arial"; ctx.fillStyle = "#7dff6a";
  ctx.lineWidth = 10; ctx.strokeStyle = "rgba(4,40,16,0.95)";
  ctx.strokeText("VICTORY — CANYON FREE!", 640, 162);
  ctx.fillText("VICTORY — CANYON FREE!", 640, 162);
  ctx.font = "900 190px Arial";
  const grad = ctx.createLinearGradient(0, 180, 0, 380);
  grad.addColorStop(0, "#fff7ae"); grad.addColorStop(1, "#ffb300");
  ctx.fillStyle = grad; ctx.lineWidth = 14; ctx.strokeStyle = "#7a4a00";
  ctx.strokeText(grade, 640, 372); ctx.fillText(grade, 640, 372);
  ctx.font = "900 30px Arial"; ctx.fillStyle = "#ffffff";
  ctx.fillText(`GRADE ${grade}   SCORE ${stats.score}   MAX CHAIN x${stats.maxChain}`, 640, 424);
  ctx.font = "900 27px Arial"; ctx.fillStyle = "#c9f2ff";
  ctx.fillText(`Rescues ${stats.rescues} · Gates ${stats.gates} · Kills ${stats.kills} · Relics ${stats.upgrades}/16`, 640, 466);
  ctx.fillText(`Time ${stats.seconds}s · Hull left ${stats.hullLeft} · Fuel left ${stats.fuelLeft}`, 640, 504);
  ctx.font = "900 34px Arial"; ctx.fillStyle = "#ffe94d";
  ctx.fillText("PRESS R — FLY AGAIN AT DAWN", 640, 550);
}
