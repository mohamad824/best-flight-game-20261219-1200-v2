// Keyboard + mouse steering: W/S throttle, arrows/A/D fly, Space cannon.
export function createInputState() {
  return {
    throttleUp: false, throttleDown: false, pitchUp: false, pitchDown: false,
    rollLeft: false, rollRight: false, fire: false, flare: false, dropCargo: false,
    mouseSteer: false, mouseX: 0, mouseY: 0, pausePressed: false, restartPressed: false,
    mutePressed: false, confirmPressed: false, draftPick: -1,
  };
}
export function attachKeyboardMouse(input, canvas, onAnyKey) {
  const down = (e) => {
    const k = e.key.toLowerCase();
    if (k === "w") input.throttleUp = true;
    if (k === "s") input.throttleDown = true;
    if (k === "arrowup") input.pitchUp = true;
    if (k === "arrowdown") input.pitchDown = true;
    if (k === "a" || k === "arrowleft") input.rollLeft = true;
    if (k === "d" || k === "arrowright") input.rollRight = true;
    if (k === " ") { input.fire = true; e.preventDefault(); }
    if (k === "f") input.flare = true;
    if (k === "x") input.dropCargo = true;
    if (k === "p") input.pausePressed = true;
    if (k === "r") input.restartPressed = true;
    if (k === "m") input.mutePressed = true;
    if (k === "enter") input.confirmPressed = true;
    if (k === "1" || k === "2" || k === "3") input.draftPick = Number(k) - 1;
    if (onAnyKey) onAnyKey(k);
  };
  const up = (e) => {
    const k = e.key.toLowerCase();
    if (k === "w") input.throttleUp = false;
    if (k === "s") input.throttleDown = false;
    if (k === "arrowup") input.pitchUp = false;
    if (k === "arrowdown") input.pitchDown = false;
    if (k === "a" || k === "arrowleft") input.rollLeft = false;
    if (k === "d" || k === "arrowright") input.rollRight = false;
    if (k === " ") input.fire = false;
    if (k === "f") input.flare = false;
  };
  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  canvas.addEventListener("mousemove", (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = ((e.clientX - r.left) / r.width) * 2 - 1;
    input.mouseY = ((e.clientY - r.top) / r.height) * 2 - 1;
    input.mouseSteer = true;
  });
  canvas.addEventListener("mousedown", () => { input.fire = true; });
  canvas.addEventListener("mouseup", () => { input.fire = false; });
  canvas.addEventListener("click", (e) => {
    const r = canvas.getBoundingClientRect();
    const fx = (e.clientX - r.left) / r.width;
    if (fx < 0.36) input.draftPick = 0; else if (fx < 0.66) input.draftPick = 1; else input.draftPick = 2;
    input.confirmPressed = true;
  });
}
export function consumeOneShotKeys(input) {
  input.pausePressed = false; input.restartPressed = false;
  input.mutePressed = false; input.confirmPressed = false;
  input.dropCargo = false; input.draftPick = -1;
}
