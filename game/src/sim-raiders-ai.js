// Named rival raiders that hunt the rescue plane; flares break their lock.
export const RAIDER_NAMES = ["VIPER-9", "DUST JACKAL", "RED KESTREL", "SAND WASP", "COPPER HAWK"];
export function createRaiders(count = 4) {
  return RAIDER_NAMES.slice(0, count).map((name, i) => ({
    name, hp: 60, maxHp: 60, alive: true,
    x: (i - 1.5) * 320, z: 1600 + i * 900, alt: 420 + i * 90,
    headingDeg: 180, speedKts: 120, fireTimer: 2 + i, locked: true,
  }));
}
export function stepRaidersAi(raiders, flight, dt, flareActive) {
  const shots = [];
  for (const r of raiders) {
    if (!r.alive) continue;
    const dx = flight.x - r.x, dz = flight.z - r.z;
    const dist = Math.hypot(dx, dz);
    const want = (Math.atan2(dx, dz) * 180) / Math.PI;
    let turn = ((want - r.headingDeg + 540) % 360) - 180;
    r.headingDeg = (r.headingDeg + Math.max(-38 * dt, Math.min(38 * dt, turn)) + 360) % 360;
    const rad = (r.headingDeg * Math.PI) / 180;
    r.x += Math.sin(rad) * r.speedKts * dt * 1.15;
    r.z += Math.cos(rad) * r.speedKts * dt * 1.15;
    r.alt += Math.max(-30 * dt, Math.min(30 * dt, (flight.alt + 40 - r.alt) * dt * 0.4));
    r.fireTimer -= dt;
    if (dist < 900 && r.fireTimer <= 0) {
      r.fireTimer = 2.4;
      shots.push({ from: r.name, hit: !flareActive && dist < 620, damage: 9 });
    }
  }
  return shots;
}
export function damageRaider(raider, amount) {
  raider.hp -= amount;
  if (raider.hp <= 0 && raider.alive) { raider.alive = false; return true; }
  return false;
}
