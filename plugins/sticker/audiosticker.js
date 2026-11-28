"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const util = require('util');
const { execFile, exec } = require('child_process');
const execFileAsync = util.promisify(execFile);
const execAsync = util.promisify(exec);
const { prepareWAMessageMedia, proto, downloadContentFromMessage } = require('ourin');
const config = require('../../config.js');

let ffmpegBin = 'ffmpeg';
try {
  const installer = require('@ffmpeg-installer/ffmpeg');
  if (installer.path) ffmpegBin = installer.path;
} catch {}

const pluginConfig = {
  name: "audiosticker",
  alias: ["stikeraudio", "soundsticker", "saudio", "asticker"],
  category: "sticker",
  description: "Ubah audio, voice note, atau video menjadi sticker audio WhatsApp",
  usage: ".audiosticker (reply audio / voice note / video)",
  example: ".audiosticker",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 10,
  energi: 1,
  isEnabled: true,
};

const MAX_DURATION = 60; // Max 60 detik untuk audio sticker
const MAX_FILE_SIZE = 16 * 1024 * 1024; // Max 16 MB

/**
 * Patch Protobuf schema WhatsApp Baileys agar StickerMessage mendukung field audioMessage (tag 210)
 * dan FutureProofMessage mendukung audioStickerMessage (tag 1074) sesuai standar resmi WhatsApp / Mornye.
 */
function patchProtoInstance(p) {
  const M = p?.Message;
  if (!M || M.__audioStickerPatchedV3) return;

  if (M.StickerMessage) {
    const prevStickerEncode = M.StickerMessage.encode;
    M.StickerMessage.encode = function (message, writer) {
      const audio = message?.audioMessage;
      if (audio && Object.prototype.hasOwnProperty.call(message, 'audioMessage')) {
        delete message.audioMessage;
      }
      const w = prevStickerEncode.call(this, message, writer);
      if (audio && M.AudioMessage) {
        message.audioMessage = audio;
        M.AudioMessage.encode(audio, w.uint32(210).fork()).ldelim();
      }
      return w;
    };

    if (typeof M.StickerMessage.fromObject === 'function') {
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
      if (Object.prototype.hasOwnProperty.call(message, 'stickerMessage')) {
        delete message.stickerMessage;
      }
      if (Object.prototype.hasOwnProperty.call(message, 'audioStickerMessage')) {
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

  if (typeof M.fromObject === 'function') {
    const prevMsgFromObj = M.fromObject;
    M.fromObject = function (object) {
      const msg = prevMsgFromObj.call(this, object);
      if (object?.audioStickerMessage) {
        const inner = object.audioStickerMessage.message || object.audioStickerMessage;
        if (inner?.stickerMessage && object.audioStickerMessage.message?.stickerMessage?.audioMessage) {
          inner.stickerMessage.audioMessage = object.audioStickerMessage.message.stickerMessage.audioMessage;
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

function ensurePatched() {
  if (proto) patchProtoInstance(proto);
  for (const pkg of ['ourin', '@whiskeysockets/baileys', 'cantarelllaa']) {
    try {
      const mod = require(pkg);
      if (mod?.proto) patchProtoInstance(mod.proto);
      if (mod?.default?.proto) patchProtoInstance(mod.default.proto);
    } catch {}
  }
}

function generateWaveform(buffer) {
  const bars = 64;
  const result = new Uint8Array(bars);
  if (!buffer || buffer.length === 0) {
    for (let i = 0; i < bars; i++) result[i] = Math.floor(Math.random() * 80) + 20;
    return result;
  }
  const step = Math.max(1, Math.floor(buffer.length / bars));
  for (let i = 0; i < bars; i++) {
    let sum = 0;
    const start = i * step;
    const end = Math.min(start + step, buffer.length);
    for (let j = start; j < end; j++) {
      sum += Math.abs(buffer[j] - 128);
    }
    const avg = sum / (end - start || 1);
    result[i] = Math.min(100, Math.max(10, Math.floor((avg / 128) * 100)));
  }
  return result;
}

function buildSoundStickerSvg(durationStr) {
  return `<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e1e2f"/>
      <stop offset="100%" stop-color="#11111b"/>
    </linearGradient>
    <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#89b4fa"/>
      <stop offset="100%" stop-color="#cba6f7"/>
    </linearGradient>
  </defs>
  <rect x="24" y="24" width="464" height="464" rx="120" fill="url(#bg)" stroke="#313244" stroke-width="8"/>
  <circle cx="256" cy="210" r="90" fill="url(#accent)" opacity="0.15"/>
  <circle cx="256" cy="210" r="70" fill="url(#accent)"/>
  <!-- Speaker Icon -->
  <path d="M 235 180 L 210 195 L 185 195 L 185 225 L 210 225 L 235 240 Z" fill="#11111b"/>
  <path d="M 250 190 Q 265 210 250 230" stroke="#11111b" stroke-width="6" stroke-linecap="round" fill="none"/>
  <path d="M 262 178 Q 285 210 262 242" stroke="#11111b" stroke-width="6" stroke-linecap="round" fill="none"/>
  <!-- Audio Wave Bars -->
  <rect x="136" y="340" width="16" height="40" rx="8" fill="#89b4fa"/>
  <rect x="168" y="320" width="16" height="80" rx="8" fill="#b4befe"/>
  <rect x="200" y="300" width="16" height="120" rx="8" fill="#cba6f7"/>
  <rect x="232" y="330" width="16" height="60" rx="8" fill="#f5c2e7"/>
  <rect x="264" y="295" width="16" height="130" rx="8" fill="#cba6f7"/>
  <rect x="296" y="315" width="16" height="90" rx="8" fill="#b4befe"/>
  <rect x="328" y="335" width="16" height="50" rx="8" fill="#89b4fa"/>
  <rect x="360" y="345" width="16" height="30" rx="8" fill="#74c7ec"/>
  <text x="256" y="465" font-family="sans-serif" font-size="28" font-weight="bold" fill="#cdd6f4" text-anchor="middle">AUDIO STICKER • ${durationStr}</text>
</svg>`;
}

async function convertSvgToWebp(svgContent, outputPath) {
  const sharp = require('sharp');
  const buffer = Buffer.from(svgContent);
  await sharp(buffer)
    .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 90 })
    .toFile(outputPath);
}

/**
 * Konversi video buffer ke animasi WebP stiker 512x512 dengan kompresi optimal sesuai standar WhatsApp
 */
async function videoBufferToAnimatedWebp(inputVideoPath, outputWebpPath, maxDuration = 30) {
  const profiles = [
    { fps: 10, qv: 50 },
    { fps: 8, qv: 35 },
    { fps: 6, qv: 25 },
    { fps: 5, qv: 15 }
  ];

  for (const { fps, qv } of profiles) {
    try {
      const cmd = `"${ffmpegBin}" -y -i "${inputVideoPath}" -t ${maxDuration} -vf "fps=${fps},scale=512:512:force_original_aspect_ratio=decrease,format=rgba,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#00000000,setsar=1" -c:v libwebp -lossless 0 -compression_level 6 -q:v ${qv} -loop 0 -preset picture -an -vsync 0 "${outputWebpPath}"`;
      await execAsync(cmd);
      if (fs.existsSync(outputWebpPath)) {
        const webp = fs.readFileSync(outputWebpPath);
        if (webp && webp.length <= 880 * 1024) {
          return webp;
        }
      }
    } catch {}
  }

  if (fs.existsSync(outputWebpPath)) {
    return fs.readFileSync(outputWebpPath);
  }
  throw new Error("Gagal mengonversi video ke animated webp.");
}

function buildExifPayload(packname, author) {
  const json = {
    "sticker-pack-id": "com.ourin.audiosticker",
    "sticker-pack-name": String(packname || "Ourin MD"),
    "sticker-pack-publisher": String(author || "AudioSticker"),
    "emojis": ["🎵", "🔊", "🎶"]
  };
  const exifAttr = Buffer.from([
    0x49, 0x49, 0x2A, 0x00, 0x08, 0x00, 0x00, 0x00,
    0x01, 0x00, 0x41, 0x57, 0x07, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x16, 0x00, 0x00, 0x00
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
    webpBuffer.toString('ascii', 0, 4) !== 'RIFF' ||
    webpBuffer.toString('ascii', 8, 12) !== 'WEBP'
  ) {
    return webpBuffer;
  }

  const chunks = [];
  let offset = 12;
  let hasVp8x = false;
  let isAnim = false;

  while (offset + 8 <= webpBuffer.length) {
    const id = webpBuffer.toString('ascii', offset, offset + 4);
    const size = webpBuffer.readUInt32LE(offset + 4);
    const padded = size + (size % 2);
    const end = Math.min(webpBuffer.length, offset + 8 + padded);
    const rawChunk = Buffer.from(webpBuffer.subarray(offset, end));

    if (id === 'VP8X') hasVp8x = true;
    if (id === 'ANIM' || id === 'ANMF') isAnim = true;
    if (id !== 'EXIF') chunks.push({ id, rawChunk });

    offset = end;
  }

  if (!hasVp8x) {
    const vp8x = Buffer.alloc(18);
    vp8x.write('VP8X', 0, 4, 'ascii');
    vp8x.writeUInt32LE(10, 4);
    vp8x[8] = 0x18;
    vp8x.writeUIntLE(511, 12, 3);
    vp8x.writeUIntLE(511, 15, 3);
    chunks.unshift({ id: 'VP8X', rawChunk: vp8x });
  } else {
    const vp8xEntry = chunks.find(c => c.id === 'VP8X');
    if (vp8xEntry && vp8xEntry.rawChunk.length >= 18) {
      vp8xEntry.rawChunk[8] |= 0x08;
      if (isAnim) vp8xEntry.rawChunk[8] |= 0x02;
    }
  }

  const padByte = exifData.length % 2 === 1 ? Buffer.from([0x00]) : Buffer.alloc(0);
  const exifHeader = Buffer.alloc(8);
  exifHeader.write('EXIF', 0, 4, 'ascii');
  exifHeader.writeUInt32LE(exifData.length, 4);
  chunks.push({ id: 'EXIF', rawChunk: Buffer.concat([exifHeader, exifData, padByte]) });

  const body = Buffer.concat(chunks.map(c => c.rawChunk));
  const header = Buffer.alloc(12);
  header.write('RIFF', 0, 4, 'ascii');
  header.writeUInt32LE(body.length + 4, 4);
  header.write('WEBP', 8, 4, 'ascii');

  return Buffer.concat([header, body]);
}

async function addExifMetadata(webpBuffer, packname, author) {
  const exifData = buildExifPayload(packname, author);
  try {
    const webp = require('node-webpmux');
    const img = new webp.Image();
    await img.load(webpBuffer);
    img.exif = exifData;
    return await img.save(null);
  } catch (e) {
    return injectExifRiffFallback(webpBuffer, exifData);
  }
}

/**
 * Download media buffer secara aman mendukung objek quoted, message langsung, dan fallback Baileys
 */
async function downloadMedia(targetNode) {
  if (!targetNode) return null;

  // 1. Coba fungsi download() bawaan dari serializer
  if (typeof targetNode.download === "function") {
    try {
      const buf = await targetNode.download();
      if (buf && buf.length > 0) return buf;
    } catch {}
  }

  // 2. Coba unduh via Baileys downloadContentFromMessage
  try {
    const mediaObj = targetNode.msg ||
      (targetNode.message && (
        targetNode.message.videoMessage ||
        targetNode.message.audioMessage ||
        targetNode.message.documentMessage ||
        targetNode.message.documentWithCaptionMessage?.message?.documentMessage
      ));

    if (mediaObj) {
      const mtype = targetNode.type || targetNode.mtype || '';
      const kind = /video/i.test(mtype) || /video/i.test(mediaObj.mimetype)
        ? 'video'
        : /audio/i.test(mtype) || /audio/i.test(mediaObj.mimetype)
        ? 'audio'
        : 'document';

      const stream = await downloadContentFromMessage(mediaObj, kind);
      const chunks = [];
      for await (const chunk of stream) chunks.push(chunk);
      const buf = Buffer.concat(chunks);
      if (buf.length > 0) return buf;
    }
  } catch {}

  return null;
}

async function handler(m, { sock, text }) {
  const quoted = m.quoted;

  // 1. Deteksi apakah input berupa VIDEO atau AUDIO
  const isQuotedVideo = Boolean(
    quoted && (
      quoted.isVideo ||
      quoted.type === "videoMessage" ||
      quoted.mtype === "videoMessage" ||
      /video/i.test(quoted.mimetype) ||
      (quoted.msg && /video/i.test(quoted.msg.mimetype))
    )
  );

  const isMsgVideo = Boolean(
    m.isVideo ||
    m.type === "videoMessage" ||
    m.mtype === "videoMessage" ||
    /video/i.test(m.mimetype) ||
    (m.msg && /video/i.test(m.msg.mimetype))
  );

  const isVideoInput = isQuotedVideo || isMsgVideo;

  const isQuotedAudio = Boolean(
    quoted && (
      quoted.isAudio ||
      quoted.type === "audioMessage" ||
      quoted.mtype === "audioMessage" ||
      /audio|ogg|opus|mpeg|mp3|wav|m4a|aac/i.test(quoted.mimetype) ||
      (quoted.msg && /audio|ogg|opus|mpeg|mp3|wav|m4a|aac/i.test(quoted.msg.mimetype))
    )
  );

  const isMsgAudio = Boolean(
    m.isAudio ||
    m.type === "audioMessage" ||
    m.mtype === "audioMessage" ||
    /audio|ogg|opus|mpeg|mp3|wav|m4a|aac/i.test(m.mimetype) ||
    (m.msg && /audio|ogg|opus|mpeg|mp3|wav|m4a|aac/i.test(m.msg.mimetype))
  );

  const isAudioInput = isQuotedAudio || isMsgAudio;

  // Jika bukan audio maupun video, tampilkan pesan panduan
  if (!isVideoInput && !isAudioInput) {
    return m.reply(
      `🎵 *AUDIO STICKER GENERATOR*\n\n` +
      `Kirim atau reply *Audio*, *Voice Note*, atau *Video* untuk dijadikan Audio Sticker.\n\n` +
      `*Cara Penggunaan:*\n` +
      `1. Reply sebuah *Audio MP3* atau *Voice Note (VN)* dengan \`${m.prefix}audiosticker\`\n` +
      `2. Reply sebuah *Video* yang memiliki suara dengan \`${m.prefix}audiosticker\`\n` +
      `3. Atau kirim audio/video dengan caption \`${m.prefix}audiosticker\`\n` +
      `4. Kustom pack: \`${m.prefix}audiosticker PackName | Author\`\n\n` +
      `*Batasan:*\n` +
      `- Durasi maksimal: *${MAX_DURATION} detik*\n` +
      `- Ukuran maksimal: *${Math.round(MAX_FILE_SIZE / (1024 * 1024))} MB*\n` +
      `- Format didukung: *MP3, OGG, OPUS, M4A, WAV, AAC, MP4, WebM*`
    );
  }

  m.react("⏳");

  const tempDir = path.join(process.cwd(), "storage", "temp");
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }

  const id = crypto.randomBytes(6).toString("hex");
  const inputMediaFile = path.join(tempDir, `astk_in_${id}.bin`);
  const outputOggPath = path.join(tempDir, `astk_out_${id}.ogg`);
  const outputWebpPath = path.join(tempDir, `astk_sticker_${id}.webp`);

  try {
    ensurePatched();

    const targetNode = isVideoInput
      ? (isQuotedVideo ? quoted : m)
      : (isQuotedAudio ? quoted : m);

    // 2. Unduh media menggunakan mekanisme Baileys yang benar
    const mediaBuffer = await downloadMedia(targetNode);
    if (!mediaBuffer || mediaBuffer.length === 0) {
      throw new Error("Gagal mengunduh file media.");
    }

    // 3. Validasi ukuran file
    if (mediaBuffer.length > MAX_FILE_SIZE) {
      m.react("❌");
      return m.reply(`❌ Ukuran file terlalu besar (${(mediaBuffer.length / 1024 / 1024).toFixed(1)} MB). Maksimal ${MAX_FILE_SIZE / 1024 / 1024} MB.`);
    }

    fs.writeFileSync(inputMediaFile, mediaBuffer);

    let durationSec = 0;
    let isAnimated = false;

    // 4. Penanganan Khusus untuk VIDEO
    if (isVideoInput) {
      // 4a. Cek apakah video memiliki track audio
      try {
        const probeAudioCmd = `ffprobe -v error -select_streams a:0 -show_entries stream=codec_type -of default=noprint_wrappers=1:nokey=1 "${inputMediaFile}"`;
        const { stdout: audioStreamType } = await execAsync(probeAudioCmd);
        if (!audioStreamType || !audioStreamType.trim()) {
          m.react("❌");
          return m.reply("❌ Video ini tidak memiliki track audio / suara. Silakan gunakan video yang memiliki suara.");
        }
      } catch (probeErr) {
        m.react("❌");
        return m.reply("❌ Gagal memeriksa track audio pada video. Pastikan video memiliki format audio valid.");
      }

      // 4b. Cek durasi video
      try {
        const probeDurCmd = `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${inputMediaFile}"`;
        const { stdout: durOut } = await execAsync(probeDurCmd);
        durationSec = parseFloat(durOut.trim()) || 0;
      } catch {
        durationSec = 0;
      }

      if (durationSec > MAX_DURATION) {
        m.react("❌");
        return m.reply(`❌ Durasi video terlalu panjang (*${Math.round(durationSec)} detik*). Maksimal audio sticker adalah *${MAX_DURATION} detik*.`);
      }

      // 4c. Ekstrak audio dari video ke OGG Opus (mono 48kHz 64k)
      const extractAudioCmd = `"${ffmpegBin}" -y -i "${inputMediaFile}" -vn -map 0:a:0 -t ${MAX_DURATION} -af "aresample=48000:async=1:first_pts=0" -c:a libopus -b:a 64k -ar 48000 -ac 1 "${outputOggPath}"`;
      try {
        await execAsync(extractAudioCmd);
      } catch (extractErr) {
        if (/matches no streams/i.test(extractErr.message)) {
          m.react("❌");
          return m.reply("❌ Video ini tidak memiliki track audio / suara.");
        }
        throw new Error(`Gagal mengekstrak audio dari video: ${extractErr.message}`);
      }
    } else {
      // 5. Penanganan untuk AUDIO / VOICE NOTE
      try {
        const probeCmd = `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${inputMediaFile}"`;
        const { stdout } = await execAsync(probeCmd);
        durationSec = parseFloat(stdout.trim()) || 0;
      } catch {
        durationSec = 0;
      }

      if (durationSec > MAX_DURATION) {
        m.react("❌");
        return m.reply(`❌ Durasi audio terlalu panjang (*${Math.round(durationSec)} detik*). Maksimal audio sticker adalah *${MAX_DURATION} detik*.`);
      }

      const ffmpegCmd = `"${ffmpegBin}" -y -i "${inputMediaFile}" -vn -c:a libopus -b:a 64k -ar 48000 -ac 1 "${outputOggPath}"`;
      await execAsync(ffmpegCmd);
    }

    if (!fs.existsSync(outputOggPath)) {
      throw new Error("Hasil ekstraksi audio tidak ditemukan.");
    }

    const oggBuffer = fs.readFileSync(outputOggPath);
    if (!oggBuffer || oggBuffer.length < 200) {
      throw new Error("Hasil ekstraksi audio kosong atau rusak.");
    }

    // 6. Generate waveform untuk WhatsApp voice note visualization
    const waveform = generateWaveform(oggBuffer);

    // 7. Parse custom packname & author jika diberikan
    const rawText = (text || "").trim();
    let packname = config.bot?.name || "Ourin MD";
    let author = config.owner?.name || "AudioSticker";
    if (rawText.includes("|")) {
      const parts = rawText.split("|").map(s => s.trim());
      if (parts[0]) packname = parts[0];
      if (parts[1]) author = parts[1];
    } else if (rawText) {
      packname = rawText;
    }

    // 8. Buat Sticker Visual:
    // Jika input adalah VIDEO, jadikan stiker animasi bergerak dari video (seperti Mornye),
    // dengan fallback ke SVG sound sticker jika animasi terlalu besar atau gagal.
    let stickerWithExif = null;

    if (isVideoInput) {
      try {
        const animatedWebp = await videoBufferToAnimatedWebp(inputMediaFile, outputWebpPath, Math.min(durationSec || 15, 25));
        stickerWithExif = await addExifMetadata(animatedWebp, packname, author);
        isAnimated = true;
      } catch (animErr) {
        console.warn("[AudioSticker] Gagal membuat animated webp dari video, fallback ke sticker SVG:", animErr.message);
      }
    }

    if (!stickerWithExif) {
      const durLabel = durationSec > 0 ? `${Math.round(durationSec)}s` : (isVideoInput ? "VIDEO" : "VN");
      const svgContent = buildSoundStickerSvg(durLabel);
      await convertSvgToWebp(svgContent, outputWebpPath);
      const rawWebp = fs.readFileSync(outputWebpPath);
      stickerWithExif = await addExifMetadata(rawWebp, packname, author);
      isAnimated = false;
    }

    // 9. Siapkan Audio Message & Sticker Message Media via Baileys
    let audioMessage = null;
    let stickerMedia = null;

    try {
      const finalSec = Math.max(1, Math.min(MAX_DURATION, Math.round(durationSec || 5)));
      const preparedAudio = await prepareWAMessageMedia(
        { audio: oggBuffer, mimetype: "audio/ogg; codecs=opus", ptt: true },
        { upload: sock.waUploadToServer }
      );
      audioMessage = preparedAudio?.audioMessage;
      if (audioMessage) {
        audioMessage.ptt = true;
        audioMessage.mimetype = "audio/ogg; codecs=opus";
        audioMessage.seconds = finalSec;
        audioMessage.waveform = waveform;
      }
    } catch (e) {
      console.error("[AudioSticker Audio Prep Error]", e.message);
    }

    try {
      stickerMedia = await prepareWAMessageMedia(
        { sticker: stickerWithExif, isAnimated },
        { upload: sock.waUploadToServer }
      );
    } catch (e) {
      console.error("[AudioSticker Sticker Prep Error]", e.message);
    }

    // 10. Kirim via WhatsApp Audio Sticker Protobuf Relay sesuai mekanisme Mornye
    let sentSuccess = false;

    if (stickerMedia?.stickerMessage && audioMessage && typeof sock.relayMessage === "function") {
      try {
        stickerMedia.stickerMessage.isAnimated = Boolean(isAnimated);
        stickerMedia.stickerMessage.audioMessage = audioMessage;

        const payload = {
          __proto__: stickerMedia,
          audioStickerMessage: { message: stickerMedia },
          messageContextInfo: { messageSecret: crypto.randomBytes(32) }
        };

        await sock.relayMessage(m.chat, payload, {});
        sentSuccess = true;
      } catch (err) {
        console.error("[AudioSticker Relay Error]", err.message);
      }
    }

    // 11. Fallback jika relay audioStickerMessage belum didukung oleh WhatsApp client tujuan
    if (!sentSuccess) {
      await sock.sendMessage(m.chat, {
        sticker: stickerWithExif
      }, { quoted: m });

      await sock.sendMessage(m.chat, {
        audio: oggBuffer,
        mimetype: "audio/ogg; codecs=opus",
        ptt: true,
        waveform: waveform
      }, { quoted: m });
    }

    m.react("✅");
  } catch (err) {
    console.error("[AudioSticker Error]", err);
    m.react("❌");
    m.reply(`❌ Gagal memproses Audio Sticker: ${err.message}`);
  } finally {
    // 12. Bersihkan seluruh temporary file
    try {
      if (fs.existsSync(inputMediaFile)) fs.unlinkSync(inputMediaFile);
      if (fs.existsSync(outputOggPath)) fs.unlinkSync(outputOggPath);
      if (fs.existsSync(outputWebpPath)) fs.unlinkSync(outputWebpPath);
    } catch (cleanupErr) {
      console.error("[AudioSticker Cleanup]", cleanupErr.message);
    }
  }
}

exports.config = pluginConfig;
exports.handler = handler;

if (exports.default && typeof exports.default === "object") {
  module.exports = exports.default;
  module.exports.default = exports.default;
}
