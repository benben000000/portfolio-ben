// ============================================================================
// interactive 3D portfolio: terrain zones, atlas, procedural monuments, pathfinder & UI
// ============================================================================

// --- 1. Carve clearings, canyon walls, kelp framing & magenta beds around the 4 portfolio places
const PF_ZONES = [
  { id: 'social', name: 'Social Shrine', x: -22, z: -56, entX: -22, entZ: -44, icon: '◈' },
  { id: 'hero',   name: 'Hero Statue',   x: 8,   z: 26,  entX: 9,   entZ: 17,  icon: '◈' },
  { id: 'lab',    name: 'Sunken Lab',    x: 76,  z: 54,  entX: 62,  entZ: 45,  icon: '◈' },
  { id: 'throne', name: 'Abyssal Throne',x: -64, z: 66,  entX: -54, entZ: 56,  icon: '◈' },
  { id: 'colosseum', name: 'Sunken Colosseum', x: 86, z: -46, entX: 67, entZ: -33.5, icon: '◈' },
];

// Social Monument Circle (-22, -56)
CLEARS.push([-22, -34, -22, -60, 21, 9]);
NOKELP.push([-22, -56, 13], [-22, -43, 6.5]);
KELPZ.push([-22, -56, 24, 0.95]);
MAGENTA.push([-22, -56, 16]);

// Hero Statue Clearing (8, 26)
CLEARS.push([8, 10, 8, 28, 16, 8]);
NOKELP.push([8, 26, 9.5], [9, 15, 6], [9.5, 10.5, 7.5]);
KELPZ.push([8, 26, 19, 0.85]);
MAGENTA.push([8, 26, 14]);

// Sunken Laboratory Southeast Trench (76, 54)
CLEARS.push([16, 22, 82, 58, 17, 9]);
MESAS.push(
  [54, 28, 88, 38, 8, -10, 4, 2],
  [46, 54, 82, 71, 9, -8, 5, 2],
  [92, 42, 92, 68, 9, -11, 4, 2]
);
NOKELP.push([76, 54, 13.5], [60, 44, 8.5], [42, 34, 7.5]);
MAGENTA.push([66, 48, 12], [76, 54, 14]);

// Abyssal Throne Southwest Sanctuary (-64, 66)
CLEARS.push([-60, 36, -66, 70, 20, 10], [-20, 44, -64, 66, 15, 8]);
MESAS.push(
  [-83, 54, -77, 82, 9, -8, 5, 2],
  [-50, 80, -75, 86, 9, -10, 4, 2]
);
NOKELP.push([-64, 66, 12.5], [-55, 56, 8]);
KELPZ.push([-64, 66, 22, 0.9]);
MAGENTA.push([-64, 66, 16]);

// Sunken Colosseum Northeast Basin (86, -46)
CLEARS.push([54, -24, 90, -48, 25, 11]);
NOKELP.push([86, -46, 20.5], [71, -36, 9.5], [65.5, -32.5, 6.5], [61, -29, 7.5]);
KELPZ.push([86, -46, 30, 0.92]);
MAGENTA.push([86, -46, 22], [71, -36, 12]);

// --- 2. Procedural 1024x1024 Engraving & Glow Atlas (4x4 grid of 256x256 tiles)
// RGBA: RG = bevel normal XY, B = carve depth, A = cyan glow mask
function buildEngraveAtlas() {
  const S = 1024, TS = 256;
  const mk = () => {
    const c = document.createElement('canvas'); c.width = c.height = S;
    const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, S, S);
    return x;
  };
  const dCtx = mk(), gCtx = mk();
  const tile = (idx, fn) => {
    const tx = (idx & 3) * TS, ty = (idx >> 2) * TS;
    for (const [ctx, isGlow] of [[dCtx, false], [gCtx, true]]) {
      ctx.save(); ctx.translate(tx, ty);
      fn(ctx, isGlow);
      ctx.restore();
    }
  };
  const stroke = (ctx, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
  const rrect = (ctx, x, y, w, h, r) => {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  };

  // Tile 0: Instagram glyph
  tile(0, (c, g) => {
    stroke(c, g ? '#fff' : '#d8d8d8', 22);
    rrect(c, 52, 52, 152, 152, 40); c.stroke();
    c.beginPath(); c.arc(128, 128, 38, 0, TAU); c.stroke();
    c.fillStyle = g ? '#fff' : '#d8d8d8';
    c.beginPath(); c.arc(174, 82, 11, 0, TAU); c.fill();
  });

  // Tile 1: GitHub recessed glowing circle medallion with Octocat stone silhouette
  tile(1, (c, g) => {
    c.fillStyle = g ? '#fff' : '#e0e0e0';
    c.beginPath(); c.arc(128, 128, 92, 0, TAU); c.fill();
    c.fillStyle = '#000';
    c.beginPath(); c.ellipse(128, 120, 56, 46, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(82, 96); c.lineTo(76, 62); c.lineTo(106, 80); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(174, 96); c.lineTo(180, 62); c.lineTo(150, 80); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(102, 156); c.quadraticCurveTo(96, 212, 102, 222); c.lineTo(154, 222); c.quadraticCurveTo(160, 212, 154, 156); c.closePath(); c.fill();
    stroke(c, '#000', 14);
    c.beginPath(); c.moveTo(104, 188); c.bezierCurveTo(80, 188, 76, 168, 64, 164); c.stroke();
  });

  // Tile 2: Gmail envelope glyph
  tile(2, (c, g) => {
    stroke(c, g ? '#fff' : '#d8d8d8', 20);
    rrect(c, 42, 66, 172, 124, 18); c.stroke();
    c.beginPath(); c.moveTo(48, 74); c.lineTo(128, 136); c.lineTo(208, 74); c.stroke();
    c.beginPath(); c.moveTo(48, 182); c.lineTo(96, 134); c.moveTo(208, 182); c.lineTo(160, 134); c.stroke();
  });

  // Tile 3: LinkedIn "in" glyph
  tile(3, (c, g) => {
    c.fillStyle = g ? '#fff' : '#dcdcdc';
    c.beginPath(); c.arc(68, 68, 16, 0, TAU); c.fill();
    rrect(c, 54, 98, 28, 104, 4); c.fill();
    rrect(c, 104, 98, 28, 104, 4); c.fill();
    c.beginPath(); c.moveTo(130, 126); c.bezierCurveTo(136, 94, 198, 92, 204, 134);
    c.lineTo(204, 202); c.lineTo(176, 202); c.lineTo(176, 140);
    c.bezierCurveTo(174, 118, 136, 118, 132, 142); c.closePath(); c.fill();
  });

  // Tile 4: Elder Futhark runes + stone fractures for Hero Statue plinth
  tile(4, (c, g) => {
    const runes = [
      [[0, 0, 0, 1], [0, 0.3, 0.6, 0], [0, 0.6, 0.5, 0.35]],
      [[0, 0, 0, 1], [0, 0.2, 0.6, 0.5], [0.6, 0.5, 0.6, 1]],
      [[0, 0, 0, 1], [0, 0.25, 0.55, 0.5], [0.55, 0.5, 0, 0.75]],
      [[0, 0, 0, 1], [0, 0.25, 0.6, 0.48], [0, 0.5, 0.5, 0.72]],
      [[0, 0, 0, 1], [0, 0.15, 0.55, 0.38], [0.55, 0.38, 0, 0.58], [0.1, 0.56, 0.6, 1]],
      [[0.55, 0.1, 0, 0.5], [0, 0.5, 0.55, 0.9]]
    ];
    stroke(c, g ? '#fff' : '#d0d0d0', 9);
    for (let k = 0; k < 6; k++) {
      const ox = 22 + k * 36, oy = 84;
      for (const seg of runes[k]) {
        c.beginPath(); c.moveTo(ox + seg[0] * 24, oy + seg[1] * 86); c.lineTo(ox + seg[2] * 24, oy + seg[3] * 86); c.stroke();
      }
    }
    if (!g) {
      stroke(c, '#999', 5);
      c.beginPath(); c.moveTo(0, 42); c.lineTo(84, 58); c.lineTo(148, 30); c.lineTo(256, 48); c.stroke();
      c.beginPath(); c.moveTo(96, 198); c.lineTo(132, 224); c.lineTo(192, 206); c.stroke();
    }
  });

  // Tile 5: Throne backrest Celtic / oceanic spirals (carved stone relief only)
  tile(5, (c, g) => {
    if (g) return;
    stroke(c, '#dadada', 9);
    const spiral = (cx, cy, maxR, dir) => {
      c.beginPath();
      for (let i = 0; i <= 90; i++) {
        const t = i / 90, a = t * TAU * 2.7 * dir, r = 6 + t * maxR;
        const x = cx + cos(a) * r, y = cy + sin(a) * r;
        if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke();
    };
    spiral(128, 72, 48, 1);
    spiral(90, 146, 44, -1);
    spiral(168, 186, 42, 1);
    c.beginPath(); c.moveTo(46, 20); c.lineTo(46, 236); c.moveTo(210, 20); c.lineTo(210, 236); c.stroke();
  });

  // Tile 6: Throne armrest geometric knotwork border (carved only)
  tile(6, (c, g) => {
    if (g) return;
    stroke(c, '#d0d0d0', 9);
    for (let y = 26; y <= 216; y += 38) {
      c.beginPath(); c.moveTo(128, y); c.lineTo(186, y + 19); c.lineTo(128, y + 38); c.lineTo(70, y + 19); c.closePath(); c.stroke();
    }
  });

  // Tile 7: Contact / Hire Me stone tablet runic-styled inscription
  tile(7, (c, g) => {
    c.fillStyle = g ? '#fff' : '#e0e0e0';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '900 32px system-ui,sans-serif';
    c.fillText('CONTACT', 128, 66);
    c.fillText('/ HIRE ME', 128, 126);
    stroke(c, g ? '#bfefff' : '#c0c0c0', 5);
    c.beginPath(); c.moveTo(36, 162); c.lineTo(220, 162); c.stroke();
    c.font = '800 22px system-ui,sans-serif';
    c.fillText('ᚲ ᚩ ᚾ ᛏ ᚨ ᚲ ᛏ', 128, 198);
  });

  // Tile 8: Concentric arcane rune circle around Hero Statue plinth
  tile(8, (c, g) => {
    if (!g) return;
    stroke(c, '#fff', 6);
    c.beginPath(); c.arc(128, 128, 114, 0, TAU); c.stroke();
    c.beginPath(); c.arc(128, 128, 86, 0, TAU); c.stroke();
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU;
      c.beginPath(); c.moveTo(128 + cos(a) * 92, 128 + sin(a) * 92);
      c.lineTo(128 + cos(a) * 108, 128 + sin(a) * 108); c.stroke();
      if (i % 2 === 0) {
        c.beginPath(); c.moveTo(128 + cos(a + 0.08) * 94, 128 + sin(a + 0.08) * 94);
        c.lineTo(128 + cos(a - 0.05) * 106, 128 + sin(a - 0.05) * 106); c.stroke();
      }
    }
  });

  // Tile 9: Vertical Pillar Elder Futhark Runes (Summoning Pedestal & Colosseum Entrance Jambs)
  tile(9, (c, g) => {
    const glyphs = [
      [[0.15, 0.5, 0.85, 0.15], [0.15, 0.5, 0.85, 0.85]],
      [[0.15, 0, 0.15, 1], [0.15, 0.15, 0.78, 0.35], [0.78, 0.35, 0.15, 0.55], [0.25, 0.55, 0.82, 1]],
      [[0.15, 0, 0.15, 1], [0.15, 0.18, 0.82, 0.48], [0.15, 0.45, 0.82, 0.75]],
      [[0.15, 0.5, 0.85, 0.12], [0.15, 0.5, 0.85, 0.88]]
    ];
    stroke(c, g ? '#fff' : '#d6d6d6', 11);
    for (let k = 0; k < 4; k++) {
      const oy = 18 + k * 58, ox = 92;
      for (const s of glyphs[k]) {
        c.beginPath(); c.moveTo(ox + s[0] * 72, oy + s[1] * 44); c.lineTo(ox + s[2] * 72, oy + s[3] * 44); c.stroke();
      }
    }
    if (!g) {
      stroke(c, '#8c8c8c', 5);
      c.strokeRect(56, 10, 144, 236);
    }
  });

  // Tile 10: Summoning Pedestal Top Runic Tablet
  tile(10, (c, g) => {
    stroke(c, g ? '#fff' : '#d6d6d6', 8);
    c.strokeRect(24, 24, 208, 208);
    c.beginPath(); c.arc(128, 128, 72, 0, TAU); c.stroke();
    c.beginPath(); c.moveTo(128, 66); c.lineTo(182, 160); c.lineTo(74, 160); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(128, 190); c.lineTo(182, 96); c.lineTo(74, 96); c.closePath(); c.stroke();
  });

  // Tile 11: Colosseum Floor Arcane Binding Rune Ring (24 outer glyphs + star vertices)
  tile(11, (c, g) => {
    if (!g) return;
    stroke(c, '#fff', 4.5);
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU, x = 128 + cos(a) * 104, y = 128 + sin(a) * 104;
      c.save(); c.translate(x, y); c.rotate(a + PI / 2);
      c.beginPath();
      c.moveTo(-4, -9); c.lineTo(-4, 9);
      c.moveTo(-4, -5); c.lineTo(5, 0);
      if (i % 2 === 0) { c.moveTo(-4, 2); c.lineTo(5, 8); }
      c.stroke(); c.restore();
    }
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + PI / 2;
      c.beginPath(); c.arc(128 + cos(a) * 84, 128 + sin(a) * 84, 11, 0, TAU); c.stroke();
    }
  });

  // Tile 12: Kraken Dorsal Elder Futhark Rune Spine + Branching Veins
  tile(12, (c, g) => {
    if (!g) return;
    const rn = [
      [[0.5, 0, 0.5, 1], [0.1, 0.22, 0.5, 0.48], [0.9, 0.22, 0.5, 0.48]],
      [[0.2, 0, 0.2, 1], [0.2, 0.2, 0.82, 0.68], [0.82, 0, 0.82, 1]],
      [[0.5, 0, 0.85, 0.35], [0.85, 0.35, 0.15, 0.95], [0.5, 0, 0.15, 0.35], [0.15, 0.35, 0.85, 0.95]],
      [[0.18, 0, 0.18, 1], [0.82, 0, 0.82, 1], [0.18, 0.08, 0.82, 0.92], [0.82, 0.08, 0.18, 0.92]],
      [[0.22, 0, 0.22, 1], [0.22, 0.08, 0.8, 0.36], [0.8, 0.36, 0.22, 0.58], [0.3, 0.56, 0.85, 1]],
      [[0.25, 0, 0.25, 1], [0.25, 0.15, 0.85, 0.0], [0.25, 0.52, 0.8, 0.35]]
    ];
    stroke(c, '#fff', 7.5);
    c.beginPath(); c.moveTo(74, 48); c.lineTo(128, 12); c.lineTo(182, 48); c.stroke();
    c.beginPath(); c.moveTo(82, 52); c.lineTo(74, 224); c.moveTo(174, 52); c.lineTo(182, 224); c.stroke();
    for (let k = 0; k < 6; k++) {
      const oy = 32 + k * 35, ox = 102;
      for (const s of rn[k]) {
        c.beginPath(); c.moveTo(ox + s[0] * 52, oy + s[1] * 25); c.lineTo(ox + s[2] * 52, oy + s[3] * 25); c.stroke();
      }
      stroke(c, '#9ef7ff', 3.5);
      c.beginPath(); c.moveTo(78, oy + 12); c.lineTo(36 + (k % 2) * 14, oy + 26); c.moveTo(178, oy + 12); c.lineTo(220 - (k % 2) * 14, oy + 26); c.stroke();
      stroke(c, '#fff', 7.5);
    }
  });

  const dData = dCtx.getImageData(0, 0, S, S).data;
  const gData = gCtx.getImageData(0, 0, S, S).data;
  const out = new Uint8Array(S * S * 4);
  const depthAt = (x, y) => dData[((clamp(x, 0, S - 1) + clamp(y, 0, S - 1) * S) << 2)] / 255;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (x + y * S) << 2;
    const gx = depthAt(x + 2, y) - depthAt(x - 2, y);
    const gy = depthAt(x, y + 2) - depthAt(x, y - 2);
    out[i]     = clamp(round((0.5 + gx * 0.65) * 255), 0, 255);
    out[i + 1] = clamp(round((0.5 + gy * 0.65) * 255), 0, 255);
    out[i + 2] = dData[i];
    out[i + 3] = gData[i];
  }
  return out;
}

// --- 3. Procedural Landmark Mesh Helpers & Builders (appended at meshes[26..38])
function addBox(m, cx, cy, cz, hx, hy, hz, aux = 1, rotX = 0) {
  const cs = cos(rotX), sn = sin(rotX);
  const xf = (lx, ly, lz) => [cx + lx, cy + ly * cs - lz * sn, cz + ly * sn + lz * cs];
  const faces = [
    [[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]],
    [[hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz]],
    [[-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz], [-hx, hy, -hz]],
    [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz]],
    [[hx, -hy, hz], [hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz]],
    [[-hx, -hy, -hz], [-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz]],
  ];
  for (const f of faces) {
    const v = f.map((p) => m.v(...xf(p[0], p[1], p[2]), aux));
    m.quad(v[0], v[1], v[2], v[3]);
  }
}

function addBarnacles(m, pts, rMin = 0.04, rMax = 0.09, aux = 0.7) {
  for (const [bx, by, bz, nx, ny, nz] of pts) {
    const sc = rr(rMin, rMax), q = qFromY(nx, ny, nz);
    const rot = (lx, ly, lz) => {
      const ix = q[3] * lx + q[1] * lz - q[2] * ly;
      const iy = q[3] * ly + q[2] * lx - q[0] * lz;
      const iz = q[3] * lz + q[0] * ly - q[1] * lx;
      const iw = -q[0] * lx - q[1] * ly - q[2] * lz;
      return [
        bx + ix * q[3] + iw * (-q[0]) + iy * (-q[2]) - iz * (-q[1]),
        by + iy * q[3] + iw * (-q[1]) + iz * (-q[0]) - ix * (-q[2]),
        bz + iz * q[3] + iw * (-q[2]) + ix * (-q[1]) - iy * (-q[0])
      ];
    };
    const b = [], t = [], sides = 6;
    for (let s = 0; s < sides; s++) {
      const a = s / sides * TAU;
      b.push(m.v(...rot(cos(a) * sc, 0, sin(a) * sc), aux));
      t.push(m.v(...rot(cos(a) * sc * 0.45, sc * 0.9, sin(a) * sc * 0.45), aux));
    }
    const c = m.v(...rot(0, sc * 0.45, 0), aux * 0.2);
    for (let s = 0; s < sides; s++) {
      const s2 = (s + 1) % sides;
      m.quad(b[s], b[s2], t[s2], t[s]);
      m.tri(t[s], t[s2], c);
    }
  }
}

function addCylinderRing(m, cx, cy, cz, rIn, rOut, h, seg = 24, aux = 1) {
  const bi = [], bo = [], ti = [], to = [];
  for (let s = 0; s < seg; s++) {
    const a = s / seg * TAU, ca = cos(a), sa = sin(a);
    bi.push(m.v(cx + ca * rIn, cy, cz + sa * rIn, aux));
    bo.push(m.v(cx + ca * rOut, cy, cz + sa * rOut, aux));
    ti.push(m.v(cx + ca * rIn, cy + h, cz + sa * rIn, aux));
    to.push(m.v(cx + ca * rOut, cy + h, cz + sa * rOut, aux));
  }
  for (let s = 0; s < seg; s++) {
    const s2 = (s + 1) % seg;
    m.quad(bo[s], bo[s2], to[s2], to[s]);
    m.quad(ti[s], ti[s2], bi[s2], bi[s]);
    m.quad(to[s], to[s2], ti[s2], ti[s]);
    m.quad(bi[s], bi[s2], bo[s2], bo[s]);
  }
}

// 26: Circular flagstone plaza + 3-step entrance stairway (+Z)
function meshFlagstones() {
  rseed(301);
  const m = new Mesh();
  addCylinderRing(m, 0, -1.2, 0, 0.2, 7.1, 1.56, 28, 0.15);
  const slab = (r0, r1, a0, a1, yTop) => {
    const h = 0.14 + rr(-0.02, 0.02), gap = 0.045;
    const p = [
      [cos(a0 + gap / r0) * (r0 + 0.03), sin(a0 + gap / r0) * (r0 + 0.03)],
      [cos(a1 - gap / r0) * (r0 + 0.03), sin(a1 - gap / r0) * (r0 + 0.03)],
      [cos(a1 - gap / r1) * (r1 - 0.03), sin(a1 - gap / r1) * (r1 - 0.03)],
      [cos(a0 + gap / r1) * (r1 - 0.03), sin(a0 + gap / r1) * (r1 - 0.03)],
    ];
    const bot = p.map((q) => m.v(q[0], yTop - h, q[1], 0.55));
    const top = p.map((q) => m.v(q[0], yTop + rr(-0.015, 0.015), q[1], 1));
    m.quad(top[0], top[1], top[2], top[3]);
    for (let s = 0; s < 4; s++) { const s2 = (s + 1) % 4; m.quad(bot[s], bot[s2], top[s2], top[s]); }
  };
  // central stone medallion
  const cTop = [], cBot = [];
  for (let s = 0; s < 12; s++) {
    const a = s / 12 * TAU;
    cBot.push(m.v(cos(a) * 1.18, 0.28, sin(a) * 1.18, 0.55));
    cTop.push(m.v(cos(a) * 1.15, 0.44, sin(a) * 1.15, 1));
  }
  const cMid = m.v(0, 0.45, 0, 1);
  for (let s = 0; s < 12; s++) { const s2 = (s + 1) % 12; m.tri(cTop[s], cTop[s2], cMid); m.quad(cBot[s], cBot[s2], cTop[s2], cTop[s]); }
  // 5 concentric slab rings
  const rings = [[1.2, 2.3, 12], [2.3, 3.5, 16], [3.5, 4.8, 20], [4.8, 6.0, 24], [6.0, 7.1, 28]];
  for (const [r0, r1, n] of rings) {
    const off = rr(0, TAU);
    for (let k = 0; k < n; k++) slab(r0, r1, off + k / n * TAU, off + (k + 1) / n * TAU, 0.43);
  }
  // 3 stepped stone stairs on +Z entrance
  for (let s = 0; s < 3; s++) {
    addBox(m, 0, 0.14 - s * 0.16, 7.35 + s * 0.65, 2.1 - s * 0.1, 0.22, 0.42, 0.9);
  }
  return m;
}

// 27..29: Standing rough-hewn stone monolith (menhir) via local SDF -> surfaceNets()
function meshMenhir(variant = 0) {
  rseed(305 + variant);
  const vs = LV > 1 ? 0.12 : 0.085, nx = round(2.21 / vs), ny = round(4.93 / vs), nz = round(1.70 / vs);
  const ox = -nx * vs * 0.5, oy = -0.85, oz = -nz * vs * 0.5;
  const D = new Float32Array(nx * ny * nz);
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const px = ox + x * vs, py = oy + y * vs, pz = oz + z * vs;
    const h = clamp(py / 3.7, 0, 1);
    const hw = (0.64 - 0.10 * h + 0.05 * sin(h * 4 + variant)) * (1 - 0.14 * pow(max(h - 0.78, 0) / 0.22, 2));
    const hd = 0.30 - 0.05 * h;
    let d = max(abs(px) - hw, abs(pz) - hd, py - (3.65 + 0.18 * sin(px * 2.5 + variant * 2)), -0.8 - py);
    const n = (fbm(px * 1.9 + variant * 13, py * 1.4, pz * 2.1, 3) - 0.5) * 0.24;
    // Keep front icon tablet zone (y in [1.45..2.55], z > 0) flat so engraved icons read cleanly
    const flatMask = sstep(1.3, 1.55, py) * (1 - sstep(2.45, 2.75, py)) * sstep(0.05, 0.2, pz);
    d += n * (1 - flatMask * 0.92);
    D[x + nx * (y + ny * z)] = -d;
  }
  const sn = surfaceNets(D, nx, ny, nz), smp = sampler3(D, nx, ny, nz);
  const m = new Mesh();
  for (let k = 0; k < sn.nv; k++) {
    const x = ox + sn.pos[k * 3] * vs, y = oy + sn.pos[k * 3 + 1] * vs, z = oz + sn.pos[k * 3 + 2] * vs;
    m.v(x, y, z, clamp(0.45 + 0.55 * y / 3.6, 0.35, 1));
  }
  for (let t = 0; t < sn.ni; t += 3) m.tri(sn.idx[t], sn.idx[t + 1], sn.idx[t + 2]);
  const barn = [];
  for (let i = 0; i < 12; i++) barn.push([rr(-0.55, 0.55), rr(1.2, 3.2), rr(0.24, 0.30) * (rnd() < 0.5 ? 1 : -1), rr(-0.4, 0.4), rr(0.2, 0.6), 1]);
  addBarnacles(m, barn, 0.04, 0.08, 0.95);
  return m.build((x, y, z, nx0, ny0, nz0) => {
    const gx = (x - ox) / vs, gy = (y - oy) / vs, gz = (z - oz) / vs, e = 0.7;
    if (gx > 1 && gx < nx - 2 && gy > 1 && gy < ny - 2 && gz > 1 && gz < nz - 2) {
      return [smp(gx - e, gy, gz) - smp(gx + e, gy, gz), smp(gx, gy - e, gz) - smp(gx, gy + e, gz), smp(gx, gy, gz - e) - smp(gx, gy, gz + e)];
    }
    return [nx0, ny0, nz0];
  });
}

// 30: Cracked 3-tier Runic Stone Plinth for Hero Statue
function meshPlinth() {
  rseed(312);
  const m = new Mesh();
  addBox(m, 0, -0.45, 0, 1.25, 0.55, 1.25, 0.4);
  addBox(m, 0, 0.22, 0, 1.12, 0.22, 1.12, 0.85);
  addBox(m, 0, 0.88, 0, 0.86, 0.52, 0.86, 0.95);
  addBox(m, 0, 1.56, 0, 1.02, 0.18, 1.02, 1.0);
  const barn = [];
  for (let i = 0; i < 16; i++) {
    const sx = rnd() < 0.5 ? 1 : -1;
    barn.push([sx * rr(0.75, 0.98), rr(1.4, 1.65), rr(-0.8, 0.8), sx * 0.5, 0.7, rr(-0.3, 0.3)]);
  }
  addBarnacles(m, barn, 0.04, 0.08, 0.95);
  return m;
}

// 31: Rusted Iron Hooded Hero Statue (3.35 m tall, upturned left palm, tattered cape) via SDF -> surfaceNets()
function meshHeroStatue() {
  rseed(320);
  const C = [];
  const cap = (ax, ay, az, ar, bx, by, bz, br, zs = 1) => C.push([ax, ay, az, ar, bx, by, bz, br, zs]);
  // Legs & boots
  cap(-0.27, 0.05, 0.06, 0.15, -0.24, 0.42, 0.04, 0.13);
  cap(-0.24, 0.42, 0.04, 0.13, -0.21, 0.98, 0.02, 0.14);
  cap(-0.21, 0.98, 0.02, 0.15, -0.18, 1.50, 0.0, 0.17);
  cap(0.27, 0.05, 0.02, 0.15, 0.24, 0.42, 0.0, 0.13);
  cap(0.24, 0.42, 0.0, 0.13, 0.21, 0.98, -0.02, 0.14);
  cap(0.21, 0.98, -0.02, 0.15, 0.18, 1.50, 0.0, 0.17);
  // Boot toes
  cap(-0.27, 0.06, 0.06, 0.12, -0.28, 0.04, 0.24, 0.09);
  cap(0.27, 0.06, 0.02, 0.12, 0.28, 0.04, 0.20, 0.09);
  // Torso, waist belt & chest armor
  cap(0, 1.48, 0, 0.27, 0, 1.88, 0.01, 0.25, 0.70);
  cap(0, 1.88, 0.01, 0.25, 0, 2.34, 0.02, 0.33, 0.68);
  // Broad pauldrons
  cap(-0.34, 2.28, 0, 0.19, -0.53, 2.23, -0.02, 0.17);
  cap(0.34, 2.28, 0, 0.19, 0.53, 2.23, 0.02, 0.17);
  // Right arm (relaxed slightly outward)
  cap(-0.48, 2.20, -0.02, 0.12, -0.58, 1.80, 0.02, 0.10);
  cap(-0.58, 1.80, 0.02, 0.10, -0.68, 1.44, 0.10, 0.085);
  // Left arm (extended outward-right & forward, upturned open palm pointing to Hero Lore hologram)
  cap(0.48, 2.22, 0.02, 0.12, 0.64, 1.88, 0.12, 0.10);
  cap(0.64, 1.88, 0.12, 0.095, 0.92, 1.91, 0.38, 0.085);
  cap(0.92, 1.91, 0.38, 0.075, 0.98, 1.93, 0.46, 0.055, 0.45);
  // Neck & recessed face inside cowl
  cap(0, 2.40, 0.02, 0.14, 0, 2.74, 0.03, 0.16);
  // Deep hooded cowl outer shell
  cap(0, 2.66, -0.04, 0.27, 0, 2.98, 0.0, 0.29, 1.05);
  cap(0, 2.98, 0.0, 0.26, 0, 3.24, -0.10, 0.15, 1.05);
  // Ragged cloak down the back
  for (let i = -2; i <= 2; i++) {
    const x0 = i * 0.15, x1 = i * 0.21;
    cap(x0, 2.38, -0.22, 0.14, x1, 1.35, -0.32, 0.16, 0.55);
    cap(x1, 1.35, -0.32, 0.15, x1 * 1.15, 0.34 + abs(i) * 0.08, -0.40, 0.11, 0.45);
  }
  const sdf = (x, y, z) => {
    let d = 1e9;
    for (const c of C) {
      const zs = c[8], pz = z / zs, az = c[2] / zs, bz = c[6] / zs;
      const bax = c[4] - c[0], bay = c[5] - c[1], baz = bz - az, pax = x - c[0], pay = y - c[1], paz = pz - az;
      const h = clamp((pax * bax + pay * bay + paz * baz) / max(bax * bax + bay * bay + baz * baz, 1e-5), 0, 1);
      const e = (hypot(pax - bax * h, pay - bay * h, paz - baz * h) - mix(c[3], c[7], h)) * zs;
      const k = 0.038, hh = max(k - abs(d - e), 0) / k;
      d = min(d, e) - hh * hh * k * 0.25;
    }
    // Hollow front hood opening while leaving nose/chin silhouette inside shadow
    const facePocket = hypot(x * 1.1, (y - 2.74) * 0.9, z - 0.27) - 0.22;
    d = max(d, -facePocket);
    // Belt band & chest V-ridge
    const belt = max(abs(y - 1.62) - 0.055, hypot(x / 0.29, z / 0.21) - 1.0);
    d = min(d, belt);
    // Subtle pitted armor & tattered hem folds
    d += (fbm(x * 5, y * 5, z * 5, 2) - 0.5) * 0.010;
    return d;
  };
  const vs = LV > 1 ? 0.046 : 0.028, nx = round(2.688 / vs), ny = round(3.584 / vs), nz = round(1.568 / vs), ox = -1.25, oy = -0.08, oz = -0.78;
  const D = new Float32Array(nx * ny * nz);
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    D[x + nx * (y + ny * z)] = -sdf(ox + x * vs, oy + y * vs, oz + z * vs);
  }
  const sn = surfaceNets(D, nx, ny, nz), smp = sampler3(D, nx, ny, nz);
  const m = new Mesh();
  for (let k = 0; k < sn.nv; k++) {
    const x = ox + sn.pos[k * 3] * vs, y = oy + sn.pos[k * 3 + 1] * vs, z = oz + sn.pos[k * 3 + 2] * vs;
    m.v(x, y, z, clamp(0.45 + 0.55 * z / 0.4, 0.3, 1));
  }
  for (let t = 0; t < sn.ni; t += 3) m.tri(sn.idx[t], sn.idx[t + 1], sn.idx[t + 2]);
  // Barnacles (aux = -0.5 triggers shell albedo in shader mat == 7)
  addBarnacles(m, [
    [-0.45, 2.34, 0.08, -0.5, 0.8, 0.3], [-0.40, 2.38, -0.04, -0.4, 0.9, -0.2],
    [0.44, 2.33, 0.08, 0.5, 0.8, 0.3], [-0.25, 0.65, 0.14, -0.3, 0.2, 0.9],
    [0.24, 0.42, 0.13, 0.3, 0.2, 0.9], [0.08, 3.06, 0.10, 0.2, 0.8, 0.5]
  ], 0.03, 0.055, -0.5);
  return m.build((x, y, z, nx0, ny0, nz0) => {
    const gx = (x - ox) / vs, gy = (y - oy) / vs, gz = (z - oz) / vs, e = 0.7;
    if (gx > 1 && gx < nx - 2 && gy > 1 && gy < ny - 2 && gz > 1 && gz < nz - 2) {
      return [smp(gx - e, gy, gz) - smp(gx + e, gy, gz), smp(gx, gy - e, gz) - smp(gx, gy + e, gz), smp(gx, gy, gz - e) - smp(gx, gy, gz + e)];
    }
    return [nx0, ny0, nz0];
  });
}

// 32: Sunken Laboratory Exterior Cylindrical Hull, Open Archway Door (+Z), Pipes & Vents
function meshLabHull() {
  rseed(330);
  const m = new Mesh();
  const seg = 32, RIn = 5.95, ROut = 6.45, H = 3.55, doorAng = 0.24;
  // Floor platform + deep skirt
  addCylinderRing(m, 0, -1.3, 0, 0.2, 6.75, 1.48, seg, 0.55);
  // Cylindrical wall segments leaving doorway open around angle PI/2 (+Z)
  for (let s = 0; s < seg; s++) {
    const a0 = s / seg * TAU, a1 = (s + 1) / seg * TAU, am = (a0 + a1) * 0.5;
    const da = abs(atan2(sin(am - PI / 2), cos(am - PI / 2)));
    const yStart = da < doorAng ? 2.85 : 0.0;
    const ca0 = cos(a0), sa0 = sin(a0), ca1 = cos(a1), sa1 = sin(a1);
    const bi0 = m.v(ca0 * RIn, yStart, sa0 * RIn, 0.7), bi1 = m.v(ca1 * RIn, yStart, sa1 * RIn, 0.7);
    const ti0 = m.v(ca0 * RIn, H, sa0 * RIn, 0.85), ti1 = m.v(ca1 * RIn, H, sa1 * RIn, 0.85);
    const bo0 = m.v(ca0 * ROut, yStart, sa0 * ROut, 0.8), bo1 = m.v(ca1 * ROut, yStart, sa1 * ROut, 0.8);
    const to0 = m.v(ca0 * ROut, H, sa0 * ROut, 1.0), to1 = m.v(ca1 * ROut, H, sa1 * ROut, 1.0);
    m.quad(bo0, bo1, to1, to0);
    m.quad(ti0, ti1, bi1, bi0);
    m.quad(to0, to1, ti1, ti0);
    if (yStart > 0) m.quad(bi0, bi1, bo1, bo0);
  }
  // Rounded archway doorway frame protruding along +Z
  const arch = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    if (i < 4) arch.push([-1.42, t / 3 * 1.9, 6.3]);
    else if (i > 10) arch.push([1.42, (1 - (i - 10) / 4) * 1.9, 6.3]);
    else { const a = PI - (i - 4) / 6 * PI; arch.push([cos(a) * 1.42, 1.9 + sin(a) * 1.15, 6.3]); }
  }
  m.sweep(arch, 0.42, 0.95, () => [0, 0, 1], false);
  // Exterior industrial pipes plunging into the seabed
  for (const [ang, r0, r1] of [[0.3, 0.28, 0.28], [0.85, 0.22, 0.22], [2.45, 0.28, 0.28], [3.75, 0.26, 0.26], [5.45, 0.24, 0.24]]) {
    const ca = cos(ang), sa = sin(ang);
    m.tube([
      [ca * 6.3, 2.9, sa * 6.3], [ca * 7.1, 2.7, sa * 7.1],
      [ca * 7.4, 1.3, sa * 7.4], [ca * 8.1, 0.1, sa * 8.1], [ca * 9.5, -0.6, sa * 9.5]
    ], r0, 8, true);
  }
  // Side circular louvered vent housings
  for (const sgn of [-1, 1]) {
    addBox(m, sgn * 6.45, 1.9, -0.6, 0.35, 0.95, 0.95, 0.7);
    addBox(m, sgn * 6.65, 1.9, 1.1, 0.28, 0.65, 0.65, 0.7);
  }
  return m;
}

// 33: Sunken Lab Geodesic Dome Ribs, Interior Holo-Table, Stasis Pods & Showcase Console Desk
function meshLabDomeFrame() {
  rseed(334);
  const m = new Mesh();
  const R = 6.18, yBase = 3.50, yTop = 8.35, N = 12;
  // Upper rim beam
  addCylinderRing(m, 0, yBase - 0.12, 0, 5.88, 6.48, 0.28, 28, 0.9);
  // 12 curved meridian dome ribs
  for (let s = 0; s < N; s++) {
    const a = s / N * TAU, ca = cos(a), sa = sin(a), pts = [];
    for (let k = 0; k <= 8; k++) {
      const ph = k / 8 * (PI * 0.45);
      pts.push([ca * cos(ph) * R, yBase + sin(ph) * (yTop - yBase), sa * cos(ph) * R]);
    }
    m.sweep(pts, 0.22, 0.24, (p) => [p[0], 0, p[2]], false);
  }
  // 3 latitude rings + zenith ring
  for (const ph of [0.34, 0.72, 1.10, 1.38]) {
    const rr0 = cos(ph) * R, yy = yBase + sin(ph) * (yTop - yBase);
    addCylinderRing(m, 0, yy - 0.08, 0, rr0 - 0.11, rr0 + 0.11, 0.18, 24, 0.9);
  }
  // Interior central octagonal holo-table
  addCylinderRing(m, 0, 0.18, 0.4, 0.4, 1.38, 0.76, 8, 0.85);
  // Main Project Showcase Desk at z = -3.9 facing +Z
  addBox(m, 0, 0.56, -4.0, 1.75, 0.44, 0.68, 0.75);
  addBox(m, 0, 1.04, -3.9, 1.85, 0.09, 0.78, 0.95);
  addBox(m, 0, 1.13, -3.65, 0.78, 0.04, 0.24, 0.9);
  // Side consoles & stasis pod bases/caps
  for (const sgn of [-1, 1]) {
    addBox(m, sgn * 4.4, 0.52, -2.1, 0.55, 0.45, 0.95, 0.75);
    addCylinderRing(m, sgn * 4.3, 0.18, 1.5, 0.1, 0.65, 0.28, 12, 0.8);
    addCylinderRing(m, sgn * 4.3, 2.55, 1.5, 0.1, 0.65, 0.28, 12, 0.9);
  }
  // Floor cables snaking from doorway to table & desk
  m.tube([[0.35, 0.21, 6.2], [0.22, 0.21, 3.8], [0.42, 0.21, 1.8]], 0.055, 5, true);
  m.tube([[-0.4, 0.21, 6.2], [-0.55, 0.21, 3.4], [-0.25, 0.21, -3.2]], 0.055, 5, true);
  addBarnacles(m, [[-1.55, 1.13, -3.4, 0, 1, 0.2], [1.62, 1.13, -3.5, 0, 1, 0.2], [1.1, 0.95, 0.4, 0.4, 0.9, 0]], 0.04, 0.08, 0.9);
  return m;
}

// 34: Glowing Cyan Lab Accents (doorway arch ring, holo-table emitter, stasis pod rings)
function meshLabAccents() {
  const m = new Mesh();
  const arch = [];
  for (let i = 0; i <= 14; i++) {
    if (i < 4) arch.push([-1.24, i / 3 * 1.9, 6.32]);
    else if (i > 10) arch.push([1.24, (1 - (i - 10) / 4) * 1.9, 6.32]);
    else { const a = PI - (i - 4) / 6 * PI; arch.push([cos(a) * 1.24, 1.9 + sin(a) * 0.98, 6.32]); }
  }
  m.sweep(arch, 0.08, 0.12, () => [0, 0, 1], false);
  addCylinderRing(m, 0, 0.92, 0.4, 0.52, 0.68, 0.06, 12, 1);
  for (const sgn of [-1, 1]) addCylinderRing(m, sgn * 4.3, 0.46, 1.5, 0.35, 0.56, 0.06, 12, 1);
  return m;
}

// 35: Sunken Lab Cracked Geodesic Dome Glass + Stasis Pod Cylinders (drawn with pGlass)
function meshLabGlass() {
  const m = new Mesh();
  const R = 6.12, yBase = 3.50, yTop = 8.30, N = 12;
  const phs = [0.02, 0.34, 0.72, 1.10, 1.38];
  for (let j = 0; j < phs.length - 1; j++) {
    for (let s = 0; s < N; s++) {
      // Leave 2 breached shattered panes on upper front-right & left-rear like Reference Image 4/7
      if ((j === 1 && s === 1) || (j === 2 && s === 8)) continue;
      const a0 = s / N * TAU, a1 = (s + 1) / N * TAU, p0 = phs[j], p1 = phs[j + 1];
      const pt = (a, ph) => [cos(a) * cos(ph) * R, yBase + sin(ph) * (yTop - yBase), sin(a) * cos(ph) * R];
      const v0 = m.v(...pt(a0, p0), 0.35), v1 = m.v(...pt(a1, p0), 0.35);
      const v2 = m.v(...pt(a1, p1), 0.9),  v3 = m.v(...pt(a0, p1), 0.9);
      m.quad(v0, v1, v2, v3);
    }
  }
  // Stasis pod glass cylinders inside
  for (const sgn of [-1, 1]) addCylinderRing(m, sgn * 4.3, 0.48, 1.5, 0.50, 0.54, 2.08, 14, 0.8);
  return m;
}

// 36: Abyssal Throne 4-Tier Circular Stepped Stone Dais + Flagged Entrance Walkway
function meshThroneDais() {
  rseed(340);
  const m = new Mesh();
  addCylinderRing(m, 0, -1.2, 0, 0.2, 5.6, 1.44, 28, 0.15);
  const tiers = [[5.4, 0.24], [4.55, 0.50], [3.70, 0.76], [2.85, 1.02]];
  for (const [rad, yT] of tiers) addCylinderRing(m, 0, yT - 0.28, 0, 0.2, rad, 0.28, 28, 0.92);
  // Flagged entrance walkway extending along +Z
  for (let i = 0; i < 6; i++) {
    const zz = 4.6 + i * 0.75, yy = 0.24 - max(0, i - 1) * 0.08;
    addBox(m, -0.58, yy - 0.14, zz, 0.52, 0.14, 0.34, 0.92);
    addBox(m, 0.58, yy - 0.14, zz, 0.52, 0.14, 0.34, 0.92);
  }
  return m;
}

// 37: Monolithic Spiral-Carved Stone Throne
function meshThrone() {
  rseed(345);
  const m = new Mesh();
  // Tall chipped monolithic backrest (kind == 6 in W_SOLID maps Tile 5 spirals onto front +Z)
  addBox(m, 0, 2.48, -0.55, 1.02, 1.55, 0.26, 1.0);
  // Chipped irregular stone crown top
  addBox(m, -0.35, 4.02, -0.55, 0.42, 0.22, 0.22, 0.95);
  addBox(m, 0.28, 4.10, -0.55, 0.34, 0.28, 0.22, 0.95);
  // Seat slab & base
  addBox(m, 0, 1.05, 0.08, 0.92, 0.28, 0.72, 0.85);
  // Heavy knotwork-trimmed armrests (abs(lp.x) > 0.52 triggers Tile 6 knotwork)
  for (const sgn of [-1, 1]) {
    addBox(m, sgn * 0.82, 1.32, 0.12, 0.24, 0.48, 0.76, 0.96);
  }
  return m;
}

// 38: Slanted Stone Lectern & Contact / Hire Me Tablet (kind == 7 maps Tile 7)
function meshLectern() {
  const m = new Mesh();
  addBox(m, 0, 0.14, 0, 0.44, 0.14, 0.44, 0.85);
  addBox(m, 0, 0.58, 0, 0.28, 0.36, 0.28, 0.90);
  addBox(m, 0, 1.00, 0.02, 0.40, 0.08, 0.36, 0.95, 0.6435); // atan2(0.6, 0.8)
  addBox(m, 0, 1.13, 0.04, 0.34, 0.06, 0.28, 1.0, 0.6435);
  return m;
}

// --- 4. Placement inside makeWorld(), Runtime State, Raycast, Collider & Pathfinder
let PF_DATA = null;
const trailBuf = new Float32Array(28 * 12);
let trailCount = 0;
let modalOpen = false;
let pfActive = true, pfTarget = 1, pfArrived = false; // default guide points toward Hero Statue from spawn
let activeInteract = -1;
const camTween = { on: false, t: 0, dur: 0.9, sx: 0, sy: 0, sz: 0, syaw: 0, spit: 0, tx: 0, ty: 0, tz: 0, tyaw: 0, tpit: 0 };

function placePortfolio(ctx) {
  const { solid, column, VENTS, gy, floorsAt } = ctx;
  // Bake 256x256 heightfield for O(1) runtime Pathfinder seabed lookup
  const GN = 256, GY = new Float32Array(GN * GN);
  for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) {
    GY[i + GN * j] = gy((i + 0.5) / GN * 384 - 192, (j + 0.5) / GN * 384 - 192);
  }
  const holo = [];
  const addHolo = (cx, cy, cz, hw, rx, ry, rz, hh, ux, uy, uz, mode, ph = 0) => {
    holo.push(cx, cy, cz, hw, rx, ry, rz, hh, ux, uy, uz, mode + ph);
  };
  const interact = [];
  const colCyl = []; // [x, z, r, yMin, yMax]
  const colPad = []; // [x, z, r, yTop]
  const rotY = (dx, dz, yaw) => [dx * cos(yaw) + dz * sin(yaw), -dx * sin(yaw) + dz * cos(yaw)];
  const kelpRing = (cx, cz, rMin, rMax, n, kind = 0) => {
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + rr(-0.1, 0.1), r = rr(rMin, rMax), kx = cx + cos(a) * r, kz = cz + sin(a) * r;
      const f = floorsAt(kx, kz);
      if (f.length && f[f.length - 1] > 10) column(kx, f[f.length - 2] - 0.3, kz, min(f[f.length - 1] - 3, rr(26, 39)), kind, 1.15);
    }
  };
  rseed(350);

  // --- Zone 1: Social Monument Circle (-22, -56)
  const sx = -22, sz = -56, sy = gy(sx, sz);
  solid(26, sx, sy, sz, 1, [0, 0, 0, 1], 6, 0.1, 0, 0);
  colPad.push([sx, sz, 7.2, sy + 0.44]);
  // Entrance glowing outline arrow (+Z side pointing -Z into circle)
  addHolo(sx, gy(sx, sz + 10.5) + 0.14, sz + 10.5, 1.45, 1, 0, 0, 1.65, 0, 0.04, -1, 0, 0.1);
  // 8 Menhirs in circle; 4 north-arc stones carry Instagram, GitHub, Gmail, LinkedIn
  const iconAngles = [-2.42, -1.88, -1.26, -0.72]; // left-to-right arc when viewed from +Z entrance
  const otherAngles = [-2.95, 0.05, 0.72, 2.42];
  iconAngles.forEach((ang, idx) => {
    const mx = sx + cos(ang) * 6.0, mz = sz + sin(ang) * 6.0, my = gy(mx, mz) + 0.35;
    const yaw = atan2(sx - mx, sz - mz);
    solid(27 + (idx % 3), mx, my, mz, 1, qAxis(0, 1, 0, yaw), 6, idx * 0.21 + 0.1, idx + 1, 0);
    colCyl.push([mx, mz, 0.85, my - 0.5, my + 3.8]);
    VENTS.push([mx - cos(ang) * 0.9, my, mz - sin(ang) * 0.9]);
    // Register interactable (centered on icon at y + 2.0, camera frames monolith on right & prompt on left)
    const fwX = sin(yaw), fwZ = cos(yaw), rtX = cos(yaw), rtZ = -sin(yaw);
    const camX = mx + fwX * 4.1 - rtX * 1.4, camZ = mz + fwZ * 4.1 - rtZ * 1.4, camY = my + 2.05;
    const lookX = mx - rtX * 1.05, lookZ = mz - rtZ * 1.05, lookY = my + 2.05;
    interact.push({
      type: 'social', idx, label: `Teleport: ${PORTFOLIO.socials[idx].name}`,
      x: mx, y: my + 2.0, z: mz, r: 1.55, range: 14,
      cam: [camX, camY, camZ, atan2(lookX - camX, -(lookZ - camZ)), atan2(lookY - camY, hypot(lookX - camX, lookZ - camZ))]
    });
  });
  otherAngles.forEach((ang, idx) => {
    const mx = sx + cos(ang) * 6.0, mz = sz + sin(ang) * 6.0, my = gy(mx, mz) + 0.35;
    solid(27 + ((idx + 1) % 3), mx, my, mz, 1, qAxis(0, 1, 0, atan2(sx - mx, sz - mz)), 6, 0.5 + idx * 0.15, 0, 0);
    colCyl.push([mx, mz, 0.85, my - 0.5, my + 3.8]);
  });
  kelpRing(sx, sz, 14, 17.5, 11, 0);

  // --- Zone 2: Hero Statue (8, 26) facing spawn (10, 7)
  const hx = 8, hz = 26, hy = gy(hx, hz);
  const hYaw = atan2(10 - hx, 7 - hz);
  const hq = qAxis(0, 1, 0, hYaw);
  solid(30, hx, hy, hz, 1, hq, 6, 0.25, 5, 0);
  solid(31, hx, hy + 1.72, hz, 1, hq, 7, 0.4, 0, 0);
  colCyl.push([hx, hz, 1.35, hy - 0.5, hy + 5.2]);
  VENTS.push([hx - 1.1, hy, hz - 0.4], [hx + 1.2, hy, hz + 0.5]);
  // Arcane floor rune circle (mode 3)
  addHolo(hx, hy + 0.14, hz, 2.35, 1, 0, 0, 2.35, 0, 0.02, -1, 3, 0);
  // Curving ribbon arrow leading from spawn clearing toward Hero Statue
  for (let k = 0; k < 6; k++) {
    const t0 = k / 6, t1 = (k + 1) / 6;
    const px0 = mix(9.8, 8.3, t0) + sin(t0 * PI) * 1.4, pz0 = mix(12.5, 22.0, t0);
    const px1 = mix(9.8, 8.3, t1) + sin(t1 * PI) * 1.4, pz1 = mix(12.5, 22.0, t1);
    const cx = (px0 + px1) * 0.5, cz = (pz0 + pz1) * 0.5, dx = px1 - px0, dz = pz1 - pz0, l = hypot(dx, dz) || 1;
    addHolo(cx, gy(cx, cz) + 0.16, cz, 0.52, dz / l, 0, -dx / l, l * 0.55, dx / l, 0.05, dz / l, k === 5 ? 0 : 2, k * 0.05);
  }
  {
    // Frame Hero Statue on left, outstretched palm pointing toward right where HERO LORE hologram opens
    const fwX = sin(hYaw), fwZ = cos(hYaw), rtX = cos(hYaw), rtZ = -sin(hYaw);
    const camX = hx + fwX * 4.5 + rtX * 1.45, camZ = hz + fwZ * 4.5 + rtZ * 1.45, camY = hy + 3.9;
    const lookX = hx + rtX * 1.25, lookZ = hz + rtZ * 1.25, lookY = hy + 3.8;
    interact.push({
      type: 'lore', idx: 0, label: 'Hero Lore // About Me',
      x: hx, y: hy + 3.4, z: hz, r: 2.2, range: 16,
      cam: [camX, camY, camZ, atan2(lookX - camX, -(lookZ - camZ)), atan2(lookY - camY, hypot(lookX - camX, lookZ - camZ))]
    });
  }
  kelpRing(hx, hz, 10.5, 14.5, 10, 0);

  // --- Zone 3: Sunken Laboratory (76, 54) facing NW down trench toward (56, 41)
  const lx = 76, lz = 54, ly = gy(lx, lz);
  const lYaw = atan2(56 - lx, 41 - lz);
  const lq = qAxis(0, 1, 0, lYaw);
  solid(32, lx, ly, lz, 1, lq, 8, 0.35, 0, 0);
  solid(33, lx, ly, lz, 1, lq, 8, 0.55, 0, 0);
  solid(34, lx, ly, lz, 1, lq, 8, 0.75, 1, 0);
  const glass = [lx, ly, lz, 1, lq[0], lq[1], lq[2], lq[3], 9, 0, 1, 0];
  // Tall kelp strand growing inside the breached dome sector
  const [ikx, ikz] = rotY(-2.4, -1.6, lYaw);
  column(lx + ikx, ly + 0.15, lz + ikz, 11.5, 0, 0.9);
  // Exterior sponges & corals clinging to the lab walls
  for (let i = 0; i < 18; i++) {
    const a = rr(0, TAU), r = rr(6.3, 7.3), px = lx + cos(a) * r, pz = lz + sin(a) * r;
    solid(4 + (i % 5), px, ly + rr(0.2, 2.2), pz, rr(0.5, 1.1), qRand(), i % 5 < 3 ? 4 : 5, rnd(), 1, 0);
  }
  // 3 marching glowing cyan chevrons leading up to the lab doorway
  const lFwX = sin(lYaw), lFwZ = cos(lYaw), lRtX = cos(lYaw), lRtZ = -sin(lYaw);
  for (let k = 0; k < 3; k++) {
    const dist = 13.5 - k * 3.2, cx = lx + lFwX * dist, cz = lz + lFwZ * dist;
    addHolo(cx, gy(cx, cz) + 0.16, cz, 1.35, -lRtX, 0, -lRtZ, 1.1, -lFwX, 0.05, -lFwZ, 1, k * 0.12);
  }
  // Soft cyan doorway glow
  addHolo(lx + lFwX * 6.3, ly + 1.55, lz + lFwZ * 6.3, 1.4, lRtX, 0, lRtZ, 1.5, 0, 1, 0, 7, 0);
  // Interior Main Project Console 3-panel hologram (desk at local z = -3.9, facing +Z)
  {
    const [dx, dz] = rotY(0, -3.55, lYaw);
    addHolo(lx + dx, ly + 1.98, lz + dz, 1.55, lRtX, 0, lRtZ, 0.72, 0, 1, 0, 4, 0);
    const [wx1, wz1] = rotY(-1.95, -3.15, lYaw);
    const wq1 = lYaw + 0.42;
    addHolo(lx + wx1, ly + 1.95, lz + wz1, 0.55, cos(wq1), 0, -sin(wq1), 0.72, 0, 1, 0, 5, 0.1);
    const [wx2, wz2] = rotY(1.95, -3.15, lYaw);
    const wq2 = lYaw - 0.42;
    addHolo(lx + wx2, ly + 1.95, lz + wz2, 0.55, cos(wq2), 0, -sin(wq2), 0.72, 0, 1, 0, 5, 0.2);
    // Central holo-table floating project cards
    for (let c = 0; c < 4; c++) {
      const ca = lYaw + c * PI * 0.5 + 0.35;
      addHolo(lx + sin(ca) * 0.9, ly + 1.48, lz + cos(ca) * 0.9, 0.36, cos(ca), 0, -sin(ca), 0.48, 0, 1, 0, 6, c * 0.08);
    }
    const [cx0, cz0] = rotY(0, -1.15, lYaw);
    const camX = lx + cx0, camZ = lz + cz0, camY = ly + 1.95;
    const lookX = lx + dx, lookZ = lz + dz, lookY = ly + 1.88;
    interact.push({
      type: 'lab', idx: 0, label: 'Open Project Showcase',
      x: lx + dx, y: ly + 1.85, z: lz + dz, r: 2.3, range: 11,
      cam: [camX, camY, camZ, atan2(lookX - camX, -(lookZ - camZ)), atan2(lookY - camY, hypot(lookX - camX, lookZ - camZ))]
    });
    // Also allow interacting directly with the central holo-table inside the lab
    const [tx, tz] = rotY(0, 0.4, lYaw);
    interact.push({
      type: 'lab', idx: 0, label: 'Open Project Showcase',
      x: lx + tx, y: ly + 1.35, z: lz + tz, r: 1.8, range: 11,
      cam: [camX, camY, camZ, atan2(lookX - camX, -(lookZ - camZ)), atan2(lookY - camY, hypot(lookX - camX, lookZ - camZ))]
    });
    const [bx0, bz0] = rotY(0, -4.0, lYaw);
    colCyl.push([lx + tx, lz + tz, 1.45, ly, ly + 1.8], [lx + bx0, lz + bz0, 1.65, ly, ly + 1.8]);
  }
  kelpRing(lx, lz, 15, 20, 8, 0);

  // --- Zone 4: Abyssal Throne & Contact Tablet (-64, 66) facing NE toward (-50, 52)
  const tx = -64, tz = 66, ty = gy(tx, tz);
  const tYaw = atan2(-50 - tx, 52 - tz);
  const tq = qAxis(0, 1, 0, tYaw);
  const tFwX = sin(tYaw), tFwZ = cos(tYaw), tRtX = cos(tYaw), tRtZ = -sin(tYaw);
  solid(36, tx, ty, tz, 1, tq, 6, 0.15, 0, 0);
  const [thx, thz] = rotY(0, -1.15, tYaw);
  solid(37, tx + thx, ty + 1.0, tz + thz, 1, tq, 6, 0.35, 6, 0);
  // Slanted lectern forward-left on upper dais
  const [pdx, pdz] = rotY(-1.35, 1.65, tYaw);
  const pdX = tx + pdx, pdZ = tz + pdz, pdY = ty + 1.0;
  solid(38, pdX, pdY, pdZ, 1, tq, 6, 0.55, 7, 0);
  colPad.push([tx, tz, 5.4, ty + 0.55], [tx, tz, 3.2, ty + 1.02]);
  colCyl.push([tx + thx, tz + thz, 1.25, ty + 0.5, ty + 5.2], [pdX, pdZ, 0.6, pdY, pdY + 1.5]);
  VENTS.push([pdX, pdY + 0.8, pdZ], [pdX + 0.25, pdY + 0.9, pdZ - 0.15]);
  // Entrance arrow ahead of walkway
  addHolo(tx + tFwX * 9.8, gy(tx + tFwX * 9.8, tz + tFwZ * 9.8) + 0.14, tz + tFwZ * 9.8, 1.35, -tRtX, 0, -tRtZ, 1.55, -tFwX, 0.04, -tFwZ, 0, 0.2);
  // Dress steps with purple corals and barrel sponges (strictly outside bottom step radius 5.4)
  for (let i = 0; i < 16; i++) {
    const a = rr(-PI, PI), r = rr(5.6, 7.5);
    const [ox0, oz0] = rotY(cos(a) * r, sin(a) * r, tYaw);
    if (abs(ox0) < 1.8 && oz0 > 3.0) continue; // keep walkway open
    solid(i % 2 ? 4 + (i % 3) : 7 + (i % 2), tx + ox0, ty + 0.02, tz + oz0, rr(0.65, 1.25), qAxis(0, 1, 0, rnd() * TAU), i % 2 ? 4 : 5, rnd(), 1, 0);
  }
  {
    const camX = pdX + tFwX * 1.95 + tRtX * 0.15, camZ = pdZ + tFwZ * 1.95 + tRtZ * 0.15, camY = pdY + 1.85;
    const lookX = pdX, lookZ = pdZ, lookY = pdY + 1.15;
    interact.push({
      type: 'contact', idx: 0, label: 'Contact / Hire Me',
      x: pdX, y: pdY + 1.15, z: pdZ, r: 1.55, range: 13,
      cam: [camX, camY, camZ, atan2(lookX - camX, -(lookZ - camZ)), atan2(lookY - camY, hypot(lookX - camX, lookZ - camZ))]
    });
  }
  kelpRing(tx, tz, 13.5, 17, 10, 0);

  // Exact establishment anchors for the Pathfinder: pin (crest above the monument), base (arrival centre),
  // trail (doorway / entrance threshold the floor chevrons lead to), arrival radius and interact type
  Object.assign(PF_ZONES[0], { pinX: sx, pinY: sy + 4.35, pinZ: sz, baseY: sy + 1.8, trailX: sx, trailZ: sz + 7.5, arriveR: 12.0, itype: 'social' });
  Object.assign(PF_ZONES[1], { pinX: hx, pinY: hy + 5.25, pinZ: hz, baseY: hy + 2.4, trailX: hx + 0.4, trailZ: hz - 3.5, arriveR: 11.5, itype: 'lore' });
  Object.assign(PF_ZONES[2], { pinX: lx, pinY: ly + 7.6, pinZ: lz, baseY: ly + 2.2, trailX: lx + lFwX * 6.8, trailZ: lz + lFwZ * 6.8, arriveR: 11.5, itype: 'lab' });
  Object.assign(PF_ZONES[3], { pinX: tx + thx * 0.5, pinY: ty + 5.55, pinZ: tz + thz * 0.5, baseY: ty + 2.0, trailX: tx + tFwX * 8.8, trailZ: tz + tFwZ * 8.8, arriveR: 11.5, itype: 'contact' });

  const colosseum = placeColosseum(ctx, { interact, colCyl, colPad, addHolo, kelpRing, rotY });

  PF_DATA = {
    GY, GN,
    holo: new Float32Array(holo),
    nHolo: holo.length / 12,
    glass: new Float32Array(glass),
    interact,
    lab: { x: lx, y: ly, z: lz, yaw: lYaw },
    colosseum,
    colCyl, colPad
  };
  return PF_DATA;
}

const gyFast = (x, z) => {
  const G = PF_DATA.GN, u = clamp((x + 192) / 384 * G - 0.5, 0, G - 1.001), v = clamp((z + 192) / 384 * G - 0.5, 0, G - 1.001);
  const iu = u | 0, iv = v | 0, fu = u - iu, fv = v - iv, i = iu + G * iv, D = PF_DATA.GY;
  return mix(mix(D[i], D[i + 1], fu), mix(D[i + G], D[i + G + 1], fu), fv);
};

// Analytical solid collision (Sunken Lab cylindrical shell w/ doorway, plinth, menhirs, throne, platforms)
function collidePortfolio() {
  if (!PF_DATA) return;
  const cx = F[CX], cy = F[CY], cz = F[CZ], L = PF_DATA.lab;
  // 1. Sunken Lab shell & dome
  const dx = cx - L.x, dz = cz - L.z, r = sqrt(dx * dx + dz * dz), dy = cy - L.y;
  if (r > 3.5 && r < 7.4 && dy > -0.5 && dy < 8.6) {
    const fx = sin(L.yaw), fz = cos(L.yaw);
    const inDoor = r > 4.5 && ((dx * fx + dz * fz) / r > 0.90) && dy < 2.85;
    if (!inDoor) {
      if (dy < 3.55) {
        const wallR = 6.20, d = r - wallR, pen = 0.78 - abs(d);
        if (pen > 0 && r > 0.1) {
          const sgn = d >= 0 ? 1 : -1;
          F[CX] += (dx / r) * sgn * pen; F[CZ] += (dz / r) * sgn * pen;
        }
      } else {
        const dyD = (dy - 3.50) * (6.15 / 4.80), d3 = sqrt(dx * dx + dyD * dyD + dz * dz);
        const pen = 0.65 - abs(d3 - 6.15);
        if (pen > 0 && d3 > 0.1 && dy < 7.6) { // leave small top breach open
          const sgn = d3 >= 6.15 ? 1 : -1;
          F[CX] += (dx / d3) * sgn * pen; F[CY] += (dyD / d3) * sgn * pen; F[CZ] += (dz / d3) * sgn * pen;
        }
      }
    }
  }
  // Lab floor height
  if (r < 6.6 && dy < 0.75 && dy > -0.6) F[CY] = max(F[CY], L.y + 0.72);
  // 2. Cylindrical solid props
  for (let i = 0; i < PF_DATA.colCyl.length; i++) {
    const c = PF_DATA.colCyl[i];
    if (F[CY] < c[3] - 0.5 || F[CY] > c[4] + 0.5) continue;
    const ox = F[CX] - c[0], oz = F[CZ] - c[1], rr0 = sqrt(ox * ox + oz * oz), minR = c[2] + 0.5;
    if (rr0 < minR && rr0 > 1e-4) { F[CX] = c[0] + ox / rr0 * minR; F[CZ] = c[1] + oz / rr0 * minR; }
  }
  // 3. Stone dais / plaza top pads
  for (let i = 0; i < PF_DATA.colPad.length; i++) {
    const p = PF_DATA.colPad[i];
    const ox = F[CX] - p[0], oz = F[CZ] - p[1];
    if (ox * ox + oz * oz < p[2] * p[2] && F[CY] < p[3] + 0.52 && F[CY] > p[3] - 1.2) F[CY] = p[3] + 0.52;
  }
  // 4. Sunken Colosseum perimeter ruin wall (open through front gateway & above seating bowl)
  const C = PF_DATA.colosseum;
  if (C) {
    const cx0 = F[CX] - C.x, cz0 = F[CZ] - C.z, cr = sqrt(cx0 * cx0 + cz0 * cz0), dy = F[CY] - C.y;
    if (cr < 18.2 && dy < 0.72 && dy > -0.6) F[CY] = C.y + 0.72;
    if (cr > 14.8 && cr < 17.6 && dy > -0.5 && dy < 5.2) {
      const fx = sin(C.yaw), fz = cos(C.yaw);
      const inGate = ((cx0 * fx + cz0 * fz) / max(cr, 0.1)) > 0.89;
      if (!inGate && dy < 4.5) {
        const sgn = cr >= 16.0 ? 1 : -1, pen = 1.15 - abs(cr - 16.0);
        if (pen > 0 && cr > 0.1) { F[CX] += (cx0 / cr) * sgn * pen; F[CZ] += (cz0 / cr) * sgn * pen; }
      }
    }
  }
}

// --- 5. Holographic UI, Raycast Interaction, Pathfinder & Camera Tween
function initPortfolioUI(onInteractHook) {
  if (mob) document.documentElement.classList.add('istouch');
  const xh = $('xh'), xhl = $('xhl'), pfBar = $('pf'), pfi = $('pfi'), pfa = $('pfa'), pft = $('pft');
  const pfBtns = Array.from(pfBar.querySelectorAll('.pfb'));
  const pfToggle = $('pftog');
  const mSoc = $('msoc'), mLore = $('mlore'), mLab = $('mlab'), mCon = $('mcon'), mKrk = $('mkrk');
  const allModals = [mSoc, mLore, mLab, mCon, mKrk];

  // Populate Hero Lore & Project Showcase from PORTFOLIO data
  $('lore-title').textContent = PORTFOLIO.heroLore.title;
  $('lore-body').innerHTML = PORTFOLIO.heroLore.paragraphs.map((p) => `<p>${p}</p>`).join('');
  $('lore-stats').innerHTML = PORTFOLIO.heroLore.stats.map((s) => `<span><b>${s.label}</b> ${s.value}</span>`).join('');

  let curProj = 0;
  const renderProj = (idx) => {
    curProj = idx;
    const pr = PORTFOLIO.projects[idx];
    $('lab-list').querySelectorAll('button').forEach((b, k) => { b.className = k === idx ? 'on' : ''; });
    $('lab-title').textContent = pr.title;
    $('lab-sub').textContent = pr.subtitle;
    $('lab-desc').textContent = pr.description;
    $('lab-tags').innerHTML = pr.tags.map((t) => `<span>${t}</span>`).join('');
    $('lab-gauges').innerHTML = pr.metrics.map((m) => {
      const dash = 138.2, off = dash * (1 - m.pct / 100);
      return `<div class=gauge><svg viewBox="0 0 56 56"><circle cx=28 cy=28 r=22 class=bg /><circle cx=28 cy=28 r=22 class=fg stroke-dasharray="${dash}" stroke-dashoffset="${off}" /></svg><b>${m.pct}%</b><span>${m.label}</span></div>`;
    }).join('');
    $('lab-live').onclick = () => { if (pr.liveUrl && pr.liveUrl !== '#') window.open(pr.liveUrl, '_blank', 'noopener'); };
    $('lab-repo').href = pr.repoUrl;
  };
  $('lab-list').innerHTML = PORTFOLIO.projects.map((p, i) => `<button>${p.code} · ${p.title.split('//')[1]?.trim() || p.title}</button>`).join('');
  $('lab-list').querySelectorAll('button').forEach((b, i) => { b.onclick = () => renderProj(i); });
  renderProj(0);

  // Social Teleport Prompt buttons
  let curSocial = 0;
  $('soc-yes').onclick = () => {
    const s = PORTFOLIO.socials[curSocial];
    if (s.url.startsWith('mailto:')) location.href = s.url;
    else window.open(s.url, '_blank', 'noopener');
    closeModal(false);
  };
  $('soc-no').onclick = () => closeModal(true);
  $('krk-act').onclick = () => { closeModal(false); triggerKrakenSummon('enrage'); };
  $('krk-swim').onclick = () => { closeModal(false); triggerKrakenSummon('swim'); };
  $('krk-no').onclick = () => closeModal(true);

  // Contact / Hire Me Google Sheets submission
  const fCon = $('con-form'), fStat = $('con-stat'), fBtn = $('con-send');
  fCon.onsubmit = async (ev) => {
    ev.preventDefault();
    const name = $('con-name').value.trim(), email = $('con-email').value.trim(), msg = $('con-msg').value.trim();
    if (!name || !email || !msg) { fStat.textContent = 'Please fill out all fields.'; return; }
    fBtn.disabled = true; fStat.textContent = 'Transmitting to Abyssal Archive…';
    const payload = { timestamp: new Date().toISOString(), name, email, message: msg };
    try {
      const saved = JSON.parse(localStorage.benInquiries || '[]');
      saved.push(payload); keep('benInquiries', JSON.stringify(saved.slice(-20)));
    } catch {}
    if (PORTFOLIO.contact.webhookUrl) {
      try {
        await fetch(PORTFOLIO.contact.webhookUrl, {
          method: 'POST', mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload)
        });
        fStat.textContent = 'Inscribed in Google Sheets ✓';
        fCon.reset();
      } catch {
        fStat.textContent = 'Saved locally. Click to send via Gmail →';
      }
    } else {
      const sub = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const bod = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${msg}`);
      fStat.innerHTML = `Saved locally! <a class=inline href="mailto:${PORTFOLIO.contact.email}?subject=${sub}&body=${bod}">Send directly via Gmail</a>`;
      fCon.reset();
    }
    fBtn.disabled = false;
  };

  // Close buttons
  document.querySelectorAll('.mclose').forEach((b) => { b.onclick = () => closeModal(true); });

  // Startup Menu Drawers (Quick Resume, Locations, Settings)
  const dLoc = $('dloc'), dSet = $('dset'), mQr = $('mqr'), tAct = $('tact'), tActL = $('tactl');
  $('m-loc').onclick = () => { dSet.hidden = true; dLoc.hidden = !dLoc.hidden; };
  $('m-set').onclick = () => { dLoc.hidden = true; dSet.hidden = !dSet.hidden; };
  $('m-qr').onclick = () => { dLoc.hidden = dSet.hidden = true; mQr.hidden = false; };
  $('qr-close').onclick = () => { mQr.hidden = true; };
  $('qr-lore').textContent = PORTFOLIO.heroLore.paragraphs[0];
  $('qr-soc').innerHTML = PORTFOLIO.socials.map((s) => `<a href="${s.url}" target=_blank rel=noopener>${s.name}</a>`).join('');
  $('qr-proj').innerHTML = PORTFOLIO.projects.map((p) => `<button data-p="${p.id}">${p.code} · ${p.title.split('//')[1]?.trim() || p.title}</button>`).join('');
  $('qr-proj').querySelectorAll('button').forEach((b, idx) => {
    b.onclick = () => { mQr.hidden = true; go(); lookAt(...POSES[2]); selectPF(2, true); renderProj(idx); };
  });
  $('qr-contact').onclick = () => {
    mQr.hidden = true; go(); lookAt(...POSES[3]); selectPF(3, true);
    openModal(PF_DATA.interact.find((x) => x.type === 'contact'));
  };
  const LOCS = ['1 · Social Shrine', '2 · Hero Statue', '3 · Sunken Lab', '4 · Abyssal Throne', '5 · Sunken Colosseum', '6 · Shipwreck', '7 · Kelp Pillar', '8 · Sponge Canyon', '9 · Purple Grotto'];
  dLoc.innerHTML = '<div class=dhdr>LOCATIONS</div>' + LOCS.map((n, i) => `<button data-i=${i}>${n}</button>`).join('');
  dLoc.querySelectorAll('button').forEach((b, i) => {
    b.onclick = () => { dLoc.hidden = true; go(); lookAt(...POSES[i]); if (i < PF_ZONES.length) selectPF(i, true); };
  });
  const bSnd = $('m-snd'), bHud = $('m-hud');
  bSnd.onclick = () => { sound(); mute(); bSnd.textContent = `Sound: ${muted ? 'Off' : 'On'}`; };
  bHud.onclick = () => { hud = !hud; info.textContent = ''; bHud.textContent = `Stats HUD: ${hud ? 'On' : 'Off'}`; };

  // Touch virtual joystick & swim buttons (tablets / iPads / phones)
  const joy = $('joy'), jp = $('jpuck');
  let jId = -1;
  const setJoy = (cx, cy) => {
    const r = joy.getBoundingClientRect(), mx = r.width * 0.36;
    const dx = clamp(cx - (r.left + r.width * 0.5), -mx, mx), dy = clamp(cy - (r.top + r.height * 0.5), -mx, mx);
    joyX = dx / mx; joyY = dy / mx;
    jp.style.transform = `translate(${round(dx)}px, ${round(dy)}px)`;
  };
  const clrJoy = () => { jId = -1; joyX = joyY = 0; jp.style.transform = 'translate(0,0)'; };
  joy.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); sound(); const t = e.changedTouches[0]; jId = t.identifier; setJoy(t.clientX, t.clientY); }, { passive: false });
  joy.addEventListener('touchmove', (e) => { e.preventDefault(); e.stopPropagation(); for (const t of e.changedTouches) if (t.identifier === jId) setJoy(t.clientX, t.clientY); }, { passive: false });
  joy.addEventListener('touchend', (e) => { e.stopPropagation(); for (const t of e.changedTouches) if (t.identifier === jId) clrJoy(); });
  joy.addEventListener('touchcancel', clrJoy);
  const bindHold = (id, fn) => {
    const el = $(id);
    el.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); sound(); fn(1); }, { passive: false });
    el.addEventListener('touchend', (e) => { e.stopPropagation(); fn(0); });
    el.addEventListener('touchcancel', () => fn(0));
  };
  bindHold('t-up', (v) => { tUp = v; });
  bindHold('t-dn', (v) => { tDn = v; });
  $('t-fast').addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); sound(); tFast = !tFast; $('t-fast').classList.toggle('on', tFast); }, { passive: false });
  tAct.onclick = (e) => { e.stopPropagation(); tryInteract(); };
  addEventListener('keydown', (e) => { if (e.code === 'Escape' && !mQr.hidden) mQr.hidden = true; });

  const startTween = (cam) => {
    camTween.on = true; camTween.t = 0;
    camTween.sx = F[CX]; camTween.sy = F[CY]; camTween.sz = F[CZ]; camTween.syaw = F[YAW]; camTween.spit = F[PIT];
    camTween.tx = cam[0]; camTween.ty = cam[1]; camTween.tz = cam[2]; camTween.tyaw = cam[3]; camTween.tpit = cam[4];
  };

  const openModal = (item) => {
    modalOpen = true;
    allModals.forEach((m) => { m.hidden = true; });
    startTween(item.cam);
    if (item.type === 'social') {
      curSocial = item.idx;
      const s = PORTFOLIO.socials[item.idx];
      $('soc-q').textContent = `Teleport to ${s.name}?`;
      $('soc-sub').textContent = s.display;
      mSoc.hidden = false;
    } else if (item.type === 'lore') {
      mLore.hidden = false;
    } else if (item.type === 'lab') {
      mLab.hidden = false;
    } else if (item.type === 'contact') {
      fStat.textContent = '';
      mCon.hidden = false;
    } else if (item.type === 'kraken') {
      const awake = isKrakenAwake();
      $('krk-q').textContent = awake ? 'AWAKEN KRAKEN FURY?' : 'SUMMON THE KRAKEN?';
      $('krk-act').textContent = awake ? '[ENRAGE COMBO]' : '[ACTIVATE]';
      $('krk-swim').hidden = !awake;
      $('krk-swim').textContent = KSM.state === 'SWIMMING' ? '[HOVER IDLE]' : '[JET SWIM]';
      mKrk.hidden = false;
    }
    body.className = 'g u';
    if (document.pointerLockElement) document.exitPointerLock();
  };

  window.closeModal = (relock = false) => {
    if (!modalOpen) return;
    modalOpen = false; camTween.on = false;
    allModals.forEach((m) => { m.hidden = true; });
    if (!menu) {
      body.className = 'g';
      if (relock && !mob) capture();
    }
  };

  // Pathfinder controls
  const distToZone = (idx) => { const z = PF_ZONES[idx]; return hypot(z.x - F[CX], z.baseY - F[CY], z.z - F[CZ]); };
  const syncPFUI = () => {
    const guiding = pfActive && !pfArrived;
    pfToggle.classList.toggle('on', pfActive);
    pfBtns.forEach((b, k) => b.classList.toggle('on', guiding && k === pfTarget));
    if (!guiding) { trailCount = 0; pfi.hidden = true; }
  };
  // forceOn: warps / menu jumps always (re)start guidance to idx instead of toggling it off
  const selectPF = (idx, forceOn = false) => {
    if (!forceOn && pfActive && !pfArrived && idx === pfTarget) pfActive = false;
    else { pfTarget = idx; pfActive = true; pfArrived = distToZone(idx) <= PF_ZONES[idx].arriveR; }
    syncPFUI();
  };
  pfToggle.onclick = () => {
    pfActive = !pfActive;
    if (pfActive) pfArrived = distToZone(pfTarget) <= PF_ZONES[pfTarget].arriveR;
    syncPFUI();
  };
  pfBtns.forEach((b, i) => {
    b.querySelector('.pfn').onclick = () => selectPF(i);
    b.querySelector('.pfw').onclick = (e) => { e.stopPropagation(); lookAt(...POSES[i]); selectPF(i, true); if (!mob && !modalOpen) capture(); };
  });
  addEventListener('keydown', (e) => {
    if (menu || modalOpen || e.repeat) return;
    if (e.code === 'KeyG') pfToggle.click();
    if (e.code === 'KeyF' && typeof bench === 'undefined') tryInteract();
    // main.js already warped the camera (lookAt) for Digit1-5 before this listener runs
    if (e.code >= 'Digit1' && e.code <= 'Digit5') selectPF(e.code.charCodeAt(5) - 49, true);
  });

  onInteractHook(() => {
    if (activeInteract >= 0) openModal(PF_DATA.interact[activeInteract]);
  });

  return { xh, xhl, pfBtns, pfi, pfa, pft, tAct, tActL, pfToggle, syncPFUI };
}

let UI_REFS = null;
function updatePortfolio(dt, ibTrail) {
  if (!PF_DATA || !UI_REFS) return;
  // 1. Camera ease tween when inspecting a monument
  if (camTween.on) {
    camTween.t += dt;
    let u = clamp(camTween.t / camTween.dur, 0, 1);
    u = u * u * (3 - 2 * u);
    F[CX] = mix(camTween.sx, camTween.tx, u);
    F[CY] = mix(camTween.sy, camTween.ty, u);
    F[CZ] = mix(camTween.sz, camTween.tz, u);
    let dy = ((camTween.tyaw - camTween.syaw + PI * 3) % TAU) - PI;
    F[YAW] = camTween.syaw + dy * u;
    F[PIT] = mix(camTween.spit, camTween.tpit, u);
    F[VX] = F[VY] = F[VZ] = 0;
    if (u >= 1) camTween.on = false;
  }
  updateCamBasis();

  // 2. Raycast center view ray against INTERACTABLES
  let best = -1, bestD = 1e9;
  if (!menu && !modalOpen) {
    const cx = F[CX], cy = F[CY], cz = F[CZ], fx = F[FX], fy = F[FY], fz = F[FZ];
    for (let i = 0; i < PF_DATA.interact.length; i++) {
      const it = PF_DATA.interact[i];
      const ox = it.x - cx, oy = it.y - cy, oz = it.z - cz;
      const t = ox * fx + oy * fy + oz * fz;
      if (t < 0.8 || t > it.range) continue;
      const d2 = (ox * ox + oy * oy + oz * oz) - t * t;
      const hitR = it.r * (mob ? 1.45 : 1);
      if (d2 < hitR * hitR && t < bestD) { bestD = t; best = i; }
    }
  }
  activeInteract = best;
  if (best >= 0) {
    UI_REFS.xh.className = 'hit';
    UI_REFS.xhl.textContent = `${mob ? 'Tap' : '[Click / F]'} ${PF_DATA.interact[best].label}`;
    UI_REFS.tAct.hidden = false;
    UI_REFS.tActL.textContent = PF_DATA.interact[best].label;
  } else {
    UI_REFS.xh.className = '';
    UI_REFS.xhl.textContent = '';
    UI_REFS.tAct.hidden = true;
  }

  // 3. Pathfinder live distances (true 3D, to the establishment itself), auto-arrival, floor trail & waypoint pin
  const cx = F[CX], cy = F[CY], cz = F[CZ];
  for (let i = 0; i < PF_ZONES.length; i++) {
    const z = PF_ZONES[i], d = hypot(z.x - cx, z.baseY - cy, z.z - cz), here = d <= z.arriveR;
    const b = UI_REFS.pfBtns[i], t = here ? 'HERE' : `${round(d)}m`;
    b.classList.toggle('here', here);
    const el = b.querySelector('.pfd'); if (el.textContent !== t) el.textContent = t;
  }
  if (pfActive && !pfArrived) {
    const z = PF_ZONES[pfTarget], d = hypot(z.x - cx, z.baseY - cy, z.z - cz);
    if (d <= z.arriveR || (activeInteract >= 0 && PF_DATA.interact[activeInteract].type === z.itype)) {
      pfArrived = true; UI_REFS.syncPFUI();
    }
  }
  if (pfActive && !pfArrived && !menu && !modalOpen) {
    const z = PF_ZONES[pfTarget];
    const dist = hypot(z.x - cx, z.baseY - cy, z.z - cz);
    const tx = z.trailX - cx, tz = z.trailZ - cz, tDist = hypot(tx, tz);
    // 3D floor chevron trail toward the doorway / entrance threshold
    if (tDist > 3.5) {
      const dx = tx / tDist, dz = tz / tDist, rx = dz, rz = -dx;
      const maxL = min(tDist - 1.5, 40), step = 2.0;
      let k = 0;
      for (let s = 3.0; s < maxL && k < 28; s += step, k++) {
        const px = cx + dx * s, pz = cz + dz * s, py = gyFast(px, pz) + 0.16;
        const o = k * 12;
        trailBuf[o] = px; trailBuf[o + 1] = py; trailBuf[o + 2] = pz; trailBuf[o + 3] = 0.72;
        trailBuf[o + 4] = rx; trailBuf[o + 5] = 0; trailBuf[o + 6] = rz; trailBuf[o + 7] = 0.62;
        trailBuf[o + 8] = dx; trailBuf[o + 9] = 0.06; trailBuf[o + 10] = dz; trailBuf[o + 11] = 1 + (k % 10) * 0.04;
      }
      trailCount = k;
      if (k > 0) Q.writeBuffer(ibTrail, 0, trailBuf, 0, k * 12);
    } else {
      trailCount = 0;
    }
    // Waypoint: exact perspective projection of the establishment crest (same tangents as the GPU camera)
    const vw = canvas.clientWidth || innerWidth, vh = canvas.clientHeight || innerHeight;
    const ox = z.pinX - cx, oy = z.pinY - F[CY], oz = z.pinZ - cz;
    const vx = ox * F[RX] + oz * F[RZ], vy = ox * F[UX] + oy * F[UY] + oz * F[UZ], vz = ox * F[FX] + oy * F[FY] + oz * F[FZ];
    const asp = (W && H) ? W / H : vw / vh, tanY = asp < 1 ? TANH / max(asp, 0.56) : TANH, tanX = tanY * asp;
    const padX = max(58, vw * 0.05), padT = 56, padB = mob ? 124 : 76;
    const cxPx = vw * 0.5, cyPx = vh * 0.5;
    const minDx = -(cxPx - padX), maxDx = cxPx - padX, minDy = -(cyPx - padT), maxDy = (vh - padB) - cyPx;
    const pfi = UI_REFS.pfi;
    pfi.hidden = false;
    let onScreen = false, sdx = 0, sdy = 0;
    if (vz > 0.2) {
      sdx = (vx / (vz * tanX)) * cxPx; sdy = -(vy / (vz * tanY)) * cyPx;
      onScreen = sdx >= minDx && sdx <= maxDx && sdy >= minDy && sdy <= maxDy;
    }
    if (onScreen) {
      // pinned directly on the establishment: diamond tip sits on the projected crest
      if (pfi.className !== 'pin') pfi.className = 'pin';
      pfi.style.transform = `translate(${round(cxPx + sdx)}px, ${round(cyPx + sdy)}px) translate(-50%, -100%)`;
      UI_REFS.pfa.style.transform = 'rotate(225deg)';
    } else {
      // off-screen: slide along the safe border, pointing toward the establishment
      if (pfi.className !== 'edge') pfi.className = 'edge';
      let rxDir = (vx / tanX) * cxPx, ryDir = -(vy / tanY) * cyPx;
      if (vz <= 0 && hypot(vx, vy) < -vz * 0.25) rxDir = (vx >= 0 ? 1 : -1) * (-vz * 0.25 / tanX) * cxPx;
      const t = min(rxDir > 0 ? maxDx / rxDir : rxDir < 0 ? minDx / rxDir : 1e9, ryDir > 0 ? maxDy / ryDir : ryDir < 0 ? minDy / ryDir : 1e9);
      const px = cxPx + rxDir * t, py = cyPx + ryDir * t, ang = atan2(rxDir, -ryDir);
      pfi.style.transform = `translate(${round(px)}px, ${round(py)}px) translate(-50%, -50%)`;
      UI_REFS.pfa.style.transform = `rotate(${round(ang * 180 / PI + 45)}deg)`;
    }
    const label = `${z.name} · ${round(dist)}m`;
    if (UI_REFS.pft.textContent !== label) UI_REFS.pft.textContent = label;
  } else {
    trailCount = 0;
    UI_REFS.pfi.hidden = true;
  }
}
