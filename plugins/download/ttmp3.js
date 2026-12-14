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
import axios from 'axios'
import { wrapPlugin, oneCommand } from '../../lib/core/plugin-engine.js'
import fs from 'fs'
import path from 'path'
import { ttdown } from '../../lib/services/scraper.js'
import ffmpeg from 'fluent-ffmpeg'
import { createRequire } from 'module'

const feature = async ({ rbG, rbLib }) => {
  const _ttmp3 = (() => {
  let ffmpegBin = 'ffmpeg';
  try { ffmpegBin = createRequire(import.meta.url)('@ffmpeg-installer/ffmpeg').path || 'ffmpeg' } catch {}
  ffmpeg.setFfmpegPath(ffmpegBin);

  const pluginConfig = {
    name: ["ttmp3"],
    alias: [],
    category: "download",
    description: "Download audio TikTok",
    usage: ".ttmp3 <url>",
    example: ".ttmp3 https://vt.tiktok.com/xxx",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };

  function getTempDir() {
    const tmpDir = path.join(process.cwd(), 'database', 'tmp');
    if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });
    return tmpDir;
  }

  async function extractAudioFromVideo(videoUrl) {
    const tmpDir = getTempDir();
    const stamp = `${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const inputFile = path.join(tmpDir, `ttmp3_${stamp}.mp4`);
    const outputFile = path.join(tmpDir, `ttmp3_${stamp}.mp3`);

    const res = await axios.get(videoUrl, {
      responseType: "arraybuffer",
      timeout: 60000,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
        Referer: "https://www.tiktok.com/",
      },
    });

    fs.writeFileSync(inputFile, Buffer.from(res.data));

    await new Promise((resolve, reject) => {
      ffmpeg(inputFile)
        .noVideo()
        .audioCodec("libmp3lame")
        .format("mp3")
        .on("end", resolve)
        .on("error", reject)
        .save(outputFile);
    });

    if (!fs.existsSync(outputFile) || fs.statSync(outputFile).size <= 0) {
      throw new Error("Gagal mengekstrak audio TikTok");
    }

    return {
      buffer: fs.readFileSync(outputFile),
      files: [inputFile, outputFile],
    };
  }

  async function handler(m, { sock }) {
    const url = m.text?.trim();
    let cleanupFiles = [];

    const cleanupTempFiles = () => {
      for (const file of cleanupFiles) {
        if (!file) continue;
        try {
          if (fs.existsSync(file)) fs.unlinkSync(file);
        } catch {}
      }
      cleanupFiles = [];
    };

    if (!url) {
      return m.reply(
        `🎵 *TIKTOK AUDIO*\n\nDownload audio TikTok.\n\n*COMMAND:*\n- \`${m.prefix}ttmp3\` — Download audio TikTok.\n\n*PENGGUNAAN:*\n\`${m.prefix}ttmp3 <url>\``,
      );
    }

    if (!url.match(/tiktok\.com|vt\.tiktok/i)) {
      return m.reply("❌ URL tidak valid. Gunakan link TikTok.");
    }

    m.react("🕕");

    try {
      const result = await ttdown(url);
      const audioDownload = result.downloads.find((d) => d.type === "mp3");
      let audioSource = audioDownload?.url || null;

      if (!audioSource) {
        const videoDownload =
          result.downloads.find((d) => d.type === "nowatermark_hd") ||
          result.downloads.find((d) => d.type === "nowatermark");

        if (!videoDownload?.url) {
          throw new Error("Audio TikTok tidak ditemukan.");
        }

        const extractedAudio = await extractAudioFromVideo(videoDownload.url);
        cleanupFiles = extractedAudio.files;
        audioSource = extractedAudio.buffer;
      }

      await sock.sendMedia(m.chat, audioSource, null, m, {
        type: "audio",
        mimetype: "audio/mpeg",
        fileName: `TikTok_Audio_${Date.now()}.mp3`,
      });

      m.react("✅");

      cleanupTempFiles();
    } catch (err) {
      cleanupTempFiles();
      console.error("[TikTokDL] Error:", err);
      m.react("❌");
      m.reply(`❌ *ɢᴀɢᴀʟ ᴍᴇɴɢᴜɴᴅᴜʜ*\n\n> ${err.message}`);
    }
  }

  const __plugin = wrapPlugin(pluginConfig, handler)

    return __plugin
  })()

  _ttmp3.tags = ['download']

  _ttmp3.limit = true

  const rbPlugin = oneCommand(_ttmp3, 'ttmp3')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/ttmp3", feature)

let handler = (m, ctx) => rbRun("download/ttmp3", m, ctx)

handler.command = ['ttmp3']
handler.help = ['ttmp3']
handler.tags = ['download']
handler.description = 'Download audio TikTok'
handler.example = '.ttmp3 https://vt.tiktok.com/xxx'
handler.limit = true

export default handler
