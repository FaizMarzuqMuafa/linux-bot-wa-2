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

const feature = async ({ rbG, rbLib }) => {
  const _douyindl = (() => {
  const pluginConfig = {
    name: "douyindl",
    alias: [],
    category: "download",
    description: "Download video/audio dari Douyin (TikTok China)",
    usage: ".douyindl <url>",
    example: ".douyindl https://v.douyin.com/xxx",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };

  async function douyinFetch(url, retries = 3) {
    for (let i = 0; i < retries; i++) {
      try {
        const res = await axios.get(`https://api.azbry.com/api/downloader/douyin?url=${encodeURIComponent(url)}`, { timeout: 30000 });
        if (res.data?.status && res.data?.result) {
          return res.data;
        }
      } catch (e) {
        if (i === retries - 1) throw e;
        await new Promise(r => setTimeout(r, 1000));
      }
    }
    throw new Error("Gagal mengambil data dari server");
  }

  async function handler(m, { sock }) {
    const text = m.text?.trim();
    if (!text) {
      m.react("❌");
      return m.reply(
        `🎵 *DOUYIN*\n\nDownload video atau audio Douyin (TikTok China).\n\n*COMMAND:*\n- \`${m.prefix}douyindl\` — Download video/audio Douyin.\n\n*PENGGUNAAN:*\n\`${m.prefix}douyindl <link>\``,
      );
    }

    m.react("🕕");

    try {
      const data = await douyinFetch(text);
      const result = data.result;

      let caption = `🎵 *${result.platform || "Douyin"}*\n\n${result.title || ""}`;

      if (result.video) {
        await sock.sendMedia(m.chat, result.video, caption, m, {
          type: "video",
        });
      }

      if (result.audio) {
        await sock.sendMedia(m.chat, result.audio, null, m, {
          type: "audio",
        });
      }

      m.react("✅");
    } catch (e) {
      console.error(e);
      m.react("☢");
      m.reply("❌ Gagal mengambil data Douyin, coba lagi nanti");
    }
  }

  const __plugin = wrapPlugin(pluginConfig, handler)

    return __plugin
  })()

  _douyindl.tags = ['download']

  _douyindl.limit = true

  const rbPlugin = oneCommand(_douyindl, 'douyindl')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/douyindl", feature)

let handler = (m, ctx) => rbRun("download/douyindl", m, ctx)

handler.command = ['douyindl']
handler.help = ['douyindl']
handler.tags = ['download']
handler.description = 'Download video/audio dari Douyin (TikTok China)'
handler.example = '.douyindl https://v.douyin.com/xxx'
handler.limit = true

export default handler
