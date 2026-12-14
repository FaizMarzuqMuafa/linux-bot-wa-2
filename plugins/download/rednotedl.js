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
import { wrapPlugin, oneCommand } from '../../lib/core/plugin-engine.js'
import { RedNoteDL } from '../../lib/services/scraper.js'

const feature = async ({ rbG, rbLib }) => {
  const _rednotedl = (() => {
  const pluginConfig = {
    name: "rednotedl",
    alias: [],
    category: "download",
    description: "Download video/foto dari RedNote (XiaoHongShu)",
    usage: ".rednotedl <url>",
    example: ".rednotedl https://www.xiaohongshu.com/xxx",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };

  async function handler(m, { sock }) {
    const text = m.text?.trim();
    if (!text) {
      m.react("❌");
      return m.reply(
        `📕 *REDNOTE*\n\nDownload video atau foto dari RedNote (XiaoHongShu).\n\n*COMMAND:*\n- \`${m.prefix}rednotedl\` — Download video/foto RedNote.\n\n*PENGGUNAAN:*\n\`${m.prefix}rednotedl <link>\``,
      );
    }

    m.react("🕕");

    try {
      const result = await RedNoteDL(text);

      if (!result.status) {
        m.react("☢");
        return m.reply(`❌ *RedNote Gagal*\n\n> ${result.error}`);
      }

      if (result.type === "video" && result.results?.[0]) {
        await sock.sendMedia(m.chat, result.results[0], result.title, m, {
          type: "video",
        });
      } else if (result.results?.length > 0) {
        for (let i = 0; i < Math.min(result.results.length, 5); i++) {
          await sock.sendMedia(m.chat, result.results[i], "", m, {
            type: "image",
          });
        }
        if (result.results.length > 5) {
          await m.reply(
            `_Masih ada ${result.results.length - 5} foto lagi, maksimal 5_`,
          );
        }
      }

      m.react("✅");
    } catch (e) {
      console.error(e);
      m.react("☢");
      m.reply("❌ Gagal mengambil data RedNote, coba lagi nanti");
    }
  }

  const __plugin = wrapPlugin(pluginConfig, handler)

    return __plugin
  })()

  _rednotedl.tags = ['download']

  _rednotedl.limit = true

  const rbPlugin = oneCommand(_rednotedl, 'rednotedl')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/rednotedl", feature)

let handler = (m, ctx) => rbRun("download/rednotedl", m, ctx)

handler.command = ['rednotedl']
handler.help = ['rednotedl']
handler.tags = ['download']
handler.description = 'Download video/foto dari RedNote (XiaoHongShu)'
handler.example = '.rednotedl https://www.xiaohongshu.com/xxx'
handler.limit = true

export default handler
