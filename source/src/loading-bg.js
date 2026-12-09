// ============================================================================
// 1:1 procedural underwater loading vista (single-frame WebGL2 bake + 2D fallback)
// ============================================================================
(() => {
  const c = document.getElementById('ld-bg');
  if (!c) return;
  const W = 1280, H = 720;
  c.width = W; c.height = H;
  const c2 = c.getContext('2d');
  if (!c2) return;

  const g0 = c2.createRadialGradient(W * 0.46, H * 0.04, H * 0.03, W * 0.48, H * 0.25, W * 0.85);
  g0.addColorStop(0, '#c8feff');
  g0.addColorStop(0.24, '#24abc4');
  g0.addColorStop(0.58, '#083c50');
  g0.addColorStop(1, '#02121b');
  c2.fillStyle = g0;
  c2.fillRect(0, 0, W, H);

  const tmp = document.createElement('canvas');
  tmp.width = W; tmp.height = H;
  const gl = tmp.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return;

  const VS = `#version 300 es
  in vec2 p;
  void main() { gl_Position = vec4(p, 0., 1.); }`;

  const FS = `#version 300 es
  precision highp float;
  out vec4 O;

  float ss(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0., 1.); return t * t * (3. - 2. * t); }
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float hash3(vec3 p) {
    p = fract(p * vec3(.1031, .1030, .0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float vn(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x),
               mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
  }
  float vn3(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(
      mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
      f.z);
  }
  float fbm(vec2 p) {
    float v = 0., a = .5;
    mat2 R = mat2(.8, -.6, .6, .8);
    for (int i = 0; i < 4; i++) { v += a * vn(p); p = R * p * 2.03 + 17.1; a *= .5; }
    return v;
  }
  float fbm3(vec3 p) { return .60 * vn3(p) + .26 * vn3(p * 2.13 + 7.3) + .14 * vn3(p * 4.37 + 13.7); }
  float sdBox(vec3 p, vec3 b) { vec3 q = abs(p) - b; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.); }
  float sdCyl(vec3 p, float r, float h) { vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r, h); return min(max(d.x, d.y), 0.) + length(max(d, 0.)); }
  mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

  // Material IDs: 1 rock/seabed, 2 dais steps, 3 throne/lectern, 4 lab hull/ribs, 5 lab glass dome, 6 lab doorway, 7 rusted wreck, 9 barrel sponge
  vec2 dMin(vec2 a, vec2 b) { return a.x < b.x ? a : b; }

  vec2 mapScene(vec3 p) {
    float rn = (fbm3(p * .48) - .5) * 1.35 + (fbm3(p * 1.45) - .5) * .42;

    // Seabed floor with foreground left rocky reef ridge and central abyssal trench
    float trench = exp(-pow((p.x - .12) * .36, 2.)) * 1.4;
    float shelfL = ss(-.8, -5.8, p.x) * ss(7.4, -.5, p.z) * 1.25;
    float daisPad = ss(4.8, 2.0, length(p.xz - vec2(3.95, 1.55))) * .62;
    float floorH = -6.78 - trench + shelfL + daisPad + ss(-2.5, -10.0, p.z) * 1.6;
    float dFloor = p.y - floorH + rn * .62;

    // Steep jagged canyon cliffs framing narrow top-center ocean surface window
    float cliffL = p.x + 5.15 - ss(3.8, -7.0, p.y) * 1.85 + ss(5.0, -7.5, p.z) * 2.15 + rn * 1.35;
    float cliffR = (5.65 - p.x) - ss(3.8, -7.0, p.y) * 1.55 + ss(4.0, -8.0, p.z) * 1.95 + rn * 1.35;
    float backCliffR = (p.z + 8.8 - ss(-.4, 5.8, p.x) * 4.5 - ss(-2.5, 4.5, p.y) * 1.8) + rn * 1.2;
    float dRock = min(dFloor, min(min(cliffL, cliffR), backCliffR));

    // Suspended rocky ledges & boulders in upper chasm
    dRock = min(dRock, length(p - vec3(-1.35, 2.05, -5.2)) - .58 + rn * .25);
    dRock = min(dRock, length(p - vec3(1.15, 1.75, -5.8)) - .72 + rn * .28);
    dRock = min(dRock, length(p - vec3(-.15, 2.75, -6.4)) - .42 + rn * .20);
    vec2 res = vec2(dRock, 1.);

    // --- 1. Sunken Laboratory & Wreckage (mid-left, crisp metal pipes + geodesic dome + transparent dark interior glass)
    vec3 lp = p - vec3(-4.35, -4.35, -1.65);
    lp.xz *= rot(.44);
    if (length(lp) < 4.5) {
      float hull = sdCyl(lp + vec3(0., .60, 0.), 1.90, .74);
      float ang = atan(lp.z, lp.x);
      float strut = abs(fract(ang * 6. / 6.28318) - .5) * .35;
      hull -= ss(.10, .02, strut) * .065;
      // Overhead industrial conduit pipes on left side
      float pipe1 = length(vec2(length(lp.xy - vec2(-1.48, 1.38)) - 1.30, lp.z)) - .11;
      float pipe2 = length(vec2(length(lp.xy - vec2(-1.55, 1.58)) - 1.48, lp.z - .28)) - .085;
      float dome = length(lp - vec3(0., .22, 0.)) - 1.76;
      dome = max(dome, -(lp.y - .18));
      float gLat = min(min(abs(lp.y - .66), abs(lp.y - 1.14)), abs(lp.y - 1.56));
      float gMer = abs(sin(ang * 5.));
      float gFrame = max(abs(dome), min(min(gLat - .048, gMer * 1.15 - .052), abs(lp.y - .24) - .06));
      vec3 dp = lp - vec3(1.42, -.16, .48);
      dp.xz *= rot(-.32);
      float arch = max(sdBox(dp, vec3(.20, .62, .38)), -max(lp.y - .95, 0.));
      res = dMin(res, vec2(min(min(hull, min(pipe1, pipe2)), gFrame), 4.));
      res = dMin(res, vec2(dome + .032, 5.));
      res = dMin(res, vec2(arch, 6.));
      // Tilted rusted hull crate foreground-left of dome
      vec3 wp = p - vec3(-5.55, -4.85, 1.25);
      wp.xz *= rot(.72); wp.xy *= rot(-.38);
      float wrk = sdBox(wp, vec3(1.08, .50, .28)) - .03;
      float louver = sin(wp.x * 18.) * .035;
      res = dMin(res, vec2(wrk + louver, 7.));
    }

    // --- 2. Stepped Circular Dais, Slanted Lectern & Spiral Monolithic Throne (lower-right, 0.85x)
    vec3 tp = (p - vec3(3.95, -5.95, 1.55)) / .85;
    tp.xz *= rot(-.56);
    if (length(tp) < 4.5) {
      float s0 = sdCyl(tp + vec3(0., .44, 0.), 3.05, .24) * .85;
      float s1 = sdCyl(tp - vec3(0., -.10, 0.), 2.54, .22) * .85;
      float s2 = sdCyl(tp - vec3(0., .22, 0.), 2.05, .20) * .85;
      float s3 = sdCyl(tp - vec3(0., .52, 0.), 1.54, .18) * .85;
      float steps = min(min(s0, s1), min(s2, s3));
      res = dMin(res, vec2(steps, 2.));

      float seat = sdBox(tp - vec3(0., .96, -.05), vec3(.66, .28, .54)) - .04;
      float back = sdBox(tp - vec3(0., 2.08, -.46), vec3(.72, 1.34, .20)) - .04;
      float crL = sdBox(tp - vec3(-.25, 3.40, -.46), vec3(.34, .22, .18)) - .03;
      float crR = sdBox(tp - vec3(.28, 3.48, -.46), vec3(.28, .28, .18)) - .03;
      float armL = sdBox(tp - vec3(-.58, 1.24, -.02), vec3(.18, .36, .54)) - .03;
      float armR = sdBox(tp - vec3(.58, 1.24, -.02), vec3(.18, .36, .54)) - .03;
      vec3 lp2 = tp - vec3(-.95, 1.15, .52);
      float lBase = sdBox(lp2 + vec3(0., .24, 0.), vec3(.22, .34, .22)) - .02;
      lp2.yz *= rot(.52);
      float lTop = sdBox(lp2 - vec3(0., .16, 0.), vec3(.34, .07, .28)) - .02;
      float throne = min(min(min(seat, back), min(crL, crR)), min(min(armL, armR), min(lBase, lTop))) * .85;
      throne += (fbm3(p * 4.8) - .5) * .045;
      res = dMin(res, vec2(throne, 3.));

      // Hollow-cupped barrel sponges hugging right side of throne
      vec3 bp1 = tp - vec3(1.18, .92, .30);
      float sp1 = max(sdCyl(bp1, .28, .35), -sdCyl(bp1 - vec3(0., .22, 0.), .17, .25)) * .85;
      vec3 bp2 = tp - vec3(1.52, .76, .66);
      float sp2 = max(sdCyl(bp2, .22, .27), -sdCyl(bp2 - vec3(0., .18, 0.), .13, .20)) * .85;
      res = dMin(res, vec2(min(sp1, sp2), 9.));
    }

    // --- 3. Bottom-Left Hollow Barrel Sponges seated along dark craggy reef slope
    vec3 bL1 = p - vec3(-4.25, -5.58, 3.95);
    float spL1 = max(sdCyl(bL1, .34, .38), -sdCyl(bL1 - vec3(0., .22, 0.), .20, .28));
    vec3 bL2 = p - vec3(-5.05, -5.22, 3.05);
    float spL2 = max(sdCyl(bL2, .27, .31), -sdCyl(bL2 - vec3(0., .18, 0.), .16, .24));
    vec3 bL3 = p - vec3(-3.35, -5.88, 4.55);
    float spL3 = max(sdCyl(bL3, .25, .28), -sdCyl(bL3 - vec3(0., .16, 0.), .15, .20));
    res = dMin(res, vec2(min(spL1, min(spL2, spL3)), 9.));

    return res;
  }

  vec3 calcNorm(vec3 p) {
    vec2 e = vec2(.022, 0.);
    return normalize(vec3(
      mapScene(p + e.xyy).x - mapScene(p - e.xyy).x,
      mapScene(p + e.yxy).x - mapScene(p - e.yxy).x,
      mapScene(p + e.yyx).x - mapScene(p - e.yyx).x
    ));
  }

  float calcAO(vec3 p, vec3 n) {
    float occ = 0., sc = 1.;
    for (int i = 0; i < 4; i++) {
      float h = .08 + .18 * float(i);
      float d = mapScene(p + n * h).x;
      occ += (h - d) * sc;
      sc *= .55;
    }
    return clamp(1. - 1.65 * occ, .18, 1.);
  }

  float softShadow(vec3 ro, vec3 rd) {
    float res = 1., t = .15;
    for (int i = 0; i < 16; i++) {
      float h = mapScene(ro + rd * t).x;
      res = min(res, clamp(6. * h / max(t, .01), 0., 1.));
      t += clamp(h, .15, .85);
      if (res < .02 || t > 12.) break;
    }
    return clamp(res, .20, 1.);
  }

  // Organic Underwater Kelp Frond (varied upward-swept blades per node, never rigid ovals)
  float kelpFrond(vec2 uv, float baseX, float freq, float leafW, float leafLen, float yTop, out float leafSide) {
    leafSide = 0.;
    if (uv.y > yTop) return 0.;
    float axis = baseX + sin(uv.y * 4.3 + baseX * 14.) * .018 + cos(uv.y * 2.1 - baseX * 7.) * .011;
    float dx = uv.x - axis;
    float stem = ss(.0034, .0012, abs(dx));
    float sgn = dx >= 0. ? 1. : -1.;
    float row = uv.y * freq + baseX * 17. + (sgn > 0. ? .0 : .5);
    float rid = floor(row);
    float ph = fract(row);
    float seed = hash(vec2(rid, baseX * 31. + sgn));
    float lLen = leafLen * (.52 + .78 * seed) * ss(yTop, yTop - .22, uv.y) * .85 + leafLen * .25;
    float tOut = abs(dx) / max(lLen, 1e-4);
    float droop = sin(tOut * 2.4) * (.28 + .15 * seed);
    float bladeH = max(1. - abs(ph - .45 - droop) * (2.6 + .6 * fract(seed * 7.3)), 0.);
    float taper = pow(max(sin(clamp(tOut, 0., 1.) * 3.14159), 0.), .75) * (1. - tOut * .45);
    float wEdge = vn(uv * 95. + vec2(seed * 11., 0.)) * .12;
    float leaf = ss(.06 + wEdge, .26 + wEdge, bladeH * taper) * step(tOut, 1.0);
    leafSide = sgn * .5 + .5;
    return clamp(max(stem, leaf * leafW), 0., 1.) * ss(yTop, yTop - .05, uv.y);
  }

  // Intricate Spiky Magenta/Violet Coral Cluster (fine reef polyps & delicate branches)
  float coralCluster(vec2 uv, vec2 org, float sc, float seed, out float tipK) {
    vec2 q = (uv - org) / sc;
    tipK = 0.;
    if (q.y < -.12 || q.y > .44 || abs(q.x) > .48) return 0.;
    float ang = atan(q.x, max(q.y + .06, .01));
    float rad = length(q - vec2(0., -.06));
    float b1 = sin(ang * 13. + seed * 6.28 + rad * 18.);
    float b2 = sin(ang * 29. - rad * 36. + seed * 9.1);
    float fine = fbm(q * 36. + seed * 7.3);
    float fan = ss(-.08, .58, b1 * .42 + b2 * .32 + (fine - .5) * .65);
    float env = ss(.36, .06, rad) * ss(-.06, .03, q.y);
    tipK = clamp(rad / .32, 0., 1.) * ss(.10, .70, fan) * (.65 + .35 * fine);
    return ss(.18, .44, fan * env);
  }

  void main() {
    vec2 res = vec2(${W}.0, ${H}.0);
    vec2 uv = (gl_FragCoord.xy - .5 * res) / res.y;
    vec3 ro = vec3(0., -4.65, 10.65);
    vec3 rd = normalize(vec3(uv.x * 1.02, uv.y * 1.02 + .145, -1.16));
    vec3 sunDir = normalize(vec3(-.26, .90, -.35));

    float t = 0., mat = 0.;
    for (int i = 0; i < 64; i++) {
      vec2 h = mapScene(ro + rd * t);
      if (h.x < .015) { mat = h.y; break; }
      t += h.x * .80;
      if (t > 28.) break;
    }

    vec3 deepWater = vec3(.010, .105, .170);
    vec3 midWater = vec3(.028, .265, .375);
    vec3 bgCol = mix(deepWater, midWater, ss(-.10, .48, rd.y));

    // Crisp Rippling Sunlit Ocean Surface Snell's Window
    if (rd.y > .03) {
      float wT = -ro.y / max(rd.y, .05);
      vec2 wp = ro.xz + rd.xz * wT;
      float r1 = 1. - abs(vn(wp * .85 + 1.2) * 2. - 1.);
      float r2 = 1. - abs(vn(wp * 2.15 - 3.4) * 2. - 1.);
      float caustW = pow(r1, 2.2) * .65 + pow(r2, 2.4) * .45;
      float snell = ss(.75, .95, dot(rd, normalize(vec3(-.06, .96, -.25))));
      vec3 surf = mix(vec3(.05, .44, .58), vec3(.94, 1., 1.), clamp(caustW * snell * 1.15 + pow(snell, 2.6) * .72, 0., 1.));
      bgCol = mix(bgCol, surf, ss(.03, .24, rd.y));
    }

    vec3 col;
    if (mat > .5 && t < 28.) {
      vec3 wp = ro + rd * t;
      vec3 n = calcNorm(wp);
      vec3 V = -rd;
      float ao = calcAO(wp, n);
      float nTex = fbm3(wp * 2.6);
      float nFine = fbm3(wp * 7.2);
      float caus = ss(.42, .82, fbm(wp.xz * .75 + wp.y * .22));
      float sh = softShadow(wp + n * .04, sunDir);
      float ndl = max(dot(n, sunDir), 0.);
      vec3 alb = vec3(.12, .20, .23);
      vec3 emi = vec3(0.);
      float gloss = .15;

      if (mat < 1.5) {
        alb = mix(vec3(.035, .10, .13), vec3(.13, .22, .21), nTex);
        float moss = ss(.56, .88, n.y) * ss(.42, .76, nFine);
        alb = mix(alb, vec3(.07, .20, .05), moss * .6);
      } else if (mat < 2.5) {
        float seams = ss(.055, .008, abs(fract(wp.x * 1.25 + wp.z * .85) - .5));
        alb = mix(vec3(.11, .19, .20), vec3(.24, .32, .29), nTex) * (1. - seams * .38);
        float moss = ss(.52, .86, n.y + (nFine - .5) * .45) * ss(.36, .72, nTex);
        alb = mix(alb, vec3(.12, .36, .06), moss * .80);
      } else if (mat < 3.5) {
        alb = mix(vec3(.14, .21, .20), vec3(.30, .35, .30), nTex * .65 + nFine * .35);
        float moss = ss(.42, .82, n.y + (nFine - .5) * .58) * ss(.35, .74, nTex);
        alb = mix(alb, vec3(.14, .40, .06), moss * .88);
        vec3 tp = (wp - vec3(3.95, -5.95, 1.55)) / .85;
        tp.xz *= rot(-.56);
        if (abs(tp.x) < .62 && tp.y > 1.38 && tp.y < 3.12 && tp.z > -.7 && tp.z < -.1) {
          // Interlocking vertical double-S spiral scroll relief
          float dy1 = length(tp.xy - vec2(0., 2.48));
          float dy2 = length(tp.xy - vec2(0., 1.88));
          float s1 = sin(dy1 * 22. - atan(tp.y - 2.48, tp.x) * 2.);
          float s2 = sin(dy2 * 22. + atan(tp.y - 1.88, tp.x) * 2.);
          float scroll = max(ss(.35, .85, s1) * ss(.55, .15, dy1), ss(.35, .85, s2) * ss(.50, .15, dy2));
          alb *= mix(1., .56, scroll);
        }
        emi += vec3(.03, .22, .28) * pow(1. - max(dot(n, V), 0.), 2.6) * .25;
      } else if (mat < 4.5) {
        alb = vec3(.07, .15, .19) * (.65 + .55 * nTex);
        alb = mix(alb, vec3(.08, .24, .06), ss(.54, .88, n.y) * .60);
      } else if (mat < 5.5) {
        // Realistic dark-interior translucent lab dome glass with crisp cyan Fresnel rim
        float fr = pow(1. - max(dot(n, V), 0.), 3.0);
        alb = mix(vec3(.025, .14, .20), vec3(.28, .92, 1.0), fr);
        emi = vec3(.05, .42, .56) * (.10 + fr * .85);
        gloss = .95;
      } else if (mat < 6.5) {
        alb = vec3(.20, .88, 1.0);
        emi = vec3(.14, .82, 1.0) * 1.25;
      } else if (mat < 7.5) {
        alb = mix(vec3(.13, .10, .08), vec3(.22, .16, .12), nTex);
        alb = mix(alb, vec3(.07, .19, .05), ss(.62, .92, n.y) * .45);
      } else {
        alb = mix(vec3(.24, .12, .16), vec3(.48, .25, .19), nTex);
      }

      vec3 sunLight = vec3(.58, 1.04, 1.12) * exp(wp.y * .11);
      vec3 ambLight = mix(vec3(.02, .12, .18), vec3(.12, .44, .58), n.y * .5 + .5) * ao;
      col = alb * (ambLight + sunLight * ndl * sh * (.45 + caus * 1.25)) + emi;
      vec3 H = normalize(sunDir + V);
      col += sunLight * pow(max(dot(n, H), 0.), 48.) * gloss * sh * ao;

      float fogF = 1. - exp(-.056 * t);
      col = mix(col, bgCol, fogF);
    } else {
      t = 28.;
      col = bgCol;
    }

    // --- 2.5D Underwater Framing Silhouettes: Schooling Fish, Crisply Serrated Kelp, & Detailed Coral Reef
    for (int f = 0; f < 16; f++) {
      float fi = float(f);
      vec2 fp = vec2(-.56 + sin(fi * 2.7) * .11, .16 + cos(fi * 3.9) * .05);
      vec2 df = (uv - fp) * vec2(1., 2.9);
      col = mix(col, vec3(.02, .17, .25), ss(.009, .003, length(df)) * .62);
    }

    // Center-left tall serrated kelp stalks (individual pointed blades catching overhead turquoise sunlight)
    float lSide = 0.;
    float kMain = kelpFrond(uv, -.18, 44., .88, .036, .48, lSide);
    float kComp = kelpFrond(uv, -.22, 48., .75, .026, .28, lSide);
    vec3 kLightCol = mix(vec3(.02, .10, .07), vec3(.14, .42, .20), ss(-.25, .42, uv.y) * .72 + lSide * .18);
    col = mix(col, kLightCol, clamp(max(kMain, kComp * .85), 0., .94));

    // Detailed bottom-left branching magenta coral clusters & violet sea-fans
    float tK = 0.;
    float c1 = coralCluster(uv, vec2(-.74, -.45), 1.05, 0.2, tK);
    float c2 = coralCluster(uv, vec2(-.54, -.47), 0.92, 1.4, tK);
    float c3 = coralCluster(uv, vec2(-.36, -.48), 0.78, 2.7, tK);
    float c4 = coralCluster(uv, vec2(-.85, -.38), 0.88, 4.1, tK);
    float cMax = max(max(c1, c2), max(c3, c4));
    if (cMax > .01) {
      vec3 coralC = mix(vec3(.14, .03, .22), vec3(.98, .28, .88), tK);
      col = mix(col, coralC, cMax * .95);
    }

    // Dense dark-silhouetted foreground kelp fronds framing right border & far bottom-left
    float rSide = 0.;
    float kr1 = kelpFrond(uv, .76, 26., .95, .078, .50, rSide);
    float kr2 = kelpFrond(uv, .68, 30., .92, .068, .44, rSide);
    float kr3 = kelpFrond(uv, .84, 24., .95, .082, .52, rSide);
    float krM = clamp(max(kr1, max(kr2, kr3)) + ss(.78, .92, uv.x) * .8, 0., .95);
    col = mix(col, mix(vec3(.012, .065, .10), vec3(.07, .12, .24), ss(-.15, -.45, uv.y) * .4), krM);

    float kl1 = kelpFrond(uv, -.82, 28., .92, .065, .48, rSide);
    col = mix(col, vec3(.012, .065, .10), clamp(kl1 + ss(-.78, -.92, uv.x) * .75, 0., .92));

    // --- Volumetric Diagonal God-Ray Shafts radiating down-left and down-right
    vec2 lightOrg = vec2(-.04, .65);
    vec2 rayD = uv - lightOrg;
    float ang = atan(rayD.y, rayD.x);
    float rayPat = pow(.5 + .5 * sin(ang * 13.5 + .8), 2.2) * .60 + pow(.5 + .5 * sin(ang * 27. - .4), 3.0) * .38;
    float rayDist = ss(1.38, .12, length(rayD)) * ss(-.45, .52, uv.y);
    col += vec3(.18, .80, .94) * (rayPat * .26 + .06) * rayDist;

    // --- Ultra-Sparse Pinpoint Firefly Motes (strictly inside left coral bed & right kelp edge)
    vec2 cell = floor(uv * 68.);
    vec2 fuv = fract(uv * 68.) - .5;
    float h = hash(cell);
    float coralZone = ss(-.22, -.45, uv.x) * ss(-.18, -.38, uv.y);
    float kelpZone = ss(.52, .74, uv.x) * ss(.28, -.15, uv.y);
    float inZone = max(coralZone, kelpZone);
    if (inZone > .1 && h > .90) {
      vec2 off = vec2(hash(cell + 3.1), hash(cell + 7.7)) - .5;
      float sp = exp(-dot(fuv - off * .65, fuv - off * .65) * 420.);
      vec3 spCol = uv.x < 0. ? vec3(1.0, .48, .90) : vec3(.55, 1.0, .78);
      col += spCol * sp * inZone * 1.1;
    }

    float vig = 1. - dot(uv * vec2(.60, .92), uv * vec2(.60, .92)) * .48;
    col *= clamp(vig, .38, 1.);
    col = (col * (2.51 * col + .03)) / (col * (2.43 * col + .59) + .14);
    col = pow(clamp(col, 0., 1.), vec3(1. / 2.15));
    O = vec4(col, 1.);
  }`;

  const comp = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null;
    return s;
  };
  const vs = comp(gl.VERTEX_SHADER, VS), fs = comp(gl.FRAGMENT_SHADER, FS);
  if (vs && fs) {
    const pr = gl.createProgram();
    gl.attachShader(pr, vs); gl.attachShader(pr, fs);
    gl.linkProgram(pr);
    if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      const vb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.useProgram(pr);
      const loc = gl.getAttribLocation(pr, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.viewport(0, 0, W, H);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      c2.drawImage(tmp, 0, 0, W, H);
      gl.deleteBuffer(vb);
    }
    gl.deleteProgram(pr);
  }
  if (vs) gl.deleteShader(vs);
  if (fs) gl.deleteShader(fs);
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  tmp.width = tmp.height = 0;
})();
