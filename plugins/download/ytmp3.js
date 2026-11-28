"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

const axios = require('axios');
const btch = require('btch-downloader');
const ytdl = require('../../src/scraper/ytdl.js');

const pluginConfig = {
  name: "ytmp3",
  alias: ["youtubemp3", "ytaudio"],
  category: "download",
  description: "Download audio YouTube",
  usage: ".ytmp3 <url>",
  example: ".ytmp3 https://youtube.com/watch?v=xxx",
  cooldown: 20,
  energi: 2,
  isEnabled: true,
};

async function getAudioDownload(url) {
  // Provider 1: btch-downloader
  try {
    const bRes = await btch.youtube(url);
    if (bRes && bRes.mp3) {
      return { download: bRes.mp3, title: bRes.title };
    }
  } catch (e) {
    console.error("[YTMP3 btch error]", e.message);
  }

  // Provider 2: Izuka API
  try {
    const { data } = await axios.get(
      `https://my.izuka-api.xyz/api/downloader/ytmp3?url=${encodeURIComponent(url)}`,
      { timeout: 30000 }
    );
    const download = data?.result?.download_url;
    const title = data?.result?.title;
    if (download) {
      return { download, title };
    }
  } catch (e) {
    console.error("[YTMP3 Izuka error]", e.message);
  }

  // Provider 3: Fallback scraper
  try {
    const ytdlFn = ytdl.default || ytdl;
    const fallback = await ytdlFn(url, "mp3");
    if (fallback?.status && fallback?.dl) {
      return { download: fallback.dl, title: fallback.title, isFallback: true };
    }
  } catch (e) {
    console.error("[YTMP3 fallback error]", e.message);
  }

  throw new Error("Gagal mendapatkan link download audio");
}

async function handler(m, { sock }) {
  const url = (m.text || "").trim();
  if (!url) {
    return m.reply(`Contoh: ${m.prefix}ytmp3 https://youtube.com/watch?v=xxx`);
  }
  if (!url.includes("youtube.com") && !url.includes("youtu.be")) {
    return m.reply("❌ URL harus link YouTube valid");
  }

  m.react("🕕");

  try {
    const result = await getAudioDownload(url);

    if (result.isFallback && typeof ytdl.fallbackToMp3Buffer === "function") {
      const mp3Buffer = await ytdl.fallbackToMp3Buffer(result.download);
      await sock.sendMessage(
        m.chat,
        {
          audio: mp3Buffer,
          mimetype: "audio/mpeg",
          ptt: false,
          fileName: `${result.title || "audio"}.mp3`,
        },
        { quoted: m }
      );
    } else {
      const audioRes = await axios.get(result.download, {
        responseType: "arraybuffer",
        timeout: 90000,
        maxContentLength: 60 * 1024 * 1024,
      });
      await sock.sendMessage(
        m.chat,
        {
          audio: Buffer.from(audioRes.data),
          mimetype: "audio/mpeg",
          ptt: false,
          fileName: `${result.title || "audio"}.mp3`,
        },
        { quoted: m }
      );
    }
    m.react("✅");
  } catch (err) {
    console.error("[YTMP3 Error]", err.message);
    m.react("❌");
    m.reply(`Gagal mengunduh audio: ${err.message}`);
  }
}

exports.config = pluginConfig;
exports.handler = handler;

if (exports.default && typeof exports.default === "object") {
  module.exports = exports.default;
  module.exports.default = exports.default;
}
