// Source: https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live-zh-cn
// Author: RayJason (GitHub: https://github.com/RayJason | 小红书: 咕咕怪怪 https://xhslink.com/o/9hrzDN8gO5s) | License: MIT
import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import { buildLayout } from "../scripts/layout.js";
import { buildPreviewHtml } from "../scripts/html_builder.js";
import { gustOptions, planGust, makeGust } from "../scripts/gust.js";

function fixture(n, config = {}) {
  const layout = buildLayout(Array.from({ length: n }, (_, i) => ({ isGold: i % 4 === 1 })), config);
  return { layout, gust: planGust(layout, config) };
}

test("the inner cards lead, move outward about their centres and stay face-up", () => {
  const { layout, gust } = fixture(56);
  const distances = layout.cards.map((c, i) => ({
    r: Math.hypot(c.cx - 600, c.cy - 800), start: gust.cards[i].start,
  }));
  const times = subset => distances.filter(({r}) => subset(r)).map(d => d.start);
  assert.ok(Math.max(...times(r => r < 475)) < Math.min(...times(r => r > 730)));
  assert.equal(gust.mode, "breeze");
  const angles = gust.cards.map((card, i) => {
    const at = makeGust(card);
    const { cx, cy } = layout.cards[i];
    const pose = at(card.start + 0.32 * card.duration);
    assert.ok(pose.dx * (cx - 600) + pose.dy * (cy - 800) > 0);
    assert.ok(pose.ry * (cx - 600) - pose.rx * (cy - 800) > 0);
    assert.ok(pose.dz > 0);
    let peak = 0;
    for (let j = 1; j < 280; j++) {
      const v = at(card.start + j * card.duration / 280);
      assert.equal(v.flip, 0);
      peak = Math.max(peak, Math.hypot(v.rx, v.ry));
    }
    assert.ok(peak > 3 && peak < 19);
    return peak;
  });
  assert.ok(Math.max(...angles) - Math.min(...angles) > 5);
});

test("seed and absolute time determine the pose, including after seeking", () => {
  const a = fixture(56, { gustSeed: 7 }).gust;
  assert.deepEqual(a, fixture(56, { gustSeed: 7 }).gust);
  assert.notDeepEqual(a, fixture(56, { gustSeed: 8 }).gust);
  const at = makeGust(a.cards[0]);
  const first = at(7.5);
  assert.ok(first);
  for (const t of [9.9, 8.5, 1, 5, 7.3]) at(t);
  assert.deepEqual(first, at(7.5));
});

test("short, vertical, and dense layouts settle without interrupting the entrance", () => {
  for (const n of [1, 6, 27, 56, 100]) {
    for (const duration of [4, 6, 10, 15]) {
      const { layout, gust } = fixture(n, { width: 1080, height: 1920, duration });
      assert.equal(gust.cards.length, n);
      assert.ok(gust.start > Math.max(...layout.cards.map(c => c.tStart + c.flyDur)));
      assert.ok(gust.end <= duration - 0.15);
      for (const plan of gust.cards) {
        const at = makeGust(plan);
        assert.equal(at(gust.start), null);
        assert.equal(at(duration - 1 / 15), null);
        const last = at(plan.start + plan.duration - 0.001);
        assert.ok(Object.values(last).every(v => Math.abs(v) < 0.001));
      }
    }
  }
});

test("opt-outs, timing constraints and the optional full turn", () => {
  for (const opt of [{ gustTime: 0 }, { gustDur: 0 }, { gustStrength: 0 }, { gustTime: 9.9 }]) {
    const { gust } = fixture(14, opt);
    assert.equal(gust.mode, "off");
    assert.ok(gust.cards.every(p => makeGust(p)(6) === null));
  }
  const { gust } = fixture(56, { gustMode: "flip" });
  const p = gust.cards[0], at = makeGust(p);
  assert.equal(gust.start, 5.98);
  assert.ok(at(p.start + p.duration * 0.99).flip > 359);
  assert.equal(at(10), null);
  for (const opt of [{gustMode:"?"}, {gustDur:-1}, {gustTime:NaN}, {gustSeed:1.5}, {gustStrength:3}]) {
    assert.throws(() => gustOptions(opt));
  }
});

test("standalone render script and cover share the same resting transforms", () => {
  for (const config of [{}, { gustMode: "flip" }, { gustTime: 0 }]) {
    const { layout } = fixture(56, config);
    const html = buildPreviewHtml({layout, config, cardsDataUris: layout.cards.map(() => "")});
    const elements = new Map();
    const document = { body: { classList: { add() {} } }, getElementById(id) {
      if (!elements.has(id)) elements.set(id, { style: {} });
      return elements.get(id);
    }};
    const window = { addEventListener() {} };
    vm.runInNewContext(html.match(/<script>([\s\S]+?)<\/script>/)[1],
      {document, window, URLSearchParams, location: { search: "?render=1" }});
    const frames = () => layout.cards.map((_, i) => elements.get("card-" + i).style.transform);
    window.__setCover();
    const cover = frames();
    window.__setTime(9.95);
    const rest = frames();
    const numbers = val => val.match(/-?\d+(?:\.\d+)?/g).map(Number);
    assert.deepEqual(cover.map(numbers), rest.map(numbers));
    window.__setTime(6.5);
    const moving = frames();
    assert.ok(moving.every(x => !/NaN|Infinity/.test(x)));
    assert.equal(moving.some(x => x.includes("rotate3d")), config.gustMode === "flip");
    assert.equal(moving.some((x,i) => x !== rest[i]), config.gustTime !== 0);
    window.__setTime(3);
    window.__setTime(6.5);
    assert.deepEqual(frames(), moving);
  }
});
