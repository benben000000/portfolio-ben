// ============================================================================
// sunken colosseum, colossal kraken + summoning sequence & 1st-person swim hands
// ============================================================================

// 39: Ruined Colosseum Circular Arena Floor, Broken Tiered Seating & Entrance Causeway
function meshColosseumArena() {
  rseed(401);
  const m = new Mesh();
  // Deep foundation plinth skirt seated into the seabed
  addCylinderRing(m, 0, -1.5, 0, 0.2, 17.6, 1.76, 48, 0.2);

  // Concentric cracked flagstone arena pavement (r = 1.65 .. 8.35 m)
  const arenaSlab = (r0, r1, a0, a1, yTop) => {
    const h = 0.16 + rr(-0.02, 0.02), gap = 0.04;
    const ca0 = cos(a0 + gap / r0), sa0 = sin(a0 + gap / r0);
    const ca1 = cos(a1 - gap / r0), sa1 = sin(a1 - gap / r0);
    const cb0 = cos(a0 + gap / r1), sb0 = sin(a0 + gap / r1);
    const cb1 = cos(a1 - gap / r1), sb1 = sin(a1 - gap / r1);
    const pts = [[ca0 * (r0 + 0.03), sa0 * (r0 + 0.03)], [ca1 * (r0 + 0.03), sa1 * (r0 + 0.03)],
                 [cb1 * (r1 - 0.03), sb1 * (r1 - 0.03)], [cb0 * (r1 - 0.03), sb0 * (r1 - 0.03)]];
    const bot = pts.map((q) => m.v(q[0], yTop - h, q[1], 0.48));
    const top = pts.map((q) => m.v(q[0], yTop + rr(-0.02, 0.02), q[1], 0.96));
    m.quad(top[0], top[1], top[2], top[3]);
    for (let s = 0; s < 4; s++) { const s2 = (s + 1) % 4; m.quad(bot[s], bot[s2], top[s2], top[s]); }
  };
  for (const [r0, r1, n] of [[1.75, 3.1, 14], [3.1, 4.7, 18], [4.7, 6.5, 24], [6.5, 8.35, 30]]) {
    const off = rr(0, TAU);
    for (let k = 0; k < n; k++) if (rnd() > 0.08) arenaSlab(r0, r1, off + k / n * TAU, off + (k + 1) / n * TAU, 0.24);
  }
  // Central 2-tier circular dais for the Summoning Pedestal
  addCylinderRing(m, 0, -0.1, 0, 0.15, 1.85, 0.44, 24, 0.92);
  addCylinderRing(m, 0, 0.16, 0, 0.15, 1.30, 0.34, 24, 0.98);
  // Entrance causeway stepping along +Z (z = 8.3 .. 19.6)
  for (let s = 0; s < 10; s++) {
    const zz = 8.7 + s * 1.05, dy = max(0, s - 6) * 0.06;
    if (rnd() > 0.15) addBox(m, -0.78 + rr(-0.05, 0.05), 0.12 - dy, zz, 0.72, 0.14, 0.44, 0.9);
    if (rnd() > 0.15) addBox(m, 0.78 + rr(-0.05, 0.05), 0.12 - dy, zz, 0.72, 0.14, 0.44, 0.9);
  }

  // Tiered classical seating bowl across 48 sectors with authentic openings & ruin breaches
  const SEGS = 48;
  const arcBlock = (rIn, rOut, y0, y1, a0, a1, aux = 0.85) => {
    const ca0 = cos(a0), sa0 = sin(a0), ca1 = cos(a1), sa1 = sin(a1);
    const bi0 = m.v(ca0 * rIn, y0, sa0 * rIn, aux * 0.6), bi1 = m.v(ca1 * rIn, y0, sa1 * rIn, aux * 0.6);
    const bo0 = m.v(ca0 * rOut, y0, sa0 * rOut, aux * 0.6), bo1 = m.v(ca1 * rOut, y0, sa1 * rOut, aux * 0.6);
    const ti0 = m.v(ca0 * rIn, y1, sa0 * rIn, aux), ti1 = m.v(ca1 * rIn, y1, sa1 * rIn, aux);
    const to0 = m.v(ca0 * rOut, y1, sa0 * rOut, aux), to1 = m.v(ca1 * rOut, y1, sa1 * rOut, aux);
    m.quad(ti0, ti1, to1, to0);
    m.quad(bi1, bi0, bo0, bo1);
    m.quad(bo0, bo1, to1, to0);
    m.quad(bi0, bi1, ti1, ti0);
    m.quad(bi0, bo0, to0, ti0);
    m.quad(bo1, bi1, ti1, to1);
  };
  for (let s = 0; s < SEGS; s++) {
    const a0 = s / SEGS * TAU, a1 = (s + 1) / SEGS * TAU, am = (a0 + a1) * 0.5;
    const daF = abs(atan2(sin(am - PI / 2), cos(am - PI / 2))); // +Z main gateway
    const daB = abs(atan2(sin(am + PI / 2), cos(am + PI / 2))); // -Z rear vault alcove
    const daL = abs(atan2(sin(am - PI), cos(am - PI)));         // -X side passage
    const daR = abs(atan2(sin(am), cos(am)));                   // +X side passage
    if (daF < 0.22) continue; // open front gateway completely
    // Ruined height limit: front flanks are heavily crumbled while rear curved seating is mostly intact
    let maxTier = 6;
    if (daF < 0.78) maxTier = (daF < 0.42 ? 2 : 4) - (s % 2);
    if (daL > 0.18 && daL < 0.46) maxTier = min(maxTier, 3);
    if (abs(am - 0.65) < 0.24) maxTier = min(maxTier, 3);
    // Inner podium ring wall (open at front, rear alcove & side vomitoria)
    if (daB >= 0.14 && daL >= 0.10 && daR >= 0.10) {
      arcBlock(8.25, 8.92, 0.0, daF < 0.5 ? 0.95 : 1.52, a0 + 0.005, a1 - 0.005, 0.88);
    }
    for (let t = 0; t < maxTier; t++) {
      if (daB < 0.14 && t < 3) continue; // rear gladiator tunnel under upper seats
      if ((daL < 0.08 || daR < 0.08) && t < 3) continue;
      if (t === maxTier - 1 && daF < 0.95 && (s * 7) % 3 === 0) continue; // jagged broken top edges
      const rIn = 8.92 + t * 1.06, rOut = rIn + 1.08;
      const yTop = 1.48 + t * 0.52 + rr(-0.04, 0.04);
      arcBlock(rIn, rOut, max(0, yTop - 0.85), yTop, a0 + 0.004, a1 - 0.004, 0.82 + t * 0.02);
    }
    // Outer backing drum under rear perimeter arches
    if (maxTier >= 4) arcBlock(15.25, 16.55, 0.0, 4.35, a0, a1, 0.72);
  }
  // Spilled rubble blocks & collapsed tier fragments inside front-left & front-right breach zones
  for (let i = 0; i < 16; i++) {
    const a = rr(-0.6, 0.6) + (i % 2 ? PI * 0.25 : PI * 0.75), r = rr(6.8, 12.2);
    addBox(m, cos(a) * r, rr(0.18, 0.55), sin(a) * r, rr(0.45, 0.95), rr(0.22, 0.45), rr(0.35, 0.75), 0.75, rr(-0.35, 0.35));
  }
  return m;
}

// 40: Colosseum Outer Arched Colonnade, Broken Twin-Arch Entrance & Fallen Fluted Columns
function meshColosseumArcade() {
  rseed(405);
  const m = new Mesh();
  const addFlutedCol = (cx, y0, cz, r, h, brokenFrac = 1) => {
    const seg = 12, bi = [], ti = [];
    addBox(m, cx, y0 + 0.16, cz, r * 1.38, 0.16, r * 1.38, 0.8);
    addCylinderRing(m, cx, y0 + 0.32, cz, r * 0.2, r * 1.22, 0.18, seg, 0.88);
    for (let s = 0; s < seg; s++) {
      const a = s / seg * TAU, fl = s % 2 ? 0.90 : 1.02;
      const rr0 = r * fl, rr1 = r * fl * 0.90;
      const yTop = y0 + h + (brokenFrac < 1 ? sin(a * 2 + cx) * 0.28 * (1 - brokenFrac) : 0);
      bi.push(m.v(cx + cos(a) * rr0, y0 + 0.50, cz + sin(a) * rr0, 0.85));
      ti.push(m.v(cx + cos(a) * rr1, yTop, cz + sin(a) * rr1, 0.95));
    }
    for (let s = 0; s < seg; s++) { const s2 = (s + 1) % seg; m.quad(bi[s], bi[s2], ti[s2], ti[s]); }
    const topC = m.v(cx, y0 + h, cz, 0.9);
    for (let s = 0; s < seg; s++) m.tri(ti[s], ti[(s + 1) % seg], topC);
    if (brokenFrac >= 0.99) addBox(m, cx, y0 + h + 0.20, cz, r * 1.34, 0.20, r * 1.34, 0.96);
  };
  const addPier = (ang, rad, y0, h, w = 0.55, d = 0.72) => {
    const ca = cos(ang), sa = sin(ang), rx = -sa, rz = ca, px = ca * rad, pz = sa * rad;
    const pts = [[px - rx * w - ca * d, pz - rz * w - sa * d], [px + rx * w - ca * d, pz + rz * w - sa * d],
                 [px + rx * w + ca * d, pz + rz * w + sa * d], [px - rx * w + ca * d, pz - rz * w + sa * d]];
    const b = pts.map((q) => m.v(q[0], y0, q[1], 0.65)), t = pts.map((q) => m.v(q[0], y0 + h, q[1], 0.96));
    m.quad(t[0], t[1], t[2], t[3]);
    for (let s = 0; s < 4; s++) { const s2 = (s + 1) % 4; m.quad(b[s], b[s2], t[s2], t[s]); }
  };
  const addArchSpan = (a0, a1, rad, ySpring, archH, partial = 0) => {
    // partial: 0 full semicircular arch, >0 broken gap leaving haunches near ends
    const pts = [], am = (a0 + a1) * 0.5;
    for (let i = 0; i <= 8; i++) {
      const f = i / 8;
      if (partial && abs(f - 0.5) < partial) { if (pts.length >= 2) { m.sweep(pts, 0.92, 0.62, (p) => [p[0], 0, p[2]], true); pts.length = 0; } continue; }
      const ang = mix(a0, a1, f), th = f * PI;
      pts.push([cos(ang) * rad, ySpring + sin(th) * archH, sin(ang) * rad]);
    }
    if (pts.length >= 2) m.sweep(pts, 0.92, 0.62, (p) => [p[0], 0, p[2]], true);
    if (!partial) { // upper cornice beam
      const cPts = [0, 0.5, 1].map((f) => [cos(mix(a0, a1, f)) * rad, ySpring + archH + 0.68, sin(mix(a0, a1, f)) * rad]);
      m.sweep(cPts, 1.15, 0.44, () => [0, 1, 0], true);
    } else {
      addPier(am - (a1 - a0) * 0.42, rad, ySpring + 0.3, 0.45, 0.35, 0.5);
    }
  };

  // Outer 24-bay perimeter arcade (curved high upper galleries at rear-left & rear-right, crumbled fronts)
  const BAYS = 24, R = 15.95;
  const intact = new Uint8Array(BAYS);
  for (let b = 0; b < BAYS; b++) {
    const a = (b + 0.5) / BAYS * TAU;
    const daF = abs(atan2(sin(a - PI / 2), cos(a - PI / 2))); // +Z front
    const daB = abs(atan2(sin(a + PI / 2), cos(a + PI / 2))); // -Z rear
    // Rear-left & rear-right intact arcade arcs matching Reference Sheet 4
    if (daB < 1.85 && !(abs(a + PI / 2) < 0.28) && !(abs(a - 0.1) < 0.35)) intact[b] = 1;
    const postAng = b / BAYS * TAU;
    const dPostF = abs(atan2(sin(postAng - PI / 2), cos(postAng - PI / 2)));
    if (dPostF < 0.24) continue; // reserved for grand broken twin-arch entrance
    if (intact[b] || intact[(b + BAYS - 1) % BAYS]) {
      addPier(postAng, R, 4.25, 3.05, 0.56, 0.68);
    } else if (dPostF < 0.95) {
      addFlutedCol(cos(postAng) * R, 0.0, sin(postAng) * R, 0.42, rr(2.2, 4.4), 0.65);
    } else {
      addFlutedCol(cos(postAng) * R, 4.25, sin(postAng) * R, 0.40, rr(1.2, 2.4), 0.6);
    }
  }
  for (let b = 0; b < BAYS; b++) {
    const a0 = b / BAYS * TAU, a1 = (b + 1) / BAYS * TAU, am = (a0 + a1) * 0.5;
    if (abs(atan2(sin(am - PI / 2), cos(am - PI / 2))) < 0.24) continue;
    if (intact[b]) addArchSpan(a0, a1, R, 7.15, 1.32, 0);
    else if (intact[(b + 1) % BAYS] || intact[(b + BAYS - 1) % BAYS]) addArchSpan(a0, a1, R, 7.15, 1.32, 0.24);
  }

  // Grand Broken Twin-Arch Entrance Gateway on +Z (Sheet 7 top-left)
  for (const sgn of [-1, 1]) {
    addBox(m, sgn * 1.92, 2.45, 15.85, 0.62, 2.55, 0.72, 0.95); // central rune-carved gateway pier
    addBox(m, sgn * 4.55, 2.25, 15.35, 0.58, 2.35, 0.68, 0.92); // outer flanking arch pier
    // Intact flanking Roman archways on left and right
    const flk = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8 * PI; flk.push([sgn * (3.24 + cos(t) * 1.32), 4.45 + sin(t) * 1.35, 15.6]); }
    m.sweep(flk, 0.88, 0.60, () => [0, 0, 1], true);
    addBox(m, sgn * 3.24, 6.18, 15.6, 1.85, 0.34, 0.76, 0.94);
    // Broken partial arch haunches leaning toward the center breach
    const haunch = [];
    for (let i = 0; i <= 4; i++) { const t = i / 10 * PI; haunch.push([sgn * (1.88 - (1 - cos(t)) * 1.15), 4.75 + sin(t) * 1.45, 15.85]); }
    m.sweep(haunch, 0.95, 0.62, () => [0, 0, 1], true);
  }

  // Ring of interior weathered arena colonnade stumps + fallen column drums (matching Sheet 4 & Sheet 7)
  for (const [x, y, z, r, h] of [
    [-5.8, 0.2, 11.2, 0.36, 3.8], [5.8, 0.2, 11.2, 0.36, 4.1],
    [-8.0, 0.2, 2.6, 0.34, 2.6], [7.8, 0.2, 3.2, 0.34, 2.2],
    [-6.6, 0.2, -5.8, 0.35, 3.1], [6.8, 0.2, -5.2, 0.35, 3.4],
    [-3.2, 0.2, -7.8, 0.34, 2.1], [3.4, 0.2, -7.6, 0.34, 1.8]
  ]) addFlutedCol(x, y, z, r, h, 0.6);
  // Fallen horizontal column drums on the seabed / arena edge
  for (const [fx, fy, fz, tx, tz] of [[-5.0, 0.52, 8.8, -3.4, 10.6], [6.4, 0.52, 7.6, 4.8, 9.2], [-7.2, 0.52, -3.2, -5.6, -4.6]]) {
    m.tube([[fx, fy, fz], [(fx + tx) * 0.5, fy, (fz + tz) * 0.5], [tx, fy, tz]], 0.32, 10, true);
  }
  return m;
}

// 41: Mossy Runic Summoning Pedestal (kind == 8 in W_SOLID maps Tile 9 vertical runes, Tile 10 top tablet)
function meshSummonPedestal() {
  rseed(410);
  const m = new Mesh();
  addBox(m, 0, 0.24, 0, 0.66, 0.24, 0.66, 0.72); // wide stepped base
  addBox(m, 0, 0.56, 0, 0.54, 0.10, 0.54, 0.85); // base chamfer molding
  addBox(m, 0, 1.18, 0, 0.42, 0.56, 0.42, 0.94); // vertical rune shaft
  addBox(m, 0, 1.80, 0, 0.58, 0.13, 0.58, 0.98); // overhanging cornice cap
  addBox(m, 0, 1.98, 0, 0.45, 0.08, 0.45, 1.0);  // raised square runic summoning tablet
  const barn = [];
  for (let i = 0; i < 12; i++) {
    const s = rnd() < 0.5 ? 1 : -1;
    barn.push([s * rr(0.45, 0.56), rr(1.75, 1.92), rr(-0.48, 0.48), s * 0.6, 0.5, rr(-0.3, 0.3)]);
  }
  addBarnacles(m, barn, 0.03, 0.06, 0.95);
  return m;
}

// 42: Colossal Kraken Head, Brow Ridges, Eyes & Swept Mantle via SDF -> surfaceNets()
function meshKrakenHead() {
  rseed(415);
  const C = [];
  const cap = (ax, ay, az, ar, bx, by, bz, br, zs = 1) => C.push([ax, ay, az, ar, bx, by, bz, br, zs]);
  // Oral collar & cranial core (centered at origin facing +Z)
  cap(0, -0.35, 0.0, 1.05, 0, 1.45, 0.35, 1.38, 0.95);
  // Swept bulbous octopus/cuttlefish mantle tapering backward and slightly upward along (0, +0.62, -0.78)
  cap(0, 1.55, 0.15, 1.45, 0, 2.75, -1.05, 1.98, 1.05);
  cap(0, 2.75, -1.05, 1.98, 0, 3.85, -2.35, 1.65, 1.08);
  cap(0, 3.85, -2.35, 1.65, 0, 4.65, -3.55, 0.85, 1.02);
  cap(0, 4.65, -3.55, 0.85, 0, 5.15, -4.45, 0.26, 0.95);
  // Lateral mantle ridge folds & heavy supraorbital eye brow arches
  for (const s of [-1, 1]) {
    cap(s * 0.72, 1.50, 0.72, 0.45, s * 1.18, 1.38, 1.02, 0.34); // eye brow arch
    cap(s * 0.65, 0.65, 0.85, 0.34, s * 0.95, 0.45, 0.95, 0.28); // lower cheek
    cap(s * 1.15, 2.25, -0.85, 0.45, s * 1.32, 3.55, -2.45, 0.32); // lateral mantle fin fold
    cap(s * 0.98, 0.62, -0.22, 0.26, s * 1.15, 0.30, -0.62, 0.22); // siphon funnel
  }
  const sdf = (x, y, z) => {
    let d = 1e9;
    for (const c of C) {
      const zs = c[8], pz = z / zs, az = c[2] / zs, bz = c[6] / zs;
      const bax = c[4] - c[0], bay = c[5] - c[1], baz = bz - az, pax = x - c[0], pay = y - c[1], paz = pz - az;
      const h = clamp((pax * bax + pay * bay + paz * baz) / max(bax * bax + bay * bay + baz * baz, 1e-5), 0, 1);
      const e = (hypot(pax - bax * h, pay - bay * h, paz - baz * h) - mix(c[3], c[7], h)) * zs;
      const k = 0.28, hh = max(k - abs(d - e), 0) / k;
      d = min(d, e) - hh * hh * k * 0.25;
    }
    for (const s of [-1, 1]) {
      const socket = hypot((x - s * 1.06) * 0.95, (y - 1.18) * 1.1, z - 1.12) - 0.36;
      d = max(d, -socket);
    }
    d += (fbm(x * 1.6, y * 1.6, z * 1.6, 2) - 0.5) * 0.08;
    return d;
  };
  const vs = LV > 1 ? 0.165 : 0.11, ox = -2.4, oy = -1.6, oz = -5.0;
  const nx = round(4.8 / vs), ny = round(7.2 / vs), nz = round(7.0 / vs);
  const D = new Float32Array(nx * ny * nz);
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    D[x + nx * (y + ny * z)] = -sdf(ox + x * vs, oy + y * vs, oz + z * vs);
  }
  const sn = surfaceNets(D, nx, ny, nz), smp = sampler3(D, nx, ny, nz);
  const m = new Mesh();
  for (let k = 0; k < sn.nv; k++) {
    m.v(ox + sn.pos[k * 3] * vs, oy + sn.pos[k * 3 + 1] * vs, oz + sn.pos[k * 3 + 2] * vs, 0.35);
  }
  for (let t = 0; t < sn.ni; t += 3) m.tri(sn.idx[t], sn.idx[t + 1], sn.idx[t + 2]);

  // Glowing cyan almond eyeballs (aux = 1.0 triggers eye glow + slit pupil in fsKraken)
  for (const sx of [-1, 1]) {
    const ex = sx * 1.00, ey = 1.24, ez = 0.98;
    const eye = icosphere(1, (vx, vy, vz) => [ex + vx * 0.26, ey + vy * 0.22, ez + vz * 0.26]);
    const base = m.p.length / 3;
    for (let i = 0; i < eye.p.length; i += 3) m.v(eye.p[i], eye.p[i + 1], eye.p[i + 2], 1.0);
    for (const idx of eye.i) m.i.push(base + idx);
  }
  // Encrusted barnacle clusters on dorsal mantle & cranial ridges (aux = -0.6)
  const barn = [];
  for (let i = 0; i < 32; i++) {
    const u = rr(0.15, 0.85), ang = rr(-1.4, 1.4), rad = mix(1.2, 1.75, sin(u * PI));
    barn.push([sin(ang) * rad * 0.88, mix(1.4, 4.3, u) + rr(-0.15, 0.15), mix(0.2, -3.3, u) + rr(-0.15, 0.15), sin(ang) * 0.8, 0.65, cos(ang) * 0.4]);
  }
  addBarnacles(m, barn, 0.08, 0.18, -0.6);

  return m.build((x, y, z, nx0, ny0, nz0) => {
    // Keep eyeball sphere normals sharp from triangles
    if (abs(x) > 0.7 && y > 0.95 && y < 1.55 && z > 0.65) return [nx0, ny0, nz0];
    const gx = (x - ox) / vs, gy = (y - oy) / vs, gz = (z - oz) / vs, e = 0.7;
    if (gx > 1 && gx < nx - 2 && gy > 1 && gy < ny - 2 && gz > 1 && gz < nz - 2) {
      return [smp(gx - e, gy, gz) - smp(gx + e, gy, gz), smp(gx, gy - e, gz) - smp(gx, gy + e, gz), smp(gx, gy, gz - e) - smp(gx, gy, gz + e)];
    }
    return [nx0, ny0, nz0];
  });
}

// 43: Canonical Tapering Kraken Tentacle + Staggered 3D Suction Cups & Dorsal Barnacles
function meshKrakenArm() {
  rseed(420);
  const m = new Mesh();
  const NS = LV > 1 ? 30 : 48, SIDES = LV > 1 ? 10 : 14;
  const radAt = (s) => 0.48 * pow(1 - s * 0.93, 1.15);
  const rings = [];
  for (let k = 0; k <= NS; k++) {
    const s = k / NS, r = radAt(s), ring = [];
    for (let j = 0; j < SIDES; j++) {
      const a = j / SIDES * TAU, ca = cos(a), sa = sin(a);
      const ridge = 1 + 0.08 * sin(a * 4 + s * 12) + (sa > 0 ? 0.05 : 0);
      ring.push(m.v(ca * r * ridge, sa * r * ridge * (sa < 0 ? 0.86 : 1.05), s, 0.3));
    }
    rings.push(ring);
  }
  for (let k = 0; k < NS; k++) for (let j = 0; j < SIDES; j++) {
    const j2 = (j + 1) % SIDES; m.quad(rings[k][j], rings[k][j2], rings[k + 1][j2], rings[k + 1][j]);
  }
  const tip = m.v(0, 0, 1.0, 0.3);
  for (let j = 0; j < SIDES; j++) m.tri(rings[NS][j], rings[NS][(j + 1) % SIDES], tip);

  // Staggered dual rows of 3D suction cups along ventral underside (-Y)
  const NC = LV > 1 ? 14 : 24, cSides = LV > 1 ? 6 : 8;
  for (let i = 0; i < NC; i++) {
    const s = 0.05 + (i / NC) * 0.84, rArm = radAt(s), cr = rArm * 0.34, ch = cr * 0.55;
    for (const row of [-1, 1]) {
      const sc = s + (row > 0 ? 0.014 : 0), cx = row * rArm * 0.34, cy = -rArm * 0.78;
      const base = [], rim = [];
      for (let j = 0; j < cSides; j++) {
        const a = j / cSides * TAU;
        base.push(m.v(cx + cos(a) * cr * 0.72, cy, sc + sin(a) * cr * 0.72, 0.78));
        rim.push(m.v(cx + cos(a) * cr, cy - ch, sc + sin(a) * cr, 0.78));
      }
      const centerGlow = m.v(cx, cy - ch * 0.55, sc, 1.0); // inner cyan sucker glow
      for (let j = 0; j < cSides; j++) {
        const j2 = (j + 1) % cSides;
        m.quad(base[j], base[j2], rim[j2], rim[j]);
        m.tri(rim[j], rim[j2], centerGlow);
      }
    }
  }
  // Dorsal barnacles along +Y spine
  const barn = [];
  for (let i = 0; i < 16; i++) {
    const s = rr(0.08, 0.68), rA = radAt(s), a = rr(-0.7, 0.7);
    barn.push([sin(a) * rA * 0.85, cos(a) * rA * 0.85, s, sin(a) * 0.5, 0.9, 0.2]);
  }
  addBarnacles(m, barn, 0.04, 0.09, -0.6);
  return m;
}

// 44: First-Person Diver Arm & Tactical Glove (Right hand in +X right, +Y backhand, -Z forward; flipped via side = -1 for Left)
function meshDiverArm() {
  const m = new Mesh();
  const addEllipticSeg = (pts, seg = 14) => {
    const rings = [];
    for (const [z, rx, ry, xOff, yOff, aux] of pts) {
      const ring = [];
      for (let s = 0; s < seg; s++) {
        const a = s / seg * TAU;
        ring.push(m.v(xOff + cos(a) * rx, yOff + sin(a) * ry, z, aux));
      }
      rings.push(ring);
    }
    for (let k = 0; k < rings.length - 1; k++) for (let s = 0; s < seg; s++) {
      const s2 = (s + 1) % seg; m.quad(rings[k][s], rings[k][s2], rings[k + 1][s2], rings[k + 1][s]);
    }
    for (const end of [0, rings.length - 1]) {
      const p = pts[end], c = m.v(p[3], p[4], p[0], p[5]), r = rings[end];
      for (let s = 0; s < seg; s++) {
        if (end === 0) m.tri(r[(s + 1) % seg], r[s], c); else m.tri(r[s], r[(s + 1) % seg], c);
      }
    }
  };
  // Neoprene wetsuit forearm + molded wrist cuff collar + glove palm
  addEllipticSeg([
    [0.36, 0.056, 0.046, 0.008, -0.010, 0.25],
    [0.20, 0.046, 0.039, 0.005, -0.006, 0.25],
    [0.06, 0.035, 0.029, 0.002, -0.002, 0.25],
    [0.022, 0.033, 0.027, 0, 0, 0.30],
    [0.018, 0.041, 0.033, 0, 0, 0.50], // raised wrist cuff collar
    [-0.008, 0.041, 0.033, 0, 0, 0.50],
    [-0.012, 0.036, 0.024, 0, 0, 0.35],
    [-0.056, 0.044, 0.017, 0, 0, 0.35],
    [-0.098, 0.042, 0.014, 0, 0, 0.35]
  ], 14);
  // Raised tactical dorsal knuckle armor pad (aux = 0.78)
  addBox(m, 0.001, 0.0145, -0.058, 0.034, 0.0045, 0.028, 0.78, 0.04);
  // 4 Articulated fingers (aux = -0.25, -0.40, -0.55, -0.70 -> vertex shader curls & spreads them!)
  const fingers = [
    [-0.026, -0.096, 0.0102, 0.074], // Index
    [-0.008, -0.098, 0.0106, 0.084], // Middle
    [ 0.011, -0.096, 0.0098, 0.076], // Ring
    [ 0.028, -0.092, 0.0086, 0.060], // Pinky
  ];
  fingers.forEach(([fx, fz0, r, len], idx) => {
    const aux = -0.25 - idx * 0.15;
    addEllipticSeg([
      [fz0 + 0.005, r * 1.05, r * 0.92, fx, 0, aux],
      [fz0 - len * 0.42, r * 0.95, r * 0.86, fx, 0, aux],
      [fz0 - len * 0.78, r * 0.82, r * 0.75, fx, 0, aux],
      [fz0 - len, r * 0.62, r * 0.56, fx, 0, aux]
    ], 8);
  });
  // Opposable segmented thumb on inner (-X) side (aux = -0.85)
  const tAux = -0.85;
  addEllipticSeg([
    [-0.026, 0.013, 0.011, -0.033, -0.002, tAux],
    [-0.058, 0.011, 0.010, -0.053, -0.005, tAux],
    [-0.088, 0.0095, 0.0085, -0.067, -0.008, tAux],
    [-0.106, 0.007, 0.0065, -0.072, -0.010, tAux]
  ], 8);
  return m;
}

// ---------------------------------------------------------------- Placement + Runtime State & Buffers
const DYN_BUB_MAX = 192, DYN_HOLO_MAX = 128;
const krakenBuf = new Float32Array(9 * 12);
const handsBuf = new Float32Array(2 * 12);
const dynBubBuf = new Float32Array(DYN_BUB_MAX * 8);
const dynHoloBuf = new Float32Array(DYN_HOLO_MAX * 12);
let krakenDraw = 0, handsDraw = 0, dynBubHead = 0, dynBubCount = 0, dynHoloCount = 0;
let krakenState = 0, summonT = 0, krakenYaw = 0, krakenShakeX = 0, krakenShakeY = 0;
let strokePhase = 0, swimW = 0, prevFpsCamYaw = 0, prevFpsCamPit = 0, armSwayX = 0, armSwayY = 0, prevStrokePulse = false;

function placeColosseum(ctx, H) {
  const { solid, gy, VENTS } = ctx;
  const { interact, colCyl, colPad, addHolo, kelpRing, rotY } = H;
  const cx = 86, cz = -46, cy = gy(cx, cz);
  const cYaw = atan2(56 - cx, -26 - cz); // faces WSW down canyon
  const cq = qAxis(0, 1, 0, cYaw);
  const fwX = sin(cYaw), fwZ = cos(cYaw), rtX = cos(cYaw), rtZ = -sin(cYaw);

  // Colosseum Floor + Tiered Seating, Arched Arcade & Central Summoning Pedestal
  solid(39, cx, cy, cz, 1, cq, 6, 0.12, 0, 0);
  solid(40, cx, cy, cz, 1, cq, 6, 0.34, 9, 0);
  solid(41, cx, cy + 0.42, cz, 1, cq, 6, 0.62, 8, 0);
  colPad.push([cx, cz, 1.85, cy + 0.50]);
  colCyl.push([cx, cz, 0.72, cy, cy + 2.6]);
  // Central glowing cyan hexagram summoning circle (mode 8) + entrance floor chevrons (mode 1)
  addHolo(cx, cy + 0.27, cz, 3.85, rtX, 0, rtZ, 3.85, fwX, 0.01, fwZ, 8, 0.0);
  for (let k = 0; k < 2; k++) {
    const dist = 19.8 - k * 4.0, ax = cx + fwX * dist, az = cz + fwZ * dist;
    addHolo(ax, gy(ax, az) + 0.17, az, 1.4, -rtX, 0, -rtZ, 1.15, -fwX, 0.05, -fwZ, 1, k * 0.14);
  }
  // Purple corals & barrel sponges inside the ruins + around entrance
  rseed(430);
  for (let i = 0; i < 28; i++) {
    const a = rr(-PI, PI), r = i < 18 ? rr(6.2, 8.2) : rr(16.6, 18.8);
    const [ox0, oz0] = rotY(cos(a) * r, sin(a) * r, cYaw);
    if (abs(ox0) < 2.2 && oz0 > 3.5) continue;
    solid(i % 3 === 0 ? 4 + (i % 2) : 7 + (i % 2), cx + ox0, cy + 0.12, cz + oz0, rr(0.55, 1.15), qAxis(0, 1, 0, rnd() * TAU), i % 3 === 0 ? 4 : 5, rnd(), 1, 0);
  }
  kelpRing(cx, cz, 20.5, 25.5, 13, 0);
  VENTS.push([cx - rtX * 3.5, cy + 0.3, cz - rtZ * 3.5], [cx + rtX * 3.8, cy + 0.3, cz + rtZ * 3.8]);

  // Register Pedestal proximity trigger (frames pedestal left-center & translucent cyan HUD prompt on right)
  const camX = cx + fwX * 4.4 + rtX * 0.75, camZ = cz + fwZ * 4.4 + rtZ * 0.75, camY = cy + 2.35;
  const lookX = cx + rtX * 0.65, lookZ = cz + rtZ * 0.65, lookY = cy + 1.85;
  interact.push({
    type: 'kraken', idx: 0, label: 'Summoning Pedestal',
    x: cx, y: cy + 1.85, z: cz, r: 1.85, range: 13.5,
    cam: [camX, camY, camZ, atan2(lookX - camX, -(lookZ - camZ)), atan2(lookY - camY, hypot(lookX - camX, lookZ - camZ))]
  });

  Object.assign(PF_ZONES[4], {
    pinX: cx, pinY: cy + 9.4, pinZ: cz, baseY: cy + 2.2,
    trailX: cx + fwX * 16.5, trailZ: cz + fwZ * 16.5, arriveR: 19.5, itype: 'kraken'
  });

  krakenYaw = cYaw;
  return { x: cx, y: cy, z: cz, yaw: cYaw, fx: fwX, fz: fwZ, rx: rtX, rz: rtZ };
}

function spawnDynBub(x, y, z, sz, vy, dur) {
  const i = (dynBubHead % DYN_BUB_MAX) * 8;
  dynBubHead = (dynBubHead + 1) % DYN_BUB_MAX;
  if (dynBubCount < DYN_BUB_MAX) dynBubCount++;
  dynBubBuf[i] = x; dynBubBuf[i + 1] = y; dynBubBuf[i + 2] = z; dynBubBuf[i + 3] = sz;
  dynBubBuf[i + 4] = F[TIME]; dynBubBuf[i + 5] = vy; dynBubBuf[i + 6] = dur; dynBubBuf[i + 7] = rnd();
}

function pushDynHolo(cx, cy, cz, hw, rx, ry, rz, hh, ux, uy, uz, modeFrac) {
  if (dynHoloCount >= DYN_HOLO_MAX) return;
  const o = dynHoloCount++ * 12;
  dynHoloBuf[o] = cx; dynHoloBuf[o + 1] = cy; dynHoloBuf[o + 2] = cz; dynHoloBuf[o + 3] = hw;
  dynHoloBuf[o + 4] = rx; dynHoloBuf[o + 5] = ry; dynHoloBuf[o + 6] = rz; dynHoloBuf[o + 7] = hh;
  dynHoloBuf[o + 8] = ux; dynHoloBuf[o + 9] = uy; dynHoloBuf[o + 10] = uz; dynHoloBuf[o + 11] = modeFrac;
}

function triggerKrakenSummon() {
  const C = PF_DATA?.colosseum; if (!C) return;
  krakenState = 1; summonT = 0; krakenYaw = C.yaw;
  // Pull camera cleanly to the Colosseum viewing edge facing the pedestal & summoning vortex
  const camX = C.x + C.fx * 11.4 + C.rx * 0.8, camZ = C.z + C.fz * 11.4 + C.rz * 0.8, camY = C.y + 4.4;
  camTween.on = true; camTween.t = 0; camTween.dur = 0.85;
  camTween.sx = F[CX]; camTween.sy = F[CY]; camTween.sz = F[CZ]; camTween.syaw = F[YAW]; camTween.spit = F[PIT];
  camTween.tx = camX; camTween.ty = camY; camTween.tz = camZ;
  camTween.tyaw = atan2(C.x - camX, -(C.z - camZ));
  camTween.tpit = atan2((C.y + 6.8) - camY, hypot(C.x - camX, C.z - camZ));
  if (window._sfx) window._sfx('summon');
}

// Reusable dynamic particle rings for wrist vortexes & current streaks (zero per-frame heap allocation)
const HAND_VFX_MAX = 36, handVfx = new Float32Array(HAND_VFX_MAX * 9);
let handVfxHead = 0, handVfxCount = 0;
function spawnHandVfx(kind, x, y, z, fx, fy, fz, size) {
  const o = (handVfxHead % HAND_VFX_MAX) * 9;
  handVfxHead = (handVfxHead + 1) % HAND_VFX_MAX;
  if (handVfxCount < HAND_VFX_MAX) handVfxCount++;
  handVfx[o] = kind; handVfx[o + 1] = x; handVfx[o + 2] = y; handVfx[o + 3] = z;
  handVfx[o + 4] = fx; handVfx[o + 5] = fy; handVfx[o + 6] = fz;
  handVfx[o + 7] = F[TIME]; handVfx[o + 8] = size;
}

// Breaststroke 6-frame pose loop: [xOut, y, zFwd, pitchX, yawIn, roll, curl, spread, glow]
const STROKE_KEYS = [
  [0.085, -0.175, -0.505,  0.14,  0.12, -0.26, 0.08, 0.05, 0.15], // 1. Forward glide
  [0.165, -0.188, -0.455,  0.04, -0.26,  0.42, 0.18, 0.72, 0.40], // 2. Outward catch
  [0.285, -0.215, -0.355, -0.32, -0.40,  0.68, 0.44, 0.90, 0.95], // 3. Wide mid-stroke pull
  [0.240, -0.258, -0.270, -0.42, -0.10,  0.34, 0.56, 0.65, 1.00], // 4. Propulsion sweep
  [0.095, -0.235, -0.285,  0.08,  0.24, -0.78, 0.52, 0.25, 0.35], // 5. Recovery tuck
  [0.084, -0.195, -0.425,  0.16,  0.16, -0.42, 0.16, 0.10, 0.20], // 6. Forward extend
];
function writeEulerQ(buf, o, pit, yaw, rol) {
  const cy = cos(yaw * 0.5), sy = sin(yaw * 0.5), cp = cos(pit * 0.5), sp = sin(pit * 0.5), cr = cos(rol * 0.5), sr = sin(rol * 0.5);
  buf[o]     = sp * cy * cr - cp * sy * sr;
  buf[o + 1] = cp * sy * cr + sp * cy * sr;
  buf[o + 2] = cp * cy * sr - sp * sy * cr;
  buf[o + 3] = cp * cy * cr + sp * sy * sr;
}

function updateKrakenAndHands(dt, ibKraken, ibHands, ibDynBub, ibDynHolo) {
  const C = PF_DATA?.colosseum;
  const t = F[TIME];
  dynHoloCount = 0;

  // --- 1. Kraken Summoning State Machine & GPU Instance Packing
  F[YAW] -= krakenShakeX; F[PIT] -= krakenShakeY;
  krakenShakeX = krakenShakeY = 0;
  krakenDraw = 0;

  if (C && krakenState > 0) {
    let headY = C.y + 7.5, headSc = 1.0, armSc = 1.0, burstMix = 0.0, emergeU = 1.0, glowBoost = 1.0;
    if (krakenState === 1) {
      summonT += dt;
      // Stage 1 (0..2.2s): Pedestal runes flare & swirling vortex rings + rapid bubbles
      if (summonT < 2.8) {
        const u1 = clamp(summonT / 2.2, 0, 1);
        for (let r = 0; r < 3; r++) {
          const ph = fract(summonT * 0.65 + r / 3);
          const rad = 0.72 + ph * 0.85, yy = C.y + 1.95 + ph * 1.9;
          const a = t * (2.6 + r) + r * 2.1, ca = cos(a), sa = sin(a);
          pushDynHolo(C.x, yy, C.z, rad, ca, 0, sa, rad, -sa, 0, ca, 10 + clamp((1 - ph) * u1 * 0.8, 0.05, 0.95));
        }
        if (rnd() < dt * 26) spawnDynBub(C.x + rr(-0.45, 0.45), C.y + 2.05, C.z + rr(-0.45, 0.45), rr(0.05, 0.14), rr(1.8, 3.2), rr(1.4, 2.6));
      }
      // Stage 2 (1.6..5.8s): Towering vertical cyan energy pillar + shockwaves + camera tremor
      if (summonT >= 1.6 && summonT < 6.4) {
        const bIn = sstep(1.6, 2.1, summonT), bOut = 1 - sstep(4.9, 6.4, summonT);
        const beamPow = bIn * bOut;
        const bw = 2.5 + 1.3 * beamPow;
        for (let p = 0; p < 2; p++) {
          const ba = C.yaw + p * PI * 0.5;
          pushDynHolo(C.x, C.y + 15.0, C.z, bw, cos(ba), 0, -sin(ba), 15.5, 0, 1, 0, 9 + clamp(beamPow * 0.95, 0.05, 0.96));
        }
        // Central circle flare + rising shockwave rings
        pushDynHolo(C.x, C.y + 0.30, C.z, 3.85, C.rx, 0, C.rz, 3.85, C.fx, 0.01, C.fz, 8 + clamp(beamPow * 0.95, 0.05, 0.95));
        for (let s = 0; s < 2; s++) {
          const sw = fract((summonT - 1.6) * 0.45 + s * 0.5), sr = 2.2 + sw * 10.5;
          pushDynHolo(C.x, C.y + 0.45 + sw * 1.4, C.z, sr, 1, 0, 0, sr, 0, 0, 1, 10 + clamp((1 - sw) * beamPow * 0.9, 0.05, 0.95));
        }
        if (rnd() < dt * 42) {
          const a = rnd() * TAU, rr0 = rr(0.5, 3.8);
          spawnDynBub(C.x + cos(a) * rr0, C.y + 0.4, C.z + sin(a) * rr0, rr(0.08, 0.24), rr(2.8, 5.2), rr(2.2, 3.8));
        }
        const shk = beamPow * 0.011;
        krakenShakeX = sin(t * 37) * shk; krakenShakeY = cos(t * 43) * shk * 0.7;
      }
      // Stage 3 (3.0..8.5s): 8 Giant tentacles erupt from floor breach rings, then pull into rising Kraken
      if (summonT < 3.0) {
        headSc = armSc = 0;
      } else if (summonT < 5.6) {
        const u = sstep(3.0, 5.4, summonT);
        headY = C.y - 0.6; headSc = 0; armSc = 1.0; burstMix = 1.0; emergeU = mix(0.05, 1.0, u); glowBoost = 2.4;
        for (let k = 0; k < 8; k++) {
          const az = C.yaw + k / 8 * TAU + 0.39, br = 5.6 + (k % 2) * 1.4;
          const bx = C.x + sin(az) * br, bz = C.z + cos(az) * br;
          pushDynHolo(bx, C.y + 0.35, bz, 1.85, 1, 0, 0, 1.85, 0, 0, 1, 10 + clamp((1 - u * 0.3) * 0.9, 0.1, 0.95));
          if (rnd() < dt * 16) spawnDynBub(bx + rr(-0.6, 0.6), C.y + 0.4, bz + rr(-0.6, 0.6), rr(0.08, 0.22), rr(2.4, 4.4), rr(1.8, 3.2));
        }
      } else {
        const uRise = sstep(5.6, 10.2, summonT), uMerge = sstep(5.6, 8.6, summonT);
        headY = mix(C.y - 0.6, C.y + 7.5, uRise);
        headSc = mix(0.42, 1.0, sstep(5.4, 8.2, summonT));
        armSc = 1.0; burstMix = 1.0 - uMerge; emergeU = 1.0; glowBoost = mix(2.4, 1.15, uRise);
        if (summonT >= 10.5) krakenState = 2;
      }
    } else {
      // Calm majestic hovering idle slowly facing visitor
      const tgtYaw = atan2(F[CX] - C.x, F[CZ] - C.z);
      const dy = ((tgtYaw - krakenYaw + PI * 3) % TAU) - PI;
      krakenYaw += dy * (1 - exp(-dt * 0.55));
    }
    if (headSc > 0.001 || armSc > 0.001) {
      krakenDraw = 1;
      // Head instance [0]
      krakenBuf.set([C.x, headY, C.z, headSc, krakenYaw, 0, 1, glowBoost, -1, 0, 0, 0], 0);
      // 8 Arm instances [1..8]
      for (let k = 0; k < 8; k++) {
        const o = (k + 1) * 12, az = C.yaw + k / 8 * TAU + 0.39;
        krakenBuf[o] = C.x; krakenBuf[o + 1] = headY; krakenBuf[o + 2] = C.z; krakenBuf[o + 3] = armSc;
        krakenBuf[o + 4] = krakenYaw; krakenBuf[o + 5] = burstMix; krakenBuf[o + 6] = emergeU; krakenBuf[o + 7] = glowBoost;
        krakenBuf[o + 8] = k; krakenBuf[o + 9] = k * 0.92; krakenBuf[o + 10] = 5.6 + (k % 2) * 1.4; krakenBuf[o + 11] = az;
      }
      Q.writeBuffer(ibKraken, 0, krakenBuf);
    }
  }
  F[YAW] += krakenShakeX; F[PIT] += krakenShakeY;

  // --- 2. First-Person Swimming Hands Viewmodel + Water VFX
  const spd = hypot(F[VX], F[VY], F[VZ]);
  UB[59] = clamp(spd / 24, 0, 1); // drives speed-reactive ambient snow particles in W_SPR
  const tgtSwim = sstep(0.25, 2.2, spd);
  swimW += (tgtSwim - swimW) * (1 - exp(-dt * 6.5));
  const hideHands = menu || modalOpen || (typeof bench !== 'undefined' && bench);
  const visScale = hideHands ? 0 : 1;
  handsDraw = visScale > 0 ? 1 : 0;

  if (handsDraw) {
    let dyw = ((F[YAW] - prevFpsCamYaw + PI * 3) % TAU) - PI, dpt = F[PIT] - prevFpsCamPit;
    if (abs(dyw) > 0.6 || abs(dpt) > 0.6) dyw = dpt = 0; // ignore warps
    prevFpsCamYaw = F[YAW]; prevFpsCamPit = F[PIT];
    armSwayX = clamp(armSwayX + (-dyw * 0.45 - armSwayX) * (1 - exp(-dt * 12)), -0.04, 0.04);
    armSwayY = clamp(armSwayY + (dpt * 0.45 - armSwayY) * (1 - exp(-dt * 12)), -0.04, 0.04);

    if (swimW > 0.05) {
      strokePhase = (strokePhase + mix(0.55, 1.38, clamp(spd / 22, 0, 1)) * dt) % 1;
    } else if (strokePhase > 0.01) {
      // Gently finish recovery back to neutral glide
      strokePhase = (strokePhase + 0.55 * dt) % 1;
      if (strokePhase < 0.04) strokePhase = 0;
    }

    const sf = strokePhase * 6, k0 = floor(sf) % 6, k1 = (k0 + 1) % 6, u = sf - floor(sf), su = u * u * (3 - 2 * u);
    const A = STROKE_KEYS[k0], B = STROKE_KEYS[k1];
    const idleBobY = sin(t * 1.45) * 0.012, idleBobZ = cos(t * 1.1) * 0.010, idleCurl = 0.24 + 0.06 * sin(t * 1.45);
    const px = mix(0.165, mix(A[0], B[0], su), swimW);
    const py = mix(-0.205 + idleBobY, mix(A[1], B[1], su), swimW) + armSwayY;
    const pz = mix(-0.415 + idleBobZ, mix(A[2], B[2], su), swimW);
    const pit = mix(-0.04 + 0.03 * cos(t * 1.45), mix(A[3], B[3], su), swimW);
    const yaw = mix(0.06, mix(A[4], B[4], su), swimW);
    const rol = mix(-0.18 + 0.04 * sin(t * 1.1), mix(A[5], B[5], su), swimW);
    const curl = mix(idleCurl, mix(A[6], B[6], su), swimW);
    const spread = mix(0.28, mix(A[7], B[7], su), swimW);
    const glow = mix(0.15, mix(A[8], B[8], su), swimW);

    for (let s = 0; s < 2; s++) {
      const side = s === 0 ? -1 : 1, o = s * 12;
      handsBuf[o] = px * side + armSwayX * 0.5; handsBuf[o + 1] = py; handsBuf[o + 2] = pz; handsBuf[o + 3] = visScale;
      writeEulerQ(handsBuf, o + 4, pit, yaw * side, rol * side);
      handsBuf[o + 8] = side; handsBuf[o + 9] = curl; handsBuf[o + 10] = spread; handsBuf[o + 11] = glow;
    }
    Q.writeBuffer(ibHands, 0, handsBuf);

    // Synced water VFX during active outward catch & pull stroke
    const inPull = swimW > 0.22 && strokePhase > 0.14 && strokePhase < 0.65;
    if (inPull) {
      if (!prevStrokePulse) {
        prevStrokePulse = true;
        if (window._sfx) window._sfx('stroke', swimW);
        for (const side of [-1, 1]) {
          const hx = F[CX] + F[RX] * (px * side * 0.42) + F[UX] * (py * 0.42) - F[FX] * (pz * 0.42);
          const hy = F[CY] + F[UY] * (py * 0.42) - F[FY] * (pz * 0.42);
          const hz = F[CZ] + F[RZ] * (px * side * 0.42) + F[UZ] * (py * 0.42) - F[FZ] * (pz * 0.42);
          spawnHandVfx(11, hx, hy, hz, F[FX], F[FY], F[FZ], 0.14);
        }
      }
      if (rnd() < dt * 11 * swimW) {
        for (const side of [-1, 1]) {
          const hx = F[CX] + F[RX] * (px * side * 0.42) + F[UX] * (py * 0.42) - F[FX] * (pz * 0.42);
          const hy = F[CY] + F[UY] * (py * 0.42) - F[FY] * (pz * 0.42);
          const hz = F[CZ] + F[RZ] * (px * side * 0.42) + F[UZ] * (py * 0.42) - F[FZ] * (pz * 0.42);
          spawnHandVfx(11, hx, hy, hz, F[FX], F[FY], F[FZ], 0.088);
        }
      }
      if (rnd() < dt * 36 * swimW) {
        const side = rnd() < 0.5 ? -1 : 1;
        const fx = px * side * 0.44, fy = py * 0.44, fz = (pz - 0.13) * 0.44;
        const wx = F[CX] + F[RX] * fx + F[UX] * fy - F[FX] * fz;
        const wy = F[CY] + F[UY] * fy - F[FY] * fz;
        const wz = F[CZ] + F[RZ] * fx + F[UZ] * fy - F[FZ] * fz;
        spawnDynBub(wx + rr(-0.02, 0.02), wy + rr(-0.02, 0.02), wz + rr(-0.02, 0.02), rr(0.012, 0.028), rr(0.5, 1.0), rr(0.8, 1.5));
        if (rnd() < 0.7) spawnHandVfx(12, wx, wy, wz, F[RX] * side, 0.15, F[RZ] * side, 0.20);
      }
    } else {
      prevStrokePulse = false;
    }
  }

  // Push active hand water rings & current streaks into ibDynHolo
  for (let i = 0; i < handVfxCount; i++) {
    const o = i * 9, age = t - handVfx[o + 7], dur = handVfx[o] === 11 ? 0.72 : 0.55;
    if (age < 0 || age > dur) continue;
    const life = clamp(1 - age / dur, 0.02, 0.99);
    const kind = handVfx[o], x = handVfx[o + 1], y = handVfx[o + 2], z = handVfx[o + 3], sc = handVfx[o + 8];
    if (kind === 11) {
      pushDynHolo(x, y, z, sc * (0.9 + (1 - life) * 0.7), F[RX], 0, F[RZ], sc * (0.9 + (1 - life) * 0.7), F[UX], F[UY], F[UZ], 11 + life * 0.99);
    } else {
      pushDynHolo(x, y, z, sc * 0.25, F[RX], 0, F[RZ], sc * 1.4, -F[FX], -F[FY], -F[FZ], 12 + life * 0.99);
    }
  }

  if (dynBubCount > 0) Q.writeBuffer(ibDynBub, 0, dynBubBuf, 0, dynBubCount * 8);
  if (dynHoloCount > 0) Q.writeBuffer(ibDynHolo, 0, dynHoloBuf, 0, dynHoloCount * 12);
}
