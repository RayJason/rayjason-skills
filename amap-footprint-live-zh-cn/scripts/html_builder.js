// Source: https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live-zh-cn
// Author: RayJason (GitHub: https://github.com/RayJason | 小红书: 咕咕怪怪) | License: MIT
// Builds a self-contained HTML5 + CSS 3D interactive preview & deterministic frame renderer.
import { makeGust, planGust } from "./gust.js";

export function buildPreviewHtml({ layout, bgDataUri, cardsDataUris, config = {}, gust = planGust(layout, config) }) {
  const { width: W, height: H, perspective, introScale, cards } = layout;
  const s = Math.min(W / 1200, H / 1600);

  const duration   = config.duration ?? 10.0;
  const zoomEnd    = config.zoom ?? 1.075;
  const badgeFade  = config.badgeFade ?? 6.0;   // 0 keeps badge visible through end
  const showBadge  = config.showBadge !== false;
  const badgeText  = config.badgeText || `${config.year ?? "2026"} FOOTPRINTS · ${cards.length} CITIES · 01→12`;
  const hasBgPhoto = Boolean(bgDataUri);

  // Strip heavy fields from embedded card metadata
  const cardMeta = cards.map((c, idx) => ({
    idx,
    chronoIdx: c.chronoIdx,
    tier: c.tier,
    isGold: c.isGold,
    isFinale: c.isFinale,
    x: c.x, y: c.y, w: c.w, h: c.h, radius: c.radius,
    cx: c.cx, cy: c.cy,
    rx: c.rx, ry: c.ry, rz: c.rz, z: c.z,
    ux: +c.ux.toFixed(4), uy: +c.uy.toFixed(4),
    gust: gust.cards[idx],
    diagSide: c.diagSide,
    tStart: c.tStart, flyDur: c.flyDur,
    enterDist: c.enterDist, enterDz: c.enterDz,
    enterFlipY: c.enterFlipY, enterTiltX: c.enterTiltX, enterSpinZ: c.enterSpinZ,
    enterScale: c.enterScale,
  }));

  const cardElements = cards.map((c, idx) => {
    const borderCss = c.tier === "hero" && c.isGold
      ? "1.5px solid rgba(245, 199, 107, 0.58)"
      : c.tier === "hero"
        ? "1.25px solid rgba(184, 214, 255, 0.40)"
        : "1px solid rgba(255, 255, 255, 0.14)";
    const shadowCss = c.tier === "hero" && c.isGold
      ? "0 18px 32px rgba(2, 5, 13, 0.62), 0 0 22px rgba(242, 184, 71, 0.24)"
      : c.tier === "hero"
        ? "0 18px 32px rgba(2, 5, 13, 0.60)"
        : c.tier === "mid"
          ? "0 14px 24px rgba(2, 5, 13, 0.50)"
          : "0 10px 18px rgba(2, 5, 13, 0.42)";

    return `<div class="card" id="card-${idx}" style="left:${c.x}px;top:${c.y}px;width:${c.w}px;height:${c.h}px;border-radius:${c.radius}px;border:${borderCss};box-shadow:${shadowCss};background-image:url('${cardsDataUris[idx]}');"></div>`;
  }).join("\n      ");

  const pillW = Math.round(472 * s);
  const pillH = Math.round(54 * s);
  const pillY = Math.round(H * 0.791);
  const barW  = Math.round(pillW - 72 * s);

  const placeholderGuideHtml = hasBgPhoto ? "" : `
    <div id="bg-guide" style="position:absolute;inset:0;pointer-events:none;">
      <div style="position:absolute;left:${Math.round(W*0.262)}px;top:${Math.round(H*0.36)}px;width:${Math.round(W*0.476)}px;height:${Math.round(H*0.40)}px;">
        <span class="tick tl"></span><span class="tick tr"></span><span class="tick bl"></span><span class="tick br"></span>
      </div>
      <div style="position:absolute;left:0;right:0;top:${Math.round(H*0.56)}px;text-align:center;color:rgba(255,255,255,0.34);font:500 ${Math.round(22*s)}px 'PingFang SC','Noto Sans SC',system-ui,sans-serif;letter-spacing:2px;">背景图留白区 · 人物主体建议放这里</div>
      <div style="position:absolute;left:0;right:0;top:${Math.round(H*0.588)}px;text-align:center;color:rgba(255,255,255,0.22);font:400 ${Math.round(13*s)}px 'JetBrains Mono','SF Mono',ui-monospace,monospace;letter-spacing:1.2px;">PASS --bg &lt;photo&gt; TO REPLACE BACKGROUND</div>
    </div>`;

  const badgeHtml = showBadge ? `
    <div id="badge" style="position:absolute;left:${Math.round((W - pillW) / 2)}px;top:${pillY}px;width:${pillW}px;height:${pillH}px;border-radius:999px;background:rgba(12,16,26,0.78);border:1px solid rgba(255,255,255,0.16);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 8px 22px rgba(0,0,0,0.45);display:flex;align-items:center;justify-content:center;gap:${Math.round(12*s)}px;overflow:hidden;box-sizing:border-box;padding-bottom:${Math.round(5*s)}px;">
      <span id="gold-dot" style="width:${Math.round(8*s)}px;height:${Math.round(8*s)}px;border-radius:50%;background:#F5C766;display:inline-block;flex:none;transform-origin:center;"></span>
      <span style="font:500 ${Math.round(15*s)}px 'JetBrains Mono','SF Mono',ui-monospace,monospace;letter-spacing:${(1.8*s).toFixed(2)}px;color:rgba(245,247,252,0.92);white-space:nowrap;">${badgeText}</span>
      <div style="position:absolute;left:${Math.round(36*s)}px;bottom:${Math.round(5*s)}px;width:${barW}px;height:${Math.max(2, Math.round(2*s))}px;border-radius:2px;background:rgba(255,255,255,0.10);overflow:hidden;">
        <div id="progress-fill" style="width:4px;height:100%;border-radius:2px;background:linear-gradient(90deg,#6BA6FA 0%,#F7C761 100%);"></div>
      </div>
    </div>` : "";

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>2026 旅行足迹 · 3D Live 预览</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 100%; height: 100%; overflow: hidden;
    background: #080B12;
    display: flex; align-items: center; justify-content: center;
    font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", sans-serif;
  }
  #stage-outer {
    flex: none; /* Keep the same perspective centre when scaling a narrow preview. */
    position: relative;
    width: ${W}px;
    height: ${H}px;
    overflow: hidden;
    background: #0C1019;
    transform-origin: center center;
  }
  #bg-photo {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    ${hasBgPhoto
      ? `background: url('${bgDataUri}') center center / cover no-repeat;`
      : `background: linear-gradient(180deg, #233149 0%, #161F31 48%, #0B0F19 100%);`}
    transform-origin: 50% 50%;
    will-change: transform;
  }
  #cards-clip {
    position: absolute;
    inset: 0;
    overflow: hidden;
    perspective: ${perspective}px;
    perspective-origin: 50% 50%;
  }
  #cards-3d {
    position: absolute;
    inset: 0;
    transform-style: preserve-3d;
  }
  .card {
    position: absolute;
    background-size: 100% 100%;
    background-repeat: no-repeat;
    backface-visibility: visible;
    transform-origin: 50% 50%;
    will-change: transform, opacity;
  }
  .tick { position: absolute; width: ${Math.round(34*s)}px; height: ${Math.round(34*s)}px; border-color: rgba(255,255,255,0.22); border-style: solid; border-width: 0; }
  .tick.tl { left: 0; top: 0; border-top-width: 2px; border-left-width: 2px; }
  .tick.tr { right: 0; top: 0; border-top-width: 2px; border-right-width: 2px; }
  .tick.bl { left: 0; bottom: 0; border-bottom-width: 2px; border-left-width: 2px; }
  .tick.br { right: 0; bottom: 0; border-bottom-width: 2px; border-right-width: 2px; }
  #hud {
    position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%);
    display: flex; align-items: center; gap: 12px; padding: 10px 16px;
    border-radius: 999px; background: rgba(14,18,28,0.86); border: 1px solid rgba(255,255,255,0.16);
    color: #eef2ff; font-size: 13px; backdrop-filter: blur(12px); z-index: 999;
  }
  #hud button {
    background: rgba(255,255,255,0.12); color: #fff; border: 0; border-radius: 999px;
    padding: 5px 12px; cursor: pointer; font-size: 12px;
  }
  #hud button:hover { background: rgba(255,255,255,0.22); }
  #hud input[type=range] { width: 200px; accent-color: #F5C766; }
  body.render-mode #hud { display: none !important; }
  body.render-mode { background: #000; display: block; }
  body.render-mode #stage-outer { transform: none !important; }
</style>
</head>
<body>
  <div id="stage-outer">
    <div id="bg-photo"></div>
    ${placeholderGuideHtml}
    <div id="cards-clip">
      <div id="cards-3d">
      ${cardElements}
      </div>
    </div>
    ${badgeHtml}
  </div>
  <div id="hud">
    <button id="btn-play">Pause</button>
    <input id="scrubber" type="range" min="0" max="${duration}" step="0.01" value="0" />
    <span id="time-readout" style="font-variant-numeric:tabular-nums;min-width:74px;">0.00 / ${duration.toFixed(1)}s</span>
    <button id="btn-cover">Cover</button>
  </div>
<script>
(() => {
  const CFG = ${JSON.stringify({
    W, H, s, duration, introScale, zoomEnd, badgeFade, showBadge, barW,
  })};
  const CARDS = ${JSON.stringify(cardMeta)};

  const makeGust = ${makeGust.toString()};
  const wind = CARDS.map(c => makeGust(c.gust));

  const isRenderMode = new URLSearchParams(location.search).get("render") === "1";
  if (isRenderMode) document.body.classList.add("render-mode");

  const stageOuter = document.getElementById("stage-outer");
  const bgPhoto = document.getElementById("bg-photo");
  const badgeEl = document.getElementById("badge");
  const dotEl = document.getElementById("gold-dot");
  const fillEl = document.getElementById("progress-fill");
  const cardEls = CARDS.map((_, i) => document.getElementById("card-" + i));

  function fitViewport() {
    if (isRenderMode) return;
    const scale = Math.min((window.innerWidth - 32) / CFG.W, (window.innerHeight - 96) / CFG.H, 1);
    stageOuter.style.transform = "scale(" + scale.toFixed(4) + ")";
  }
  window.addEventListener("resize", fitViewport);
  fitViewport();

  // Easing utilities matching Figma Motion physics
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = u => 1 - Math.pow(1 - u, 3);
  const easeInOutCubic = u => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  const easeQuintOut = u => 1 - Math.pow(1 - u, 5);
  const easeExpoOut = u => u >= 1 ? 1 : 1 - Math.pow(2, -10 * u);

  // Underdamped spring curve calibrated for Figma CUSTOM_SPRING(bounce)
  function easeSpring(u, bounce) {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    const zeta = Math.max(0.32, 1.0 - bounce * 1.65);
    const omega = 8.6;
    const wd = omega * Math.sqrt(Math.max(0.01, 1 - zeta * zeta));
    const raw = 1 - Math.exp(-zeta * omega * u) * (Math.cos(wd * u) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(wd * u));
    // Smoothly blend to exact 1.0 over last 8% so there's zero end pop
    return u > 0.92 ? lerp(raw, 1, (u - 0.92) / 0.08) : raw;
  }

  // Gentle almost-linear Ken Burns cinema push-in curve
  function zoomCurve(u) {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    return lerp(u, easeOutCubic(u), 0.28);
  }

  function applyCard(c, el, t, isCover) {
    if (isCover) {
      el.style.opacity = "1";
      el.style.transform =
        "translate3d(0px,0px," + c.z + "px) rotateX(" + c.rx + "deg) rotateY(" + c.ry + "deg) rotateZ(" + c.rz + "deg)";
      return;
    }

    const tFade = c.tStart + Math.min(0.15 * CFG.introScale, c.flyDur * 0.26);

    // 1. Entrance opacity
    let opacity = 1;
    if (t <= c.tStart) opacity = 0;
    else if (t < tFade) opacity = easeOutCubic((t - c.tStart) / Math.max(0.001, tFade - c.tStart));

    // 2. Entrance flight & 3D flip
    const uEnter = clamp01((t - c.tStart) / Math.max(0.001, c.flyDur));
    const eEnter = c.tier === "back"
      ? easeQuintOut(uEnter)
      : easeSpring(uEnter, c.tier === "hero" ? 0.24 : 0.18);

    const startDx = c.ux * c.enterDist;
    const startDy = c.uy * c.enterDist + (c.tier === "hero" && c.cy < CFG.H * 0.3125 ? -60 * CFG.s : 0);

    let dx = lerp(startDx, 0, eEnter);
    let dy = lerp(startDy, 0, eEnter);
    let dz = lerp(c.z + c.enterDz, c.z, eEnter);
    let rx = lerp(c.rx + c.enterTiltX, c.rx, eEnter);
    let ry = lerp(c.ry + c.enterFlipY, c.ry, eEnter);
    let rz = lerp(c.rz + c.enterSpinZ, c.rz, eEnter);
    let sc = lerp(c.enterScale, 1, eEnter);

    // A single centred wave follows the entrance. The sampler has no playback state.
    const pose = wind[c.idx](t);
    if (pose) {
      dx += pose.dx; dy += pose.dy; dz += pose.dz;
      rx += pose.rx; ry += pose.ry; rz += pose.rz;
    }
    const diagTheta = pose ? pose.flip : 0;

    el.style.opacity = opacity.toFixed(4);
    let tf =
      "translate3d(" + dx.toFixed(2) + "px," + dy.toFixed(2) + "px," + dz.toFixed(2) + "px) " +
      "rotateX(" + rx.toFixed(3) + "deg) rotateY(" + ry.toFixed(3) + "deg) rotateZ(" + rz.toFixed(3) + "deg)";

    // Optional full turn around the local diagonal, inside the resting pose.
    if (diagTheta > 0.001 && diagTheta < 359.999) {
      if (c.diagSide > 0) {
        // Right side: exact Top-Left -> Bottom-Right diagonal (+w, +h, 0)
        tf += " rotate3d(" + c.w + "," + c.h + ",0," + diagTheta.toFixed(3) + "deg)";
      } else if (c.diagSide < 0) {
        // Left side: exact mirror Top-Right -> Bottom-Left diagonal (+w, -h, 0)
        tf += " rotate3d(" + c.w + "," + (-c.h) + ",0," + diagTheta.toFixed(3) + "deg)";
      } else {
        // Exact centerline: symmetric horizontal axis flip
        tf += " rotate3d(1,0,0," + diagTheta.toFixed(3) + "deg)";
      }
    }
    if (Math.abs(sc - 1) > 0.0005) {
      tf += " scale(" + sc.toFixed(4) + ")";
    }
    el.style.transform = tf;
  }

  function setTime(t, isCover = false) {
    const tc = clamp01(t / Math.max(0.001, CFG.duration)) * CFG.duration;

    // Background slow Ken Burns push-in across entire timeline
    const bgScale = isCover ? 1.0 : lerp(1.0, CFG.zoomEnd, zoomCurve(tc / Math.max(0.001, CFG.duration)));
    bgPhoto.style.transform = "scale(" + bgScale.toFixed(5) + ")";

    // All cards
    for (let i = 0; i < CARDS.length; i++) {
      applyCard(CARDS[i], cardEls[i], tc, isCover);
    }

    // Editorial progress pill
    if (CFG.showBadge && badgeEl) {
      if (isCover) {
        badgeEl.style.opacity = CFG.badgeFade > 0 ? "0" : "1";
        badgeEl.style.transform = "translate3d(0,0,0) scale(1)";
        if (fillEl) fillEl.style.width = CFG.barW + "px";
      } else {
        const tIn0 = 0.10 * CFG.introScale;
        const tInOp = 0.48 * CFG.introScale;
        const tInMove = 0.56 * CFG.introScale;

        let bOp = 1;
        let bTy = 0;
        let bSc = 1;

        if (tc <= tIn0) {
          bOp = 0; bTy = 26 * CFG.s; bSc = 0.92;
        } else {
          if (tc < tInOp) bOp = easeOutCubic((tc - tIn0) / (tInOp - tIn0));
          if (tc < tInMove) {
            const em = easeExpoOut((tc - tIn0) / (tInMove - tIn0));
            bTy = lerp(26 * CFG.s, 0, em);
            bSc = lerp(0.92, 1, em);
          }
          // Smooth fade-out at badgeFade (default 5.25s -> 6.00s)
          if (CFG.badgeFade > 0) {
            const fadeStart = Math.max(tInMove + 0.2, CFG.badgeFade - 0.75);
            if (tc >= CFG.badgeFade) {
              bOp = 0; bTy = 14 * CFG.s;
            } else if (tc > fadeStart) {
              const ef = easeInOutCubic((tc - fadeStart) / (CFG.badgeFade - fadeStart));
              bOp = 1 - ef;
              bTy = 14 * CFG.s * ef;
            }
          }
        }
        badgeEl.style.opacity = bOp.toFixed(4);
        badgeEl.style.transform = "translate3d(0," + bTy.toFixed(2) + "px,0) scale(" + bSc.toFixed(4) + ")";

        // Progress bar sweep (0.30s -> 4.80s scaled)
        if (fillEl) {
          const p0 = 0.30 * CFG.introScale;
          const p1 = 4.80 * CFG.introScale;
          const uP = clamp01((tc - p0) / Math.max(0.01, p1 - p0));
          fillEl.style.width = Math.max(4, Math.round(lerp(4, CFG.barW, easeInOutCubic(uP)))) + "px";
          fillEl.style.opacity = tc < 0.24 * CFG.introScale ? "0" : "1";
        }
        // Subtle gold dot heartbeat
        if (dotEl) {
          const pulse = 1 + 0.35 * Math.pow(Math.max(0, Math.sin(tc * 3.8)), 2);
          dotEl.style.transform = "scale(" + pulse.toFixed(3) + ")";
        }
      }
    }
  }

  window.__setTime = t => setTime(t, false);
  window.__setCover = () => setTime(CFG.duration, true);

  if (isRenderMode) {
    setTime(0, false);
    return;
  }

  // Interactive preview playback loop
  let playing = true;
  let curT = 0;
  let lastTs = performance.now();
  const btnPlay = document.getElementById("btn-play");
  const btnCover = document.getElementById("btn-cover");
  const scrubber = document.getElementById("scrubber");
  const readout = document.getElementById("time-readout");

  btnPlay.onclick = () => { playing = !playing; btnPlay.textContent = playing ? "Pause" : "Play"; lastTs = performance.now(); };
  btnCover.onclick = () => { playing = false; btnPlay.textContent = "Play"; curT = CFG.duration; setTime(curT, true); scrubber.value = curT; readout.textContent = "Cover"; };
  scrubber.oninput = () => { playing = false; btnPlay.textContent = "Play"; curT = parseFloat(scrubber.value); setTime(curT, false); readout.textContent = curT.toFixed(2) + " / " + CFG.duration.toFixed(1) + "s"; };

  function tick(now) {
    if (playing) {
      curT = (curT + (now - lastTs) / 1000) % CFG.duration;
      setTime(curT, false);
      scrubber.value = curT.toFixed(2);
      readout.textContent = curT.toFixed(2) + " / " + CFG.duration.toFixed(1) + "s";
    }
    lastTs = now;
    requestAnimationFrame(tick);
  }
  setTime(0, false);
  requestAnimationFrame(tick);
})();
</script>
</body>
</html>`;
}
