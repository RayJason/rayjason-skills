// Source: https://github.com/RayJason/rayjason-skills/tree/main/amap-footprint-live-zh-cn
// Author: RayJason (GitHub: https://github.com/RayJason | 小红书: 咕咕怪怪 https://xhslink.com/o/9hrzDN8gO5s) | License: MIT
// Pure zero-dependency ISO BMFF (ISO 14496-12 / 14496-15) H.264 AVCC -> fast-start MP4 muxer.
// Produces QuickTime / iPhone Live Photo / Xiaohongshu / Windows / Linux compatible H.264 MP4s.

function u32(val) {
  const b = Buffer.allocUnsafe(4);
  b.writeUInt32BE(val >>> 0, 0);
  return b;
}

function u16(val) {
  const b = Buffer.allocUnsafe(2);
  b.writeUInt16BE(val & 0xffff, 0);
  return b;
}

function u64(val) {
  const b = Buffer.allocUnsafe(8);
  b.writeBigUInt64BE(BigInt(val), 0);
  return b;
}

function str4(s) {
  return Buffer.from(s, "ascii");
}

function box(type, ...parts) {
  const body = parts.length === 1 ? parts[0] : Buffer.concat(parts);
  return Buffer.concat([u32(8 + body.length), str4(type), body]);
}

function fullBox(type, version, flags, ...parts) {
  const hdr = Buffer.allocUnsafe(4);
  hdr[0] = version & 0xff;
  hdr[1] = (flags >>> 16) & 0xff;
  hdr[2] = (flags >>> 8) & 0xff;
  hdr[3] = flags & 0xff;
  return box(type, hdr, ...parts);
}

function unityMatrix() {
  return Buffer.concat([
    u32(0x00010000), u32(0), u32(0),
    u32(0), u32(0x00010000), u32(0),
    u32(0), u32(0), u32(0x40000000),
  ]);
}

/**
 * Mux H.264 AVCC-formatted video samples (no B-frames, monotonic PTS == DTS) into a fast-start MP4 Buffer.
 * @param {object} params
 * @param {number} params.width       Video width in pixels (even integer)
 * @param {number} params.height      Video height in pixels (even integer)
 * @param {number} params.fps         Nominal frame rate (e.g. 30)
 * @param {Uint8Array|Buffer} params.avcC  ISO 14496-15 AVCDecoderConfigurationRecord bytes
 * @param {Array<{data: Uint8Array|Buffer, isKey: boolean}>} params.chunks  Encoded AVCC chunks in display order
 * @returns {Buffer} Complete fast-start MP4 binary
 */
export function muxH264ToMp4({ width, height, fps, avcC, chunks }) {
  if (!width || !height || !fps) throw new Error("muxH264ToMp4: width, height, and fps are required");
  if (!avcC || avcC.length < 7) throw new Error("muxH264ToMp4: valid avcC decoder configuration is required");
  if (!Array.isArray(chunks) || chunks.length === 0) throw new Error("muxH264ToMp4: at least one chunk is required");

  const sampleBuffers = chunks.map(c => Buffer.isBuffer(c.data) ? c.data : Buffer.from(c.data));
  const avcCBuf = Buffer.isBuffer(avcC) ? avcC : Buffer.from(avcC);

  const timescale = Math.round(fps * 1000);
  const sampleDelta = 1000;
  const totalDuration = chunks.length * sampleDelta;

  const ftyp = box(
    "ftyp",
    str4("isom"),
    u32(0x00000200),
    str4("isom"), str4("iso2"), str4("avc1"), str4("mp41"),
  );

  // Build stbl sub-boxes (except stco/co64 which depends on final moov size)
  const avc1Body = Buffer.concat([
    Buffer.alloc(6),             // reserved
    u16(1),                      // data_reference_index
    Buffer.alloc(16),            // pre_defined + reserved
    u16(width), u16(height),
    u32(0x00480000),             // horizresolution 72 dpi
    u32(0x00480000),             // vertresolution 72 dpi
    u32(0),                      // reserved
    u16(1),                      // frame_count
    Buffer.alloc(32),            // compressorname
    u16(0x0018),                 // depth = 24
    u16(0xffff),                 // pre_defined = -1
    box("avcC", avcCBuf),
    // BT.709 color tags for accurate QuickTime / iPhone / browser color rendering
    box("colr", str4("nclx"), u16(1), u16(1), u16(1), Buffer.from([0x00])),
  ]);
  const stsd = fullBox("stsd", 0, 0, u32(1), box("avc1", avc1Body));

  // Constant frame duration: single stts entry
  const stts = fullBox("stts", 0, 0, u32(1), u32(chunks.length), u32(sampleDelta));

  // Sync sample table (1-based indices of IDR keyframes)
  const keyIndices = [];
  for (let i = 0; i < chunks.length; i++) {
    if (chunks[i].isKey || i === 0) keyIndices.push(i + 1);
  }
  const stssBody = Buffer.allocUnsafe(4 + keyIndices.length * 4);
  stssBody.writeUInt32BE(keyIndices.length, 0);
  for (let i = 0; i < keyIndices.length; i++) stssBody.writeUInt32BE(keyIndices[i], 4 + i * 4);
  const stss = fullBox("stss", 0, 0, stssBody);

  // Single contiguous chunk containing all samples
  const stsc = fullBox("stsc", 0, 0, u32(1), u32(1), u32(chunks.length), u32(1));

  // Sample sizes table
  const stszBody = Buffer.allocUnsafe(8 + sampleBuffers.length * 4);
  stszBody.writeUInt32BE(0, 0); // variable sample size
  stszBody.writeUInt32BE(sampleBuffers.length, 4);
  for (let i = 0; i < sampleBuffers.length; i++) {
    stszBody.writeUInt32BE(sampleBuffers[i].length, 8 + i * 4);
  }
  const stsz = fullBox("stsz", 0, 0, stszBody);

  const mvhd = fullBox(
    "mvhd", 0, 0,
    u32(0), u32(0),              // creation_time, modification_time
    u32(timescale),
    u32(totalDuration),
    u32(0x00010000),             // rate 1.0
    u16(0x0100),                 // volume 1.0
    Buffer.alloc(10),            // reserved
    unityMatrix(),
    Buffer.alloc(24),            // pre_defined
    u32(2),                      // next_track_ID
  );

  const tkhd = fullBox(
    "tkhd", 0, 0x000003,         // track_enabled | track_in_movie
    u32(0), u32(0),
    u32(1),                      // track_ID
    u32(0),
    u32(totalDuration),
    Buffer.alloc(8),             // reserved
    u16(0), u16(0), u16(0), u16(0),
    unityMatrix(),
    u32(width << 16),
    u32(height << 16),
  );

  const mdhd = fullBox(
    "mdhd", 0, 0,
    u32(0), u32(0),
    u32(timescale),
    u32(totalDuration),
    u16(0x55c4),                 // language = "und"
    u16(0),
  );

  const hdlr = fullBox(
    "hdlr", 0, 0,
    u32(0),
    str4("vide"),
    Buffer.alloc(12),
    Buffer.from("VideoHandler\0", "ascii"),
  );

  const vmhd = fullBox("vmhd", 0, 1, Buffer.alloc(8));
  const dref = fullBox("dref", 0, 0, u32(1), fullBox("url ", 0, 1));
  const dinf = box("dinf", dref);

  const buildMoov = (chunkOffset, use64) => {
    const offsetBox = use64
      ? fullBox("co64", 0, 0, u32(1), u64(chunkOffset))
      : fullBox("stco", 0, 0, u32(1), u32(chunkOffset));
    const stbl = box("stbl", stsd, stts, stss, stsc, stsz, offsetBox);
    const minf = box("minf", vmhd, dinf, stbl);
    const mdia = box("mdia", mdhd, hdlr, minf);
    const trak = box("trak", tkhd, mdia);
    return box("moov", mvhd, trak);
  };

  // Pass 1: measure moov length so mdat payload offset is exact (fast-start layout: ftyp -> moov -> mdat)
  let mdatDataSize = 0;
  for (const b of sampleBuffers) mdatDataSize += b.length;
  const dummyMoov = buildMoov(0, false);
  const firstOffset = ftyp.length + dummyMoov.length + 8;
  const use64 = firstOffset > 0xffffffff;
  const finalMoov = use64
    ? buildMoov(ftyp.length + buildMoov(0, true).length + 8, true)
    : buildMoov(firstOffset, false);

  const mdatHeader = Buffer.concat([u32(8 + mdatDataSize), str4("mdat")]);
  return Buffer.concat([ftyp, finalMoov, mdatHeader, ...sampleBuffers]);
}
