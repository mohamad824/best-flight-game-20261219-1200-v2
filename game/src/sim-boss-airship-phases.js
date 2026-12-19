// FINAL BOSS: THE IRON LEVIATHAN, a giant gunship airship in three phases.
export function createBossAirship() {
  return {
    name: "THE IRON LEVIATHAN", hp: 900, maxHp: 900, phase: 1, alive: true,
    x: 0, z: 5200, alt: 640, shieldUp: true, generators: 2, volleyTimer: 3, burning: false,
  };
}
export function bossPhaseName(boss) {
  return boss.phase === 1 ? "PHASE 1 — SHIELD GENERATORS"
    : boss.phase === 2 ? "PHASE 2 — BROADSIDE VOLLEYS"
    : "PHASE 3 — BURNING DIVE!";
}
export function damageBossAirship(boss, amount) {
  if (!boss.alive) return "dead";
  if (boss.phase === 1 && boss.shieldUp) {
    boss.generators -= amount / 90;
    if (boss.generators <= 0) { boss.shieldUp = false; boss.phase = 2; boss.hp = 600; return "phase2"; }
    return "shielded";
  }
  boss.hp -= amount;
  if (boss.phase === 2 && boss.hp <= 300) { boss.phase = 3; boss.burning = true; return "phase3"; }
  if (boss.hp <= 0) { boss.hp = 0; boss.alive = false; return "killed"; }
  return "hit";
}
export function stepBossAirship(boss, flight, dt) {
  if (!boss.alive) return null;
  boss.x = Math.sin(flight.z / 1400) * 180;
  if (boss.phase === 3) boss.alt = Math.max(180, boss.alt - dt * 14); // burning dive
  boss.volleyTimer -= dt;
  if (boss.volleyTimer <= 0) {
    boss.volleyTimer = boss.phase === 2 ? 2.2 : 3.4;
    const dist = Math.hypot(boss.x - flight.x, boss.z - flight.z);
    return { from: boss.name, hit: dist < 1500, damage: boss.phase === 3 ? 16 : 12 };
  }
  return null;
}
