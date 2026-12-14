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
import { ytdl } from '../../lib/services/scraper.js'
import { wrapPlugin, oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const _ytmp4 = (() => {
  const pluginConfig = {
    name: "ytmp4",
    alias: [],
    category: "download",
    description: "Download video YouTube",
    usage: ".ytmp4 <url>",
    example: ".ytmp4 https://youtube.com/watch?v=xxx",
    cooldown: 20,
    energi: 2,
    isEnabled: true,
  };

  async function getVideoDownloadUrl(url) {
    try {
      const { data } = await axios.get(
        `https://my.izuka-api.xyz/api/downloader/ytmp4?url=${encodeURIComponent(url)}`
      );

      if (data?.status && data?.result?.video_normal) {
        const videos = data.result.video_normal.filter(v => v.ext === "mp4");
        if (videos.length > 0) {
          videos.sort((a, b) => parseInt(b.quality) - parseInt(a.quality));
          if (videos[0] && videos[0].url) {
            return videos[0].url;
          }
        }
      }
    } catch (e) {
      console.error("[YTMP4 Izuka API Error]", e.message);
    }

    const fallback = await ytdl(url, "mp4");
    if (fallback?.status && fallback?.dl) {
      return fallback.dl;
    }

    throw new Error(fallback?.mess || "Gagal mendapatkan video download URL");
  }

  async function handler(m, { sock }) {
    const url = m.text?.trim();
    if (!url)
      return m.reply(`🎬 *YOUTUBE MP4*\n\nDownload video YouTube.\n\n*COMMAND:*\n- \`${m.prefix}ytmp4\` — Download video YouTube.\n\n*PENGGUNAAN:*\n\`${m.prefix}ytmp4 <url>\``);
    if (!url.includes("youtube.com") && !url.includes("youtu.be"))
      return m.reply("❌ URL harus YouTube");

    m.react("🕕");

    try {
      const downloadUrl = await getVideoDownloadUrl(url);

      await sock.sendMedia(m.chat, downloadUrl, null, m, {
        type: "video",
      });
      m.react("✅");
    } catch (err) {
      console.error("[YTMP4]", err);
      m.react("❌");
      m.reply("Gagal mengunduh video.");
    }
  }

  const __plugin = wrapPlugin(pluginConfig, handler)

    return __plugin
  })()

  _ytmp4.tags = ['download']

  _ytmp4.limit = true

  const rbPlugin = oneCommand(_ytmp4, 'ytmp4')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/ytmp4", feature)

let handler = (m, ctx) => rbRun("download/ytmp4", m, ctx)

handler.command = ['ytmp4']
handler.help = ['ytmp4']
handler.tags = ['download']
handler.description = 'Download video YouTube'
handler.example = '.ytmp4 https://youtube.com/watch?v=xxx'
handler.limit = true

export default handler
