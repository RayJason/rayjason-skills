// Source: https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live-zh-cn
// Author: RayJason (GitHub: https://github.com/RayJason | 小红书: 咕咕怪怪 https://xhslink.com/o/9hrzDN8gO5s) | License: MIT
// Adaptive 3-tier amphitheater layout & motion choreography engine for Amap footprint cards.
// Designed for any card count (6..100+) and any portrait canvas aspect ratio (3:4, 9:16, etc.).

import { gustOptions } from "./gust.js";

const BASE_W = 1200;
const BASE_H = 1600;

// Signature sculpted 56-slot amphitheater coordinates on 1200x1600 reference canvas.
// Leaves a generous open central-lower window (~660x690) for a standing/arms-open portrait,
// while keeping all bottom-row city names & dates cleanly readable inside the frame.
const TEMPLATE_BACK = [
  { cx: 18,   cy: 62,   rz: -11, rx: -6, ry:  7, z: -46 },
  { cx: 258,  cy: 52,   rz:   6, rx: -5, ry:  4, z: -46 },
  { cx: 510,  cy: 46,   rz:  -7, rx: -6, ry:  1, z: -46 },
  { cx: 762,  cy: 50,   rz:   8, rx: -5, ry: -3, z: -46 },
  { cx: 1012, cy: 58,   rz:  -6, rx: -6, ry: -6, z: -46 },
  { cx: 1188, cy: 76,   rz:  12, rx: -6, ry: -8, z: -46 },
  { cx: 104,  cy: 238,  rz:   9, rx: -4, ry:  6, z: -44 },
  { cx: 422,  cy: 218,  rz: -10, rx: -4, ry:  2, z: -44 },
  { cx: 768,  cy: 222,  rz:   9, rx: -4, ry: -2, z: -44 },
  { cx: 1094, cy: 238,  rz:  -9, rx: -4, ry: -6, z: -44 },
  { cx: -8,   cy: 590,  rz: -13, rx:  0, ry:  9, z: -46 },
  { cx: 8,    cy: 840,  rz:   8, rx:  2, ry:  9, z: -46 },
  { cx: -4,   cy: 1105, rz: -10, rx:  3, ry:  9, z: -46 },
  { cx: 1208, cy: 602,  rz:  12, rx:  0, ry: -9, z: -46 },
  { cx: 1192, cy: 855,  rz:  -9, rx:  2, ry: -9, z: -46 },
  { cx: 1204, cy: 1118, rz:  11, rx:  3, ry: -9, z: -46 },
];

// Mid slots ordered with essential perimeter anchors (bottom row, wings, arch, top) prioritized
// so partial counts (< 56) stay balanced along every edge without leaving a missing bottom gap.
const TEMPLATE_MID = [
  // Essential bottom ground row (4)
  { cx: 282,  cy: 1456, rz:   7, rx:  5, ry:  4, z:  4, scale: 0.975 },
  { cx: 444,  cy: 1470, rz:  -5, rx:  6, ry:  2, z:  6, scale: 0.975 },
  { cx: 760,  cy: 1468, rz:   6, rx:  6, ry: -2, z:  6, scale: 0.975 },
  { cx: 922,  cy: 1454, rz:  -7, rx:  5, ry: -4, z:  4, scale: 0.975 },
  // Top row (5)
  { cx: 138,  cy: 82,   rz:  -5, rx: -5, ry:  5, z: -4 },
  { cx: 386,  cy: 72,   rz:   9, rx: -5, ry:  2, z: -4 },
  { cx: 636,  cy: 68,   rz:  -4, rx: -5, ry: -1, z: -4 },
  { cx: 886,  cy: 74,   rz:   7, rx: -5, ry: -4, z: -4 },
  { cx: 1122, cy: 86,   rz:  -8, rx: -5, ry: -7, z: -4 },
  // Left & right wings (8)
  { cx: 120,  cy: 952,  rz:  -7, rx:  2, ry:  7, z:  0 },
  { cx: 1082, cy: 966,  rz:   8, rx:  2, ry: -7, z:  0 },
  { cx: 126,  cy: 1258, rz: -11, rx:  4, ry:  7, z:  2 },
  { cx: 1088, cy: 1286, rz:   9, rx:  4, ry: -7, z:  0 },
  { cx: 1056, cy: 626,  rz:   9, rx:  0, ry: -7, z:  2 },
  { cx: 22,   cy: 626,  rz: -11, rx:  0, ry:  8, z: -12 },
  { cx: 6,    cy: 1345, rz:   7, rx:  5, ry:  8, z: -12 },
  { cx: 1168, cy: 1142, rz: -11, rx:  3, ry: -8, z: -12 },
  // Upper canopy & arch flanks (9)
  { cx: 282,  cy: 252,  rz:  -6, rx: -4, ry:  4, z:  0 },
  { cx: 598,  cy: 234,  rz:   5, rx: -4, ry:  0, z:  0 },
  { cx: 916,  cy: 250,  rz:  -7, rx: -4, ry: -4, z:  0 },
  { cx: 174,  cy: 446,  rz: -10, rx: -3, ry:  5, z:  6 },
  { cx: 1026, cy: 448,  rz:   9, rx: -3, ry: -5, z:  6 },
  { cx: 18,   cy: 274,  rz: -12, rx: -3, ry:  8, z:  0 },
  { cx: 1182, cy: 278,  rz:  10, rx: -3, ry: -8, z:  0 },
  { cx: 28,   cy: 454,  rz:   8, rx: -2, ry:  8, z:  4 },
  { cx: 1172, cy: 458,  rz:  -9, rx: -2, ry: -8, z:  4 },
];

// 14 foreground hero showcase slots (ordered visually: wings, corners, upper focals, culminating in crown!)
const TEMPLATE_HERO = [
  { cx: 1034, cy: 1122, rz:  -7, rx:  3, ry: -7, z: 38, role: "wing-r" },
  { cx: 148,  cy: 582,  rz:  -8, rx: -1, ry:  7, z: 36, role: "wing-l" },
  { cx: 176,  cy: 268,  rz:  -7, rx: -3, ry:  6, z: 36, role: "upper-l" },
  { cx: 326,  cy: 422,  rz:  -8, rx: -4, ry:  4, z: 40, role: "crown-1" },
  { cx: 112,  cy: 1438, rz: -10, rx:  5, ry:  6, z: 42, role: "bottom-l", scale: 0.975 },
  { cx: 152,  cy: 836,  rz:   6, rx:  1, ry:  7, z: 38, role: "wing-l" },
  { cx: 506,  cy: 396,  rz:   4, rx: -5, ry:  2, z: 46, role: "crown-2" },
  { cx: 168,  cy: 1126, rz:   7, rx:  3, ry:  7, z: 38, role: "wing-l" },
  { cx: 602,  cy: 1456, rz:   2, rx:  6, ry:  0, z: 46, role: "bottom-c", scale: 0.975 },
  { cx: 1046, cy: 816,  rz:  -6, rx:  1, ry: -7, z: 38, role: "wing-r" },
  { cx: 874,  cy: 424,  rz:   8, rx: -4, ry: -4, z: 40, role: "crown-4" },
  { cx: 1088, cy: 1436, rz:  10, rx:  5, ry: -6, z: 42, role: "bottom-r", scale: 0.975 },
  { cx: 1024, cy: 270,  rz:   8, rx: -3, ry: -6, z: 36, role: "upper-r" },
  { cx: 694,  cy: 394,  rz:  -4, rx: -5, ry: -2, z: 54, role: "crown-finale", scale: 1.025 },
];

function colorSigDist(a, b) {
  if (!a || !b || a.length !== b.length) return 999;
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i]);
  return sum / a.length;
}

function generateProceduralSlots(count, tier) {
  // Generates extra perimeter slots cleanly if count > template capacity
  const out = [];
  for (let i = 0; i < count; i++) {
    const frac = (i + 0.5) / count;
    const isTop = i % 3 !== 2;
    if (isTop) {
      const cx = 40 + ((i * 197) % 1120);
      const cy = 65 + (i % 3) * 145 + ((i * 29) % 34);
      const side = (cx - 600) / 600;
      out.push({ cx, cy, rz: ((i % 2 === 0 ? 1 : -1) * (6 + (i % 6))), rx: -4, ry: Math.round(-side * 7), z: tier === "back" ? -52 : -8 });
    } else {
      const left = i % 2 === 0;
      const cx = left ? (14 + (i % 3) * 44) : (1186 - (i % 3) * 44);
      const cy = 540 + frac * 840;
      out.push({ cx, cy, rz: left ? -9 : 9, rx: 1, ry: left ? 8 : -8, z: tier === "back" ? -52 : -6 });
    }
  }
  return out;
}

function pickSubSlots(template, need, keepPrefix = false) {
  if (need <= 0) return [];
  if (need <= template.length) {
    if (need === template.length) return template.slice();
    if (keepPrefix) return template.slice(0, need);
    // Spread picks evenly around the perimeter instead of clumping on one side
    const picked = [];
    for (let i = 0; i < need; i++) {
      const idx = Math.floor((i * template.length) / need);
      picked.push(template[idx]);
    }
    return picked;
  }
  return [...template, ...generateProceduralSlots(need - template.length, "back")];
}

export function buildLayout(cards, opts) {
  const W = opts.width ?? BASE_W;
  const H = opts.height ?? BASE_H;
  const sx = W / BASE_W;
  const sy = H / BASE_H;
  const sUniform = Math.min(sx, sy);

  const N = cards.length;
  if (N === 0) throw new Error("No cards detected to lay out.");

  // Scale cards gently larger when user has fewer cities (12-30), keeping lush balanced framing
  const densityBoost = N <= 16 ? 1.24 : N <= 28 ? 1.14 : N <= 40 ? 1.06 : 1.0;

  // Decide tier counts adaptively for ANY N
  const heroCount = N <= 10 ? N : Math.min(TEMPLATE_HERO.length, Math.max(6, Math.round(N * 0.25)));
  const rem = N - heroCount;
  const backCount = rem <= 8 ? 0 : Math.min(Math.max(0, rem - 10), Math.round(rem * 0.38));
  const midCount = rem - backCount;

  // Select hero cities: prefer gold stamps ("首次点亮") + very first & very last chronological milestones,
  // avoiding putting two nearly-identical photos side-by-side in the top crown!
  const indexed = cards.map((c, chronoIdx) => ({ ...c, chronoIdx }));
  const heroSet = new Set();
  heroSet.add(N - 1); // Grand finale (latest city)
  if (N > 1) heroSet.add(0); // Opening city

  // Prefer gold-stamped cities distributed across the year
  const goldIndices = indexed.filter(c => c.isGold && !heroSet.has(c.chronoIdx)).map(c => c.chronoIdx);
  for (let i = 0; i < goldIndices.length && heroSet.size < heroCount; i++) {
    const pick = goldIndices[Math.floor((i * goldIndices.length) / Math.min(goldIndices.length, heroCount - heroSet.size + i))];
    heroSet.add(pick);
  }
  // Fill remaining hero slots evenly across the year
  for (let step = 0; heroSet.size < heroCount && step < N * 2; step++) {
    const idx = Math.floor(((step + 0.5) * N) / heroCount) % N;
    heroSet.add(idx);
  }

  const heroCities = indexed.filter(c => heroSet.has(c.chronoIdx));
  const nonHeroCities = indexed.filter(c => !heroSet.has(c.chronoIdx));

  // Separate visually identical photos away from crown-2 (idx 6) and crown-finale (last)
  const finaleCity = heroCities[heroCities.length - 1];
  if (heroCities.length >= 8) {
    const crown2Idx = Math.min(6, heroCities.length - 2);
    if (colorSigDist(heroCities[crown2Idx].colorSig, finaleCity.colorSig) < 16) {
      // Swap crown2 with a visually distinct hero from wings/upper
      for (let k = 0; k < heroCities.length - 1; k++) {
        if (k !== crown2Idx && colorSigDist(heroCities[k].colorSig, finaleCity.colorSig) >= 22) {
          const tmp = heroCities[crown2Idx];
          heroCities[crown2Idx] = heroCities[k];
          heroCities[k] = tmp;
          break;
        }
      }
    }
  }

  // Choose slots for each tier
  const backSlots = pickSubSlots(TEMPLATE_BACK, backCount);
  const midSlots  = pickSubSlots(TEMPLATE_MID, midCount, true);
  const heroSlots = heroCount === TEMPLATE_HERO.length
    ? TEMPLATE_HERO.slice()
    : [
        ...pickSubSlots(TEMPLATE_HERO.slice(0, TEMPLATE_HERO.length - 1), heroCount - 1),
        TEMPLATE_HERO[TEMPLATE_HERO.length - 1],
      ];

  // Interleave non-hero cities evenly into back & mid tiers so both span Jan -> Dec
  const backCities = [];
  const midCities = [];
  nonHeroCities.forEach((city, idx) => {
    const targetBack = backCount > 0 && backCities.length < backCount &&
      (midCities.length >= midCount || Math.floor((idx * backCount) / nonHeroCities.length) >= backCities.length);
    if (targetBack) backCities.push(city);
    else midCities.push(city);
  });

  const TIER_BASE = {
    back: { w: 148, h: 218, radius: 9 },
    mid:  { w: 160, h: 236, radius: 10 },
    hero: { w: 172, h: 254, radius: 11 },
  };

  const placed = [];
  const assignTier = (list, slots, tier) => {
    list.forEach((city, i) => {
      const sl = slots[i];
      const base = TIER_BASE[tier];
      const mul = (sl.scale ?? 1.0) * densityBoost * sUniform;
      const w = Math.round(base.w * mul);
      const h = Math.round(base.h * mul);
      const cx = Math.round(sl.cx * sx);
      const cy = Math.round(sl.cy * sy);
      // Keep bottom-row cards cleanly above bottom canvas edge so city name/date stay readable
      const clampedCy = sl.cy > 1380 ? Math.min(cy, H - Math.round(h / 2) - Math.round(10 * sy)) : cy;
      placed.push({
        ...city,
        tier,
        tierIdx: i,
        tierTotal: list.length,
        isFinale: tier === "hero" && i === list.length - 1,
        w,
        h,
        radius: Math.max(6, Math.round(base.radius * sUniform)),
        cx,
        cy: clampedCy,
        x: Math.round(cx - w / 2),
        y: Math.round(clampedCy - h / 2),
        rx: sl.rx,
        ry: sl.ry,
        rz: sl.rz,
        z: Math.round(sl.z * sUniform),
      });
    });
  };

  assignTier(backCities, backSlots, "back");
  assignTier(midCities, midSlots, "mid");
  assignTier(heroCities, heroSlots, "hero");

  // Compute radial distance from subject window center for inside-out diagonal flip wave
  const centerX = W * 0.5;
  const centerY = H * 0.55;
  let minDist = Infinity, maxDist = 0;
  for (const p of placed) {
    const d = Math.hypot(p.cx - centerX, p.cy - centerY) || 1;
    p.dist = d;
    p.ux = (p.cx - centerX) / d;
    p.uy = (p.cy - centerY) / d;
    if (d < minDist) minDist = d;
    if (d > maxDist) maxDist = d;
  }

  // Reserve room for the breeze on short timelines. Entrance-only presets retain their timing.
  const gust = gustOptions(opts);
  const introScale = gust.enabled && gust.mode === "breeze"
    ? Math.min(1, gust.duration / 10)
    : gust.duration < 5.8 ? gust.duration / 6 : 1;

  for (const p of placed) {
    const normR = (p.dist - minDist) / Math.max(1, maxDist - minDist);
    p.normR = normR;

    if (p.tier === "back") {
      const span = Math.max(0.4, Math.min(1.3, 0.082 * Math.max(1, p.tierTotal - 1)));
      const step = p.tierTotal > 1 ? span / (p.tierTotal - 1) : 0;
      p.tStart = +( (0.30 + p.tierIdx * step) * introScale ).toFixed(3);
      p.flyDur = +( 0.58 * introScale ).toFixed(3);
      p.enterDist = Math.round(190 * sUniform);
      p.enterDz = Math.round(-140 * sUniform);
      p.enterFlipY = (p.cx < centerX ? -1 : 1) * 56;
      p.enterTiltX = 18;
      p.enterSpinZ = (p.cx < centerX ? -1 : 1) * -12;
      p.enterScale = 0.80;
    } else if (p.tier === "mid") {
      const span = Math.max(0.6, Math.min(1.9, 0.074 * Math.max(1, p.tierTotal - 1)));
      const step = p.tierTotal > 1 ? span / (p.tierTotal - 1) : 0;
      p.tStart = +( (1.14 + p.tierIdx * step) * introScale ).toFixed(3);
      p.flyDur = +( 0.62 * introScale ).toFixed(3);
      p.enterDist = Math.round(175 * sUniform);
      p.enterDz = Math.round(160 * sUniform);
      p.enterFlipY = (p.cx < centerX ? -1 : 1) * -68;
      p.enterTiltX = p.cy < centerY ? -20 : 20;
      p.enterSpinZ = (p.cx < centerX ? -1 : 1) * 14;
      p.enterScale = 0.90;
    } else {
      const heroStart = 2.44;
      const maxHeroSpan = 1.66;
      const step = p.tierTotal > 1 ? Math.min(0.125, maxHeroSpan / (p.tierTotal - 1)) : 0;
      p.tStart = +( (p.isFinale ? 4.10 : heroStart + p.tierIdx * step) * introScale ).toFixed(3);
      p.flyDur = +( (p.isFinale ? 0.72 : 0.66) * introScale ).toFixed(3);
      p.enterDist = Math.round((p.isFinale ? 140 : 155) * sUniform);
      p.enterDz = Math.round((p.isFinale ? 310 : 250) * sUniform);
      p.enterFlipY = p.isFinale ? -86 : (p.cx < centerX ? -1 : 1) * -76;
      p.enterTiltX = p.isFinale ? -24 : (p.cy < centerY ? -18 : 22);
      p.enterSpinZ = p.isFinale ? -15 : (p.cx < centerX ? -1 : 1) * 12;
      p.enterScale = p.isFinale ? 1.10 : 1.04;
    }

    // Diagonal axis side for symmetric 360° flip wave:
    //   right (cx > centerX + 18): TL -> BR  (+w, +h, 0)
    //   left  (cx < centerX - 18): TR -> BL  (+w, -h, 0)
    //   center:                    horizontal (1, 0, 0)
    const deadBand = 18 * sx;
    p.diagSide = p.cx > centerX + deadBand ? 1 : (p.cx < centerX - deadBand ? -1 : 0);
  }

  return {
    width: W,
    height: H,
    perspective: Math.round(1350 * sUniform),
    introScale,
    cards: placed,
    counts: { total: placed.length, back: backCities.length, mid: midCities.length, hero: heroCities.length },
  };
}
