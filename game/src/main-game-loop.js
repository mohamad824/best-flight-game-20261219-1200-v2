// DAWN CANYON RESCUE — main loop wiring sim, render, input and audio.
import { createSeededRng } from "./sim-rng-seeded.js";
import { createFlightState, stepFlightModel, crashIntoTerrain } from "./sim-flight-model.js";
import { createComboChain, awardChainScore, breakChainOnHit, stepComboChain } from "./sim-combo-chain.js";
import { createFuelHull, burnFuelForThrottle, applyHullDamage, cargoClimbPenalty, dropCargoToClimb, refuelAndPatch } from "./sim-fuel-hull.js";
import { draftThreeUpgrades, applyDraftChoice } from "./sim-draft-upgrades.js";
import { createSortieState, advanceSortieProgress } from "./sim-sorties-missions.js";
import { createWorldTargets, nearestActiveTarget, checkTargetPass, bearingToTargetDeg } from "./sim-rescue-cargo.js";
import { createRaiders, stepRaidersAi, damageRaider } from "./sim-raiders-ai.js";
import { createBossAirship, damageBossAirship, stepBossAirship } from "./sim-boss-airship-phases.js";
import { judgeWinLose } from "./sim-win-lose.js";
import { createInputState, attachKeyboardMouse, consumeOneShotKeys } from "./input-keyboard-mouse.js";
import { createAudioEngine, startAudioEngine, setEngineSound, sfxCannon, sfxRescue, sfxAlarm, sfxHit } from "./audio-engine-sfx.js";
import { drawDawnSkyAndCanyon } from "./render-3d-canyon-terrain.js";
import { drawTargetsRingsAndBeacons, drawRaidersBalloonAndBoss, drawTracersAndFlares } from "./render-3d-rings-runway.js";
import { drawCockpitFrameAndInstruments } from "./render-cockpit-instruments.js";
import { drawFlightHud } from "./render-hud-flight-data.js";
import { drawScoreDamagePopups, drawObjectiveArrow } from "./render-popups-damage-score.js";
import { drawRadarMinimap } from "./render-radar-minimap.js";
import { drawTitleTutorial } from "./render-title-tutorial.js";
import { drawDraftScreen } from "./render-draft-screen.js";
import { drawVictoryGrade } from "./render-victory-grade.js";
import { drawCrashOrLandingVerdict } from "./render-crash-landing.js";

export function createGameState(seed = 20261219) {
  return {
    mode: "title", time: 0, rng: createSeededRng(seed),
    flight: createFlightState(), combo: createComboChain(), fh: createFuelHull(),
    sorties: createSortieState(), targets: createWorldTargets(),
    raiders: createRaiders(4), boss: createBossAirship(),
    ownedUpgrades: [], ownedNames: [], draftChoices: [],
    thrustPower: 1, cannonDamage: 30, pickupRadius: 1, dropBonus: 1, chainBonus: 0,
    stallGuard: false, radarBoost: false, medicPatch: 0, killFuel: 0, turnBoost: 1,
    armor: 1, ringBonus: 0, secondHeart: false,
    tracers: [], flareFx: [], flareTimer: 0, fireCooldown: 0,
    landingBanner: 0, loseCause: "", shake: 0,
  };
}

function hurtPilot(state, damage, audio) {
  const dealt = Math.round(damage * state.armor);
  const dead = applyHullDamage(state.fh, dealt);
  breakChainOnHit(state.combo, dealt, 640, 300);
  state.shake = 0.35;
  if (audio) sfxHit(audio);
  if (dead && state.secondHeart) {
    state.secondHeart = false; state.fh.hull = 45;
    state.combo.popups.push({ text: "SECOND HEART!", x: 640, y: 250, life: 2, color: "#ff5c8a", big: true });
  }
}

function completeObjective(state, kind, label, base, audio) {
  awardChainScore(state.combo, base, label, 640, 286);
  state.combo.timer += state.chainBonus;
  if (audio) sfxRescue(audio);
  const result = advanceSortieProgress(state.sorties, kind);
  if (result === "next-sortie") {
    refuelAndPatch(state.fh, 26, 14);
    state.fh.cargoAboard = true; state.fh.cargoKg = 420;
    state.draftChoices = draftThreeUpgrades(state.rng, state.ownedUpgrades);
    state.mode = "draft";
  }
  return result;
}

export function stepGameSimulation(state, input, dt, audio) {
  state.time += dt;
  stepComboChain(state.combo, dt);
  if (state.landingBanner > 0) state.landingBanner -= dt;
  if (state.shake > 0) state.shake -= dt;
  state.tracers = state.tracers.filter((t) => (t.life -= dt) > 0);
  state.flareFx = state.flareFx.filter((t) => (t.life -= dt) > 0);
  if (state.flareTimer > 0) state.flareTimer -= dt;
  if (state.fireCooldown > 0) state.fireCooldown -= dt;
  if (state.mode !== "play") return state;

  if (input.dropCargo && dropCargoToClimb(state.fh)) {
    state.combo.popups.push({ text: "CARGO DROPPED — CLIMB!", x: 640, y: 300, life: 1.6, color: "#4dd8ff", big: true });
  }
  if (input.flare && state.fh.flares > 0 && state.flareTimer <= 0) {
    state.fh.flares--; state.flareTimer = 3;
    state.flareFx.push({ x: 520, y: 430, life: 1.2 }, { x: 760, y: 450, life: 1.2 });
    state.combo.popups.push({ text: "FLARES AWAY!", x: 640, y: 330, life: 1.2, color: "#ffe94d", big: false });
  }
  const wasLanded = state.flight.landed;
  stepFlightModel(state.flight, input, dt, {
    climbPenalty: cargoClimbPenalty(state.fh), thrustPower: state.thrustPower,
  });
  if (state.stallGuard) state.flight.stalled = state.flight.speedKts < 34 && !state.flight.onGround;
  burnFuelForThrottle(state.fh, state.flight.throttle, dt);
  if (state.fh.fuel <= 0) state.flight.throttle = 0;
  if (state.flight.landed && !wasLanded) {
    state.landingBanner = 3;
    awardChainScore(state.combo, Math.max(50, state.flight.landingScore), "LANDING", 640, 300);
    refuelAndPatch(state.fh, 30, 10);
  }
  // Canyon walls bite: stray too far sideways, low, and the rock wins.
  if (!state.flight.onGround && Math.abs(state.flight.x) > 980 && state.flight.alt < 500) {
    crashIntoTerrain(state.flight, "CLIPPED THE CANYON WALL");
  }
  if (state.flight.stalled && audio && Math.floor(state.time * 2) % 2 === 0) sfxAlarm(audio);

  // Cannon: hits the nearest raider / boss in the gunsight cone.
  if (input.fire && state.fireCooldown <= 0) {
    state.fireCooldown = 0.22;
    if (audio) sfxCannon(audio);
    state.tracers.push({ x: 640, y: 500, vx: -30, vy: -620, life: 0.35 }, { x: 660, y: 500, vx: 30, vy: -620, life: 0.35 });
    let best = null, bestD = 1700;
    for (const r of state.raiders) {
      if (!r.alive) continue;
      const d = Math.hypot(r.x - state.flight.x, r.z - state.flight.z);
      if (d < bestD) { bestD = d; best = r; }
    }
    const bossD = Math.hypot(state.boss.x - state.flight.x, state.boss.z - state.flight.z);
    if (state.boss.alive && bossD < 1900 && state.sorties.index >= 5) {
      const outcome = damageBossAirship(state.boss, state.cannonDamage);
      if (outcome === "shielded") state.combo.popups.push({ text: "SHIELD HIT — AIM GENERATORS", x: 640, y: 300, life: 1.3, color: "#4dd8ff", big: false });
      if (outcome === "phase2") awardChainScore(state.combo, 600, "SHIELD DOWN!", 640, 286);
      if (outcome === "phase3") awardChainScore(state.combo, 800, "LEVIATHAN BURNING!", 640, 286);
      if (outcome === "killed") completeObjective(state, "boss", "LEVIATHAN DOWN", 2000, audio);
    } else if (best && damageRaider(best, state.cannonDamage)) {
      state.fh.fuel = Math.min(state.fh.maxFuel, state.fh.fuel + state.killFuel);
      completeObjective(state, "kill", best.name + " DOWN", 400, audio);
    } else if (best) {
      state.combo.popups.push({ text: "HIT " + best.name, x: 640, y: 310, life: 0.9, color: "#ffb35c", big: false });
    }
  }

  // Targets: rescue / drop / gates — only the current sortie's kind counts,
  // so a beacon flown past early is still waiting when its sortie comes.
  const sortieKind = ["rescue", "drop", "gates", "escort", "storm", "rescue", "boss"][state.sorties.index];
  const wantedKind = sortieKind === "gates" || sortieKind === "storm" ? "gate" : sortieKind;
  for (const t of state.targets) {
    if (t.done || t.kind !== wantedKind) continue;
    if (checkTargetPass(t, state.flight, state.pickupRadius)) {
      t.done = true;
      if (t.kind === "rescue") {
        state.fh.hull = Math.min(state.fh.maxHull, state.fh.hull + state.medicPatch);
        completeObjective(state, "rescue", "RESCUE!", 400, audio);
      } else if (t.kind === "drop") {
        completeObjective(state, "drop", "MEDICINE DELIVERED", 350 * state.dropBonus, audio);
      } else {
        completeObjective(state, "gates", "GATE!", 250 + state.ringBonus, audio);
      }
      break;
    }
  }

  for (const shot of stepRaidersAi(state.raiders, state.flight, dt, state.flareTimer > 0)) {
    if (shot.hit) hurtPilot(state, shot.damage, audio);
  }
  if (state.sorties.index >= 5) {
    const volley = stepBossAirship(state.boss, state.flight, dt);
    if (volley && volley.hit) hurtPilot(state, volley.damage, audio);
  }

  const verdict = judgeWinLose(state);
  if (verdict.over) {
    if (verdict.win) state.mode = "victory";
    else { state.mode = "lose"; state.loseCause = verdict.cause; }
  }
  return state;
}

export function drawGameFrame(ctx, state) {
  ctx.save();
  if (state.shake > 0) ctx.translate((Math.sin(state.time * 90) * 7), Math.cos(state.time * 80) * 5);
  // World tilts with roll; cockpit stays fixed — camera never fights the pilot.
  ctx.save();
  ctx.translate(640, 360); ctx.rotate(-state.flight.roll * 0.16); ctx.translate(-640, -360);
  drawDawnSkyAndCanyon(ctx, state);
  drawRaidersBalloonAndBoss(ctx, state);
  drawTargetsRingsAndBeacons(ctx, state);
  ctx.restore();
  drawTracersAndFlares(ctx, state);
  const near = nearestActiveTarget(state.targets, state.flight);
  if (state.mode === "play" && near) {
    drawObjectiveArrow(ctx, state, bearingToTargetDeg(state.flight, near.target), near.distance);
  }
  drawCockpitFrameAndInstruments(ctx, state);
  drawFlightHud(ctx, state);
  drawRadarMinimap(ctx, state);
  drawScoreDamagePopups(ctx, state);
  if (state.mode === "title") drawTitleTutorial(ctx, state);
  if (state.mode === "draft") drawDraftScreen(ctx, state);
  if (state.mode === "victory") drawVictoryGrade(ctx, state);
  drawCrashOrLandingVerdict(ctx, state);
  ctx.restore();
}

// Deterministic screenshot states: rich frames rendered synchronously on load.
export function applyShotState(state, shot) {
  const f = state.flight;
  if (shot === "cover") {
    state.mode = "play"; state.time = 42;
    Object.assign(f, { x: 0, z: 3600, alt: 560, headingDeg: 4, pitch: 0.06, roll: 0.22, speedKts: 148, throttle: 0.82, verticalSpeed: 9, onGround: false });
    state.combo.score = 28400; state.combo.chain = 8; state.combo.maxChain = 9;
    state.fh.hull = 76; state.fh.fuel = 63; state.fh.flares = 9;
    state.sorties.index = 6; state.sorties.progress = 0;
    state.sorties.rescues = 3; state.sorties.gates = 7; state.sorties.kills = 2;
    state.ownedUpgrades = ["turbo", "cannon", "winch", "flare", "medic"];
    state.ownedNames = ["DAWN TURBOCHARGER", "TWIN NOSE CANNON", "RESCUE WINCH", "FLARE RACK x12", "FIELD MEDIC KIT"];
    state.boss.z = 5300; state.boss.alt = 650; state.boss.phase = 2; state.boss.shieldUp = false; state.boss.hp = 430;
    state.raiders[0].x = -480; state.raiders[0].z = 4850; state.raiders[0].alt = 580;
    state.raiders[1].x = 500; state.raiders[1].z = 4900; state.raiders[1].alt = 620;
    state.raiders[2].alive = false;
    state.raiders[3].x = 640; state.raiders[3].z = 5250; state.raiders[3].alt = 500;
    state.targets.forEach((t, i) => { t.done = i < 8; });
    state.targets[8].x = 0; state.targets[8].z = 4280; state.targets[8].alt = 565; state.targets[8].done = false;
    state.combo.popups = [
      { text: "+3200 RESCUE!", x: 380, y: 452, life: 1.5, color: "#ffe94d", big: true },
      { text: "CHAIN x8", x: 380, y: 500, life: 1.5, color: "#4dffea", big: true },
      { text: "-12 HULL!", x: 905, y: 470, life: 1.4, color: "#ff4d4d", big: true },
    ];
    state.tracers = [{ x: 620, y: 470, vx: -30, vy: -620, life: 0.3 }, { x: 670, y: 470, vx: 30, vy: -620, life: 0.3 }];
    state.flareFx = [{ x: 360, y: 460, life: 1 }, { x: 930, y: 480, life: 1 }];
  } else if (shot === "title") {
    state.mode = "title"; state.time = 1;
    Object.assign(f, { x: 0, z: -520, alt: 260, headingDeg: 0, pitch: 0.03, roll: 0.05, speedKts: 96, throttle: 0.55, onGround: false });
    state.combo.score = 0;
  } else if (shot === "draft") {
    state.mode = "draft"; state.time = 30;
    Object.assign(f, { x: 0, z: 2400, alt: 480, headingDeg: 352, pitch: 0.04, roll: -0.12, speedKts: 122, throttle: 0.6, verticalSpeed: 4, onGround: false });
    state.combo.score = 12600; state.combo.chain = 5; state.combo.maxChain = 6;
    state.fh.hull = 84; state.fh.fuel = 71;
    state.sorties.index = 2; state.sorties.progress = 1; state.sorties.rescues = 1; state.sorties.drops = 1;
    state.ownedUpgrades = ["turbo", "winch"];
    state.ownedNames = ["DAWN TURBOCHARGER", "RESCUE WINCH"];
    state.draftChoices = draftThreeUpgrades(createSeededRng(99), state.ownedUpgrades);
    state.targets.forEach((t, i) => { t.done = i < 3; });
  } else if (shot === "victory") {
    state.mode = "victory"; state.time = 468;
    Object.assign(f, { x: 0, z: -720, alt: 270, headingDeg: 0, pitch: 0.02, roll: 0, speedKts: 82, throttle: 0.3, onGround: false, landed: true, landingScore: 460 });
    state.combo.score = 58750; state.combo.chain = 6; state.combo.maxChain = 11;
    state.fh.hull = 68; state.fh.fuel = 41;
    state.sorties.index = 6; state.sorties.rescues = 4; state.sorties.gates = 9; state.sorties.kills = 5; state.sorties.done = true;
    state.ownedUpgrades = ["turbo", "cannon", "winch", "flare", "medic", "tank"];
    state.ownedNames = ["DAWN TURBOCHARGER", "TWIN NOSE CANNON", "RESCUE WINCH", "FLARE RACK x12", "FIELD MEDIC KIT", "LONG-RANGE TANKS"];
    state.boss.alive = false; state.boss.hp = 0;
    state.raiders.forEach((r) => { r.alive = false; });
  }
  return state;
}

function bootBrowserGame() {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const params = new URLSearchParams(window.location.search);
  const shot = params.get("shot");
  let state = createGameState();
  const input = createInputState();
  const audio = createAudioEngine();
  if (shot) {
    applyShotState(state, shot);
    drawGameFrame(ctx, state);
    return; // deterministic still frame for screenshots
  }
  attachKeyboardMouse(input, canvas, () => startAudioEngine(audio));
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (input.mutePressed) audio.muted = !audio.muted;
    if (input.restartPressed) state = createGameState();
    if (state.mode === "title" && input.confirmPressed) state.mode = "play";
    else if (state.mode === "draft" && input.draftPick >= 0 && state.draftChoices[input.draftPick]) {
      applyDraftChoice(state, state.draftChoices[input.draftPick]);
      state.mode = "play";
    } else if (input.pausePressed && state.mode === "play") state.mode = "pause";
    else if (input.pausePressed && state.mode === "pause") state.mode = "play";
    stepGameSimulation(state, input, dt, audio);
    setEngineSound(audio, state.flight.throttle, state.flight.speedKts);
    drawGameFrame(ctx, state);
    consumeOneShotKeys(input);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
if (typeof document !== "undefined") bootBrowserGame();
