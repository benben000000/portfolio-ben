// ============================================================================
// kraken animation controller: 3-state locomotion (IDLE, SWIMMING, ENRAGING)
// & pooled underwater boss VFX (silt clouds, 3D rock debris, splashes, sparks)
// ============================================================================

const KRAKEN_CFG = {
  idleDur: 11.0,
  idleHoverY: 7.2,
  swimCycleDur: 2.65,
  swimCycles: 4,
  swimOrbitR: 8.8,
  swimBaseY: 8.8,
  introDur: 1.55,
  enrageDur: 13.5,
  s1End: 3.6,
  s2End: 6.8,
  s3End: 9.8,
  diveApexY: 21.8,
  slamY: 2.85,
  dampPos: 6.8,
  dampRot: 8.5,
  dampPose: 9.2,
  dampGlow: 7.5,
};

// --- Pooled Billowing Seabed Silt Ring Buffer (premultiplied alpha, GPU animated)
const SILT_MAX = 96;
const siltBuf = new Float32Array(SILT_MAX * 12);
let siltHead = 0, siltCount = 0, siltDirty = false, siltMaxEnd = 0;

function spawnSilt(x, y, z, vx, vy, vz, r0, r1, dur, cyanAmt = 0) {
  const o = (siltHead % SILT_MAX) * 12;
  siltHead = (siltHead + 1) % SILT_MAX;
  if (siltCount < SILT_MAX) siltCount++;
  const now = F[TIME];
  if (now + dur > siltMaxEnd) siltMaxEnd = now + dur;
  siltBuf[o] = x; siltBuf[o + 1] = y; siltBuf[o + 2] = z; siltBuf[o + 3] = r0;
  siltBuf[o + 4] = vx; siltBuf[o + 5] = vy; siltBuf[o + 6] = vz; siltBuf[o + 7] = r1;
  siltBuf[o + 8] = now; siltBuf[o + 9] = dur; siltBuf[o + 10] = rnd(); siltBuf[o + 11] = cyanAmt;
  siltDirty = true;
}

// --- Pooled 3D Tumbling Rock Debris Chunks (instanced meshes[14] on pSolid)
const DEBRIS_MAX = 48;
const debrisBuf = new Float32Array(DEBRIS_MAX * 12);
const debrisSim = new Float32Array(DEBRIS_MAX * 12); // x,y,z,vx,vy,vz,rx,ry,rz,age,dur,sc
let debrisHead = 0, debrisCount = 0, debrisActive = false;

function spawnDebris(x, y, z, vx, vy, vz, sc, dur) {
  const o = (debrisHead % DEBRIS_MAX) * 12;
  debrisHead = (debrisHead + 1) % DEBRIS_MAX;
  debrisSim[o] = x; debrisSim[o + 1] = y; debrisSim[o + 2] = z;
  debrisSim[o + 3] = vx; debrisSim[o + 4] = vy; debrisSim[o + 5] = vz;
  debrisSim[o + 6] = rr(0, TAU); debrisSim[o + 7] = rr(0, TAU); debrisSim[o + 8] = rr(-5, 5);
  debrisSim[o + 9] = 0.001; debrisSim[o + 10] = dur; debrisSim[o + 11] = sc;
  debrisActive = true;
}

function writeKrakenQuat(buf, o, pit, yaw, rol) {
  const cy = cos(yaw * 0.5), sy = sin(yaw * 0.5);
  const cp = cos(pit * 0.5), sp = sin(pit * 0.5);
  const cr = cos(rol * 0.5), sr = sin(rol * 0.5);
  buf[o]     = cy * sp * cr + sy * cp * sr;
  buf[o + 1] = sy * cp * cr - cy * sp * sr;
  buf[o + 2] = cy * cp * sr - sy * sp * cr;
  buf[o + 3] = cy * cp * cr + sy * sp * sr;
}

function updateDebris(dt, floorY, ibDebris) {
  if (!debrisActive) { debrisCount = 0; return; }
  const drag = exp(-dt * 1.35);
  let n = 0;
  for (let i = 0; i < DEBRIS_MAX; i++) {
    const s = i * 12;
    let age = debrisSim[s + 9], dur = debrisSim[s + 10];
    if (age <= 0 || age >= dur) { debrisSim[s + 9] = 0; continue; }
    age += dt;
    debrisSim[s + 9] = age;
    debrisSim[s + 4] -= 10.5 * dt;
    debrisSim[s + 3] *= drag; debrisSim[s + 4] *= drag; debrisSim[s + 5] *= drag;
    debrisSim[s] += debrisSim[s + 3] * dt;
    debrisSim[s + 1] += debrisSim[s + 4] * dt;
    debrisSim[s + 2] += debrisSim[s + 5] * dt;
    if (debrisSim[s + 1] < floorY + 0.28) {
      debrisSim[s + 1] = floorY + 0.28;
      if (debrisSim[s + 4] < 0) debrisSim[s + 4] *= -0.35;
      debrisSim[s + 3] *= 0.65; debrisSim[s + 5] *= 0.65;
    }
    const spin = debrisSim[s + 8];
    debrisSim[s + 6] += spin * dt; debrisSim[s + 7] += spin * 1.3 * dt;
    const fade = 1 - sstep(dur * 0.72, dur, age);
    const sc = debrisSim[s + 11] * fade;
    if (sc <= 0.01) continue;
    const d = n++ * 12;
    debrisBuf[d] = debrisSim[s]; debrisBuf[d + 1] = debrisSim[s + 1]; debrisBuf[d + 2] = debrisSim[s + 2]; debrisBuf[d + 3] = sc;
    writeKrakenQuat(debrisBuf, d + 4, debrisSim[s + 6], debrisSim[s + 7], spin * age * 0.5);
    debrisBuf[d + 8] = 6; debrisBuf[d + 9] = (i * 0.17) % 1; debrisBuf[d + 10] = 0; debrisBuf[d + 11] = 0;
  }
  debrisCount = n;
  if (n > 0) Q.writeBuffer(ibDebris, 0, debrisBuf, 0, n * 12);
  else debrisActive = false;
}

// --- Pooled Short-Lived Additive Boss VFX (Cyan Splash Crowns, Vortex Rings, Bioluminescent Sparks)
const KFX_MAX = 96;
const kfxPool = new Float32Array(KFX_MAX * 12); // mode,x,y,z,rx,ry,rz,hw,hh,ux,uy,uz
const kfxMeta = new Float32Array(KFX_MAX * 3); // spawnTime, dur, extra
let kfxHead = 0, kfxCount = 0;

function spawnBossHolo(mode, x, y, z, rx, ry, rz, hw, hh, ux, uy, uz, dur, extra = 0) {
  const slot = kfxHead % KFX_MAX;
  kfxHead = (kfxHead + 1) % KFX_MAX;
  if (kfxCount < KFX_MAX) kfxCount++;
  const o = slot * 12, m = slot * 3;
  kfxPool[o] = mode; kfxPool[o + 1] = x; kfxPool[o + 2] = y; kfxPool[o + 3] = z;
  kfxPool[o + 4] = rx; kfxPool[o + 5] = ry; kfxPool[o + 6] = rz; kfxPool[o + 7] = hw;
  kfxPool[o + 8] = hh; kfxPool[o + 9] = ux; kfxPool[o + 10] = uy; kfxPool[o + 11] = uz;
  kfxMeta[m] = F[TIME]; kfxMeta[m + 1] = dur; kfxMeta[m + 2] = extra;
}

function spawnSplashCrown(x, y, z, rad, h, dur, panels = 4) {
  for (let p = 0; p < panels; p++) {
    const a = (p / panels) * PI + rr(-0.18, 0.18);
    spawnBossHolo(13, x, y + h * 0.45, z, cos(a), 0, sin(a), rad, h * 0.55, 0, 1, 0, dur, p * 0.15);
  }
}

// --- Kraken Animation State Machine (Damped Blending + Physical Whip-Chain Delays)
const ARM_SPEEDS = [1.00, 1.17, 0.89, 1.24, 0.94, 1.13, 0.86, 1.09];
const KSM = {
  state: 'DORMANT',
  stT: 0,
  intro: false,
  stage: 0,
  hitMask: 0,
  swimAng: 0,
  patrolCount: 0,
  shakeAmp: 0,
  x: 86, y: -44, z: -46, sc: 0,
  yaw: 0, pit: 0, rol: 0,
  mantle: 0, glow: 1,
  swim: 0, spin: 0, rocket: 0,
  armClock: new Float32Array([0.0, 1.35, 2.80, 4.15, 0.75, 2.15, 3.60, 5.05]),
  freq: 1.35, waveAmp: 1.0, curlAmt: 1.05,
  trailX: 86, trailY: -44, trailZ: -46,
  trailVX: 0, trailVY: 0, trailVZ: 0,
  yawLag: 0, yawLagVel: 0,
  splayTip: 0, splayTipVel: 0,
  smash: new Float32Array(8),
  smashTip: new Float32Array(8),
  smashTipVel: new Float32Array(8),
  camFollow: false,
};

function isKrakenAwake() { return KSM.state !== 'DORMANT'; }

function setKrakenState(nextState, customT = 0, withIntro = false) {
  const C = PF_DATA?.colosseum;
  if (!C) return;
  if (KSM.state === 'DORMANT') {
    KSM.x = C.x; KSM.y = C.y + KRAKEN_CFG.idleHoverY; KSM.z = C.z;
    KSM.trailX = KSM.x; KSM.trailY = KSM.y; KSM.trailZ = KSM.z;
    KSM.trailVX = KSM.trailVY = KSM.trailVZ = 0;
    KSM.yawLag = KSM.yawLagVel = 0;
    KSM.sc = 1.0; KSM.yaw = C.yaw; KSM.pit = 0; KSM.rol = 0;
  }
  KSM.state = nextState;
  KSM.stT = customT;
  KSM.intro = withIntro;
  KSM.hitMask = 0;
  KSM.stage = 0;
  if (nextState === 'SWIMMING') {
    KSM.swimAng = atan2(KSM.z - C.z, KSM.x - C.x);
    if (hypot(KSM.x - C.x, KSM.z - C.z) < 2) KSM.swimAng = C.yaw;
  }
}

function triggerKrakenSummon(mode = 'enrage') {
  const C = PF_DATA?.colosseum; if (!C) return;
  const firstSummon = KSM.state === 'DORMANT';
  if (firstSummon) {
    KSM.x = C.x; KSM.y = C.y - 1.5; KSM.z = C.z; KSM.sc = 0.2;
    KSM.trailX = KSM.x; KSM.trailY = KSM.y; KSM.trailZ = KSM.z;
    KSM.trailVX = KSM.trailVY = KSM.trailVZ = 0;
    KSM.yawLag = KSM.yawLagVel = KSM.splayTip = KSM.splayTipVel = 0;
    KSM.yaw = C.yaw; KSM.pit = 0; KSM.rol = 0;
    KSM.mantle = 0; KSM.glow = 2.0;
    KSM.swim = KSM.spin = KSM.rocket = 0;
    KSM.smash.fill(0); KSM.smashTip.fill(0); KSM.smashTipVel.fill(0);
    setKrakenState('ENRAGING', 0, true);
    if (window._sfx) window._sfx('summon');
  } else if (mode === 'swim') {
    setKrakenState(KSM.state === 'SWIMMING' ? 'IDLE' : 'SWIMMING', 0, false);
  } else {
    setKrakenState('ENRAGING', 0, false);
    if (window._sfx) window._sfx('smash');
  }
  // Frame Colosseum arena from viewing rim
  const camX = C.x + C.fx * 13.6 + C.rx * 0.5, camZ = C.z + C.fz * 13.6 + C.rz * 0.5, camY = C.y + 3.8;
  camTween.on = true; camTween.t = 0; camTween.dur = 0.85;
  camTween.sx = F[CX]; camTween.sy = F[CY]; camTween.sz = F[CZ]; camTween.syaw = F[YAW]; camTween.spit = F[PIT];
  camTween.tx = camX; camTween.ty = camY; camTween.tz = camZ;
  camTween.tyaw = atan2(C.x - camX, -(C.z - camZ));
  camTween.tpit = atan2((C.y + 5.8) - camY, hypot(C.x - camX, C.z - camZ));
}

function updateKrakenAnim(dt, ibKraken, ibDebris, ibSilt) {
  const C = PF_DATA?.colosseum;
  const t = F[TIME];
  F[YAW] -= krakenShakeX; F[PIT] -= krakenShakeY;
  krakenShakeX = krakenShakeY = 0;
  krakenDraw = 0;
  if (!C) return;

  const vfxMul = LV > 1 ? 0.5 : 1.0;

  if (KSM.state !== 'DORMANT') {
    KSM.stT += dt;
    const prevYaw = KSM.yaw;
    let tgtX = C.x, tgtY = C.y + KRAKEN_CFG.idleHoverY, tgtZ = C.z, tgtSc = 1.0;
    let tgtYaw = KSM.yaw, tgtPit = 0, tgtRol = 0;
    let tgtMantle = 0, tgtGlow = 1.05, tgtSwim = 0, tgtSpin = 0, tgtRocket = 0;
    let tgtFreq = 1.35, tgtWaveAmp = 1.0, tgtCurl = 1.05;
    const tgtSmash = [0, 0, 0, 0, 0, 0, 0, 0];
    const shortestYaw = (target) => KSM.yaw + (((target - KSM.yaw) % TAU + PI * 3) % TAU - PI);

    if (KSM.state === 'IDLE') {
      tgtX = C.x + sin(t * 0.45) * 0.35;
      tgtY = C.y + KRAKEN_CFG.idleHoverY + sin(t * 1.32 - 0.5) * 0.42;
      tgtZ = C.z + cos(t * 0.38) * 0.35;
      tgtYaw = shortestYaw(atan2(F[CX] - KSM.x, F[CZ] - KSM.z));
      tgtPit = 0.042 * cos(t * 1.1);
      tgtRol = 0.035 * sin(t * 0.85);
      tgtMantle = 0.36 * sin(t * 1.32);
      tgtGlow = 1.05 + 0.15 * sin(t * 1.32);
      tgtFreq = 1.35; tgtWaveAmp = 1.0; tgtCurl = 1.05;
      if (KSM.stT >= KRAKEN_CFG.idleDur) setKrakenState('SWIMMING', 0, false);

    } else if (KSM.state === 'SWIMMING') {
      const cycDur = KRAKEN_CFG.swimCycleDur;
      const cyc = (KSM.stT / cycDur) % 1;
      let angVel = 0.20;
      if (cyc < 0.34) {
        // Phase 1: Intake swell & tentacle gather
        const u = cyc / 0.34;
        angVel = mix(0.24, 0.16, u);
        tgtMantle = 0.85 * sin(u * PI * 0.85);
        tgtSwim = -0.32 * sin(u * PI);
        tgtPit = mix(-0.32, -0.52, u);
        tgtRol = 0.08;
        tgtGlow = 1.15;
        tgtFreq = 1.8; tgtWaveAmp = 0.85; tgtCurl = 1.15;
      } else if (cyc < 0.72) {
        // Phase 2: Jet thrust (sharp contraction + horizontal mantle-first pitch + fast trailing ripples)
        const u = (cyc - 0.34) / 0.38;
        angVel = mix(0.18, 0.78, sin(u * PI));
        tgtMantle = -0.92 * sin(min(u * 1.35, 1) * PI * 0.65);
        tgtSwim = 1.0 * sstep(0.0, 0.25, u);
        tgtPit = -0.82;
        tgtRol = 0.14;
        tgtGlow = 1.55;
        tgtFreq = 6.4; tgtWaveAmp = 1.15; tgtCurl = 0.45;
        if (rnd() < dt * 28 * vfxMul) {
          const sx = cos(KSM.yaw) * 0.3, sz = -sin(KSM.yaw) * 0.3;
          spawnDynBub(KSM.x + rr(-0.8, 0.8) + sx, KSM.y + rr(-0.5, 0.6), KSM.z + rr(-0.8, 0.8) + sz, rr(0.04, 0.11), rr(0.8, 1.8), rr(0.9, 1.7));
          if (rnd() < 0.35) spawnBossHolo(14, KSM.x + rr(-1.4, 1.4), KSM.y + rr(-0.6, 0.4), KSM.z + rr(-1.4, 1.4), sx, 0.1, sz, 0.12, 0.9, -sin(KSM.yaw), 0.1, -cos(KSM.yaw), 0.45);
        }
      } else {
        // Phase 3: Glide & recovery flare
        const u = (cyc - 0.72) / 0.28;
        angVel = mix(0.45, 0.20, u);
        tgtMantle = mix(-0.35, 0.12, u);
        tgtSwim = mix(0.82, 0.06, u);
        tgtPit = mix(-0.68, -0.28, u);
        tgtRol = mix(0.12, 0.04, u);
        tgtGlow = 1.18;
        tgtFreq = mix(4.2, 1.6, u); tgtWaveAmp = 0.95; tgtCurl = mix(0.55, 1.05, u);
      }
      KSM.swimAng += angVel * dt;
      const r = KRAKEN_CFG.swimOrbitR;
      tgtX = C.x + cos(KSM.swimAng) * r;
      tgtZ = C.z + sin(KSM.swimAng) * r;
      tgtY = C.y + KRAKEN_CFG.swimBaseY + sin(KSM.swimAng * 2) * 1.1;
      // Tangent direction (-sin, cos) -> yaw for mantle-first movement (local -Z leads along tangent)
      const moveX = -sin(KSM.swimAng), moveZ = cos(KSM.swimAng);
      tgtYaw = shortestYaw(atan2(-moveX, -moveZ));
      if (KSM.stT >= cycDur * KRAKEN_CFG.swimCycles) {
        KSM.patrolCount++;
        if (KSM.patrolCount % 3 === 0 && hypot(F[CX] - C.x, F[CZ] - C.z) < 42) {
          setKrakenState('ENRAGING', 0, false);
        } else {
          setKrakenState('IDLE', 0, false);
        }
      }

    } else if (KSM.state === 'ENRAGING') {
      const introD = KSM.intro ? KRAKEN_CFG.introDur : 0;
      const ct = KSM.stT - introD;

      if (ct < 0) {
        // Portal summoning emergence beam before Stage 1
        KSM.stage = 0;
        const u = clamp(KSM.stT / introD, 0, 1);
        tgtX = C.x; tgtZ = C.z;
        tgtY = mix(C.y - 1.2, C.y + 6.6, sstep(0.15, 1.0, u));
        tgtSc = mix(0.28, 1.0, sstep(0.05, 0.72, u));
        tgtYaw = shortestYaw(C.yaw);
        tgtGlow = 2.6;
        const beamPow = sstep(0, 0.35, u) * (1 - sstep(0.7, 1.1, u));
        for (let p = 0; p < 2; p++) {
          const ba = C.yaw + p * PI * 0.5;
          pushDynHolo(C.x, C.y + 13.0, C.z, 2.2 + beamPow, cos(ba), 0, -sin(ba), 13.5, 0, 1, 0, 9 + clamp(beamPow * 0.95, 0.08, 0.96));
        }
        pushDynHolo(C.x, C.y + 0.30, C.z, 4.1, C.rx, 0, C.rz, 4.1, C.fx, 0.01, C.fz, 8 + clamp(beamPow * 0.95, 0.1, 0.95));
        if (rnd() < dt * 36 * vfxMul) spawnDynBub(C.x + rr(-1.4, 1.4), C.y + 0.4, C.z + rr(-1.4, 1.4), rr(0.07, 0.2), rr(2.4, 4.6), rr(1.6, 2.8));
        KSM.shakeAmp = max(KSM.shakeAmp, 0.010 * beamPow);

      } else if (ct < KRAKEN_CFG.s1End) {
        // === STAGE 1: WHIP-CRACK TENTACLE SMASHES (Base snaps first, flexible tips lash after) ===
        KSM.stage = 1;
        tgtX = C.x; tgtZ = C.z; tgtGlow = 1.95;
        tgtFreq = 3.2; tgtWaveAmp = 1.15; tgtCurl = 0.90;
        if (ct < 1.25) {
          // Smash 1: viewer-left front arms (6, 7)
          const u = ct / 1.25;
          tgtYaw = shortestYaw(C.yaw + 0.16);
          tgtRol = u < 0.70 ? mix(-0.08, 0.14, u / 0.70) : mix(0.14, -0.18, sstep(0.70, 0.9, u));
          tgtY = C.y + mix(5.4, 6.4, sin(u * PI));
          const sm = u < 0.54 ? mix(-0.1, -0.96, sstep(0, 0.54, u)) : u < 0.70 ? mix(-0.96, 1.0, (u - 0.54) / 0.16) : mix(1.0, 0.15, (u - 0.70) / 0.30);
          tgtSmash[6] = sm; tgtSmash[7] = sm * 0.92; tgtSmash[5] = sm * 0.35;
          if (ct >= 0.84 && !(KSM.hitMask & 1)) {
            KSM.hitMask |= 1;
            const ix = C.x - C.rx * 5.0 + C.fx * 3.8, iz = C.z - C.rz * 5.0 + C.fz * 3.8, iy = C.y + 0.32;
            spawnSplashCrown(ix, iy, iz, 2.5, 3.2, 0.78, 4);
            spawnBossHolo(10, ix, iy + 0.15, iz, 1, 0, 0, 4.4, 4.4, 0, 0, 1, 0.85);
            const nc = round(16 * vfxMul), nd = round(10 * vfxMul);
            for (let k = 0; k < nc; k++) {
              const a = rnd() * TAU, sp = rr(1.8, 5.4);
              spawnSilt(ix + cos(a) * 0.8, iy + rr(0.2, 0.7), iz + sin(a) * 0.8, cos(a) * sp, rr(0.9, 2.6), sin(a) * sp, rr(1.0, 1.5), rr(2.4, 3.8), rr(1.5, 2.3), k < 4 ? 0.25 : 0.04);
              spawnDynBub(ix + rr(-1.4, 1.4), iy + 0.2, iz + rr(-1.4, 1.4), rr(0.06, 0.18), rr(2.0, 4.0), rr(1.2, 2.2));
            }
            for (let k = 0; k < nd; k++) {
              const a = rnd() * TAU, sp = rr(2.5, 6.8);
              spawnDebris(ix + rr(-0.6, 0.6), iy + 0.35, iz + rr(-0.6, 0.6), cos(a) * sp, rr(4.5, 8.8), sin(a) * sp, rr(0.18, 0.38), rr(1.4, 2.4));
            }
            KSM.shakeAmp = 0.016;
            if (window._sfx) window._sfx('smash');
          }
        } else if (ct < 2.45) {
          // Smash 2: viewer-right front arms (0, 1)
          const u = (ct - 1.25) / 1.20;
          tgtYaw = shortestYaw(C.yaw - 0.18);
          tgtRol = u < 0.66 ? mix(0.08, -0.14, u / 0.66) : mix(-0.14, 0.20, sstep(0.66, 0.88, u));
          tgtY = C.y + mix(6.6, 7.6, sin(u * PI));
          const sm = u < 0.50 ? mix(-0.1, -1.0, sstep(0, 0.50, u)) : u < 0.68 ? mix(-1.0, 1.0, (u - 0.50) / 0.18) : mix(1.0, 0.15, (u - 0.68) / 0.32);
          tgtSmash[0] = sm; tgtSmash[1] = sm * 0.94; tgtSmash[2] = sm * 0.38;
          if (ct >= 2.04 && !(KSM.hitMask & 2)) {
            KSM.hitMask |= 2;
            const ix = C.x + C.rx * 5.0 + C.fx * 3.8, iz = C.z + C.rz * 5.0 + C.fz * 3.8, iy = C.y + 0.32;
            spawnSplashCrown(ix, iy, iz, 2.4, 3.0, 0.72, 4);
            spawnBossHolo(10, ix, iy + 0.15, iz, 1, 0, 0, 4.4, 4.4, 0, 0, 1, 0.85);
            const nc = round(14 * vfxMul), nd = round(9 * vfxMul);
            for (let k = 0; k < nc; k++) {
              const a = rnd() * TAU, sp = rr(1.5, 5.4);
              spawnSilt(ix + cos(a) * 0.7, iy + rr(0.1, 0.6), iz + sin(a) * 0.7, cos(a) * sp, rr(0.8, 2.5), sin(a) * sp, rr(1.0, 1.5), rr(2.4, 3.8), rr(1.4, 2.2), k < 4 ? 0.25 : 0.04);
              spawnDynBub(ix + rr(-1.4, 1.4), iy + 0.2, iz + rr(-1.4, 1.4), rr(0.06, 0.18), rr(2.0, 4.2), rr(1.2, 2.2));
            }
            for (let k = 0; k < nd; k++) {
              const a = rnd() * TAU, sp = rr(2.6, 7.0);
              spawnDebris(ix + rr(-0.6, 0.6), iy + 0.35, iz + rr(-0.6, 0.6), cos(a) * sp, rr(4.8, 9.2), sin(a) * sp, rr(0.18, 0.38), rr(1.4, 2.4));
            }
            KSM.shakeAmp = 0.017;
            if (window._sfx) window._sfx('smash');
          }
        } else {
          // Smash 3: Heavy sweep-slam right front/side + recoil tilt
          const u = (ct - 2.45) / 1.15;
          tgtYaw = shortestYaw(C.yaw - 0.32);
          tgtRol = 0.22 * sin(u * PI);
          tgtPit = 0.14 * sin(u * PI);
          tgtY = C.y + mix(7.0, 6.0, sstep(0.4, 0.9, u));
          const sm = u < 0.46 ? mix(-0.15, -1.0, sstep(0, 0.46, u)) : u < 0.64 ? mix(-1.0, 1.0, (u - 0.46) / 0.18) : mix(1.0, 0.1, (u - 0.64) / 0.36);
          tgtSmash[0] = sm; tgtSmash[1] = sm; tgtSmash[2] = sm * 0.75; tgtSmash[6] = -0.35;
          if (ct >= 3.12 && !(KSM.hitMask & 4)) {
            KSM.hitMask |= 4;
            const ix = C.x + C.rx * 5.8 + C.fx * 2.5, iz = C.z + C.rz * 5.8 + C.fz * 2.5, iy = C.y + 0.32;
            spawnSplashCrown(ix, iy, iz, 2.6, 3.2, 0.75, 4);
            spawnBossHolo(10, ix, iy + 0.15, iz, 1, 0, 0, 4.8, 4.8, 0, 0, 1, 0.85);
            const nc = round(16 * vfxMul), nd = round(10 * vfxMul);
            for (let k = 0; k < nc; k++) {
              const a = rnd() * TAU, sp = rr(1.8, 5.8);
              spawnSilt(ix + cos(a) * 0.8, iy + rr(0.1, 0.6), iz + sin(a) * 0.8, cos(a) * sp, rr(0.9, 2.7), sin(a) * sp, rr(1.0, 1.5), rr(2.5, 4.0), rr(1.4, 2.3), k < 4 ? 0.28 : 0.05);
              spawnDynBub(ix + rr(-1.6, 1.6), iy + 0.2, iz + rr(-1.6, 1.6), rr(0.06, 0.2), rr(2.2, 4.5), rr(1.3, 2.4));
            }
            for (let k = 0; k < nd; k++) {
              const a = rnd() * TAU, sp = rr(2.8, 7.4);
              spawnDebris(ix + rr(-0.7, 0.7), iy + 0.35, iz + rr(-0.7, 0.7), cos(a) * sp, rr(5.0, 9.6), sin(a) * sp, rr(0.20, 0.42), rr(1.5, 2.5));
            }
            KSM.shakeAmp = 0.019;
            if (window._sfx) window._sfx('smash');
          }
        }
        // Emit trailing cyan water streaks & bubbles along whipping tentacle tips
        for (let k = 0; k < 8; k++) {
          if (abs(KSM.smashTipVel[k]) > 3.2 && rnd() < dt * 42 * vfxMul) {
            const az = KSM.yaw + (k / 8) * TAU + 0.3927 - KSM.yawLag * 0.7;
            const wr = mix(3.2, 7.6, clamp(KSM.smashTip[k], 0, 1));
            const wy = KSM.y + mix(4.2, -3.5, clamp((KSM.smashTip[k] + 1) * 0.5, 0, 1));
            const wx = KSM.x + sin(az) * wr, wz = KSM.z + cos(az) * wr;
            spawnDynBub(wx + rr(-0.5, 0.5), wy + rr(-0.4, 0.4), wz + rr(-0.5, 0.5), rr(0.05, 0.14), rr(1.5, 3.2), rr(0.9, 1.6));
            spawnBossHolo(14, wx, wy, wz, cos(az), 0, -sin(az), 0.18, 1.45, 0, 1, 0, 0.32);
          }
        }

      } else if (ct < KRAKEN_CFG.s2End) {
        // === STAGE 2: HELICOPTER SPIN (High-Curvature Whip Disc + Trailing Water/Bubble Streaks) ===
        KSM.stage = 2;
        const u = (ct - KRAKEN_CFG.s1End) / (KRAKEN_CFG.s2End - KRAKEN_CFG.s1End);
        if (!(KSM.hitMask & 8)) { KSM.hitMask |= 8; if (window._sfx) window._sfx('spin'); }
        tgtX = C.x; tgtZ = C.z;
        tgtY = C.y + 5.1;
        tgtPit = 0.04; tgtRol = 0;
        tgtSpin = sin(min(u * 1.15, 1) * PI * 0.85) > 0.2 ? 1.0 : mix(1.0, 0.25, u);
        if (u > 0.86) tgtSpin = mix(1.0, 0.15, (u - 0.86) / 0.14);
        tgtGlow = 2.35;
        tgtMantle = -0.25;
        tgtFreq = 5.8; tgtWaveAmp = 1.25; tgtCurl = 0.75;
        const omega = 11.4 * pow(max(sin(u * PI), 1e-4), 0.72);
        KSM.yaw += omega * dt;
        tgtYaw = KSM.yaw;

        // 4 layered horizontal cyan whirlpool vortex rings
        const ringPow = sin(u * PI);
        for (let r = 0; r < 4; r++) {
          const rad = 5.4 + r * 1.65 + 0.55 * sin(t * 6 + r);
          const ry = C.y + 2.5 + r * 0.95;
          const ra = t * (4.2 + r * 1.1) + r * 1.5;
          pushDynHolo(C.x, ry, C.z, rad, cos(ra), 0, sin(ra), rad, -sin(ra), 0, cos(ra), 10 + clamp(ringPow * 0.95, 0.1, 0.96));
        }
        // Tip whip streaks & swirling bubbles emitted from the 8 lagged arm tips
        for (let k = 0; k < 8; k++) {
          if (rnd() < dt * 10 * vfxMul) {
            const tipAz = KSM.yaw + (k / 8) * TAU + 0.3927 - KSM.yawLag * 0.92;
            const rr0 = rr(6.8, 9.2), sx = sin(tipAz), cz = cos(tipAz);
            const tx = -cz, tz = sx;
            spawnDynBub(C.x + sx * rr0, KSM.y - rr(0.1, 0.9), C.z + cz * rr0, rr(0.05, 0.15), rr(1.2, 2.8), rr(0.9, 1.8));
            spawnBossHolo(14, C.x + sx * rr0, KSM.y - 0.35, C.z + cz * rr0, tx, 0, tz, 0.22, 1.55, -tx, 0.08, -tz, 0.38);
          }
        }
        if (rnd() < dt * 16 * vfxMul) {
          const a = rnd() * TAU, rr0 = rr(6.2, 10.2);
          spawnSilt(C.x + cos(a) * rr0, C.y + 0.45, C.z + sin(a) * rr0, -sin(a) * 3.8 + cos(a) * 1.5, rr(0.6, 1.6), cos(a) * 3.8 + sin(a) * 1.5, 1.0, 2.8, 1.4, 0.55);
          if (rnd() < 0.28) spawnDebris(C.x + cos(a) * rr0, C.y + 0.4, C.z + sin(a) * rr0, -sin(a) * 4.5, rr(3.2, 6.2), cos(a) * 4.5, rr(0.16, 0.30), 1.3);
        }

      } else if (ct < KRAKEN_CFG.s3End) {
        // === STAGE 3: UPWARD ROCKET SWIM (Vertical Mantle +Y, Fast Trailing Ripples -Y) ===
        KSM.stage = 3;
        const u = (ct - KRAKEN_CFG.s2End) / (KRAKEN_CFG.s3End - KRAKEN_CFG.s2End);
        tgtX = C.x; tgtZ = C.z;
        tgtYaw = shortestYaw(C.yaw);
        tgtFreq = 6.8; tgtWaveAmp = 1.15; tgtCurl = 0.45;
        if (u < 0.18) {
          // Crouch & intake swell right before launch
          const cU = u / 0.18;
          tgtY = mix(C.y + 5.1, C.y + 4.2, cU);
          tgtMantle = 0.85 * cU;
          tgtRocket = mix(0, 0.35, cU);
          tgtGlow = 2.0;
        } else {
          // Vertical launch upward toward sunlit god-rays
          const lU = (u - 0.18) / 0.82;
          if (!(KSM.hitMask & 16)) { KSM.hitMask |= 16; if (window._sfx) window._sfx('rocket'); }
          const launchEase = 1 - pow(1 - lU, 2.0);
          tgtY = mix(C.y + 4.2, C.y + KRAKEN_CFG.diveApexY, launchEase);
          tgtMantle = -0.95;
          tgtRocket = 1.0;
          tgtGlow = 2.55;
          // Vertical jet-stream column of rising bubbles & cyan water streaks + floor wash
          if (rnd() < dt * 65 * vfxMul) {
            const a = rnd() * TAU, rr0 = rr(0.2, 1.45);
            spawnDynBub(KSM.x + cos(a) * rr0, KSM.y - rr(2.5, 9.0), KSM.z + sin(a) * rr0, rr(0.06, 0.22), rr(4.5, 8.5), rr(1.2, 2.4));
            if (rnd() < 0.55) {
              spawnBossHolo(14, KSM.x + cos(a) * rr0, KSM.y - rr(2.0, 9.5), KSM.z + sin(a) * rr0, cos(a), 0, -sin(a), 0.20, 2.1, 0, -1, 0, 0.38);
            }
          }
          if (lU < 0.45) {
            pushDynHolo(C.x, C.y + 0.36, C.z, 3.8 + lU * 6.0, C.rx, 0, C.rz, 3.8 + lU * 6.0, C.fx, 0, C.fz, 10.65);
            if (rnd() < dt * 18 * vfxMul) {
              const a = rnd() * TAU;
              spawnSilt(C.x + cos(a) * 1.4, C.y + 0.45, C.z + sin(a) * 1.4, cos(a) * 4.5, rr(1.2, 3.0), sin(a) * 4.5, 0.9, 2.8, 1.3, 0.7);
            }
          }
          // Gentle vertical framing assist when standing inside arena watching
          if (!drag && !kf && !kb && !kl && !kr && !camTween.on && hypot(F[CX] - C.x, F[CZ] - C.z) < 28) {
            const wantPit = clamp(atan2(KSM.y - 2 - F[CY], hypot(C.x - F[CX], C.z - F[CZ])), -0.8, 0.95);
            F[PIT] += (wantPit - F[PIT]) * (1 - exp(-dt * 2.2));
          }
        }

      } else if (ct < KRAKEN_CFG.enrageDur) {
        // === STAGE 4: AERIAL SLAM DOWN (Head-First Dive -> Center Impact + Splay + Shockwave) ===
        KSM.stage = 4;
        const u = (ct - KRAKEN_CFG.s3End) / (KRAKEN_CFG.enrageDur - KRAKEN_CFG.s3End); // 0..1 over 3.7s
        tgtX = C.x; tgtZ = C.z;
        tgtYaw = shortestYaw(C.yaw);
        tgtFreq = 3.2; tgtWaveAmp = 1.05; tgtCurl = 1.12;
        if (u < 0.16) {
          // Apex flip & gather dive pose
          const aU = u / 0.16;
          tgtY = C.y + KRAKEN_CFG.diveApexY;
          tgtPit = mix(0, 0.62, aU);
          tgtRocket = mix(1.0, -0.95, aU);
          tgtMantle = -0.65;
          tgtGlow = 2.7;
          pushDynHolo(C.x, C.y + 0.30, C.z, 4.3, C.rx, 0, C.rz, 4.3, C.fx, 0.01, C.fz, 8.92);
        } else if (u < 0.35) {
          // Plunge downward onto glowing hexagram summoning circle
          const dU = (u - 0.16) / 0.19;
          tgtY = mix(C.y + KRAKEN_CFG.diveApexY, C.y + KRAKEN_CFG.slamY, dU * dU);
          tgtPit = 0.60;
          tgtRocket = -1.0;
          tgtMantle = -0.85;
          tgtGlow = mix(2.7, 3.6, dU);
          pushDynHolo(C.x, C.y + 0.32, C.z, 4.5, C.rx, 0, C.rz, 4.5, C.fx, 0.01, C.fz, 8.95);
          if (rnd() < dt * 60 * vfxMul) {
            const a = rnd() * TAU;
            spawnDynBub(KSM.x + cos(a) * 1.1, KSM.y + rr(0.5, 4.0), KSM.z + sin(a) * 1.1, rr(0.06, 0.18), rr(1.5, 3.5), rr(1.0, 1.8));
            spawnBossHolo(14, KSM.x + cos(a) * 0.9, KSM.y - 0.8, KSM.z + sin(a) * 0.9, cos(a), 0, -sin(a), 0.22, 2.2, 0, 1, 0, 0.32);
          }
          if (!drag && !kf && !kb && !kl && !kr && !camTween.on && hypot(F[CX] - C.x, F[CZ] - C.z) < 28) {
            const wantPit = clamp(atan2(KSM.y + 1.5 - F[CY], hypot(C.x - F[CX], C.z - F[CZ])), -0.8, 0.95);
            F[PIT] += (wantPit - F[PIT]) * (1 - exp(-dt * 4.5));
          }
        } else if (u < 0.70) {
          // MEGA-SLAM IMPACT & SYMMETRIC BOSS ROAR SPLAY!
          tgtY = C.y + KRAKEN_CFG.slamY;
          tgtPit = 0.03; tgtRol = 0;
          tgtRocket = 0;
          tgtSpin = -1.10;
          tgtMantle = 0.45 * sin((u - 0.35) * 12);
          tgtGlow = mix(3.85, 2.6, (u - 0.35) / 0.35);
          if (!(KSM.hitMask & 32)) {
            KSM.hitMask |= 32;
            KSM.y = tgtY; KSM.pit = 0.06; KSM.rocket = 0; KSM.spin = -1.0; KSM.glow = 3.85;
            spawnSplashCrown(C.x, C.y + 0.35, C.z, 5.2, 5.6, 1.05, 6);
            spawnBossHolo(10, C.x, C.y + 0.42, C.z, 1, 0, 0, 12.5, 12.5, 0, 0, 1, 1.35);
            spawnBossHolo(10, C.x, C.y + 0.65, C.z, 0.7, 0, 0.7, 16.0, 16.0, -0.7, 0, 0.7, 1.55);
            const ns = round(24 * vfxMul), nd = round(22 * vfxMul), nb = round(36 * vfxMul);
            for (let k = 0; k < ns; k++) {
              const a = (k / ns) * TAU + rr(-0.12, 0.12), sp = rr(3.8, 10.2), rr0 = rr(1.8, 4.2);
              spawnSilt(C.x + cos(a) * rr0, C.y + rr(0.3, 1.3), C.z + sin(a) * rr0, cos(a) * sp, rr(1.0, 3.6), sin(a) * sp, rr(1.1, 1.7), rr(2.6, 4.2), rr(1.8, 2.8), k % 3 === 0 ? 0.25 : 0.04);
            }
            for (let k = 0; k < nd; k++) {
              const a = rnd() * TAU, sp = rr(3.2, 9.8);
              spawnDebris(C.x + cos(a) * rr(0.6, 2.5), C.y + 0.45, C.z + sin(a) * rr(0.6, 2.5), cos(a) * sp, rr(6.5, 12.5), sin(a) * sp, rr(0.22, 0.48), rr(1.8, 2.9));
            }
            for (let k = 0; k < nb; k++) {
              const a = rnd() * TAU, rr0 = rr(0.8, 5.8);
              spawnDynBub(C.x + cos(a) * rr0, C.y + 0.35, C.z + sin(a) * rr0, rr(0.08, 0.26), rr(2.8, 6.0), rr(1.6, 3.0));
            }
            KSM.shakeAmp = 0.036;
            if (window._sfx) window._sfx('slam');
          }
          // Expanding secondary floor shockwave ripple during hold
          const hw = (u - 0.35) / 0.35;
          const swR = 2.6 + hw * 14.5;
          pushDynHolo(C.x, C.y + 0.38, C.z, swR, 1, 0, 0, swR, 0, 0, 1, 10 + clamp((1 - hw) * 0.95, 0.05, 0.95));
          if (!drag && !kf && !kb && !kl && !kr && !camTween.on && hypot(F[CX] - C.x, F[CZ] - C.z) < 28) {
            const wantPit = clamp(atan2((C.y + 4.4) - F[CY], hypot(C.x - F[CX], C.z - F[CZ])), -0.8, 0.95);
            F[PIT] += (wantPit - F[PIT]) * (1 - exp(-dt * 4.2));
          }
        } else {
          // Smooth rise & blend back into calm hovering IDLE
          const rU = (u - 0.70) / 0.30;
          tgtY = mix(C.y + KRAKEN_CFG.slamY, C.y + KRAKEN_CFG.idleHoverY, sstep(0, 1, rU));
          tgtSpin = mix(-1.05, 0, sstep(0, 0.85, rU));
          tgtGlow = mix(2.4, 1.1, rU);
          tgtMantle = mix(0.2, 0, rU);
        }

      } else {
        setKrakenState('IDLE', 0, false);
      }
    }

    // Damped spring-exponential pose interpolation (zero abrupt snapping)
    const dPos = 1 - exp(-dt * KRAKEN_CFG.dampPos);
    const dRot = 1 - exp(-dt * KRAKEN_CFG.dampRot);
    const dPose = 1 - exp(-dt * KRAKEN_CFG.dampPose);
    const dGlow = 1 - exp(-dt * KRAKEN_CFG.dampGlow);
    KSM.x += (tgtX - KSM.x) * dPos;
    KSM.y += (tgtY - KSM.y) * dPos;
    KSM.z += (tgtZ - KSM.z) * dPos;
    KSM.sc += (tgtSc - KSM.sc) * dPose;
    KSM.yaw += (tgtYaw - KSM.yaw) * dRot;
    KSM.pit += (tgtPit - KSM.pit) * dRot;
    KSM.rol += (tgtRol - KSM.rol) * dRot;
    KSM.mantle += (tgtMantle - KSM.mantle) * dPose;
    KSM.glow += (tgtGlow - KSM.glow) * dGlow;
    KSM.swim += (tgtSwim - KSM.swim) * dPose;
    KSM.spin += (tgtSpin - KSM.spin) * dPose;
    KSM.rocket += (tgtRocket - KSM.rocket) * dPose;
    KSM.freq += (tgtFreq - KSM.freq) * dPose;
    KSM.waveAmp += (tgtWaveAmp - KSM.waveAmp) * dPose;
    KSM.curlAmt += (tgtCurl - KSM.curlAmt) * dPose;
    for (let k = 0; k < 8; k++) {
      KSM.smash[k] += (tgtSmash[k] - KSM.smash[k]) * dPose;
      KSM.armClock[k] += KSM.freq * ARM_SPEEDS[k] * dt;
    }

    // Physical follow-through springs (2 sub-steps for rock-solid stability across all FPS)
    const subN = dt > 0.025 ? 2 : 1, hDt = min(dt / subN, 0.025);
    const yawRate = (KSM.yaw - prevYaw) / max(dt, 1e-4);
    const tgtYawLag = clamp(yawRate * 0.22, -1.65, 1.65);
    for (let st = 0; st < subN; st++) {
      // 3D world trail anchor chasing body pos
      KSM.trailVX += ((KSM.x - KSM.trailX) * 28 - KSM.trailVX * 6.2) * hDt;
      KSM.trailVY += ((KSM.y - KSM.trailY) * 28 - KSM.trailVY * 6.2) * hDt;
      KSM.trailVZ += ((KSM.z - KSM.trailZ) * 28 - KSM.trailVZ * 6.2) * hDt;
      KSM.trailX += KSM.trailVX * hDt; KSM.trailY += KSM.trailVY * hDt; KSM.trailZ += KSM.trailVZ * hDt;
      // Rotational yaw whip-lag
      KSM.yawLagVel += ((tgtYawLag - KSM.yawLag) * 42 - KSM.yawLagVel * 6.8) * hDt;
      KSM.yawLag += KSM.yawLagVel * hDt;
      // Base-to-tip delayed splay whip
      KSM.splayTipVel += ((KSM.spin - KSM.splayTip) * 95 - KSM.splayTipVel * 9.0) * hDt;
      KSM.splayTip += KSM.splayTipVel * hDt;
      // Base-to-tip delayed smash whip-crack
      for (let k = 0; k < 8; k++) {
        KSM.smashTipVel[k] += ((KSM.smash[k] - KSM.smashTip[k]) * 135 - KSM.smashTipVel[k] * 10.5) * hDt;
        KSM.smashTip[k] += KSM.smashTipVel[k] * hDt;
      }
    }
    let lagX = KSM.trailX - KSM.x, lagY = KSM.trailY - KSM.y, lagZ = KSM.trailZ - KSM.z;
    const lagLen = hypot(lagX, lagY, lagZ);
    if (lagLen > 2.8) { const inv = 2.8 / lagLen; lagX *= inv; lagY *= inv; lagZ *= inv; }

    // Camera shake decay
    if (KSM.shakeAmp > 0.0005) {
      krakenShakeX = sin(t * 41) * KSM.shakeAmp;
      krakenShakeY = cos(t * 49) * KSM.shakeAmp * 0.75;
      KSM.shakeAmp *= exp(-dt * 4.8);
    } else {
      KSM.shakeAmp = 0;
    }

    // Pack 9 Kraken GPU instances (1 Head + 8 Arms, 24 floats = 96 bytes each)
    if (KSM.sc > 0.002) {
      krakenDraw = 1;
      krakenBuf[0] = KSM.x; krakenBuf[1] = KSM.y; krakenBuf[2] = KSM.z; krakenBuf[3] = KSM.sc;
      writeKrakenQuat(krakenBuf, 4, KSM.pit, KSM.yaw, KSM.rol);
      krakenBuf[8] = -1; krakenBuf[9] = 0; krakenBuf[10] = KSM.mantle; krakenBuf[11] = KSM.glow;
      krakenBuf[12] = KSM.swim; krakenBuf[13] = KSM.spin; krakenBuf[14] = 0; krakenBuf[15] = KSM.rocket;
      krakenBuf[16] = 0; krakenBuf[17] = 0; krakenBuf[18] = 0; krakenBuf[19] = 0;
      krakenBuf[20] = 0; krakenBuf[21] = 0; krakenBuf[22] = 0; krakenBuf[23] = 0;

      for (let k = 0; k < 8; k++) {
        const o = (k + 1) * 24;
        krakenBuf[o] = KSM.x; krakenBuf[o + 1] = KSM.y; krakenBuf[o + 2] = KSM.z; krakenBuf[o + 3] = KSM.sc;
        krakenBuf[o + 4] = krakenBuf[4]; krakenBuf[o + 5] = krakenBuf[5]; krakenBuf[o + 6] = krakenBuf[6]; krakenBuf[o + 7] = krakenBuf[7];
        krakenBuf[o + 8] = k; krakenBuf[o + 9] = KSM.armClock[k]; krakenBuf[o + 10] = KSM.mantle; krakenBuf[o + 11] = KSM.glow;
        krakenBuf[o + 12] = KSM.swim; krakenBuf[o + 13] = KSM.spin; krakenBuf[o + 14] = KSM.smash[k]; krakenBuf[o + 15] = KSM.rocket;
        krakenBuf[o + 16] = lagX; krakenBuf[o + 17] = lagY; krakenBuf[o + 18] = lagZ;
        krakenBuf[o + 19] = KSM.yawLag * (0.92 + (k % 3) * 0.08);
        krakenBuf[o + 20] = KSM.smashTip[k]; krakenBuf[o + 21] = KSM.splayTip; krakenBuf[o + 22] = KSM.waveAmp; krakenBuf[o + 23] = KSM.curlAmt;
      }
      Q.writeBuffer(ibKraken, 0, krakenBuf);
    }
  }

  F[YAW] += krakenShakeX; F[PIT] += krakenShakeY;

  // Flush pooled short-lived Boss Holos (Splashes, Shockwaves, Vortex Sparks)
  for (let i = 0; i < kfxCount; i++) {
    const m = i * 3, age = t - kfxMeta[m], dur = kfxMeta[m + 1];
    if (age < 0 || age > dur) continue;
    const o = i * 12;
    const life = clamp(1 - age / dur, 0.02, 0.98);
    const mode = kfxPool[o];
    const grow = mode === 13 ? 0.72 + (1 - life) * 0.55 : mode === 10 ? 0.45 + (1 - life) * 1.15 : 1.0;
    pushDynHolo(
      kfxPool[o + 1], kfxPool[o + 2], kfxPool[o + 3], kfxPool[o + 7] * grow,
      kfxPool[o + 4], kfxPool[o + 5], kfxPool[o + 6], kfxPool[o + 8] * grow,
      kfxPool[o + 9], kfxPool[o + 10], kfxPool[o + 11], mode + life * 0.98
    );
  }

  // Update 3D tumbling debris & flush dirty silt cloud buffer
  updateDebris(dt, C.y, ibDebris);
  if (siltCount > 0 && t > siltMaxEnd) { siltCount = 0; siltDirty = false; }
  if (siltDirty && siltCount > 0) {
    Q.writeBuffer(ibSilt, 0, siltBuf, 0, siltCount * 12);
    siltDirty = false;
  }
}
