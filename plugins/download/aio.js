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
import { aiodl } from '../../lib/services/scraper.js'
import { te, saluranCtx, wrapPlugin, oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const _aio = (() => {
  const pluginConfig = {
    name: "aio",
    alias: [],
    category: "download",
    description:
      "All in one downloader (IG, TikTok, FB, Twitter, YouTube, Pinterest, CapCut, dll)",
    usage: ".aio <url>",
    example: ".aio https://instagram.com/p/xxx",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };

  async function handler(m, { sock }) {
    const url = m.text?.trim();

    if (!url) {
      return m.reply(
        `📥 *ALL IN ONE DOWNLOADER*\n\nDownload dari Instagram, TikTok, Facebook, Twitter/X, YouTube, Pinterest, CapCut, Threads, Reddit.\n\n*COMMAND:*\n- \`${m.prefix}aio\` — Download dari berbagai platform.\n\n*PENGGUNAAN:*\n\`${m.prefix}aio <url>\``,
      );
    }

    if (!url.startsWith("http")) {
      return m.reply(`❌ URL tidak valid! Harus dimulai dengan http/https`);
    }

    await m.react("🕕");

    try {
      const result = await aiodl(url);

      if (!result?.media?.length) {
        await m.react("❌");
        return m.reply(`❌ Gagal mengambil media. Pastikan URL valid.`);
      }

      const ctxInfo = saluranCtx();

      for (const item of result.media) {
        if (item.type === "video") {
          await sock.sendMedia(m.chat, item.url, result.title || null, m, {
            type: "video",
            contextInfo: ctxInfo,
          });
        } else if (item.type === "audio") {
          await sock.sendMessage(
            m.chat,
            {
              audio: { url: item.url },
              mimetype: "audio/mpeg",
              contextInfo: ctxInfo,
            },
            { quoted: m },
          );
        } else {
          await sock.sendMedia(m.chat, item.url, result.title || null, m, {
            type: "image",
            contextInfo: ctxInfo,
          });
        }
        break;
      }

      await m.react("✅");
    } catch (error) {
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }

  const __plugin = wrapPlugin(pluginConfig, handler)

    return __plugin
  })()

  _aio.tags = ['download']

  _aio.limit = true

  const rbPlugin = oneCommand(_aio, 'aio')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/aio", feature)

let handler = (m, ctx) => rbRun("download/aio", m, ctx)

handler.command = ['aio']
handler.help = ['aio']
handler.tags = ['download']
handler.description = 'All in one downloader (IG, TikTok, FB, Twitter, YouTube, Pinterest, CapCut, dll)'
handler.example = '.aio https://instagram.com/p/xxx'
handler.limit = true

export default handler
