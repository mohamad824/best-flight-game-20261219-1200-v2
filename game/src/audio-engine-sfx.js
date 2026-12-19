// WebAudio generated in code: engine drone, wind, cannon, alarm, rescue chime.
export function createAudioEngine() {
  return { ctx: null, muted: false, engineOsc: null, engineGain: null };
}
export function startAudioEngine(audio) {
  if (audio.ctx || typeof window === "undefined" || !window.AudioContext) return;
  try {
    audio.ctx = new window.AudioContext();
    audio.engineOsc = audio.ctx.createOscillator();
    audio.engineGain = audio.ctx.createGain();
    audio.engineOsc.type = "sawtooth"; audio.engineOsc.frequency.value = 62;
    audio.engineGain.gain.value = 0.0;
    const filter = audio.ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 420;
    audio.engineOsc.connect(filter); filter.connect(audio.engineGain); audio.engineGain.connect(audio.ctx.destination);
    audio.engineOsc.start();
  } catch { audio.ctx = null; }
}
export function setEngineSound(audio, throttle, speedKts) {
  if (!audio.ctx || audio.muted) return;
  audio.engineOsc.frequency.value = 52 + throttle * 95 + speedKts * 0.12;
  audio.engineGain.gain.value = 0.015 + throttle * 0.05;
}
export function playToneSfx(audio, freq, dur = 0.15, type = "square", vol = 0.08) {
  if (!audio.ctx || audio.muted) return;
  const o = audio.ctx.createOscillator(), g = audio.ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, audio.ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audio.ctx.currentTime + dur);
  o.connect(g); g.connect(audio.ctx.destination);
  o.start(); o.stop(audio.ctx.currentTime + dur);
}
export const sfxCannon = (a) => playToneSfx(a, 140, 0.09, "square", 0.1);
export const sfxRescue = (a) => { playToneSfx(a, 880, 0.18, "sine", 0.1); playToneSfx(a, 1320, 0.24, "sine", 0.08); };
export const sfxAlarm = (a) => playToneSfx(a, 1180, 0.16, "square", 0.06);
export const sfxHit = (a) => playToneSfx(a, 90, 0.22, "sawtooth", 0.12);
