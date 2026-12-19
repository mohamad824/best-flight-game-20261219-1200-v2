// Draft 1-of-3 between sorties, from a pool of 16 named rescue relics.
import { shuffleSeeded } from "./sim-rng-seeded.js";
export const UPGRADE_POOL_16 = [
  { id: "turbo", icon: "▲", name: "DAWN TURBOCHARGER", effect: "+18% thrust, faster climb", apply: (s) => { s.thrustPower *= 1.18; } },
  { id: "tank", icon: "◆", name: "LONG-RANGE TANKS", effect: "+40 max fuel, refuel now", apply: (s) => { s.fh.maxFuel += 40; s.fh.fuel += 40; } },
  { id: "plate", icon: "■", name: "RIVETED HULL PLATES", effect: "+35 max hull, patch now", apply: (s) => { s.fh.maxHull += 35; s.fh.hull += 35; } },
  { id: "cannon", icon: "✦", name: "TWIN NOSE CANNON", effect: "Double cannon damage", apply: (s) => { s.cannonDamage *= 2; } },
  { id: "flare", icon: "✺", name: "FLARE RACK x12", effect: "+12 decoy flares", apply: (s) => { s.fh.flares += 12; } },
  { id: "winch", icon: "⚓", name: "RESCUE WINCH", effect: "Pickup window twice as wide", apply: (s) => { s.pickupRadius *= 2; } },
  { id: "chute", icon: "☂", name: "GUIDED DROP CHUTES", effect: "Medicine drops score x2", apply: (s) => { s.dropBonus *= 2; } },
  { id: "sight", icon: "◎", name: "GYRO GUNSIGHT", effect: "Chain timer +4 seconds", apply: (s) => { s.chainBonus += 4; } },
  { id: "prop", icon: "✿", name: "FEATHER PROPELLER", effect: "Stall speed much lower", apply: (s) => { s.stallGuard = true; } },
  { id: "radar", icon: "◉", name: "CANYON RADAR", effect: "Raiders marked from afar", apply: (s) => { s.radarBoost = true; } },
  { id: "medic", icon: "✚", name: "FIELD MEDIC KIT", effect: "Each rescue patches +12 hull", apply: (s) => { s.medicPatch = 12; } },
  { id: "siphon", icon: "♨", name: "FUEL SIPHON", effect: "Kills return +8 fuel", apply: (s) => { s.killFuel = 8; } },
  { id: "wing", icon: "≋", name: "WINGLET KIT", effect: "Turns 30% tighter", apply: (s) => { s.turnBoost = 1.3; } },
  { id: "glass", icon: "◇", name: "ARMORED CANOPY", effect: "Hit damage halved", apply: (s) => { s.armor = 0.5; } },
  { id: "beacon", icon: "☀", name: "SUN BEACON", effect: "Rings worth +150 each", apply: (s) => { s.ringBonus += 150; } },
  { id: "heart", icon: "♥", name: "PILOT'S SECOND HEART", effect: "Survive one fatal crash", apply: (s) => { s.secondHeart = true; } },
];
export function draftThreeUpgrades(rng, ownedIds) {
  const available = UPGRADE_POOL_16.filter((u) => !ownedIds.includes(u.id));
  return shuffleSeeded(rng, available).slice(0, 3);
}
export function applyDraftChoice(state, upgrade) {
  upgrade.apply(state);
  state.ownedUpgrades.push(upgrade.id);
  state.ownedNames.push(upgrade.name);
  return upgrade.name;
}
