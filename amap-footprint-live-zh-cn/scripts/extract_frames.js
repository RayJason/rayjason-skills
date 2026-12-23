#!/usr/bin/env node
// Source: https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live-zh-cn
// Author: RayJason (GitHub: https://github.com/RayJason | 小红书: 咕咕怪怪 https://xhslink.com/o/9hrzDN8gO5s) | License: MIT
// Cross-platform (macOS / Windows / Linux) MP4 keyframe extractor using local Chrome/Edge <video> + <canvas>.
// Usage: node scripts/extract_frames.js <video.mp4> <out_dir> <t1> [t2 ...]

import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { findChrome, launchChrome } from "./browser.js";

async function main() {
  const args = process.argv.slice(2);
  if (args.length < 3) {
    console.error("Usage: node scripts/extract_frames.js <video.mp4> <out_dir> <t1> [t2 ...]");
    process.exit(1);
  }
  const videoPath = path.resolve(args[0]);
  const outDir = path.resolve(args[1]);
  const times = args.slice(2).map(Number).filter(t => Number.isFinite(t) && t >= 0);

  if (!fs.existsSync(videoPath)) throw new Error(`Video not found: ${videoPath}`);
  if (times.length === 0) throw new Error("Provide at least one timestamp in seconds.");
  fs.mkdirSync(outDir, { recursive: true });

  const videoStat = fs.statSync(videoPath);

  // Serve the MP4 with HTTP Range support on localhost so Chrome <video> seeks cleanly on every OS
  const server = http.createServer((req, res) => {
    if (req.url === "/video.mp4") {
      const range = req.headers.range;
      if (range) {
        const m = range.match(/bytes=(\d+)-(\d*)/);
        const start = m ? parseInt(m[1], 10) : 0;
        const end = m && m[2] ? parseInt(m[2], 10) : videoStat.size - 1;
        res.writeHead(206, {
          "Content-Type": "video/mp4",
          "Content-Range": `bytes ${start}-${end}/${videoStat.size}`,
          "Accept-Ranges": "bytes",
          "Content-Length": end - start + 1,
        });
        fs.createReadStream(videoPath, { start, end }).pipe(res);
      } else {
        res.writeHead(200, {
          "Content-Type": "video/mp4",
          "Accept-Ranges": "bytes",
          "Content-Length": videoStat.size,
        });
        fs.createReadStream(videoPath).pipe(res);
      }
      return;
    }
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end("<!doctype html><html><body><video id='v' muted playsinline preload='auto' src='/video.mp4'></video></body></html>");
  });

  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const httpPort = server.address().port;

  const chromePath = findChrome();
  const chrome = await launchChrome(chromePath, 640, 640, `http://127.0.0.1:${httpPort}/`);

  try {
    const { cdp } = chrome;
    const res = await cdp.send("Runtime.evaluate", {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        const v = document.getElementById("v");
        await new Promise((resolve, reject) => {
          if (v.readyState >= 1) return resolve();
          v.onloadedmetadata = resolve;
          v.onerror = () => reject(new Error("Video decode error: " + (v.error?.message || v.error?.code)));
        });
        const vw = v.videoWidth, vh = v.videoHeight, dur = v.duration;
        const scale = Math.min(1, 480 / Math.max(vw, 1), 640 / Math.max(vh, 1));
        const cw = Math.round(vw * scale), ch = Math.round(vh * scale);
        const c = document.createElement("canvas");
        c.width = cw; c.height = ch;
        const ctx = c.getContext("2d");
        const times = ${JSON.stringify(times)};
        const out = [];
        for (const t of times) {
          const target = Math.max(0, Math.min(t, Math.max(0, dur - 0.02)));
          await new Promise(resolve => {
            if (Math.abs(v.currentTime - target) < 0.005 && v.readyState >= 2) return resolve();
            const done = () => { v.removeEventListener("seeked", done); resolve(); };
            v.addEventListener("seeked", done);
            v.currentTime = target;
          });
          await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
          ctx.drawImage(v, 0, 0, cw, ch);
          out.push({ requested: t, actual: v.currentTime, width: cw, height: ch, png: c.toDataURL("image/png") });
        }
        return { vw, vh, dur, frames: out };
      })()`,
    });

    if (res.exceptionDetails) {
      throw new Error(`Frame extraction failed: ${JSON.stringify(res.exceptionDetails)}`);
    }

    const { vw, vh, dur, frames } = res.result.value;
    console.log(`MP4: ${vw}x${vh}, duration ${dur.toFixed(3)}s`);
    frames.forEach((f, idx) => {
      const b64 = f.png.replace(/^data:image\/png;base64,/, "");
      const outPath = path.join(outDir, `verify_${idx}_${f.requested.toFixed(2)}s.png`);
      fs.writeFileSync(outPath, Buffer.from(b64, "base64"));
      console.log(`Saved ${outPath} (actual ${f.actual.toFixed(3)}s, ${f.width}x${f.height})`);
    });
  } finally {
    chrome.cleanup();
    server.close();
  }
}

main().catch(err => {
  console.error("ERROR:", err.message || err);
  process.exit(1);
});
