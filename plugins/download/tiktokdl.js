"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

const axios = require('axios');
const btch = require('btch-downloader');

function formatNumber(integer) {
  let numb = parseInt(integer);
  if (isNaN(numb)) return "0";
  return Number(numb).toLocaleString('id-ID');
}

function formatDate(n) {
  if (!n) return "-";
  let d = new Date(n * 1000 || n);
  if (isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "numeric",
  });
}

async function fetchTikwm(url) {
  try {
    const res = await axios.post(
      "https://www.tikwm.com/api/",
      {},
      {
        headers: {
          Accept: "application/json, text/javascript, */*; q=0.01",
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
          Origin: "https://www.tikwm.com",
          Referer: "https://www.tikwm.com/",
          "User-Agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
        },
        params: { url, count: 12, cursor: 0, web: 1, hd: 1 },
        timeout: 30000,
      }
    );

    const data = res.data?.data;
    if (!data) return null;

    let media = [];
    const isPhoto = (data.duration === 0 || !data.play) && Array.isArray(data.images) && data.images.length > 0;

    if (isPhoto) {
      data.images.forEach((v) => media.push({ type: "photo", url: v }));
    } else {
      if (data.hdplay) {
        media.push({ type: "nowatermark_hd", url: data.hdplay.startsWith("http") ? data.hdplay : `https://www.tikwm.com${data.hdplay}` });
      }
      if (data.play) {
        media.push({ type: "nowatermark", url: data.play.startsWith("http") ? data.play : `https://www.tikwm.com${data.play}` });
      }
      if (data.wmplay) {
        media.push({ type: "watermark", url: data.wmplay.startsWith("http") ? data.wmplay : `https://www.tikwm.com${data.wmplay}` });
      }
    }

    return {
      success: true,
      provider: "tikwm",
      isPhoto,
      title: data.title || "-",
      author: {
        nickname: data.author?.nickname || "-",
        fullname: data.author?.unique_id || "-",
        avatar: data.author?.avatar ? (data.author.avatar.startsWith("http") ? data.author.avatar : `https://www.tikwm.com${data.author.avatar}`) : null,
      },
      music: {
        title: data.music_info?.title || data.music || "-",
        author: data.music_info?.author || "-",
        url: data.music ? (data.music.startsWith("http") ? data.music : `https://www.tikwm.com${data.music}`) : (data.music_info?.play || null),
      },
      stats: {
        views: formatNumber(data.play_count),
        likes: formatNumber(data.digg_count),
        comments: formatNumber(data.comment_count),
        shares: formatNumber(data.share_count),
        downloads: formatNumber(data.download_count),
      },
      duration: data.duration ? `${data.duration} detik` : "-",
      taken_at: formatDate(data.create_time),
      region: data.region || "ID",
      media,
    };
  } catch (err) {
    console.error("[TikWM Error]", err.message);
    return null;
  }
}

async function fetchBtch(url) {
  try {
    const res = await btch.ttdl(url);
    if (!res || !res.video) return null;

    return {
      success: true,
      provider: "btch",
      isPhoto: false,
      title: res.title || "-",
      author: {
        nickname: "TikTok User",
        fullname: "-",
        avatar: res.thumbnail || null,
      },
      music: {
        title: res.title_audio || "Original Audio",
        author: "-",
        url: res.audio || null,
      },
      stats: {
        views: "-",
        likes: "-",
        comments: "-",
        shares: "-",
        downloads: "-",
      },
      duration: "-",
      taken_at: "-",
      region: "ID",
      media: [{ type: "nowatermark", url: res.video }],
    };
  } catch (err) {
    console.error("[Btch TikTok Error]", err.message);
    return null;
  }
}

async function downloadTikTok(url) {
  // Provider 1: TikWM (lengkap dengan metadata & slide photo support)
  const p1 = await fetchTikwm(url);
  if (p1 && p1.media && p1.media.length > 0) return p1;

  // Provider 2: Btch-Downloader (cepat & direct mp4)
  const p2 = await fetchBtch(url);
  if (p2 && p2.media && p2.media.length > 0) return p2;

  throw new Error("Gagal mengambil data video dari semua provider TikTok. Pastikan URL valid dan video tidak diprivat.");
}

const pluginConfig = {
  name: ["tiktok", "tt", "ttmp4"],
  alias: ["tiktokdl", "ttdown"],
  category: "download",
  description: "Download video/slide TikTok tanpa watermark",
  usage: ".tiktok <url>",
  example: ".tiktok https://vt.tiktok.com/xxx",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 10,
  energi: 1,
  isEnabled: true,
};

async function handler(m, { sock }) {
  const text = (m.text || "").trim();
  const prefix = m.prefix || ".";
  const command = m.command || "tiktok";

  if (!text) {
    m.react("❌");
    return m.reply(`📌 Contoh: *${prefix + command} https://vt.tiktok.com/...*`);
  }

  if (!text.includes("tiktok.com")) {
    m.react("❌");
    return m.reply("❌ URL harus link TikTok yang valid.");
  }

  m.react("🕕");

  try {
    const result = await downloadTikTok(text);

    const caption =
      `🎵 *𝗧 𝗜 𝗞 𝗧 𝗢 𝗞  -  𝗗 𝗢 𝗪 𝗡 𝗟 𝗢 𝗔 𝗗 𝗘 𝗥*\n\n` +
      `- Author: *${result.author.nickname}* (@${result.author.fullname})\n` +
      `- Judul: ${result.title || "-"}\n` +
      `- Musik: ${result.music.title} - ${result.music.author}\n` +
      `- Durasi: ${result.duration}\n` +
      `- Upload: ${result.taken_at}\n` +
      `- Region: ${result.region}\n\n` +
      `*Statistik:*\n` +
      `- Views: *${result.stats.views}*\n` +
      `- Likes: *${result.stats.likes}*\n` +
      `- Comments: *${result.stats.comments}*\n` +
      `- Shares: *${result.stats.shares}*`;

    if (result.isPhoto) {
      // Photo slide mode
      await m.reply(`📸 *Terdeteksi konten slide gambar (${result.media.length} foto)...*`);

      for (let i = 0; i < result.media.length; i++) {
        const item = result.media[i];
        try {
          if (typeof sock.sendMedia === "function") {
            await sock.sendMedia(m.chat, item.url, i === 0 ? caption : "", m, { type: "image" });
          } else {
            await sock.sendMessage(m.chat, { image: { url: item.url }, caption: i === 0 ? caption : "" }, { quoted: m });
          }
        } catch (e) {
          console.error(`[TikTok Slide ${i}] Error:`, e.message);
        }
      }

      // Send audio if available
      if (result.music.url) {
        try {
          await sock.sendMessage(m.chat, {
            audio: { url: result.music.url },
            mimetype: "audio/mpeg",
            fileName: `${result.title || "tiktok"}.mp3`
          }, { quoted: m });
        } catch (e) {}
      }
    } else {
      // Video mode
      const videoUrl = result.media[0]?.url;
      if (!videoUrl) throw new Error("URL video tidak ditemukan");

      if (typeof sock.sendMedia === "function") {
        await sock.sendMedia(m.chat, videoUrl, caption, m, {
          type: "video",
          fileName: `${result.title || "tiktok"}.mp4`
        });
      } else {
        await sock.sendMessage(m.chat, {
          video: { url: videoUrl },
          caption,
          mimetype: "video/mp4"
        }, { quoted: m });
      }
    }

    m.react("✅");
  } catch (err) {
    console.error("[TikTokDL Error]", err);
    m.react("❌");
    m.reply(`Gagal mengunduh TikTok: ${err.message}`);
  }
}

exports.config = pluginConfig;
exports.handler = handler;

if (exports.default && typeof exports.default === "object") {
  module.exports = exports.default;
  module.exports.default = exports.default;
}
