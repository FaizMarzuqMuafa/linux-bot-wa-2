/**

* Kaguya Multi Device — WhatsApp & Tele Bot
* 
* Library      : whiskeysockets baileys
* Type         : Plugins | ESM Modules
* Creator      : YannRzy Tech
* Owner        : ImYanXian
* Recode       : (Your Name)
* 
* Developer Channels:
* • https://whatsapp.com/channel/0029VaoMGuLA89MbfGh62V16
*
* Info Update Kaguya Channels:
* • https://whatsapp.com/channel/0029VabymHd4CrfnqPLPzk3n
* 
* License      : Proprietary (lihat LICENSE)
* Copyright © YannRzy Tech 2026
* All Rights Reserved.
*
* Dilarang menghapus credit, menjual ulang, atau menyebarkan
* script ini tanpa izin tertulis dari YannRzy Tech.

**/

import { rbRun, rbRegister } from '../../lib/core/plugin-engine.js'
import { rememberAudioSticker, lookupAudioSticker, lookupAudioStickerById } from '../../lib/utils/audio-sticker-registry.js';
import { config } from '../../lib/core/plugin-engine.js'
import * as baileys from '@whiskeysockets/baileys'
import { randomBytes } from 'node:crypto'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'

const {
  prepareWAMessageMedia,
  proto,
  downloadMediaMessage,
  downloadContentFromMessage,
} = baileys

const feature = async ({ rbG, rbLib }) => {
  const execFileAsync = promisify(execFile);
  const MAX_DURATION = 25;

  // ---------- MODE 2 TAHAP ----------
  // Tahap 1: reply audio/VN dengan .s2  -> audio disimpan sementara (per pengirim)
  // Tahap 2: kirim/reply foto / video / stiker biasa dengan .s2 -> digabung jadi stiker bersuara
  const PENDING_TTL = 10 * 60 * 1000;
  const pendingAudio = (globalThis.__kaguyaSticker2Pending ||= new Map());

  function getPendingAudio(m) {
    const rec = pendingAudio.get(m.sender);
    if (!rec) return null;
    if (Date.now() - rec.t > PENDING_TTL) {
      pendingAudio.delete(m.sender);
      return null;
    }
    return rec;
  }

  function setPendingAudio(m, rec) {
    const now = Date.now();
    for (const [k, v] of pendingAudio) {
      if (now - v.t > PENDING_TTL) pendingAudio.delete(k);
    }
    pendingAudio.set(m.sender, { ...rec, t: now });
  }

  function patchProtoInstance(p) {
    const M = p?.Message;
    if (!M || M.__audioStickerPatchedV3) return;

    if (M.StickerMessage) {
      const prevStickerEncode = M.StickerMessage.encode;
      M.StickerMessage.encode = function (message, writer) {
        const audio = message?.audioMessage;
        if (
          audio &&
          Object.prototype.hasOwnProperty.call(message, "audioMessage")
        ) {
          delete message.audioMessage;
        }
        const w = prevStickerEncode.call(this, message, writer);
        if (audio && M.AudioMessage) {
          message.audioMessage = audio;
          M.AudioMessage.encode(audio, w.uint32(210).fork()).ldelim();
        }
        return w;
      };

      if (typeof M.StickerMessage.fromObject === "function") {
        const prevStickerFromObj = M.StickerMessage.fromObject;
        M.StickerMessage.fromObject = function (object) {
          const msg = prevStickerFromObj.call(this, object);
          if (object?.audioMessage) {
            msg.audioMessage = M.AudioMessage?.fromObject
              ? M.AudioMessage.fromObject(object.audioMessage)
              : object.audioMessage;
          }
          return msg;
        };
      }
    }

    const prevMsgEncode = M.encode;
    M.encode = function (message, writer) {
      const asm = message?.audioStickerMessage;
      if (asm) {
        if (Object.prototype.hasOwnProperty.call(message, "stickerMessage")) {
          delete message.stickerMessage;
        }
        if (
          Object.prototype.hasOwnProperty.call(message, "audioStickerMessage")
        ) {
          delete message.audioStickerMessage;
        }
      }
      const w = prevMsgEncode.call(this, message, writer);
      if (asm && M.FutureProofMessage) {
        message.audioStickerMessage = asm;
        M.FutureProofMessage.encode(asm, w.uint32(1074).fork()).ldelim();
      }
      return w;
    };

    if (typeof M.fromObject === "function") {
      const prevMsgFromObj = M.fromObject;
      M.fromObject = function (object) {
        const msg = prevMsgFromObj.call(this, object);
        if (object?.audioStickerMessage) {
          const inner =
            object.audioStickerMessage.message || object.audioStickerMessage;
          if (
            inner?.stickerMessage &&
            object.audioStickerMessage.message?.stickerMessage?.audioMessage
          ) {
            inner.stickerMessage.audioMessage =
              object.audioStickerMessage.message.stickerMessage.audioMessage;
          }
          msg.audioStickerMessage = { message: inner };
          delete msg.stickerMessage;
          if (inner) {
            Object.setPrototypeOf(msg, inner);
          }
        }
        return msg;
      };
    }

    M.__audioStickerPatchedV3 = true;
  }

  async function ensurePatched() {
    patchProtoInstance(proto);
    if (baileys?.default?.proto) patchProtoInstance(baileys.default.proto);
    for (const pkg of ["baileys"]) {
      try {
        const mod = await import(pkg);
        if (mod?.proto) patchProtoInstance(mod.proto);
        if (mod?.default?.proto) patchProtoInstance(mod.default.proto);
      } catch {}
    }
  }

  function unwrapMessageContainer(raw) {
    let cur = raw;
    for (let i = 0; i < 6 && cur; i++) {
      const next =
        cur.ephemeralMessage?.message ||
        cur.viewOnceMessageV2?.message ||
        cur.viewOnceMessageV2Extension?.message ||
        cur.viewOnceMessage?.message ||
        cur.documentWithCaptionMessage?.message ||
        cur.editedMessage?.message;
      if (!next) break;
      cur = next;
    }
    return cur || {};
  }

  // ---------- dukungan reply STIKER (audio sticker / stiker animasi) ----------
  function detectStickerNode(q) {
    if (!q) return null;
    const container = unwrapMessageContainer(q.raw?.message || q.raw || q.message || q.fakeObj?.message || {});
    const mtype = String(q.mtype || q.type || "");
    const mime = String(q.mimetype || q.msg?.mimetype || "").toLowerCase();
    const stickerObj =
      container.stickerMessage ||
      container.audioStickerMessage?.message?.stickerMessage ||
      (/stickerMessage/i.test(mtype) || /webp/.test(mime)
        ? (q.msg && typeof q.msg === "object" ? q.msg : q)
        : null);
    if (!stickerObj && !/stickerMessage|audioStickerMessage/i.test(mtype)) return null;
    const audioObj =
      container.audioStickerMessage?.message?.stickerMessage?.audioMessage ||
      container.stickerMessage?.audioMessage ||
      stickerObj?.audioMessage ||
      null;
    return { node: q, stickerObj, audioObj };
  }

  async function downloadFromMediaObj(mediaObj, dlType) {
    if (!mediaObj || !(mediaObj.mediaKey || mediaObj.directPath || mediaObj.url)) return null;
    try {
      const stream = await downloadContentFromMessage(mediaObj, dlType);
      const chunks = [];
      for await (const chunk of stream) chunks.push(chunk);
      const buf = Buffer.concat(chunks);
      return buf.length ? buf : null;
    } catch {
      return null;
    }
  }

  async function downloadStickerBuffer(info) {
    const direct = await downloadFromMediaObj(info.stickerObj, "sticker");
    if (direct?.length) return direct;
    try {
      if (typeof info.node.download === "function") {
        const buf = await info.node.download();
        if (Buffer.isBuffer(buf) && buf.length) return buf;
      }
    } catch {}
    return null;
  }

  // Pastikan stiker kotak 1:1 (512x512). Kalau sudah kotak, dipakai apa adanya biar kualitas tidak turun.
  async function squareStickerWebp(buf) {
    const sharp = (await import("sharp")).default;
    try {
      const meta = await sharp(buf, { animated: true }).metadata();
      const w = meta.width || 0;
      const h = meta.pageHeight || meta.height || 0;
      if (w && w === h) return buf;
    } catch {}
    return sharp(buf, { animated: true })
      .rotate()
      .resize(512, 512, { fit: "cover" })
      .webp({ quality: 80 })
      .toBuffer();
  }

  async function trimOgg(inBuf, sec) {
    const tmpId = randomBytes(6).toString("hex");
    const a = path.join(os.tmpdir(), `s2_trim_in_${tmpId}.ogg`);
    const b = path.join(os.tmpdir(), `s2_trim_out_${tmpId}.ogg`);
    try {
      await fs.writeFile(a, inBuf);
      await execFileAsync("ffmpeg", [
        "-y", "-i", a, "-t", String(sec),
        "-c:a", "libopus", "-b:a", "48k", "-vbr", "on",
        "-ac", "1", "-ar", "48000", "-f", "ogg", b,
      ]);
      const out = await fs.readFile(b);
      return out.length > 200 ? out : inBuf;
    } catch {
      return inBuf;
    } finally {
      await fs.unlink(a).catch(() => {});
      await fs.unlink(b).catch(() => {});
    }
  }

  async function handleStickerInput(m, { sock, stickerInfo, usedPrefix, command }) {
    const { seconds: wantSec, rest: textRest } = parseDuration(m.text);
    if (wantSec && (wantSec < 1 || wantSec > MAX_DURATION)) {
      return m.reply(
        `❌ *ᴅᴜʀᴀsɪ ᴛɪᴅᴀᴋ ᴠᴀʟɪᴅ*\n\n` +
          `> Durasi harus *1-${MAX_DURATION} detik*\n` +
          `> Contoh: \`${usedPrefix}${command} 15s\``
      );
    }

    await m.react("🕕");
    try {
      const stickerBuf = await downloadStickerBuffer(stickerInfo);
      if (!stickerBuf) {
        await m.react("❌");
        return m.reply("❌ Gagal mengunduh stiker yang di-reply. Coba reply ulang stikernya.");
      }

      // audio: langsung dari stiker -> fallback registry (kunci id pesan / fileSha256)
      const audioObj =
        stickerInfo.audioObj ||
        lookupAudioStickerById(stickerInfo.node?.id) ||
        lookupAudioSticker(stickerInfo.stickerObj);
      let oggBuffer = audioObj ? await downloadFromMediaObj(audioObj, "audio") : null;
      if (!oggBuffer) {
        await m.react("❌");
        return m.reply(
          `❌ Stiker ini tidak punya suara yang bisa diambil.\n` +
            `> Reply *audio sticker* (stiker bersuara), atau reply *video* dengan \`${usedPrefix}${command}\`.`
        );
      }

      const origSec = Number(audioObj?.seconds || 0) || 5;
      const limitSec = Math.min(wantSec || MAX_DURATION, MAX_DURATION);
      if (limitSec < origSec) oggBuffer = await trimOgg(oggBuffer, limitSec);
      const finalSec = Math.max(1, Math.min(limitSec, Math.round(origSec)));

      const rawWebp = await squareStickerWebp(stickerBuf);
      const { packname, author } = parsePackAuthor(textRest, config);
      const stickerBuffer = await addStickerExif(rawWebp, packname, author);

      await ensurePatched();
      const [{ audioMessage }, prepared] = await Promise.all([
        prepareWAMessageMedia(
          { audio: oggBuffer, mimetype: "audio/ogg; codecs=opus", ptt: true },
          { upload: sock.waUploadToServer }
        ),
        prepareWAMessageMedia(
          { sticker: stickerBuffer, isAnimated: true },
          { upload: sock.waUploadToServer }
        ),
      ]);

      audioMessage.seconds = finalSec;
      audioMessage.ptt = true;
      audioMessage.mimetype = "audio/ogg; codecs=opus";
      if (!audioMessage.waveform || !audioMessage.waveform.length) {
        audioMessage.waveform = generateWaveform(oggBuffer);
      }

      prepared.stickerMessage.isAnimated = true;
      prepared.stickerMessage.audioMessage = audioMessage;
      rememberAudioSticker(prepared.stickerMessage, audioMessage);

      if (m.key?.id && m.message) {
        prepared.stickerMessage.contextInfo = {
          stanzaId: m.key.id,
          participant: m.key.participant || m.sender,
          quotedMessage: m.message,
        };
      }

      await sock.relayMessage(
        m.chat,
        {
          __proto__: prepared,
          audioStickerMessage: { message: prepared },
          messageContextInfo: { messageSecret: randomBytes(32) },
        },
        {}
      );
      await m.react("✅");
    } catch (err) {
      console.error("[sticker2:sticker]", err);
      await m.react("❌");
      return m.reply(
        `❌ Gagal memproses stiker bersuara.\n> _${String(err?.message || "Terjadi kesalahan.")}_`
      );
    }
  }

  function detectVideoNode(node) {
    if (!node) return null;

    const container = unwrapMessageContainer(
      node.message || node.fakeObj?.message || node.raw?.message || {}
    );
    const mtype =
      node.mtype ||
      node.type ||
      Object.keys(container).find((k) =>
        /videoMessage|documentMessage|imageMessage|stickerMessage|audioMessage/i.test(
          k
        )
      ) ||
      "";

    const directMsg =
      node.msg &&
      typeof node.msg === "object" &&
      (node.msg.mediaKey ||
        node.msg.url ||
        node.msg.directPath ||
        node.msg.mimetype)
        ? node.msg
        : null;

    const mediaObj =
      directMsg ||
      container[mtype] ||
      container.videoMessage ||
      container.documentMessage ||
      (node.mediaKey || node.url || node.directPath ? node : null);

    const mime = String(node.mimetype || mediaObj?.mimetype || "").toLowerCase();
    const isVideo =
      Boolean(node.isVideo) ||
      /videoMessage/i.test(mtype) ||
      /video\//i.test(mime);

    if (!isVideo) return null;

    const dlType = /documentMessage/i.test(mtype) ? "document" : "video";
    const seconds = Number(
      mediaObj?.seconds || node.seconds || node.msg?.seconds || 0
    );

    return { node, mediaObj, dlType, mime: mime || "video/mp4", seconds };
  }

  async function downloadVideoBuffer(videoInfo, client) {
    if (Buffer.isBuffer(videoInfo?.buffer) && videoInfo.buffer.length) return videoInfo.buffer;
    const { node, mediaObj, dlType } = videoInfo;

    if (mediaObj && dlType && (mediaObj.mediaKey || mediaObj.directPath || mediaObj.url)) {
      try {
        const stream = await downloadContentFromMessage(mediaObj, dlType);
        const chunks = [];
        for await (const chunk of stream) chunks.push(chunk);
        const buf = Buffer.concat(chunks);
        if (buf.length) return buf;
      } catch {}
    }

    if (node.fakeObj?.message || node.raw?.message || node.message) {
      try {
        const msgObj = node.fakeObj?.message
          ? node.fakeObj
          : node.raw?.message
            ? node.raw
            : node;
        const buf = await downloadMediaMessage(
          msgObj,
          "buffer",
          {},
          {
            logger: { info: () => {}, error: () => {}, warn: () => {} },
            reuploadRequest: client?.updateMediaMessage,
          }
        );
        if (buf?.length) return buf;
      } catch {}
    }

    if (typeof node.download === "function") {
      try {
        const buf = await node.download();
        if (buf?.length) return buf;
      } catch {}
    }

    return null;
  }

  function buildExifPayload(packname, author) {
    const json = {
      "sticker-pack-id": "com.kaguya.md.sticker2",
      "sticker-pack-name": String(packname ?? ""),
      "sticker-pack-publisher": String(author ?? ""),
      emojis: ["🔊"],
    };
    const exifAttr = Buffer.from([
      0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00,
      0x01, 0x00, 0x41, 0x57, 0x07, 0x00, 0x00, 0x00,
      0x00, 0x00, 0x16, 0x00, 0x00, 0x00,
    ]);
    const jsonBuff = Buffer.from(JSON.stringify(json), "utf-8");
    const exif = Buffer.concat([exifAttr, jsonBuff]);
    exif.writeUIntLE(jsonBuff.length, 14, 4);
    return exif;
  }

  function injectExifRiffFallback(webpBuffer, exifData) {
    if (
      !Buffer.isBuffer(webpBuffer) ||
      webpBuffer.length < 16 ||
      webpBuffer.toString("ascii", 0, 4) !== "RIFF" ||
      webpBuffer.toString("ascii", 8, 12) !== "WEBP"
    ) {
      return webpBuffer;
    }

    const chunks = [];
    let offset = 12;
    let hasVp8x = false;
    let isAnim = false;

    while (offset + 8 <= webpBuffer.length) {
      const id = webpBuffer.toString("ascii", offset, offset + 4);
      const size = webpBuffer.readUInt32LE(offset + 4);
      const padded = size + (size % 2);
      const end = Math.min(webpBuffer.length, offset + 8 + padded);
      const rawChunk = Buffer.from(webpBuffer.subarray(offset, end));

      if (id === "VP8X") hasVp8x = true;
      if (id === "ANIM" || id === "ANMF") isAnim = true;
      if (id !== "EXIF") chunks.push({ id, rawChunk });

      offset = end;
    }

    if (!hasVp8x) {
      const vp8x = Buffer.alloc(18);
      vp8x.write("VP8X", 0, 4, "ascii");
      vp8x.writeUInt32LE(10, 4);
      vp8x[8] = 0x18;
      vp8x.writeUIntLE(511, 12, 3);
      vp8x.writeUIntLE(511, 15, 3);
      chunks.unshift({ id: "VP8X", rawChunk: vp8x });
    } else {
      const vp8xEntry = chunks.find((c) => c.id === "VP8X");
      if (vp8xEntry && vp8xEntry.rawChunk.length >= 18) {
        vp8xEntry.rawChunk[8] |= 0x08;
        if (isAnim) vp8xEntry.rawChunk[8] |= 0x02;
      }
    }

    const padByte =
      exifData.length % 2 === 1 ? Buffer.from([0x00]) : Buffer.alloc(0);
    const exifHeader = Buffer.alloc(8);
    exifHeader.write("EXIF", 0, 4, "ascii");
    exifHeader.writeUInt32LE(exifData.length, 4);
    chunks.push({
      id: "EXIF",
      rawChunk: Buffer.concat([exifHeader, exifData, padByte]),
    });

    const body = Buffer.concat(chunks.map((c) => c.rawChunk));
    const header = Buffer.alloc(12);
    header.write("RIFF", 0, 4, "ascii");
    header.writeUInt32LE(body.length + 4, 4);
    header.write("WEBP", 8, 4, "ascii");

    return Buffer.concat([header, body]);
  }

  async function addStickerExif(webpBuffer, packname, author) {
    const exifData = buildExifPayload(packname, author);
    try {
      const webpMod = await import("node-webpmux");
      const WebpImage = webpMod.default?.Image || webpMod.Image || webpMod.default;
      if (WebpImage) {
        const img = new WebpImage();
        await img.load(webpBuffer);
        img.exif = exifData;
        return await img.save(null);
      }
    } catch {}
    return injectExifRiffFallback(webpBuffer, exifData);
  }

  async function probeVideoMeta(inPath, fallbackSeconds = 0) {
    let duration = fallbackSeconds || 0;
    let hasAudio = true;

    try {
      const { stdout } = await execFileAsync("ffprobe", [
        "-v", "error",
        "-show_entries", "format=duration:stream=codec_type",
        "-of", "json",
        inPath,
      ]);
      const parsed = JSON.parse(stdout || "{}");
      const durVal = parseFloat(parsed?.format?.duration);
      if (Number.isFinite(durVal) && durVal > 0) {
        duration = durVal;
      }
      if (Array.isArray(parsed?.streams)) {
        hasAudio = parsed.streams.some((s) => s.codec_type === "audio");
      }
    } catch {}

    return { duration, hasAudio };
  }

  function parseFfmpegDuration(stderrText) {
    const matches = [
      ...String(stderrText || "").matchAll(/time=(\d+):(\d+):(\d+(?:\.\d+)?)/g),
    ];
    if (!matches.length) return 0;
    const last = matches[matches.length - 1];
    const sec = Number(last[1]) * 3600 + Number(last[2]) * 60 + Number(last[3]);
    return Number.isFinite(sec) ? sec : 0;
  }

  function generateWaveform(seedBuf, length = 64) {
    const wf = Buffer.alloc(length);
    for (let i = 0; i < length; i++) {
      const b =
        seedBuf && seedBuf.length ? seedBuf[(i * 19 + 7) % seedBuf.length] : i * 11;
      wf[i] = 18 + (b % 76);
    }
    return wf;
  }

  async function convertVideoToSquareWebp(inPath, outPath, maxSec = MAX_DURATION) {
    const encodeAttempt = async (fps, qv) => {
      await execFileAsync("ffmpeg", [
        "-y",
        "-i", inPath,
        "-t", String(maxSec),
        "-vf", `fps=${fps},scale=512:512:force_original_aspect_ratio=increase,crop=512:512,setsar=1`,
        "-c:v", "libwebp",
        "-lossless", "0",
        "-compression_level", "6",
        "-q:v", String(qv),
        "-loop", "0",
        "-preset", "picture",
        "-an",
        "-vsync", "0",
        outPath,
      ]);
      return await fs.readFile(outPath);
    };

    const profiles = [
      [12, 55],
      [10, 44],
      [8, 34],
      [6, 24],
      [5, 16],
    ];

    let webp = null;
    for (const [fps, qv] of profiles) {
      webp = await encodeAttempt(fps, qv);
      if (webp.length <= 880 * 1024) break;
    }
    return webp;
  }

  async function extractOggOpusFromVideo(inPath, outPath, maxSec = MAX_DURATION) {
    const { stderr } = await execFileAsync("ffmpeg", [
      "-y",
      "-i", inPath,
      "-vn",
      "-map", "0:a:0",
      "-t", String(maxSec),
      "-af", "aresample=48000:async=1:first_pts=0",
      "-c:a", "libopus",
      "-b:a", "48k",
      "-vbr", "on",
      "-compression_level", "10",
      "-ac", "1",
      "-ar", "48000",
      "-application", "audio",
      "-avoid_negative_ts", "make_zero",
      "-f", "ogg",
      outPath,
    ]);

    const oggBuffer = await fs.readFile(outPath);
    if (!oggBuffer || oggBuffer.length < 200) {
      throw new Error("Video tidak memiliki suara yang valid.");
    }

    const realSeconds = parseFfmpegDuration(stderr);
    return { oggBuffer, realSeconds };
  }

  // Ambil durasi dari teks, contoh: "15s", "15 s", "15 detik", "15d", "15sec", "15second".
  // Sisa teks dipakai sebagai PackName|Author.
  function parseDuration(text) {
    const raw = String(text || "").trim();
    const m = raw.match(/^(\d+(?:[.,]\d+)?)\s*(?:s|d|sec|secs|second|seconds|detik)\b\s*/i);
    if (!m) return { seconds: 0, rest: raw };
    const seconds = Math.round(parseFloat(m[1].replace(",", ".")));
    return { seconds, rest: raw.slice(m[0].length).trim() };
  }

  function parsePackAuthor(text, botConfig) {
    const defaultPack =
      botConfig?.sticker?.packname ||
      config?.sticker?.packname ||
      botConfig?.bot?.name ||
      "Kaguya MD";
    const defaultAuthor =
      botConfig?.sticker?.author ||
      config?.sticker?.author ||
      botConfig?.owner?.name ||
      "ImYanXian";

    const raw = String(text || "").trim();
    if (!raw) return { packname: defaultPack, author: defaultAuthor };

    if (raw.includes("|")) {
      const [p, a] = raw.split("|");
      return {
        packname: (p || "").trim() || defaultPack,
        author: (a || "").trim() || defaultAuthor,
      };
    }

    return { packname: raw, author: defaultAuthor };
  }

  function mediaNodeBase(node) {
    const container = unwrapMessageContainer(
      node.message || node.fakeObj?.message || node.raw?.message || node.raw || {}
    );
    const directMsg =
      node.msg &&
      typeof node.msg === "object" &&
      (node.msg.mediaKey || node.msg.url || node.msg.directPath || node.msg.mimetype)
        ? node.msg
        : null;
    return { container, directMsg };
  }

  // deteksi audio / VN (bukan audio sticker)
  function detectAudioNode(node) {
    if (!node) return null;
    const { container, directMsg } = mediaNodeBase(node);
    if (container.stickerMessage || container.audioStickerMessage) return null;

    const mtype = String(
      node.mtype ||
        node.type ||
        Object.keys(container).find((k) => /audioMessage|documentMessage/i.test(k)) ||
        ""
    );
    const mediaObj =
      directMsg ||
      container.audioMessage ||
      container.documentMessage ||
      (node.mediaKey || node.url || node.directPath ? node : null);

    const mime = String(node.mimetype || mediaObj?.mimetype || "").toLowerCase();
    const isAudio =
      Boolean(node.isAudio) || /audioMessage/i.test(mtype) || /^audio\//.test(mime);
    if (!isAudio) return null;

    const dlType = /documentMessage/i.test(mtype) ? "document" : "audio";
    const seconds = Number(mediaObj?.seconds || node.seconds || node.msg?.seconds || 0);
    return { node, mediaObj, dlType, mime: mime || "audio/ogg", seconds };
  }

  // deteksi foto (imageMessage / dokumen gambar)
  function detectImageNode(node) {
    if (!node) return null;
    const { container, directMsg } = mediaNodeBase(node);
    if (container.stickerMessage || container.audioStickerMessage) return null;

    const mtype = String(
      node.mtype ||
        node.type ||
        Object.keys(container).find((k) => /imageMessage|documentMessage/i.test(k)) ||
        ""
    );
    const mediaObj =
      directMsg ||
      container.imageMessage ||
      container.documentMessage ||
      (node.mediaKey || node.url || node.directPath ? node : null);

    const mime = String(node.mimetype || mediaObj?.mimetype || "").toLowerCase();
    const isImage =
      Boolean(node.isImage) || /imageMessage/i.test(mtype) || /^image\//.test(mime);
    if (!isImage) return null;

    const dlType = /documentMessage/i.test(mtype) ? "document" : "image";
    return { node, mediaObj, dlType, mime: mime || "image/jpeg" };
  }

  function stickerHasAudio(info) {
    return Boolean(
      info?.audioObj ||
        lookupAudioStickerById(info?.node?.id) ||
        lookupAudioSticker(info?.stickerObj)
    );
  }

  // Foto / stiker statis -> webp animasi 1:1. Dibuat 2 frame yang nyaris sama (beda di pojok kecil)
  // supaya benar-benar terbaca sebagai stiker animasi oleh WhatsApp (syarat stiker bersuara).
  async function stillToAnimatedWebp(inputBuf, outPath, tmpId) {
    const sharp = (await import("sharp")).default;
    const SIZE = 512;
    const { data, info } = await sharp(inputBuf)
      .rotate()
      .resize(SIZE, SIZE, { fit: "cover" })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const frameA = await sharp(data, {
      raw: { width: info.width, height: info.height, channels: 4 },
    })
      .png()
      .toBuffer();

    const alt = Buffer.from(data);
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const i = (y * info.width + x) * 4;
        alt[i] = alt[i] > 128 ? alt[i] - 24 : alt[i] + 24;
      }
    }
    const frameB = await sharp(alt, {
      raw: { width: info.width, height: info.height, channels: 4 },
    })
      .png()
      .toBuffer();

    const f1 = path.join(os.tmpdir(), `s2_still_${tmpId}_1.png`);
    const f2 = path.join(os.tmpdir(), `s2_still_${tmpId}_2.png`);
    try {
      await fs.writeFile(f1, frameA);
      await fs.writeFile(f2, frameB);
      // 2 frame x 0.5 detik, diulang terus (audio-nya yang menentukan durasi putar)
      const list = path.join(os.tmpdir(), `s2_still_${tmpId}.txt`);
      await fs.writeFile(
        list,
        [`file '${f1}'`, "duration 0.5", `file '${f2}'`, "duration 0.5", `file '${f2}'`].join("\n")
      );
      try {
        await execFileAsync("ffmpeg", [
          "-y",
          "-f", "concat", "-safe", "0",
          "-i", list,
          "-vf", "fps=2,scale=512:512,setsar=1",
          "-c:v", "libwebp",
          "-lossless", "0",
          "-q:v", "70",
          "-compression_level", "6",
          "-loop", "0",
          "-preset", "picture",
          "-an",
          "-vsync", "0",
          outPath,
        ]);
      } finally {
        await fs.unlink(list).catch(() => {});
      }
      return await fs.readFile(outPath);
    } finally {
      await fs.unlink(f1).catch(() => {});
      await fs.unlink(f2).catch(() => {});
    }
  }

  // stiker biasa: kalau sudah animasi -> pertahankan, kalau statis -> jadikan animasi
  async function plainStickerToWebp(buf, outPath, tmpId) {
    const sharp = (await import("sharp")).default;
    let pages = 1;
    try {
      const meta = await sharp(buf, { animated: true }).metadata();
      pages = meta.pages || 1;
    } catch {}
    if (pages > 1) return squareStickerWebp(buf);
    return stillToAnimatedWebp(buf, outPath, tmpId);
  }

  // kirim stiker bersuara (dipakai mode 2 tahap)
  async function sendAudioSticker(m, sock, { rawWebp, oggBuffer, seconds, packname, author }) {
    const stickerBuffer = await addStickerExif(rawWebp, packname, author);

    await ensurePatched();
    const [{ audioMessage }, prepared] = await Promise.all([
      prepareWAMessageMedia(
        { audio: oggBuffer, mimetype: "audio/ogg; codecs=opus", ptt: true },
        { upload: sock.waUploadToServer }
      ),
      prepareWAMessageMedia(
        { sticker: stickerBuffer, isAnimated: true },
        { upload: sock.waUploadToServer }
      ),
    ]);

    audioMessage.seconds = seconds;
    audioMessage.ptt = true;
    audioMessage.mimetype = "audio/ogg; codecs=opus";
    if (!audioMessage.waveform || !audioMessage.waveform.length) {
      audioMessage.waveform = generateWaveform(oggBuffer);
    }

    prepared.stickerMessage.isAnimated = true;
    prepared.stickerMessage.audioMessage = audioMessage;
    rememberAudioSticker(prepared.stickerMessage, audioMessage);

    if (m.key?.id && m.message) {
      prepared.stickerMessage.contextInfo = {
        stanzaId: m.key.id,
        participant: m.key.participant || m.sender,
        quotedMessage: m.message,
      };
    }

    await sock.relayMessage(
      m.chat,
      {
        __proto__: prepared,
        audioStickerMessage: { message: prepared },
        messageContextInfo: { messageSecret: randomBytes(32) },
      },
      {}
    );
  }

  // ---------- TAHAP 1: simpan audio ----------
  async function handleAudioStage(m, { sock, audioInfo, usedPrefix, command }) {
    const { seconds: wantSec } = parseDuration(m.text);
    if (wantSec && (wantSec < 1 || wantSec > MAX_DURATION)) {
      return m.reply(
        `❌ *ᴅᴜʀᴀsɪ ᴛɪᴅᴀᴋ ᴠᴀʟɪᴅ*\n\n` +
          `> Durasi harus *1-${MAX_DURATION} detik*\n` +
          `> Contoh: \`${usedPrefix}${command} 15s\``
      );
    }
    if (!wantSec && audioInfo.seconds && audioInfo.seconds > MAX_DURATION + 0.5) {
      return m.reply(
        `❌ *ᴀᴜᴅɪᴏ ᴛᴇʀʟᴀʟᴜ ᴘᴀɴᴊᴀɴɢ*\n\n` +
          `> Durasi audio: *${Math.round(audioInfo.seconds)} detik*\n` +
          `> Maksimal: *${MAX_DURATION} detik*\n` +
          `> Atau potong otomatis: \`${usedPrefix}${command} 15s\``
      );
    }

    await m.react("🕕");

    const tmpId = randomBytes(6).toString("hex");
    const inPath = path.join(os.tmpdir(), `s2_ain_${tmpId}.bin`);
    const oggPath = path.join(os.tmpdir(), `s2_aout_${tmpId}.ogg`);

    try {
      const buffer = await downloadVideoBuffer(audioInfo, sock);
      if (!buffer || !buffer.length) {
        await m.react("❌");
        return m.reply("❌ Gagal mengunduh audio. Coba reply ulang audionya.");
      }
      await fs.writeFile(inPath, buffer);

      const { duration } = await probeVideoMeta(inPath, audioInfo.seconds);
      if (!wantSec && duration > MAX_DURATION + 0.5) {
        await m.react("❌");
        return m.reply(
          `❌ *ᴀᴜᴅɪᴏ ᴛᴇʀʟᴀʟᴜ ᴘᴀɴᴊᴀɴɢ*\n\n` +
            `> Durasi audio: *${duration.toFixed(1)} detik*\n` +
            `> Maksimal: *${MAX_DURATION} detik*\n` +
            `> Atau potong otomatis: \`${usedPrefix}${command} 15s\``
        );
      }

      const limitSec = Math.min(wantSec || MAX_DURATION, MAX_DURATION);
      const { oggBuffer, realSeconds } = await extractOggOpusFromVideo(inPath, oggPath, limitSec);
      const chosen = realSeconds > 0 ? realSeconds : duration > 0 ? duration : 5;
      const seconds = Math.max(1, Math.min(limitSec, Math.round(chosen)));

      setPendingAudio(m, { oggBuffer, seconds });
      await m.react("✅");
      return m.reply(
        `🔊 *ᴀᴜᴅɪᴏ ᴛᴇʀsɪᴍᴘᴀɴ* (${seconds} detik)\n\n` +
          `*ᴛᴀʜᴀᴘ 2:*\n` +
          `> Kirim atau reply *foto / video / stiker biasa* dengan \`${usedPrefix}${command}\`\n` +
          `> Custom watermark: \`${usedPrefix}${command} PackName|Author\`\n` +
          `> Batalkan: \`${usedPrefix}${command} batal\`\n\n` +
          `_Audio disimpan ${Math.round(PENDING_TTL / 60000)} menit._`
      );
    } catch (err) {
      console.error("[sticker2:audio]", err);
      await m.react("❌");
      const msg = String(err?.message || "");
      if (/stream specifier|does not contain any stream|matches no streams|tidak memiliki suara/i.test(msg)) {
        return m.reply("❌ File ini tidak memiliki jalur audio yang bisa dipakai.");
      }
      return m.reply(`❌ Gagal memproses audio.\n> _${msg || "Terjadi kesalahan."}_`);
    } finally {
      await fs.unlink(inPath).catch(() => {});
      await fs.unlink(oggPath).catch(() => {});
    }
  }

  // ---------- TAHAP 2: pasangkan audio tersimpan ke foto / video / stiker biasa ----------
  async function handleVisualStage(m, { sock, pending, kind, info, usedPrefix, command, fromLink = false }) {
    const { rest } = parseDuration(m.text);
    const { packname, author } = parsePackAuthor(rest, config);

    await m.react("🕕");

    const tmpId = randomBytes(6).toString("hex");
    const inPath = path.join(os.tmpdir(), `s2_vin_${tmpId}.mp4`);
    const webpPath = path.join(os.tmpdir(), `s2_vout_${tmpId}.webp`);

    try {
      let rawWebp;

      if (kind === "sticker") {
        const buf = await downloadStickerBuffer(info);
        if (!buf) {
          await m.react("❌");
          return m.reply("❌ Gagal mengunduh stiker. Coba reply ulang stikernya.");
        }
        rawWebp = await plainStickerToWebp(buf, webpPath, tmpId);
      } else {
        const buf = await downloadVideoBuffer(info, sock);
        if (!buf || !buf.length) {
          await m.react("❌");
          return m.reply(`❌ Gagal mengunduh ${kind === "image" ? "foto" : "video"}. Coba kirim atau reply ulang.`);
        }
        if (kind === "image") {
          rawWebp = await stillToAnimatedWebp(buf, webpPath, tmpId);
        } else {
          await fs.writeFile(inPath, buf);
          // video dipotong sesuai panjang audio; video bawaan boleh tanpa suara
          rawWebp = await convertVideoToSquareWebp(inPath, webpPath, pending.seconds);
        }
      }

      await sendAudioSticker(m, sock, {
        rawWebp,
        oggBuffer: pending.oggBuffer,
        seconds: pending.seconds,
        packname,
        author,
      });

      pendingAudio.delete(m.sender);
      await m.react("✅");
    } catch (err) {
      console.error("[sticker2:stage2]", err);
      await m.react("❌");
      return m.reply(
        `❌ Gagal membuat stiker bersuara.\n> _${String(err?.message || "Terjadi kesalahan saat memproses.")}_\n` +
          (fromLink
            ? `> Coba kirim ulang \`${usedPrefix}${command} <link tiktok>\`.`
            : `> Audio tahap 1 masih tersimpan, coba kirim ulang \`${usedPrefix}${command}\`.`)
      );
    } finally {
      await fs.unlink(inPath).catch(() => {});
      await fs.unlink(webpPath).catch(() => {});
    }
  }


  // ---------- LINK TIKTOK ----------
  // .s2 <link>                    -> video + audio dari TikTok dijadikan stiker bersuara
  // .s2 <link> + foto/video       -> ambil audio (mp3) TikTok, dipasang ke foto/video yang dikirim
  const TT_URL_RE = /https?:\/\/(?:[\w-]+\.)?tiktok\.com\/[^\s]+/i;
  const TT_UA =
    "Mozilla/5.0 (Linux; Android 12; Pixel 6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36";

  function findTikTokUrl(text) {
    const mt = String(text || "").match(TT_URL_RE);
    return mt ? mt[0].replace(/[)\].,!?]+$/, "") : null;
  }

  // ganti m.text tanpa bergantung pada m.text bisa ditulis atau tidak
  function withText(m, text) {
    try {
      m.text = text;
      if (m.text === text) return m;
    } catch {}
    const mm = Object.create(m);
    Object.defineProperty(mm, "text", { value: text, configurable: true, writable: true });
    return mm;
  }

  async function fetchTikTokRaw(url) {
    const axios = (await import("axios")).default;
    const abs = (u) => (!u ? "" : /^https?:\/\//i.test(u) ? u : `https://www.tikwm.com${u}`);
    let lastErr = "";
    for (const endpoint of ["https://tikwm.com/api/", "https://www.tikwm.com/api/"]) {
      try {
        const { data } = await axios.get(endpoint, {
          params: { url, hd: 1 },
          timeout: 25000,
          headers: { "User-Agent": TT_UA },
        });
        if (data?.code === 0 && data.data) {
          const d = data.data;
          return {
            title: d.title || "",
            duration: Number(d.duration) || 0,
            video: abs(d.play || d.hdplay),
            music: abs(d.music || d.music_info?.play),
            hasImages: Array.isArray(d.images) && d.images.length > 0,
          };
        }
        lastErr = data?.msg || "respon tidak valid";
      } catch (e) {
        lastErr = e?.message || String(e);
      }
    }
    throw new Error(`Gagal mengambil data TikTok (${lastErr}). Pastikan link valid dan tidak private.`);
  }

  // tikwm gratis dibatasi ~1 request/detik: request diantre, diulang kalau kena limit,
  // dan link yang sama dalam 2 menit dipakai ulang (jadi 2 pesan sekaligus tidak saling bentrok)
  const ttCache = (globalThis.__kaguyaTtCache ||= new Map());
  const ttState = (globalThis.__kaguyaTtState ||= { queue: Promise.resolve(), last: 0 });
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function fetchTikTok(url) {
    const hit = ttCache.get(url);
    if (hit && Date.now() - hit.t < 2 * 60 * 1000) return hit.p;

    const p = (async () => {
      let lastErr;
      for (let attempt = 0; attempt < 4; attempt++) {
        const run = ttState.queue.then(async () => {
          const wait = Math.max(0, ttState.last + 1300 - Date.now());
          if (wait) await sleep(wait);
          try {
            return await fetchTikTokRaw(url);
          } finally {
            ttState.last = Date.now();
          }
        });
        ttState.queue = run.catch(() => {});
        try {
          return await run;
        } catch (e) {
          lastErr = e;
          if (!/limit|wait|second|too many|frequen/i.test(String(e?.message || ""))) break;
          await sleep(1500);
        }
      }
      throw lastErr;
    })();

    ttCache.set(url, { t: Date.now(), p });
    p.catch(() => ttCache.delete(url));
    return p;
  }

  async function fetchRemoteBuffer(url) {
    const axios = (await import("axios")).default;
    const res = await axios.get(url, {
      responseType: "arraybuffer",
      timeout: 60000,
      maxContentLength: 80 * 1024 * 1024,
      headers: { "User-Agent": TT_UA, Referer: "https://www.tiktok.com/" },
    });
    const buf = Buffer.from(res.data);
    if (!buf.length) throw new Error("File dari TikTok kosong.");
    return buf;
  }

  // audio dari link TikTok -> ogg opus -> pasang ke foto/video yang user kirim
  async function handleTikTokAudioStage(m, { sock, ttUrl, kind, info, usedPrefix, command }) {
    const { seconds: wantSec } = parseDuration(m.text);
    if (wantSec && (wantSec < 1 || wantSec > MAX_DURATION)) {
      return m.reply(
        `❌ *ᴅᴜʀᴀsɪ ᴛɪᴅᴀᴋ ᴠᴀʟɪᴅ*\n\n` +
          `> Durasi harus *1-${MAX_DURATION} detik*\n` +
          `> Contoh: \`${usedPrefix}${command} ${ttUrl} 15s\``
      );
    }

    await m.react("🕕");

    const tmpId = randomBytes(6).toString("hex");
    const inPath = path.join(os.tmpdir(), `s2_tt_in_${tmpId}.bin`);
    const oggPath = path.join(os.tmpdir(), `s2_tt_aud_${tmpId}.ogg`);

    try {
      const tt = await fetchTikTok(ttUrl);
      const srcUrl = tt.music || tt.video;
      if (!srcUrl) throw new Error("Audio TikTok tidak ditemukan.");

      await fs.writeFile(inPath, await fetchRemoteBuffer(srcUrl));

      // audio lebih panjang dari batas -> otomatis dipotong, tidak ditolak
      const limitSec = Math.min(wantSec || MAX_DURATION, MAX_DURATION);
      const { oggBuffer, realSeconds } = await extractOggOpusFromVideo(inPath, oggPath, limitSec);
      const chosen = realSeconds > 0 ? realSeconds : tt.duration > 0 ? tt.duration : 5;
      const seconds = Math.max(1, Math.min(limitSec, Math.round(chosen)));

      return await handleVisualStage(m, {
        sock,
        pending: { oggBuffer, seconds },
        kind,
        info,
        usedPrefix,
        command,
        fromLink: true,
      });
    } catch (err) {
      console.error("[sticker2:tiktok-audio]", err);
      await m.react("❌");
      return m.reply(`❌ Gagal mengambil audio dari link TikTok.\n> _${String(err?.message || "Terjadi kesalahan.")}_`);
    } finally {
      await fs.unlink(inPath).catch(() => {});
      await fs.unlink(oggPath).catch(() => {});
    }
  }

  async function handler(m, { conn, usedPrefix, command }) {
    const sock = conn
    const botConfig = config

    let videoInfo = detectVideoNode(m.quoted) || detectVideoNode(m);

    // batalkan audio tahap 1
    if (/^(batal|cancel|reset|hapus)$/i.test(String(m.text || "").trim())) {
      const had = pendingAudio.delete(m.sender);
      return m.reply(had ? "✅ Audio tahap 1 dibatalkan." : "ℹ️ Tidak ada audio yang sedang tersimpan.");
    }

    // ---------- LINK TIKTOK ----------
    let fromTikTok = false;
    {
      const quotedHasMedia = Boolean(
        m.quoted &&
          (detectVideoNode(m.quoted) ||
            detectImageNode(m.quoted) ||
            detectAudioNode(m.quoted) ||
            detectStickerNode(m.quoted))
      );
      const ttUrl =
        findTikTokUrl(m.text) ||
        (!quotedHasMedia ? findTikTokUrl(m.quoted?.text || m.quoted?.body || m.quoted?.caption) : null);

      if (ttUrl) {
        // buang link dari teks supaya durasi / PackName|Author tetap terbaca benar
        m = withText(m, String(m.text || "").replace(ttUrl, "").replace(/\s+/g, " ").trim());

        const imageInfo = detectImageNode(m.quoted) || detectImageNode(m);
        const plainSticker = detectStickerNode(m.quoted);
        const hasPlainSticker = plainSticker && !stickerHasAudio(plainSticker);

        // user kirim foto / video / stiker + link -> ambil audio mp3 dari TikTok
        if (videoInfo) {
          return handleTikTokAudioStage(m, { sock, ttUrl, kind: "video", info: videoInfo, usedPrefix, command });
        }
        if (imageInfo) {
          return handleTikTokAudioStage(m, { sock, ttUrl, kind: "image", info: imageInfo, usedPrefix, command });
        }
        if (hasPlainSticker) {
          return handleTikTokAudioStage(m, { sock, ttUrl, kind: "sticker", info: plainSticker, usedPrefix, command });
        }

        // tanpa foto / video -> ambil video + audio dari TikTok
        await m.react("🕕");
        try {
          const tt = await fetchTikTok(ttUrl);
          if (!tt.video) {
            await m.react("❌");
            return m.reply(
              tt.hasImages
                ? `❌ Link ini slide foto, bukan video.\n> Kirim atau reply *foto / video* bersamaan dengan link untuk ambil audionya: \`${usedPrefix}${command} <link>\``
                : "❌ Video TikTok tidak ditemukan."
            );
          }
          videoInfo = {
            buffer: await fetchRemoteBuffer(tt.video),
            seconds: tt.duration,
            autoTrim: true,
            node: {},
            mediaObj: null,
            dlType: "video",
          };
          fromTikTok = true;
        } catch (err) {
          console.error("[sticker2:tiktok]", err);
          await m.react("❌");
          return m.reply(`❌ Gagal mengambil video dari link TikTok.\n> _${String(err?.message || "Terjadi kesalahan.")}_`);
        }
      }
    }

    // TAHAP 1: reply audio / VN -> simpan dulu
    const audioInfo = !fromTikTok ? detectAudioNode(m.quoted) || detectAudioNode(m) : null;
    if (audioInfo) {
      return handleAudioStage(m, { sock, audioInfo, usedPrefix, command });
    }

    // TAHAP 2: audio sudah tersimpan -> pasangkan ke foto / video / stiker biasa
    const pending = !fromTikTok ? getPendingAudio(m) : null;
    if (pending) {
      if (videoInfo) {
        return handleVisualStage(m, { sock, pending, kind: "video", info: videoInfo, usedPrefix, command });
      }
      const imageInfo = detectImageNode(m.quoted) || detectImageNode(m);
      if (imageInfo) {
        return handleVisualStage(m, { sock, pending, kind: "image", info: imageInfo, usedPrefix, command });
      }
      const plainSticker = detectStickerNode(m.quoted);
      if (plainSticker && !stickerHasAudio(plainSticker)) {
        return handleVisualStage(m, { sock, pending, kind: "sticker", info: plainSticker, usedPrefix, command });
      }
    }

    // reply stiker (audio sticker) -> langsung dibuat ulang jadi stiker bersuara 1:1
    if (!videoInfo) {
      const stickerInfo = detectStickerNode(m.quoted);
      if (stickerInfo) {
        return handleStickerInput(m, { sock, stickerInfo, usedPrefix, command });
      }
    }

    if (!videoInfo) {
      if (pending) {
        return m.reply(
          `🔊 *ᴀᴜᴅɪᴏ sᴜᴅᴀʜ ᴛᴇʀsɪᴍᴘᴀɴ* (${pending.seconds} detik)\n\n` +
            `> Sekarang kirim atau reply *foto / video / stiker biasa* dengan \`${usedPrefix}${command}\`\n` +
            `> Batalkan: \`${usedPrefix}${command} batal\``
        );
      }
      return m.reply(
        `🎬 *STICKER VIDEO AUDIO*\n\nMembuat sticker dari video atau audio (otomatis crop 1:1 + audio).\n\n*COMMAND:*\n- \`${usedPrefix}s2\` — Sticker video/audio.\n- \`${usedPrefix}sticker2\` — Alternatif s2 (alias: stiker2).\n- \`${usedPrefix}sa\` — Alias sticker audio (alias: saudio, audiosticker, stickeraudio).\n\n*PENGGUNAAN:*\nReply/kirim video (maks ${MAX_DURATION} detik) atau reply audio sticker dengan \`${usedPrefix}s2\`\n\n*OPSI:*\n- \`${usedPrefix}s2 15s\` — Ambil 15 detik pertama (1-${MAX_DURATION}).\n- \`${usedPrefix}s2 PackName|Author\` — Watermark custom.\n- \`${usedPrefix}s2 <link tiktok>\` — Video + audio dari TikTok.\n- Mode 2 tahap: reply audio/VN dengan \`${usedPrefix}s2\`, lalu foto/video/stiker dengan \`${usedPrefix}s2\`.\n\n_Sticker gambar tanpa suara: pakai \`${usedPrefix}s\`._`
      );
    }

    const { seconds: wantSec, rest: textRest } = parseDuration(m.text);
    if (wantSec && (wantSec < 1 || wantSec > MAX_DURATION)) {
      return m.reply(
        `❌ *ᴅᴜʀᴀsɪ ᴛɪᴅᴀᴋ ᴠᴀʟɪᴅ*\n\n` +
          `> Durasi harus *1-${MAX_DURATION} detik*\n` +
          `> Contoh: \`${usedPrefix}${command} 15s\``
      );
    }
    // Kalau durasi diatur, video yang lebih panjang tetap diterima dan dipotong di detik tersebut.
    const limitSec = wantSec || MAX_DURATION;

    if (!wantSec && !videoInfo.autoTrim && videoInfo.seconds && videoInfo.seconds > MAX_DURATION + 0.5) {
      return m.reply(
        `❌ *ᴠɪᴅᴇᴏ ᴛᴇʀʟᴀʟᴜ ᴘᴀɴᴊᴀɴɢ*\n\n` +
          `> Durasi video: *${Math.round(videoInfo.seconds)} detik*\n` +
          `> Maksimal: *${MAX_DURATION} detik* (video & audio)`
      );
    }

    await m.react("🕕");

    const tmpId = randomBytes(6).toString("hex");
    const inPath = path.join(os.tmpdir(), `s2_in_${tmpId}.mp4`);
    const webpPath = path.join(os.tmpdir(), `s2_out_${tmpId}.webp`);
    const oggPath = path.join(os.tmpdir(), `s2_aud_${tmpId}.ogg`);

    try {
      const buffer = await downloadVideoBuffer(videoInfo, sock);
      if (!buffer || !buffer.length) {
        await m.react("❌");
        return m.reply("❌ Gagal mengunduh video. Coba kirim atau reply ulang videonya.");
      }

      await fs.writeFile(inPath, buffer);

      const { duration, hasAudio } = await probeVideoMeta(inPath, videoInfo.seconds);

      if (!wantSec && !videoInfo.autoTrim && duration > MAX_DURATION + 0.5) {
        await m.react("❌");
        return m.reply(
          `❌ *ᴠɪᴅᴇᴏ ᴛᴇʀʟᴀʟᴜ ᴘᴀɴᴊᴀɴɢ*\n\n` +
            `> Durasi video: *${duration.toFixed(1)} detik*\n` +
            `> Maksimal: *${MAX_DURATION} detik* (video & audio)`
        );
      }

      if (!hasAudio) {
        await m.react("❌");
        return m.reply(
          `❌ Video ini tidak memiliki suara/audio!\n> Kalau mau bikin stiker video tanpa suara, gunakan \`${usedPrefix}s\`.`
        );
      }

      const { packname, author } = parsePackAuthor(textRest, botConfig);

      const [rawWebp, audioResult] = await Promise.all([
        convertVideoToSquareWebp(inPath, webpPath, limitSec),
        extractOggOpusFromVideo(inPath, oggPath, limitSec),
      ]);

      const stickerBuffer = await addStickerExif(rawWebp, packname, author);

      await ensurePatched();

      const [{ audioMessage }, prepared] = await Promise.all([
        prepareWAMessageMedia(
          {
            audio: audioResult.oggBuffer,
            mimetype: "audio/ogg; codecs=opus",
            ptt: true,
          },
          { upload: sock.waUploadToServer }
        ),
        prepareWAMessageMedia(
          { sticker: stickerBuffer, isAnimated: true },
          { upload: sock.waUploadToServer }
        ),
      ]);

      const chosenSec =
        audioResult.realSeconds > 0
          ? audioResult.realSeconds
          : duration > 0
            ? duration
            : 5;
      audioMessage.seconds = Math.max(
        1,
        Math.min(limitSec, Math.round(chosenSec))
      );
      audioMessage.ptt = true;
      audioMessage.mimetype = "audio/ogg; codecs=opus";
      if (!audioMessage.waveform || !audioMessage.waveform.length) {
        audioMessage.waveform = generateWaveform(audioResult.oggBuffer);
      }

      prepared.stickerMessage.isAnimated = true;
      prepared.stickerMessage.audioMessage = audioMessage;
      rememberAudioSticker(prepared.stickerMessage, audioMessage);

      if (m.key?.id && m.message) {
        prepared.stickerMessage.contextInfo = {
          stanzaId: m.key.id,
          participant: m.key.participant || m.sender,
          quotedMessage: m.message,
        };
      }

      const payload = {
        __proto__: prepared,
        audioStickerMessage: { message: prepared },
        messageContextInfo: { messageSecret: randomBytes(32) },
      };

      await sock.relayMessage(m.chat, payload, {});
      await m.react("✅");
    } catch (err) {
      console.error("[sticker2]", err);
      await m.react("❌");
      const msg = String(err?.message || "");
      if (/stream specifier|does not contain any stream|tidak memiliki suara/i.test(msg)) {
        return m.reply(
          `❌ Video ini tidak memiliki jalur audio.\n> Gunakan \`${usedPrefix}s\` untuk stiker video tanpa suara.`
        );
      }
      return m.reply(
        `❌ Gagal membuat stiker video bersuara.\n> _${msg || "Terjadi kesalahan saat memproses video."}_`
      );
    } finally {
      await fs.unlink(inPath).catch(() => {});
      await fs.unlink(webpPath).catch(() => {});
      await fs.unlink(oggPath).catch(() => {});
    }
  }

  handler.help = ['sticker2', 's2', 'audiosticker', 'sa', 'saudio']
  handler.tags = ['sticker']
  handler.command = /^(sticker2|s2|stiker2|audiosticker|stickeraudio|sa|saudio)$/i;
  handler.limit = true;
  handler.register = true;
  return handler
}

rbRegister("sticker/sticker2", feature)

let handler = (m, ctx) => rbRun("sticker/sticker2", m, ctx)

handler.command = ['sticker2', 's2', 'stiker2', 'audiosticker', 'stickeraudio', 'sa', 'saudio']
handler.help = ['sticker2', 's2', 'audiosticker', 'sa', 'saudio']
handler.tags = ['sticker']

export default handler
