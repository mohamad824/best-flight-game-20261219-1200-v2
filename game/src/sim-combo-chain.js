// CHAIN multiplier: rises on rescue/ring/kill, resets when the hull is hit.
export function createComboChain() {
  return { chain: 1, maxChain: 1, timer: 0, score: 0, popups: [] };
}
export function awardChainScore(combo, basePoints, label, x = 640, y = 300) {
  combo.chain = Math.min(12, combo.chain + 1);
  combo.maxChain = Math.max(combo.maxChain, combo.chain);
  combo.timer = 6;
  const gained = basePoints * combo.chain;
  combo.score += gained;
  combo.popups.push({ text: `+${gained} ${label}`, x, y, life: 1.6, color: "#ffe94d", big: true });
  combo.popups.push({ text: `CHAIN x${combo.chain}`, x, y: y + 44, life: 1.6, color: "#4dffea", big: true });
  return gained;
}
export function breakChainOnHit(combo, hullLoss, x = 640, y = 360) {
  combo.chain = 1; combo.timer = 0;
  combo.popups.push({ text: `-${hullLoss} HULL!`, x, y, life: 1.6, color: "#ff4d4d", big: true });
  combo.popups.push({ text: "CHAIN LOST", x, y: y + 44, life: 1.4, color: "#ff9d4d", big: false });
}
export function stepComboChain(combo, dt) {
  if (combo.timer > 0) { combo.timer -= dt; if (combo.timer <= 0) combo.chain = 1; }
  for (const p of combo.popups) { p.life -= dt; p.y -= 34 * dt; }
  combo.popups = combo.popups.filter((p) => p.life > 0);
}
