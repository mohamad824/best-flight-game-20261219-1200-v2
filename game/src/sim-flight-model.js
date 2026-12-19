// Real flight model: throttle, pitch, roll, stall, overspeed, landing quality.
export function createFlightState() {
  return {
    x: 0, z: 0, alt: 0, headingDeg: 0, pitch: 0, roll: 0,
    speedKts: 0, throttle: 0, verticalSpeed: 0, onGround: true,
    stalled: false, overspeed: false, crashed: false, crashCause: "",
    landed: false, landingScore: 0, gearDown: true,
  };
}
export function stepFlightModel(f, input, dt, opts = {}) {
  const climbPenalty = opts.climbPenalty || 0;
  const thrustPower = opts.thrustPower || 1;
  if (input.throttleUp) f.throttle = Math.min(1, f.throttle + dt * 0.7);
  if (input.throttleDown) f.throttle = Math.max(0, f.throttle - dt * 0.9);
  if (input.pitchUp) f.pitch = Math.min(0.55, f.pitch + dt * 0.9);
  if (input.pitchDown) f.pitch = Math.max(-0.55, f.pitch - dt * 0.9);
  if (!input.pitchUp && !input.pitchDown) f.pitch *= Math.pow(0.4, dt);
  if (input.rollLeft) f.roll = Math.max(-1, f.roll - dt * 2.2);
  if (input.rollRight) f.roll = Math.min(1, f.roll + dt * 2.2);
  if (!input.rollLeft && !input.rollRight) f.roll *= Math.pow(0.25, dt);
  if (input.mouseSteer) { f.roll += (input.mouseX * 0.9 - f.roll) * dt * 3; f.pitch += (-input.mouseY * 0.45 - f.pitch) * dt * 3; }

  const targetSpeed = f.throttle * 210 * thrustPower - f.pitch * 55 - climbPenalty * 18;
  f.speedKts += (targetSpeed - f.speedKts) * Math.min(1, dt * 0.55);
  f.speedKts = Math.max(0, f.speedKts);
  f.stalled = !f.onGround && f.speedKts < 52;
  f.overspeed = f.speedKts > 195;

  f.headingDeg = (f.headingDeg + f.roll * dt * 42 + 360) % 360;
  const rad = (f.headingDeg * Math.PI) / 180;
  const groundSpeed = f.speedKts * 0.514; // knots to m/s-ish world units
  f.x += Math.sin(rad) * groundSpeed * dt * 2.2;
  f.z += Math.cos(rad) * groundSpeed * dt * 2.2;

  if (f.onGround) {
    f.verticalSpeed = 0;
    if (f.speedKts > 68 && f.pitch > 0.08) { f.onGround = false; f.alt = 2; }
  } else {
    let climb = f.pitch * f.speedKts * 0.16 - climbPenalty * 6;
    if (f.stalled) climb = -22;
    f.verticalSpeed = climb;
    f.alt += climb * dt * 2.4;
    if (f.alt <= 0) {
      f.alt = 0;
      const gentle = Math.abs(climb) < 10 && f.speedKts < 100 && Math.abs(f.roll) < 0.4;
      if (gentle) {
        f.onGround = true; f.landed = true;
        f.landingScore = Math.round(500 - Math.abs(climb) * 40 - Math.max(0, f.speedKts - 70) * 6);
      } else {
        f.crashed = true;
        f.crashCause = f.speedKts >= 95 ? "TOO FAST INTO THE STRIP" : Math.abs(f.roll) >= 0.35 ? "WING STRUCK THE GROUND" : "HARD IMPACT — SINK RATE TOO HIGH";
      }
    }
    if (f.alt > 2400) f.alt = 2400;
  }
  return f;
}
export function crashIntoTerrain(f, cause) {
  f.crashed = true; f.crashCause = cause; f.speedKts = 0;
  return cause;
}
export function flightWarnings(f, fuel) {
  const w = [];
  if (f.stalled) w.push("STALL! NOSE DOWN");
  if (f.overspeed) w.push("OVERSPEED!");
  if (fuel < 18) w.push("LOW FUEL");
  if (!f.onGround && f.alt < 90 && f.verticalSpeed < -8) w.push("PULL UP!");
  return w;
}
