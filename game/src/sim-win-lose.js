// Explicit WIN / LOSE judgement and the victory grade.
export function judgeWinLose(state) {
  if (state.boss && !state.boss.alive && state.sorties.index >= 6) return { over: true, win: true, cause: "LEVIATHAN DOWN — CANYON FREE" };
  if (state.flight.crashed) return { over: true, win: false, cause: state.flight.crashCause };
  if (state.fh.hull <= 0) return { over: true, win: false, cause: "HULL SHOT TO PIECES" };
  if (state.fh.fuel <= 0 && state.flight.onGround && state.flight.speedKts < 5) return { over: true, win: false, cause: "OUT OF FUEL IN THE CANYON" };
  return { over: false, win: false, cause: "" };
}
export function victoryGrade(score, maxChain, hullLeft, seconds) {
  const points = score / 1000 + maxChain * 2 + hullLeft * 0.4 - seconds / 30;
  if (points >= 88) return "S";
  if (points >= 70) return "A";
  if (points >= 45) return "B";
  return "C";
}
export function runStats(state) {
  return {
    score: state.combo.score, maxChain: state.combo.maxChain,
    rescues: state.sorties.rescues, gates: state.sorties.gates, kills: state.sorties.kills,
    hullLeft: Math.round(state.fh.hull), fuelLeft: Math.round(state.fh.fuel),
    seconds: Math.round(state.time), upgrades: state.ownedUpgrades.length,
  };
}
