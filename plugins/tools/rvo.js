"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

const { downloadContentFromMessage } = require('ourin');
const config = require('../../config.js');

const pluginConfig = {
  name: "rvo",
  alias: ["readvo", "readviewonce", "readview"],
  category: "tools",
  description: "Buka dan simpan pesan sekali lihat (view once) yang di-reply",
  usage: ".rvo (reply pesan view once)",
  example: ".rvo",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

function unwrapMessage(msg) {
  let cur = msg;
  let isViewOnce = false;

  for (let i = 0; i < 5; i++) {
    if (!cur || typeof cur !== "object") break;
    if (cur.ephemeralMessage?.message) {
      cur = cur.ephemeralMessage.message;
      continue;
    }
    if (cur.viewOnceMessage?.message) {
      isViewOnce = true;
      cur = cur.viewOnceMessage.message;
      continue;
    }
    if (cur.viewOnceMessageV2?.message) {
      isViewOnce = true;
      cur = cur.viewOnceMessageV2.message;
      continue;
    }
    if (cur.viewOnceMessageV2Extension?.message) {
      isViewOnce = true;
      cur = cur.viewOnceMessageV2Extension.message;
      continue;
    }
    if (cur.documentWithCaptionMessage?.message) {
      cur = cur.documentWithCaptionMessage.message;
      continue;
    }
    break;
  }

  return { message: cur, isViewOnce };
}

function findMediaContent(unwrapped) {
  if (!unwrapped || typeof unwrapped !== "object") return null;

  const types = [
    { key: "imageMessage", type: "image", isImage: true },
    { key: "videoMessage", type: "video", isVideo: true },
    { key: "audioMessage", type: "audio", isAudio: true },
    { key: "documentMessage", type: "document", isDocument: true },
  ];

  for (const t of types) {
    if (unwrapped[t.key]) {
      return {
        key: t.key,
        mediaType: t.type,
        data: unwrapped[t.key],
        isImage: t.isImage || false,
        isVideo: t.isVideo || false,
        isAudio: t.isAudio || false,
        isDocument: t.isDocument || false,
        viewOnce: Boolean(unwrapped[t.key].viewOnce),
      };
    }
  }

  return null;
}

async function handler(m, { sock }) {
  const quoted = m.quoted;
  if (!quoted) {
    return m.reply(
      `Reply pesan sekali lihat (view once) untuk membukanya.\n\n\`Contoh: ${m.prefix}rvo\` (reply pesan view once)`
    );
  }

  // 1. Audit dan unwrapping struktur pesan quoted asli
  const rawQuoted = quoted.message || quoted.rawMessage || quoted;
  const { message: unwrappedMsg, isViewOnce: isWrappedVO } = unwrapMessage(rawQuoted);
  const mediaInfo = findMediaContent(unwrappedMsg);

  const isActuallyVO = quoted.isViewOnce || isWrappedVO || Boolean(mediaInfo?.viewOnce);

  if (!mediaInfo) {
    return m.reply("❌ Pesan yang di-reply bukan berupa media (gambar, video, atau audio).");
  }

  if (!isActuallyVO) {
    return m.reply("❌ Pesan yang di-reply bukan pesan View Once (sekali lihat). Fitur RVO khusus untuk membuka pesan sekali lihat.");
  }

  // 2. Validasi kelengkapan metadata Baileys asli (mediaKey & directPath)
  const mediaData = mediaInfo.data;
  if (!mediaData.mediaKey || (!mediaData.directPath && !mediaData.url)) {
    return m.reply(
      "❌ *Metadata View Once Tidak Lengkap*\n\n" +
      "> Pesan View Once ini tidak lagi memiliki kunci dekripsi (`mediaKey`/`directPath`) yang valid.\n" +
      "> Hal ini umumnya terjadi karena media sudah dibuka terlebih dahulu di aplikasi WhatsApp penerima sehingga kuncinya otomatis dihanguskan oleh server WhatsApp."
    );
  }

  m.react("⏱️");

  try {
    // 3. Download dan dekripsi media menggunakan metadata asli
    const stream = await downloadContentFromMessage(mediaData, mediaInfo.mediaType);
    let buffer = Buffer.from([]);
    for await (const chunk of stream) {
      buffer = Buffer.concat([buffer, chunk]);
    }

    if (!buffer || buffer.length === 0) {
      throw new Error("Hasil dekripsi media kosong (0 bytes)");
    }

    const caption = mediaData.caption ? `\`Caption Asli:\`\n> ${mediaData.caption}` : "";

    // 4. Kirim ulang media sesuai tipe aslinya
    if (mediaInfo.isImage) {
      await sock.sendMessage(
        m.chat,
        {
          image: buffer,
          caption: caption || undefined,
        },
        { quoted: m }
      );
    } else if (mediaInfo.isVideo) {
      await sock.sendMessage(
        m.chat,
        {
          video: buffer,
          caption: caption || undefined,
          mimetype: mediaData.mimetype || "video/mp4",
        },
        { quoted: m }
      );
    } else if (mediaInfo.isAudio) {
      await sock.sendMessage(
        m.chat,
        {
          audio: buffer,
          mimetype: mediaData.mimetype || "audio/ogg; codecs=opus",
          ptt: Boolean(mediaData.ptt),
        },
        { quoted: m }
      );
    } else {
      await sock.sendMessage(
        m.chat,
        {
          document: buffer,
          fileName: mediaData.fileName || `rvo_${Date.now()}.bin`,
          mimetype: mediaData.mimetype || "application/octet-stream",
          caption: caption || undefined,
        },
        { quoted: m }
      );
    }

    m.react("✅");
  } catch (err) {
    console.error("[RVO Error]", err.message);
    m.react("❌");

    let userMsg = err.message;
    if (
      userMsg.includes("decrypt") ||
      userMsg.includes("MAC") ||
      userMsg.includes("404") ||
      userMsg.includes("Gone") ||
      userMsg.includes("mediaKey") ||
      userMsg.includes("kosong")
    ) {
      userMsg =
        "Media View Once gagal didekripsi dari server WhatsApp.\n\n" +
        "_Penyebab: File media di server WhatsApp sudah kadaluarsa atau token otentikasi unduhan telah ditarik setelah dilihat._";
    }

    m.reply(`❌ *Gagal Membuka View Once*\n\n> ${userMsg}`);
  }
}

exports.config = pluginConfig;
exports.handler = handler;

if (exports.default && typeof exports.default === "object") {
  module.exports = exports.default;
  module.exports.default = exports.default;
}
