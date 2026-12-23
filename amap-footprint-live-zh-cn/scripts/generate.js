#!/usr/bin/env node
// Source: https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live-zh-cn
// Author: RayJason (GitHub: https://github.com/RayJason | 小红书: 咕咕怪怪) | License: MIT
// Cross-platform (macOS / Windows / Linux), zero-dependency (no Figma, no Swift, no npm packages)
// generator for Amap Travel Footprint 3D Live Videos.
// Requires: Node.js >= 22 (or Bun) + local Chrome / Edge / Chromium.

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import http from "node:http";
import { spawnSync } from "node:child_process";
import { findChrome, launchChrome } from "./browser.js";
import { gustOptions, planGust } from "./gust.js";
import { buildLayout } from "./layout.js";
import { buildPreviewHtml } from "./html_builder.js";
import { muxH264ToMp4 } from "./mp4_muxer.js";

function parseArgs(argv) {
  const opts = {
    shots: [],
    bg: null,
    out: "./amap-footprint-out",
    width: 1200,
    height: 1600,
    duration: 10.0,
    fps: 30,
    zoom: 1.075,
    badgeFade: 6.0,
    showBadge: true,
    year: "2026",
    badgeText: null,
    reverseOrder: false,
    coverOnly: false,
    htmlOnly: false,
    chrome: null,
    bitrate: 14_000_000,
  };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--shots" || a === "-s") {
      while (i + 1 < argv.length && !argv[i + 1].startsWith("-")) {
        opts.shots.push(argv[++i]);
      }
    } else if (a === "--bg" || a === "-b") opts.bg = argv[++i];
    else if (a === "--out" || a === "-o") opts.out = argv[++i];
    else if (a === "--width") opts.width = parseInt(argv[++i], 10);
    else if (a === "--height") opts.height = parseInt(argv[++i], 10);
    else if (a === "--duration" || a === "-d") opts.duration = parseFloat(argv[++i]);
    else if (a === "--fps") opts.fps = parseInt(argv[++i], 10);
    else if (a === "--zoom") opts.zoom = parseFloat(argv[++i]);
    else if (a === "--gust-mode") opts.gustMode = argv[++i] ?? "";
    else if (a === "--gust-time") opts.gustTime = Number(argv[++i]);
    else if (a === "--gust-dur") opts.gustDur = Number(argv[++i]);
    else if (a === "--gust-strength") opts.gustStrength = Number(argv[++i]);
    else if (a === "--gust-seed") opts.gustSeed = Number(argv[++i]);
    else if (a === "--badge-fade") opts.badgeFade = parseFloat(argv[++i]);
    else if (a === "--no-badge") opts.showBadge = false;
    else if (a === "--year") opts.year = argv[++i];
    else if (a === "--badge-text") opts.badgeText = argv[++i];
    else if (a === "--reverse-order") opts.reverseOrder = true;
    else if (a === "--cover-only") opts.coverOnly = true;
    else if (a === "--html-only") opts.htmlOnly = true;
    else if (a === "--chrome") opts.chrome = argv[++i];
    else if (a === "--bitrate") opts.bitrate = parseInt(argv[++i], 10);
    else if (a === "--help" || a === "-h") {
      console.log(`Usage: node scripts/generate.js --shots <img1> [img2 ...] [--bg <photo>] [--out <dir>] [options]
  --gust-mode breeze|flip   Gentle tilt (default) or a full diagonal turn
  --gust-time <seconds>    First card to move after landing (0 disables)
  --gust-dur <seconds>     Nominal response of one card (breeze 2.8, flip 1.16)
  --gust-strength <0..2>   Motion strength, default 1 (0 disables)
  --gust-seed <uint32>     Reproducible variation for breeze, default 2026`);
      process.exit(0);
    }
  }

  if (opts.shots.length === 0) {
    console.error("Error: Provide at least one Amap screenshot via --shots <img1> [img2 ...]");
    process.exit(1);
  }
  // H.264 YUV 4:2:0 requires even pixel dimensions
  opts.width = Math.max(2, opts.width & ~1);
  opts.height = Math.max(2, opts.height & ~1);
  gustOptions(opts);
  return opts;
}

function hasBinary(cmd) {
  const probe = spawnSync(cmd, ["-version"], { stdio: "ignore" });
  return !probe.error && probe.status === 0;
}

function toBrowserDataUri(imgPath, tmpDir, idx) {
  const abs = path.resolve(imgPath);
  if (!fs.existsSync(abs)) throw new Error(`File not found: ${abs}`);
  const ext = path.extname(abs).toLowerCase();
  let finalPath = abs;
  let mime = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";

  if (ext === ".heic" || ext === ".heif") {
    const converted = path.join(tmpDir, `heic_${idx}.jpg`);
    if (process.platform === "darwin") {
      const r = spawnSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "94", abs, "--out", converted], { encoding: "utf8" });
      if (r.status !== 0) throw new Error(`Failed to convert HEIC via sips: ${r.stderr}`);
    } else if (hasBinary("ffmpeg")) {
      const r = spawnSync("ffmpeg", ["-y", "-i", abs, "-q:v", "2", converted], { encoding: "utf8" });
      if (r.status !== 0) throw new Error(`Failed to convert HEIC via ffmpeg: ${r.stderr}`);
    } else {
      throw new Error(`HEIC input (${path.basename(abs)}) requires PNG/JPG on non-macOS systems (or install ffmpeg).`);
    }
    finalPath = converted;
    mime = "image/jpeg";
  }

  const bytes = fs.readFileSync(finalPath);
  return `data:${mime};base64,${bytes.toString("base64")}`;
}

// Runs inside Headless Chrome/Edge to auto-detect Amap cards, crop them losslessly,
// classify gold ("首次点亮") vs blue ("到达") stamps, and compute color fingerprints.
const BROWSER_DETECT_FN = async function detectAndCrop(dataUri, shotName) {
  const img = new Image();
  img.src = dataUri;
  await img.decode();
  const W = img.naturalWidth;
  const H = img.naturalHeight;

  const scale = Math.min(1, 360 / W);
  const sw = Math.max(60, Math.round(W * scale));
  const sh = Math.max(60, Math.round(H * scale));
  const c = document.createElement("canvas");
  c.width = sw; c.height = sh;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, sw, sh);
  const { data } = ctx.getImageData(0, 0, sw, sh);
  const pxAt = (x, y) => {
    const o = (y * sw + x) * 4;
    return [data[o], data[o + 1], data[o + 2]];
  };

  // Subtract each row's outer-margin background to isolate cards across vertical gradient backgrounds
  const bgR = new Uint8Array(sh);
  const bgG = new Uint8Array(sh);
  const bgB = new Uint8Array(sh);
  const marginL = Math.min(2, sw - 1);
  const marginR = Math.max(0, sw - 3);
  for (let y = 0; y < sh; y++) {
    const l = pxAt(marginL, y);
    const r = pxAt(marginR, y);
    const chosen = (l[0] + l[1] + l[2]) <= (r[0] + r[1] + r[2]) ? l : r;
    bgR[y] = chosen[0];
    bgG[y] = chosen[1];
    bgB[y] = chosen[2];
  }
  const pxDiff = (x, y) => {
    const o = (y * sw + x) * 4;
    return Math.abs(data[o] - bgR[y]) + Math.abs(data[o + 1] - bgG[y]) + Math.abs(data[o + 2] - bgB[y]);
  };

  const findRuns = (boolArr, minLen, mergeGap = 0) => {
    const raw = [];
    let s = -1;
    for (let i = 0; i < boolArr.length; i++) {
      if (boolArr[i] && s < 0) {
        if (raw.length && i - raw[raw.length - 1][1] <= mergeGap) s = raw.pop()[0];
        else s = i;
      } else if (!boolArr[i] && s >= 0) {
        raw.push([s, i]);
        s = -1;
      }
    }
    if (s >= 0) raw.push([s, boolArr.length]);
    return raw.filter(([a, b]) => (b - a) >= minLen);
  };

  // 1. Detect card columns across X
  const colFlags = new Array(sw).fill(false);
  for (let x = 0; x < sw; x++) {
    let hits = 0;
    for (let y = 0; y < sh; y += 2) {
      if (pxDiff(x, y) >= 12) hits++;
    }
    colFlags[x] = hits > (sh / 2) * 0.25;
  }
  let cols = findRuns(colFlags, Math.round(sw * 0.20), 2);
  cols = cols.filter(([a, b]) => (b - a) <= Math.round(sw * 0.36));
  if (cols.length === 0) {
    cols = [
      [Math.round(sw * 0.051), Math.round(sw * 0.326)],
      [Math.round(sw * 0.361), Math.round(sw * 0.636)],
      [Math.round(sw * 0.671), Math.round(sw * 0.945)],
    ];
  }

  // 2. Inside each column, detect vertical card spans (checking both solid card side borders & interior)
  const boxes = [];
  for (let ci = 0; ci < cols.length; ci++) {
    const [x0, x1] = cols[ci];
    const cw = x1 - x0;
    const xStart = Math.round(x0 + cw * 0.08);
    const xEnd = Math.round(x1 - cw * 0.08);
    const borderL = Math.min(sw - 1, Math.round(x0 + Math.max(2, cw * 0.035)));
    const borderR = Math.max(0, Math.round(x1 - Math.max(2, cw * 0.035)));
    const stepX = Math.max(1, Math.floor((xEnd - xStart) / 14));
    const yFlags = new Array(sh).fill(false);
    for (let y = 0; y < sh; y++) {
      if (pxDiff(borderL, y) >= 12 && pxDiff(borderR, y) >= 12) {
        yFlags[y] = true;
        continue;
      }
      let active = 0, total = 0;
      for (let x = xStart; x <= xEnd; x += stepX) {
        total++;
        if (pxDiff(x, y) >= 12) active++;
      }
      yFlags[y] = active >= Math.max(3, Math.ceil(total * 0.35));
    }
    const notchGap = Math.max(2, Math.round(cw * 0.045));
    const yRuns = findRuns(yFlags, Math.round(cw * 1.12), notchGap);
    for (const [ry0, ry1] of yRuns) {
      let y0 = ry0, y1 = ry1;
      const aspect = (y1 - y0) / cw;
      if (aspect < 1.12 || aspect > 1.85) continue;
      y0 = Math.max(0, Math.round(y1 - cw * 1.475));
      const ix0 = Math.min(x1 - 4, x0 + 1);
      const ix1 = Math.max(ix0 + 4, x1 - 1);
      const iy0 = Math.min(y1 - 4, y0);
      const iy1 = Math.max(iy0 + 4, y1 - 1);
      boxes.push({ col: ci, u0: ix0 / sw, v0: iy0 / sh, u1: ix1 / sw, v1: iy1 / sh });
    }
  }

  boxes.sort((a, b) => (Math.abs(a.v0 - b.v0) > 0.08 ? a.v0 - b.v0 : a.u0 - b.u0));

  // 3. Crop each card + classify gold ("首次点亮") vs blue ("到达") stamp + 4x4 color fingerprint
  const cropC = document.createElement("canvas");
  const outW = 340, outH = 502;
  cropC.width = outW; cropC.height = outH;
  const cropCtx = cropC.getContext("2d", { willReadFrequently: true });

  const results = [];
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    const sx0 = Math.round(b.u0 * W), sy0 = Math.round(b.v0 * H);
    const sWidth = Math.max(10, Math.round((b.u1 - b.u0) * W));
    const sHeight = Math.max(10, Math.round((b.v1 - b.v0) * H));

    cropCtx.clearRect(0, 0, outW, outH);
    cropCtx.drawImage(img, sx0, sy0, sWidth, sHeight, 0, 0, outW, outH);
    const cd = cropCtx.getImageData(0, 0, outW, outH).data;

    let goldPx = 0, bluePx = 0;
    for (let y = Math.round(outH * 0.56); y < Math.round(outH * 0.88); y += 2) {
      for (let x = Math.round(outW * 0.62); x < Math.round(outW * 0.97); x += 2) {
        const o = (y * outW + x) * 4;
        const r = cd[o], g = cd[o + 1], bl = cd[o + 2];
        if (r > 95 && g > 75 && (r - bl) > 22 && (g - bl) > 10) goldPx++;
        else if (bl > 88 && (bl - r) > 15) bluePx++;
      }
    }
    const isGold = goldPx > Math.max(18, bluePx * 0.85);

    const colorSig = [];
    for (let gy = 0; gy < 4; gy++) {
      for (let gx = 0; gx < 4; gx++) {
        const px = Math.round(outW * (0.14 + gx * 0.24));
        const py = Math.round(outH * (0.10 + gy * 0.13));
        const o = (py * outW + px) * 4;
        colorSig.push(cd[o], cd[o + 1], cd[o + 2]);
      }
    }

    results.push({
      shotName,
      cardIndexInShot: i,
      box: { u0: +b.u0.toFixed(4), v0: +b.v0.toFixed(4), u1: +b.u1.toFixed(4), v1: +b.v1.toFixed(4) },
      isGold,
      goldPx,
      bluePx,
      colorSig,
      dataUri: cropC.toDataURL("image/jpeg", 0.93),
    });
  }
  return results;
};

// In-browser WebCodecs H.264 hardware encoder setup (works on macOS, Windows, and Linux Chrome/Edge)
const BROWSER_ENCODER_SETUP = `
window.__initEncoder = async (width, height, fps, bitrate) => {
  if (typeof VideoEncoder === "undefined") return { supported: false, reason: "VideoEncoder unavailable" };
  const candidates = ["avc1.64002a", "avc1.4d002a", "avc1.42002a", "avc1.640028", "avc1.4d0028", "avc1.420028"];
  let chosen = null;
  for (const codec of candidates) {
    try {
      const cfg = { codec, width, height, bitrate, framerate: fps, avc: { format: "avc" }, latencyMode: "realtime" };
      const res = await VideoEncoder.isConfigSupported(cfg);
      if (res.supported) { chosen = cfg; break; }
    } catch {}
  }
  if (!chosen) return { supported: false, reason: "No H.264 WebCodecs profile supported" };

  let uploadChain = Promise.resolve();
  let encErr = null;
  let sentAvcC = false;
  let chunkCount = 0;

  const encoder = new VideoEncoder({
    output(chunk, meta) {
      const raw = new Uint8Array(chunk.byteLength);
      chunk.copyTo(raw);
      const isKey = chunk.type === "key" ? 1 : 0;
      const desc = (!sentAvcC && meta?.decoderConfig?.description)
        ? new Uint8Array(meta.decoderConfig.description).slice()
        : null;
      if (desc) sentAvcC = true;
      chunkCount++;

      uploadChain = uploadChain.then(async () => {
        if (desc) {
          const r1 = await fetch("/avcc", { method: "POST", body: desc });
          if (!r1.ok) throw new Error("avcC upload failed: " + r1.status);
        }
        const r2 = await fetch("/chunk?key=" + isKey, { method: "POST", body: raw });
        if (!r2.ok) throw new Error("chunk upload failed: " + r2.status);
      });
    },
    error(err) {
      encErr = err;
    },
  });
  encoder.configure(chosen);

  const frameDurUs = Math.round(1_000_000 / fps);
  window.__encodeCurrentFrame = async (fIdx) => {
    if (encErr) throw encErr;
    const blob = await (await fetch("/frame?f=" + fIdx)).blob();
    const bmp = await createImageBitmap(blob);
    const vf = new VideoFrame(bmp, { timestamp: Math.round(fIdx * 1_000_000 / fps), duration: frameDurUs });
    encoder.encode(vf, { keyFrame: fIdx % fps === 0 });
    vf.close();
    bmp.close();
    while (encoder.encodeQueueSize > 8) {
      await new Promise(r => setTimeout(r, 4));
    }
  };

  window.__finishEncode = async () => {
    await encoder.flush();
    encoder.close();
    await uploadChain;
    if (encErr) throw encErr;
    return { chunkCount };
  };

  return { supported: true, codec: chosen.codec };
};
`;

function startLocalServer(state) {
  const readBody = req => new Promise((resolve, reject) => {
    const parts = [];
    req.on("data", c => parts.push(c));
    req.on("end", () => resolve(Buffer.concat(parts)));
    req.on("error", reject);
  });

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://127.0.0.1");
      if (url.pathname === "/preview.html") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(state.html);
        return;
      }
      if (url.pathname === "/frame") {
        res.writeHead(200, { "Content-Type": "image/jpeg", "Cache-Control": "no-store" });
        res.end(state.currentFrameBuf);
        return;
      }
      if (url.pathname === "/avcc" && req.method === "POST") {
        state.avcC = await readBody(req);
        res.writeHead(200);
        res.end("ok");
        return;
      }
      if (url.pathname === "/chunk" && req.method === "POST") {
        const data = await readBody(req);
        state.chunks.push({ data, isKey: url.searchParams.get("key") === "1" });
        res.writeHead(200);
        res.end("ok");
        return;
      }
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end("<!doctype html><html><body>ready</body></html>");
    } catch (err) {
      res.writeHead(500);
      res.end(String(err));
    }
  });

  return new Promise(resolve => {
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });
}

function encodeViaFfmpeg(framesDir, outMp4, fps, bitrate) {
  const r = spawnSync("ffmpeg", [
    "-y", "-framerate", String(fps),
    "-i", path.join(framesDir, "frame_%05d.jpg"),
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-profile:v", "high",
    "-b:v", String(bitrate), "-movflags", "+faststart",
    outMp4,
  ], { encoding: "utf8", maxBuffer: 10 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`ffmpeg failed:\n${r.stderr}`);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const outDir = path.resolve(opts.out);
  fs.mkdirSync(outDir, { recursive: true });
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "amap-work-"));
  const chromePath = findChrome(opts.chrome);

  const serverState = { html: "", currentFrameBuf: Buffer.alloc(0), avcC: null, chunks: [] };
  const { server, port } = await startLocalServer(serverState);
  const baseUrl = `http://127.0.0.1:${port}`;

  console.log(`[1/5] Launching Headless Browser (${path.basename(chromePath)})...`);
  const chrome = await launchChrome(chromePath, opts.width, opts.height, `${baseUrl}/`);

  try {
    const { cdp } = chrome;

    // Step 1: Detect & crop all cards from input Amap screenshots
    console.log(`[2/5] Detecting & cropping cards from ${opts.shots.length} Amap screenshot(s)...`);
    const detectedAll = [];
    for (let sIdx = 0; sIdx < opts.shots.length; sIdx++) {
      const shotPath = opts.shots[sIdx];
      const shotUri = toBrowserDataUri(shotPath, tmpDir, sIdx);
      const evalRes = await cdp.send("Runtime.evaluate", {
        expression: `(${BROWSER_DETECT_FN.toString()})(${JSON.stringify(shotUri)}, ${JSON.stringify(path.basename(shotPath))})`,
        awaitPromise: true,
        returnByValue: true,
      });
      if (evalRes.exceptionDetails) {
        throw new Error(`Card detection failed on ${shotPath}: ${JSON.stringify(evalRes.exceptionDetails)}`);
      }
      const found = evalRes.result.value ?? [];
      console.log(`      ${path.basename(shotPath)} -> ${found.length} card(s) (${found.filter(c => c.isGold).length} gold)`);
      const ordered = opts.reverseOrder ? found : [...found].reverse();
      detectedAll.push(...ordered);
    }

    if (detectedAll.length === 0) {
      throw new Error("Zero Amap city cards were detected. Check that screenshots are dark-mode Amap '点亮城市' pages.");
    }
    const finalCards = opts.reverseOrder ? [...detectedAll].reverse() : detectedAll;

    // Step 2: Build adaptive 3D amphitheater layout & interactive preview HTML
    console.log(`[3/5] Building 3D amphitheater layout for ${finalCards.length} cards (${opts.width}x${opts.height})...`);
    const layout = buildLayout(finalCards, opts);
    const bgDataUri = opts.bg ? toBrowserDataUri(opts.bg, tmpDir, 999) : null;
    const cardsDataUris = layout.cards.map(c => c.dataUri);

    const gust = planGust(layout, opts);
    const html = buildPreviewHtml({ layout, bgDataUri, cardsDataUris, config: opts, gust });
    serverState.html = html;
    const htmlPath = path.join(outDir, "preview.html");
    fs.writeFileSync(htmlPath, html, "utf8");

    const manifestPath = path.join(outDir, "cards_manifest.json");
    fs.writeFileSync(manifestPath, JSON.stringify({
      counts: layout.counts,
      width: opts.width,
      height: opts.height,
      duration: opts.duration,
      fps: opts.fps,
      gust: { mode: gust.mode, start: gust.start, end: gust.end, strength: gust.strength, seed: gust.seed },
      cards: layout.cards.map((c, i) => ({
        gustStart: gust.cards[i]?.start,
        gustDuration: gust.cards[i]?.duration,
        chronoIdx: c.chronoIdx,
        shotName: c.shotName,
        tier: c.tier,
        isGold: c.isGold,
        isFinale: c.isFinale,
        cx: c.cx, cy: c.cy, w: c.w, h: c.h,
        diagSide: c.diagSide,
        tStart: c.tStart,
        box: c.box,
      })),
    }, null, 2), "utf8");

    if (opts.htmlOnly) {
      console.log(`Done (--html-only): ${htmlPath}`);
      return;
    }

    // Step 3: Load preview.html?render=1 on localhost (secure context enables WebCodecs!)
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: opts.width,
      height: opts.height,
      deviceScaleFactor: 1,
      mobile: false,
    });
    const loaded = cdp.once("Page.loadEventFired");
    await cdp.send("Page.navigate", { url: `${baseUrl}/preview.html?render=1` });
    await loaded;
    await cdp.send("Runtime.evaluate", {
      expression: "document.fonts.ready.then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))",
      awaitPromise: true,
    });

    // Capture lossless static cover PNG
    console.log(`[4/5] Capturing lossless cover PNG...`);
    await cdp.send("Runtime.evaluate", {
      expression: "window.__setCover(); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))",
      awaitPromise: true,
    });
    const coverShot = await cdp.send("Page.captureScreenshot", { format: "png" });
    const coverPath = path.join(outDir, "footprint_cover.png");
    fs.writeFileSync(coverPath, Buffer.from(coverShot.data, "base64"));

    if (opts.coverOnly) {
      console.log(`Done (--cover-only): ${coverPath}`);
      return;
    }

    // Step 4: Initialize cross-platform WebCodecs H.264 encoder (fallback: ffmpeg)
    await cdp.send("Runtime.evaluate", { expression: BROWSER_ENCODER_SETUP });
    const encProbe = await cdp.send("Runtime.evaluate", {
      expression: `window.__initEncoder(${opts.width}, ${opts.height}, ${opts.fps}, ${opts.bitrate})`,
      awaitPromise: true,
      returnByValue: true,
    });
    const useWebCodecs = Boolean(encProbe.result?.value?.supported);
    const hasFfmpeg = !useWebCodecs && hasBinary("ffmpeg");
    if (!useWebCodecs && !hasFfmpeg) {
      throw new Error(
        `Browser WebCodecs H.264 unavailable (${encProbe.result?.value?.reason || "unsupported"}) and ffmpeg not found. Install Google Chrome/Edge or ffmpeg.`
      );
    }

    const totalFrames = Math.max(1, Math.round(opts.duration * opts.fps));
    const framesDir = useWebCodecs ? null : path.join(tmpDir, "frames");
    if (framesDir) fs.mkdirSync(framesDir, { recursive: true });

    const encoderLabel = useWebCodecs
      ? `webcodecs-h264 (${encProbe.result.value.codec})`
      : "ffmpeg";
    console.log(`[5/5] Rendering ${totalFrames} frames (${opts.duration}s @ ${opts.fps}fps) via ${encoderLabel}...`);
    const t0 = Date.now();

    for (let f = 0; f < totalFrames; f++) {
      const t = +(f / opts.fps).toFixed(4);
      await cdp.send("Runtime.evaluate", {
        expression: `window.__setTime(${t}); new Promise(r => requestAnimationFrame(r))`,
        awaitPromise: true,
      });
      const shot = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 95 });
      const jpgBuf = Buffer.from(shot.data, "base64");

      if (useWebCodecs) {
        serverState.currentFrameBuf = jpgBuf;
        const stepRes = await cdp.send("Runtime.evaluate", {
          expression: `window.__encodeCurrentFrame(${f})`,
          awaitPromise: true,
        });
        if (stepRes.exceptionDetails) {
          throw new Error(`WebCodecs encode error at frame ${f}: ${JSON.stringify(stepRes.exceptionDetails)}`);
        }
      } else {
        fs.writeFileSync(path.join(framesDir, `frame_${String(f).padStart(5, "0")}.jpg`), jpgBuf);
      }

      if ((f + 1) % 60 === 0 || f === totalFrames - 1) {
        const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
        console.log(`      rendered ${f + 1}/${totalFrames} frames (${elapsed}s)`);
      }
    }

    const mp4Path = path.join(outDir, "footprint_live.mp4");
    if (useWebCodecs) {
      const fin = await cdp.send("Runtime.evaluate", {
        expression: "window.__finishEncode()",
        awaitPromise: true,
        returnByValue: true,
      });
      if (fin.exceptionDetails) {
        throw new Error(`WebCodecs flush error: ${JSON.stringify(fin.exceptionDetails)}`);
      }
      const mp4Buf = muxH264ToMp4({
        width: opts.width,
        height: opts.height,
        fps: opts.fps,
        avcC: serverState.avcC,
        chunks: serverState.chunks,
      });
      fs.writeFileSync(mp4Path, mp4Buf);
    } else {
      encodeViaFfmpeg(framesDir, mp4Path, opts.fps, opts.bitrate);
    }

    const totalSec = ((Date.now() - t0) / 1000).toFixed(1);
    const sizeMb = (fs.statSync(mp4Path).size / (1024 * 1024)).toFixed(1);

    console.log(JSON.stringify({
      ok: true,
      totalCards: layout.counts.total,
      tiers: layout.counts,
      encoder: encoderLabel,
      renderSeconds: +totalSec,
      outputs: {
        mp4: mp4Path,
        mp4SizeMB: +sizeMb,
        coverPng: coverPath,
        previewHtml: htmlPath,
        manifestJson: manifestPath,
      },
    }, null, 2));
  } finally {
    chrome.cleanup();
    server.close();
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
  }
}

main().catch(err => {
  console.error("ERROR:", err.message || err);
  process.exit(1);
});
