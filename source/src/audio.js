// ============================================================================
// audio: procedural underwater ambience (no sample files)
// ============================================================================
// A fixed Web Audio graph, built on the first click / key / touch and driven by a 10 Hz timer, not the frame loop.
// Layers: rumble, surface wash, water rush (follows camera speed), drone, bubbles, chimes and distant whale calls.
let AC, OUT, muted = false;
const VOL = 0.78; // master level: about -18.5 LUFS, peaks near -5.5 dBFS
function mkSound(ac) {
  const sr = ac.sampleRate;
  // node of class C with options o, connected to every node / param in `to`; sources start at once
  const N = (C, o, ...to) => { const n = new C(ac, o); for (const d of to) n.connect(d); if (n.start) n.start(); return n; };
  const G = (gain, ...to) => N(GainNode, { gain }, ...to);
  const BQ = (type, frequency, Q, ...to) => N(BiquadFilterNode, { type, frequency, Q }, ...to);
  const lfo = (frequency, depth, to) => N(OscillatorNode, { frequency }, G(depth, to));
  const noise = (secs, f) => { const n = sr * secs | 0, b = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: sr }); f(b.getChannelData(0), n); f(b.getChannelData(1), n); return b; };
  // seamless brown noise loop (the end cross-fades into the start)
  const nb = noise(11, (d, n) => { for (let i = 0, b = 0; i < n + 4096; i++) { b = (b + 0.02 * (rnd() * 2 - 1)) / 1.02; if (i < n) d[i] = b * 3.5; else { const k = (i - n) / 4096; d[i - n] = d[i - n] * k + b * 3.5 * (1 - k); } } });
  // reverb impulse: 5 s of noise that fades out and gets darker
  const ir = noise(5, (d, n) => { for (let i = 0, b = 0; i < n; i++) { const t = i / sr; b += (rnd() * 2 - 1 - b) * (0.04 + 0.5 * exp(-t * 2)); d[i] = b * (1 - exp(-t * 30)) * exp(-t * 1.5) * (1 - i / n); } });

  const lim = N(DynamicsCompressorNode, { threshold: -6, knee: 6, ratio: 20, attack: 0.003, release: 0.3 }, ac.destination);
  const out = OUT = G(0, lim), wet = N(ConvolverNode, { buffer: ir }, out);
  const src = (playbackRate, ...to) => N(AudioBufferSourceNode, { buffer: nb, loop: true, playbackRate }, ...to);
  // rumble
  const rum = G(0.34, out); src(1, BQ('lowpass', 150, 0.7, rum)); lfo(0.07, 0.11, rum.gain); lfo(0.113, 0.08, rum.gain);
  // surface wash + water rush: the same noise played at another speed, so the loops never line up
  const wash = G(0.25, out), wave = G(1, wash), rush = G(0, out), rushF = BQ('bandpass', 300, 0.9, rush);
  src(0.63, BQ('bandpass', 420, 0.5, wave), rushF); lfo(0.09, 0.3, wave.gain); lfo(0.151, 0.25, wave.gain);
  // drone: stacked fifths on D, each note a pair of slightly detuned sines that slowly beat
  const pad = G(1, out, G(1.5, wet));
  [73.42, 110, 164.81, 246.94, 369.99].forEach((f, i) => { const g = G(0.022 - i * 0.003, pad); N(OscillatorNode, { frequency: f }, g); N(OscillatorNode, { frequency: f + rr(0.03, 0.11) }, g); });
  // pooled voices: oscillator -> envelope -> pan -> dry + reverb
  const pool = (n, send, type) => Array.from({ length: n }, () => { const p = N(StereoPannerNode, {}, out, G(send, wet)), g = G(0, p); return { p, g, o: N(OscillatorNode, { type }, g) }; });
  const bub = pool(4, 0.12), chime = pool(3, 1.2), whale = pool(2, 2, 'triangle');
  // one note: pitch glides f0 -> f1 over dur, level rises to vol in att then dies away
  const play = (vs, t, f0, f1, dur, vol, att) => {
    const v = vs.shift(), f = v.o.frequency, g = v.g.gain; vs.push(v);
    v.p.pan.setValueAtTime(rr(-0.7, 0.7), t);
    f.setValueAtTime(f0, t); f.exponentialRampToValueAtTime(f1, t + dur);
    g.setValueAtTime(0, t); g.linearRampToValueAtTime(vol, t + att); g.setTargetAtTime(0, t + att, (dur - att) / 5);
  };
  const NOTES = [0, 2, 5, 7, 9, 12, 14, 17, 19]; // D major pentatonic, in semitones above A4
  let lt = ac.currentTime, tB = lt + 1.5, tC = lt + 5, tW = lt + 12, lx = F[CX], ly = F[CY], lz = F[CZ];
  out.gain.setTargetAtTime(VOL, lt, 1);
  window._sfx = (kind, amt = 1) => {
    const t0 = ac.currentTime + 0.02;
    if (kind === 'stroke' && amt > 0.25) {
      for (let i = 0; i < 2; i++) {
        const f = rr(260, 520);
        play(bub, t0 + i * 0.05, f, f * 1.45, 0.08, 0.022 * min(amt, 1), 0.01);
      }
    } else if (kind === 'summon') {
      // Stage 1: arcane runic chimes -> Stage 2: abyssal beam rumble -> Stage 3/4: Kraken resonant horn call
      [440, 554.37, 659.25, 880].forEach((f, i) => play(chime, t0 + i * 0.16, f, f * 1.02, 4.2, 0.045, 0.03));
      for (let i = 0; i < 6; i++) { const f = rr(320, 950); play(bub, t0 + 1.6 + i * 0.11, f, f * 1.9, 0.12, 0.065, 0.01); }
      play(whale, t0 + 1.7, 92, 62, 2.8, 0.14, 0.35);
      play(whale, t0 + 3.4, 145, 195, 2.4, 0.12, 0.4);
      play(whale, t0 + 5.6, 118, 68, 3.6, 0.16, 0.55);
    } else if (kind === 'smash') {
      play(whale, t0, 98, 42, 0.65, 0.17, 0.02);
      for (let i = 0; i < 4; i++) { const f = rr(280, 680); play(bub, t0 + i * 0.04, f, f * 1.65, 0.11, 0.06, 0.01); }
    } else if (kind === 'spin') {
      [293.66, 440, 587.33].forEach((f, i) => play(chime, t0 + i * 0.09, f, f * 1.12, 2.4, 0.04, 0.04));
      for (let i = 0; i < 6; i++) { const f = rr(360, 960); play(bub, t0 + i * 0.16, f, f * 1.8, 0.14, 0.05, 0.01); }
    } else if (kind === 'rocket') {
      play(whale, t0, 74, 215, 2.1, 0.15, 0.18);
      for (let i = 0; i < 7; i++) { const f = rr(420, 1250); play(bub, t0 + i * 0.12, f, f * 2.1, 0.12, 0.055, 0.01); }
    } else if (kind === 'slam') {
      play(whale, t0, 115, 34, 1.4, 0.22, 0.015);
      [220, 329.63, 440, 659.25].forEach((f, i) => play(chime, t0 + i * 0.05, f, f * 0.99, 3.6, 0.05, 0.02));
      for (let i = 0; i < 7; i++) { const f = rr(240, 880); play(bub, t0 + i * 0.05, f, f * 1.85, 0.14, 0.075, 0.01); }
    }
  };
  return () => {
    const now = ac.currentTime, t = now + 0.05, dt = now - lt;
    if (dt <= 0) return;
    let v = hypot(F[CX] - lx, F[CY] - ly, F[CZ] - lz) / dt; if (v > 60) v = 0; // ignore jumps to a viewpoint
    lt = now; lx = F[CX]; ly = F[CY]; lz = F[CZ];
    rush.gain.setTargetAtTime(0.5 * pow(min(v / 26, 1), 1.2), t, 0.3); rushF.frequency.setTargetAtTime(220 + v * 14, t, 0.3);
    const s = clamp(1 + ly / 30, 0, 1); wash.gain.setTargetAtTime(0.25 + 0.55 * s * s, t, 0.5);
    if (t > tB) { // a burst of 1-6 bubbles: short rising blips, smaller bubbles higher and shorter
      let tt = t;
      for (let n = 1 + rnd() * rnd() * 6 | 0; n--;) { const f = rr(380, 1300); play(bub, tt, f, f * rr(1.4, 2.2), 0.05 + 40 / f, rr(0.03, 0.08), 0.006); tt += rr(0.07, 0.2); }
      tB = tt + rr(0.5, 5);
    }
    if (t > tC) { const f = 440 * pow(2, NOTES[rnd() * 9 | 0] / 12); play(chime, t, f, f, 5, rr(0.02, 0.04), 0.03); tC = t + rr(2.5, 9); }
    if (t > tW) { // a phrase of 2-3 slow glides
      let tt = t;
      for (let n = 2 + rnd() * 2 | 0; n--;) { const f = rr(170, 380), d = rr(1.6, 3.2); play(whale, tt, f, f * rr(0.6, 1.7), d, 0.08, d * 0.4); tt += d * 0.8; }
      tW = tt + rr(20, 50);
    }
  };
}
// called on every click / key / touch: builds the graph once and resumes it when the browser allows
function sound() {
  try {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    if (!AC) { AC = new C({ latencyHint: 'playback' }); setInterval(mkSound(AC), 100); }
    if (AC.state === 'suspended' && !document.hidden) AC.resume().catch(() => 0);
  } catch {}
}
const mute = () => {
  muted = !muted;
  if (!OUT || !AC) return;
  try { OUT.gain.setTargetAtTime(muted ? 0 : VOL, AC.currentTime, 0.08); } catch {}
};
document.addEventListener('visibilitychange', () => { if (AC) try { document.hidden ? AC.suspend() : AC.resume().catch(() => 0); } catch {} });
