// Source: https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live-zh-cn
// Author: RayJason (GitHub: https://github.com/RayJason | 小红书: 咕咕怪怪 https://xhslink.com/o/9hrzDN8gO5s) | License: MIT
import assert from "node:assert/strict";
import test from "node:test";
import { muxH264ToMp4 } from "../scripts/mp4_muxer.js";

test("muxH264ToMp4 produces valid fast-start ftyp -> moov -> mdat layout with exact stco offset", () => {
  const fakeAvcC = Buffer.from([0x01, 0x64, 0x00, 0x2a, 0xff, 0xe1, 0x00, 0x04, 0x67, 0x64, 0x00, 0x2a, 0x01, 0x00, 0x02, 0x68, 0xee]);
  const sample0 = Buffer.from([0x00, 0x00, 0x00, 0x04, 0x65, 0x88, 0x84, 0x21]);
  const sample1 = Buffer.from([0x00, 0x00, 0x00, 0x03, 0x41, 0x9a, 0x01]);

  const mp4 = muxH264ToMp4({
    width: 1200,
    height: 1600,
    fps: 30,
    avcC: fakeAvcC,
    chunks: [
      { data: sample0, isKey: true },
      { data: sample1, isKey: false },
    ],
  });

  // Walk top-level boxes: must be ftyp, moov, mdat in fast-start order
  const boxes = [];
  let pos = 0;
  while (pos < mp4.length) {
    const size = mp4.readUInt32BE(pos);
    const type = mp4.subarray(pos + 4, pos + 8).toString("ascii");
    boxes.push({ type, pos, size });
    pos += size;
  }
  assert.deepEqual(boxes.map(b => b.type), ["ftyp", "moov", "mdat"]);
  assert.equal(pos, mp4.length);

  // mdat payload must match exact concatenated samples
  const mdat = boxes[2];
  const mdatPayloadStart = mdat.pos + 8;
  assert.deepEqual(mp4.subarray(mdatPayloadStart), Buffer.concat([sample0, sample1]));

  // stco chunk offset inside moov must point directly to mdatPayloadStart
  const moov = mp4.subarray(boxes[1].pos, boxes[1].pos + boxes[1].size);
  const stcoIdx = moov.indexOf(Buffer.from("stco", "ascii"));
  assert.ok(stcoIdx > 0);
  const chunkOffset = moov.readUInt32BE(stcoIdx + 12);
  assert.equal(chunkOffset, mdatPayloadStart);

  // colr BT.709 box must be present inside moov
  assert.ok(moov.includes(Buffer.from("colrnclx", "ascii")));
});

test("muxH264ToMp4 validates required inputs", () => {
  assert.throws(() => muxH264ToMp4({ width: 0, height: 100, fps: 30, avcC: Buffer.alloc(10), chunks: [{ data: Buffer.alloc(4), isKey: true }] }));
  assert.throws(() => muxH264ToMp4({ width: 100, height: 100, fps: 30, avcC: Buffer.alloc(2), chunks: [{ data: Buffer.alloc(4), isKey: true }] }));
  assert.throws(() => muxH264ToMp4({ width: 100, height: 100, fps: 30, avcC: Buffer.alloc(10), chunks: [] }));
});
