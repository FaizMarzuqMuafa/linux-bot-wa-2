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
import { fallbackToMp3Buffer, ytdl } from '../../lib/services/scraper.js'
import { wrapPlugin, oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const _ytmp3 = (() => {
  const pluginConfig = {
    name: "ytmp3",
    alias: [],
    category: "download",
    description: "Download audio YouTube",
    usage: ".ytmp3 <url>",
    example: ".ytmp3 https://youtube.com/watch?v=xxx",
    cooldown: 20,
    energi: 2,
    isEnabled: true,
  };

  async function getAudioDownload(url) {
    try {
      const { data } = await axios.get(
        `https://my.izuka-api.xyz/api/downloader/ytmp3?url=${encodeURIComponent(url)}`, { timeout: 60000 }
      );
      const download = data?.result?.download_url;
      const title = data?.result?.title;
      if (download) {
        return { download, title };
      }
    } catch {}

    const fallback = await ytdl(url, "mp3");
    if (fallback?.status && fallback?.dl) {
      return { download: fallback.dl, title: fallback.title, isFallback: true };
    }

    throw new Error(fallback?.mess || "Gagal mendapatkan audio download URL");
  }

  async function handler(m, { sock }) {
    const url = m.text?.trim();
    if (!url)
      return m.reply(`🎵 *YOUTUBE MP3*\n\nDownload audio YouTube.\n\n*COMMAND:*\n- \`${m.prefix}ytmp3\` — Download audio YouTube.\n\n*PENGGUNAAN:*\n\`${m.prefix}ytmp3 <url>\``);
    if (!url.includes("youtube.com") && !url.includes("youtu.be"))
      return m.reply("❌ URL harus YouTube");

    m.react("🕕");

    try {
      const result = await getAudioDownload(url);

      if (result.isFallback) {
        const mp3Buffer = await fallbackToMp3Buffer(result.download);
        await sock.sendMessage(
          m.chat,
          {
            audio: mp3Buffer,
            mimetype: "audio/mpeg",
            ptt: false,
            fileName: `${result.title || "audio"}.mp3`,
          },
          { quoted: m },
        );
      } else {
        await sock.sendMedia(m.chat, result.download, null, m, {
          type: "audio",
          mimetype: "audio/mpeg",
          ptt: false,
          fileName: result.title || "audio.mp3",
        });
      }
      m.react("✅");
    } catch (err) {
      console.error("[YTMP3]", err);
      m.react("❌");
      m.reply("Gagal mengunduh audio.");
    }
  }

  const __plugin = wrapPlugin(pluginConfig, handler)

    return __plugin
  })()

  _ytmp3.tags = ['download']

  _ytmp3.limit = true

  const rbPlugin = oneCommand(_ytmp3, 'ytmp3')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/ytmp3", feature)

let handler = (m, ctx) => rbRun("download/ytmp3", m, ctx)

handler.command = ['ytmp3']
handler.help = ['ytmp3']
handler.tags = ['download']
handler.description = 'Download audio YouTube'
handler.example = '.ytmp3 https://youtube.com/watch?v=xxx'
handler.limit = true

export default handler
