"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

const axios = require('axios');
const btch = require('btch-downloader');
const ytdl = require('../../src/scraper/ytdl.js');

const pluginConfig = {
  name: "ytmp4",
  alias: ["youtubemp4", "ytvideo"],
  category: "download",
  description: "Download video YouTube",
  usage: ".ytmp4 <url>",
  example: ".ytmp4 https://youtube.com/watch?v=xxx",
  cooldown: 20,
  energi: 2,
  isEnabled: true,
};

async function getVideoDownloadUrl(url) {
  // Provider 1: btch-downloader
  try {
    const bRes = await btch.youtube(url);
    if (bRes && bRes.mp4) {
      return { download: bRes.mp4, title: bRes.title };
    }
  } catch (e) {
    console.error("[YTMP4 btch error]", e.message);
  }

  // Provider 2: Izuka API
  try {
    const { data } = await axios.get(
      `https://my.izuka-api.xyz/api/downloader/ytmp4?url=${encodeURIComponent(url)}`,
      { timeout: 30000 }
    );
    if (data?.status && data?.result?.video_normal) {
      const videos = data.result.video_normal.filter(v => v.ext === "mp4");
      if (videos.length > 0) {
        videos.sort((a, b) => parseInt(b.quality || 0) - parseInt(a.quality || 0));
        if (videos[0]?.url) return { download: videos[0].url, title: data.result.title };
      }
    }
  } catch (e) {
    console.error("[YTMP4 Izuka error]", e.message);
  }

  // Provider 3: Fallback scraper
  try {
    const ytdlFn = ytdl.default || ytdl;
    const fallback = await ytdlFn(url, "mp4");
    if (fallback?.status && fallback?.dl) {
      return { download: fallback.dl, title: fallback.title };
    }
  } catch (e) {
    console.error("[YTMP4 fallback error]", e.message);
  }

  throw new Error("Gagal mendapatkan link download video");
}

async function handler(m, { sock }) {
  const url = (m.text || "").trim();
  if (!url) {
    return m.reply(`Contoh: ${m.prefix}ytmp4 https://youtube.com/watch?v=xxx`);
  }
  if (!url.includes("youtube.com") && !url.includes("youtu.be")) {
    return m.reply("❌ URL harus link YouTube valid");
  }

  m.react("🕕");

  try {
    const result = await getVideoDownloadUrl(url);

    if (typeof sock.sendMedia === "function") {
      await sock.sendMedia(m.chat, result.download, `🎬 *${result.title || "YouTube Video"}*`, m, {
        type: "video",
        fileName: `${result.title || "video"}.mp4`,
      });
    } else {
      await sock.sendMessage(m.chat, { video: { url: result.download }, caption: `🎬 *${result.title || "YouTube Video"}*` }, { quoted: m });
    }
    m.react("✅");
  } catch (err) {
    console.error("[YTMP4 Error]", err.message);
    m.react("❌");
    m.reply(`Gagal mengunduh video: ${err.message}`);
  }
}

exports.config = pluginConfig;
exports.handler = handler;

if (exports.default && typeof exports.default === "object") {
  module.exports = exports.default;
  module.exports.default = exports.default;
}
