// Rescue beacons, medicine drop targets and canyon gates placed in the world.
import { createSeededRng, rngRange } from "./sim-rng-seeded.js";
export function createWorldTargets(seed = 77) {
  const rng = createSeededRng(seed);
  const targets = [];
  // Ordered to match the sortie ladder: rescue, drop, 4 gates, 3 storm gates, twin rescue.
  const kinds = ["rescue", "drop", "gate", "gate", "gate", "gate", "gate", "gate", "gate", "rescue", "rescue"];
  kinds.forEach((kind, i) => {
    targets.push({
      id: i, kind, done: false,
      x: rngRange(rng, -260, 260), z: 700 + i * 650, alt: kind === "gate" ? rngRange(rng, 260, 620) : 40,
      radius: kind === "gate" ? 95 : 150,
      label: kind === "rescue" ? "RESCUE BEACON" : kind === "drop" ? "MEDICINE DROP" : "CANYON GATE",
    });
  });
  return targets;
}
export function nearestActiveTarget(targets, flight) {
  let best = null, bestD = 1e12;
  for (const t of targets) {
    if (t.done) continue;
    const d = Math.hypot(t.x - flight.x, t.z - flight.z);
    if (d < bestD) { bestD = d; best = t; }
  }
  return best ? { target: best, distance: bestD } : null;
}
export function checkTargetPass(target, flight, pickupRadius = 1) {
  const horizontal = Math.hypot(target.x - flight.x, target.z - flight.z);
  if (target.kind === "gate") {
    return horizontal < target.radius && Math.abs(flight.alt - target.alt) < 130;
  }
  if (target.kind === "rescue") {
    // A rescue needs a slow, low pass — throttle discipline, not a flyby.
    return horizontal < target.radius * pickupRadius && flight.alt < 260 && flight.speedKts < 105;
  }
  return horizontal < target.radius && flight.alt < 520; // medicine drop zone
}
export function bearingToTargetDeg(flight, target) {
  const deg = (Math.atan2(target.x - flight.x, target.z - flight.z) * 180) / Math.PI;
  return (deg + 360) % 360;
}
