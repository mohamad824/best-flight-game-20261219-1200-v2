// Fuel, hull and cargo weight: the decisions that turn a sortie into a gamble.
export function createFuelHull() {
  return { fuel: 100, maxFuel: 100, hull: 100, maxHull: 100, cargoKg: 420, cargoAboard: true, flares: 6 };
}
export function burnFuelForThrottle(fh, throttle, dt, burnRate = 1) {
  fh.fuel = Math.max(0, fh.fuel - dt * (0.55 + throttle * 1.5) * burnRate);
  return fh.fuel > 0;
}
export function applyHullDamage(fh, amount) {
  fh.hull = Math.max(0, fh.hull - amount);
  return fh.hull <= 0;
}
export function cargoClimbPenalty(fh) {
  return fh.cargoAboard ? fh.cargoKg / 900 : 0; // heavy medicine slows the climb
}
export function dropCargoToClimb(fh) {
  if (!fh.cargoAboard) return false;
  fh.cargoAboard = false; fh.cargoKg = 0;
  return true;
}
export function refuelAndPatch(fh, fuelAdd, hullAdd) {
  fh.fuel = Math.min(fh.maxFuel, fh.fuel + fuelAdd);
  fh.hull = Math.min(fh.maxHull, fh.hull + hullAdd);
}
