// ============================================================================
// quality level, chosen before anything is built
// ============================================================================
// LV: 0 High, 1 Medium, 2 Low, 3 Eco (slowest PCs / phones / older tablets).
// Medium/Low/Eco keep every 2nd/4th/8th leaf, glint and pebble; Eco drops god-ray raymarching (RAYN = 0)
// and halves bloom/particle/water updates for smooth 30-60 fps even on weak GPUs & iPads.
const isTouch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 1;
const mob = isTouch, mem = navigator.deviceMemory, cores = navigator.hardwareConcurrency || 4;
const keep = (k, v) => { try { localStorage[k] = v; } catch {} };
let SV = [], LV, bad;
try { SV = (localStorage.abyssal || '').split(','); bad = localStorage.abyssalLoad; } catch {}
LV = SV[0] !== '' && SV[0] !== undefined ? Math.min(3, Math.max(0, +SV[0] | 0))
  : mob ? (Math.min(screen.width, screen.height) < 600 ? (mem <= 3 || cores <= 4 ? 3 : 2) : (mem >= 8 ? 1 : 2))
  : (mem <= 4 || cores <= 2 ? 2 : cores <= 4 ? 1 : 0);
if (bad && LV < 3) { SV = [++LV]; keep('abyssal', LV); }
const THIN = 1 << LV, SHADOW = LV > 2 ? 1024 : LV ? 2048 : 4096, AA = LV > 1 ? 1 : 4, WATER = LV > 1 ? 256 : 512, RAYN = LV > 2 ? 0 : LV > 1 ? 10 : 34;
