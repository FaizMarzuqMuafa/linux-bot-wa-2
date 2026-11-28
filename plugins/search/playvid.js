"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

const axios = require('axios');
const yts = require('yt-search');
const btch = require('btch-downloader');
const ytdl = require('../../src/scraper/ytdl.js');

const pluginConfig = {
  name: "playvid",
  alias: ["playvideo", "playmp4"],
  category: "search",
  description: "Cari dan putar video dari YouTube",
  usage: ".playvid <query>",
  example: ".playvid windah basudara",
  cooldown: 15,
  energi: 2,
  isEnabled: true,
};

function formatViews(n) {
  if (!n) return "0";
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return n.toString();
}

async function getVideoDownloadUrl(url) {
  // Provider 1: btch-downloader
  try {
    const bRes = await btch.youtube(url);
    if (bRes && bRes.mp4) {
      return bRes.mp4;
    }
  } catch (e) {
    console.error("[PlayVid btch error]", e.message);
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
        if (videos[0]?.url) return videos[0].url;
      }
    }
  } catch (e) {
    console.error("[PlayVid Izuka error]", e.message);
  }

  // Provider 3: Scraper ytdl fallback
  try {
    const ytdlFn = ytdl.default || ytdl;
    const fallback = await ytdlFn(url, "mp4");
    if (fallback?.status && fallback?.dl) return fallback.dl;
  } catch (e) {
    console.error("[PlayVid ytdl error]", e.message);
  }

  throw new Error("Gagal mendapatkan link video dari semua provider");
}

async function handler(m, { sock, text }) {
  const query = (text || m.text || "").trim();
  if (!query) {
    return m.reply(`Halo *${m.pushName}* 👋\n\nFormat:\n- \`${m.prefix}playvid <judul video>\`\n\nContoh:\n- \`${m.prefix}playvid windah basudara\``);
  }

  m.react("🕕");

  try {
    const search = await yts(query);
    if (!search || !search.videos || !search.videos.length) {
      throw new Error("Video tidak ditemukan");
    }
    const video = search.videos[0];

    let info = `Halo *${m.pushName}*, ini video yang kamu cari:\n\n`;
    info += `📌 *Judul:* ${video.title}\n`;
    info += `👤 *Channel:* ${video.author?.name || "-"}\n`;
    info += `⏱️ *Durasi:* ${video.duration?.timestamp || "-"}\n`;
    info += `👀 *Views:* ${formatViews(video.views)}\n`;
    info += `📅 *Upload:* ${video.ago || "-"}\n\n`;
    info += `_⏳ Sedang mengunduh video, harap tunggu sebentar ya..._`;

    try {
      if (typeof sock.sendPreview === "function") {
        await sock.sendPreview(
          m.chat,
          {
            caption: video.url + "\n\n" + info,
            url: video.url,
            title: video.title,
            description: "YouTube Video",
            image: video.thumbnail,
            previewType: 1,
          },
          { quoted: m }
        );
      } else {
        await m.reply(info);
      }
    } catch (e) {
      await m.reply(info).catch(() => {});
    }

    const downloadUrl = await getVideoDownloadUrl(video.url);

    if (typeof sock.sendMedia === "function") {
      await sock.sendMedia(m.chat, downloadUrl, `🎬 *${video.title}*`, m, {
        type: "video",
        fileName: `${video.title}.mp4`,
      });
    } else {
      await sock.sendMessage(m.chat, { video: { url: downloadUrl }, caption: `🎬 *${video.title}*` }, { quoted: m });
    }

    m.react("✅");
  } catch (err) {
    console.error("[PlayVid Error]", err.message);
    m.react("❌");
    m.reply(`Maaf *${m.pushName}*, fitur putar videonya sedang ada kendala: ${err.message}.`);
  }
}

exports.config = pluginConfig;
exports.handler = handler;

if (exports.default && typeof exports.default === "object") {
  module.exports = exports.default;
  module.exports.default = exports.default;
}
