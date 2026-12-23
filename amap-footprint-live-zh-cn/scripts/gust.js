// Source: https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live-zh-cn
// Author: RayJason (GitHub: https://github.com/RayJason | 小红书: 咕咕怪怪 https://xhslink.com/o/9hrzDN8gO5s) | License: MIT
// Bake a travelling pressure pulse into each card's timing and physical properties.
// Only the small plan is embedded in the HTML. Scrubbing and MP4 use the same sampler.
export function gustOptions(config = {}) {
  const mode = config.gustMode ?? "breeze";
  const seed = config.gustSeed ?? 2026;
  const strength = config.gustStrength ?? 1;
  const duration = config.duration ?? 10;
  const start = config.gustTime ?? (mode === "flip" ? 5.98 : 4.96 * Math.min(1, duration / 10));
  const response = config.gustDur ?? (mode === "flip" ? 1.16 : 2.8);
  if (!["breeze", "flip"].includes(mode)) throw new Error("--gust-mode must be breeze or flip");
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw new Error("--gust-seed must be a uint32");
  if (!Number.isFinite(strength) || strength < 0 || strength > 2) throw new Error("--gust-strength must be in [0, 2]");
  if (!Number.isFinite(duration) || duration <= 0) throw new Error("--duration must be positive");
  if (![start, response].every(v => Number.isFinite(v) && v >= 0)) {
    throw new Error("--gust-time and --gust-dur must be finite, nonnegative seconds");
  }
  const enabled = start > 0 && start < duration && response > 0 && strength > 0;
  return { mode, seed, strength, duration, start, response, enabled };
}

function properties(card, width, height, options) {
  const scale = Math.min(width / 1200, height / 1600);
  if (options.mode === "flip") {
    const [push, lift] = { hero: [14, 72], mid: [11, 42], back: [8, 16] }[card.tier];
    return {
      delay: card.normR * 0.5, rate: 1, nx: card.ux, ny: card.uy,
      push: push * scale * options.strength, lift: lift * scale * options.strength,
    };
  }

  // Anchor the random stream to a card, independent of traversal or playback order.
  let state = (options.seed ^ Math.imul(card.chronoIdx + 1, 0x9e3779b1)) >>> 0;
  const random = () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const dx = card.cx - width / 2, dy = card.cy - height / 2;
  const radius = Math.max(300, Math.hypot(dx * 1200 / width, dy * 1600 / height));
  const phi = Math.atan2(dy, dx);
  // Neighbours share a slowly curving front. Small eddies vary the torque locally.
  const delay = radius / 285 + 0.20 * Math.cos(phi - 0.81) + 0.11 * Math.sin(3 * phi + 0.8)
    + 0.07 * Math.sin(5 * phi + 0.6) + 0.13 * (random() - 0.5);
  const mass = 0.89 + 0.24 * random();
  const pressure = Math.pow(550 / radius, 0.64) * (0.87 + 0.22 * random() +
    0.10 * Math.sin(3 * phi + 0.7) + 0.06 * Math.cos(phi * 5)) * (0.97 + 0.0018 * card.z / scale);
  const theta = phi + 0.18 * Math.sin(3 * phi - 1.8) + 0.21 * (random() - 0.5);
  const curl = 0.69 * Math.sin(3 * phi + 0.73) + 0.65 * Math.cos(2 * phi - 0.56) + 0.72 * (random() - 0.5);
  const force = pressure * options.strength;
  return {
    delay, rate: 0.94 + 0.11 * random(), nx: Math.cos(theta), ny: Math.sin(theta),
    tilt: Math.min(24, options.strength * Math.min(16.5, 12.8 * pressure * (0.87 + 0.26 * random()) / mass)),
    roll: Math.sign(curl) * Math.min(5, (1.55 + 1.98 * Math.abs(curl)) * (0.79 + 0.40 * random()) * force),
    drift: scale * (1.3 * curl + 2.8 * (random() - 0.5)) * force,
    push: scale * Math.min(21, 10.4 * force * (0.83 + 0.36 * random())),
    lift: scale * Math.min(24, 11.5 * force * (0.88 + 0.22 * random())),
    omega: (5.1 + 0.56 * random()) / Math.sqrt(mass),
    damping: 0.46 + 0.16 * random(),
    width: 1.10 + 0.22 * random() + 0.12 * (radius - 500) / 500,
  };
}

export function planGust({ cards, width, height }, config) {
  const opts = gustOptions(config);
  const { mode, strength, seed, duration, response } = opts;
  const landed = Math.max(...cards.map(c => c.tStart + c.flyDur));
  const start = Math.max(landed + 0.05, opts.start);
  const available = duration - start - Math.min(0.28, 0.04 * duration);
  const off = { mode: "off", cards: cards.map(() => null) };
  if (!opts.enabled || available < 0.5) return off;

  const props = cards.map(c => properties(c, width, height, opts));
  const first = Math.min(...props.map(p => p.delay));
  // Scale the entire wave together if the requested time leaves little room.
  const span = Math.max(...props.map(p => p.delay - first + response * p.rate));
  const fit = Math.min(1, available / span);
  const plans = props.map(({ delay, rate, ...p }) => ({
    ...p, mode, start: start + (delay - first) * fit, duration: response * rate * fit,
  }));
  return { mode, start, end: start + span * fit, strength, seed, cards: plans };
}

// Self-contained for embedding in preview.html. Integrate once at a fixed step,
// then look up absolute time so frame rate and seek direction cannot affect a pose.
export function makeGust(plan) {
  if (!plan) return () => null;
  const { start, duration, nx, ny, push, lift } = plan;
  if (plan.mode === "flip") {
    return t => {
      const u = (t - start) / duration;
      if (u <= 0 || u >= 1) return null;
      const f = Math.pow(u, 0.82);
      const pulse = Math.sin(Math.PI * u) ** 2;
      return { dx: nx * push * pulse, dy: ny * push * pulse, dz: lift * pulse,
        rx: 0, ry: 0, rz: 0, flip: 360 * f * f * (3 - 2 * f) };
    };
  }

  const { width, omega, damping, tilt, roll, drift } = plan;
  const steps = 280;
  function response(lag, span, frequency, drag) {
    const values = new Float64Array(steps + 1);
    let x = 0, velocity = 0;
    for (let k = 1; k < steps; k++) {
      const time = k * 0.01;
      const phase = (time - lag) / span;
      const force = phase > 0 && phase < 1 ? Math.sin(Math.PI * phase) ** 2 : 0;
      velocity += 0.01 * (frequency ** 2 * (force - x) - 2 * drag * frequency * velocity);
      x += 0.01 * velocity;
      const tail = Math.min(1, (steps - k) / 66);
      values[k] = x * tail * tail * (3 - 2 * tail);
    }
    return values;
  }
  const lean = response(0, width, omega, damping);
  const twist = response(0.093, width * 1.04, omega * 0.92, damping + 0.045);
  const slide = response(0.04, width * 1.12, omega * 0.94, damping + 0.17);
  const rise = response(0.015, width * 1.02, omega * 1.02, damping + 0.12);
  return t => {
    const u = steps * (t - start) / duration;
    if (u <= 0 || u >= steps) return null;
    const k = Math.floor(u);
    const read = array => array[k] + (array[k + 1] - array[k]) * (u - k);
    const a = read(lean), b = read(twist), travel = push * read(slide);
    const eddy = (b - a) * roll;
    const sideways = b * drift + 0.96 * eddy;
    // The inner edge lifts first around a tangent through the card's own centre.
    return {
      dx: nx * travel - ny * sideways, dy: ny * travel + nx * sideways, dz: lift * read(rise),
      rx: -ny * tilt * a + nx * eddy * 0.78, ry: nx * tilt * a + ny * eddy * 0.78,
      rz: b * roll, flip: 0,
    };
  };
}
