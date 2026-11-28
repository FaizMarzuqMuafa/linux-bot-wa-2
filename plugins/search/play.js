"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

const axios = require('axios');
const yts = require('yt-search');
const btch = require('btch-downloader');
const config = require('../../config.js');
const ytdl = require('../../src/scraper/ytdl.js');

const pluginConfig = {
  name: "play",
  alias: ["playaudio"],
  category: "search",
  description: "Putar musik dari YouTube",
  usage: ".play <query>",
  example: ".play komang",
  cooldown: 15,
  energi: 1,
  isEnabled: true,
};

function formatViews(n) {
  if (!n) return "0";
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return n.toString();
}

async function getAudioDownloadUrl(url) {
  // Provider 1: btch-downloader
  try {
    const bRes = await btch.youtube(url);
    if (bRes && bRes.mp3) {
      return { download: bRes.mp3, title: bRes.title };
    }
  } catch (e) {
    console.error("[Play btch error]", e.message);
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
    console.error("[Play Izuka error]", e.message);
  }

  // Provider 3: Scraper ytdl fallback
  try {
    const ytdlFn = ytdl.default || ytdl;
    const fallback = await ytdlFn(url, "mp3");
    if (fallback?.status && fallback?.dl) {
      return { download: fallback.dl, title: fallback.title, isFallback: true };
    }
  } catch (e) {
    console.error("[Play ytdl error]", e.message);
  }

  throw new Error("Gagal mendapatkan link audio dari semua provider");
}

async function handler(m, { sock, text }) {
  const query = (text || m.text || "").trim();
  if (!query) {
    return m.reply(`🎵 *ᴘʟᴀʏ*\n\n> Contoh:\n\`${m.prefix}play komang\``);
  }

  m.react("🕐");

  try {
    const search = await yts(query);
    if (!search || !search.videos || !search.videos.length) {
      throw new Error("Video tidak ditemukan");
    }
    const video = search.videos[0];

    let info = `🎵 *NOW PLAYING*\n\n`;
    info += `📌 *Judul:* ${video.title}\n\n`;
    info += `*DETAIL*\n`;
    info += `👤 Channel: *${video.author?.name || "-"}*\n`;
    info += `⏱️ Durasi: *${video.duration?.timestamp || "-"}*\n`;
    info += `👀 Views: *${formatViews(video.views)}*\n`;
    info += `📅 Upload: *${video.ago || "-"}*\n`;
    info += `🆔 ID: \`${video.videoId}\`\n\n`;
    if (video.description) {
      const desc = video.description.substring(0, 150).replace(/\n/g, " ");
      info += `*Deskripsi:*\n_${desc}${video.description.length > 150 ? "..." : ""}_\n\n`;
    }
    info += `🔗 ${video.url}\n\n`;
    info += `_⏳ Mengirim audio, harap tunggu..._`;

    try {
      if (typeof sock.sendPreview === "function") {
        await sock.sendPreview(
          m.chat,
          {
            caption: info,
            url: video.url,
            title: video.title,
            description: "YouTube Audio",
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

    const { download, title, isFallback } = await getAudioDownloadUrl(video.url);

    let audioBuffer;
    if (isFallback && typeof ytdl.fallbackToMp3Buffer === "function") {
      audioBuffer = await ytdl.fallbackToMp3Buffer(download);
    } else {
      const audioRes = await axios.get(download, {
        responseType: "arraybuffer",
        timeout: 90000,
        maxContentLength: 60 * 1024 * 1024,
      });
      audioBuffer = Buffer.from(audioRes.data);
    }

    await sock.sendMessage(
      m.chat,
      {
        audio: audioBuffer,
        mimetype: "audio/mpeg",
        ptt: false,
        fileName: `${title || video.title}.mp3`,
      },
      { quoted: m }
    );

    m.react("✅");
  } catch (err) {
    console.error("[Play Error]", err.message);
    m.react("😭");
    m.reply(`Wahhh, fitur putar musiknya lagi ada kendala kak: ${err.message}. Coba judul lain yak.`);
  }
}

exports.config = pluginConfig;
exports.handler = handler;

if (exports.default && typeof exports.default === "object") {
  module.exports = exports.default;
  module.exports.default = exports.default;
}
