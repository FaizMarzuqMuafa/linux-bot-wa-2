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
import { wrapPlugin } from '../../lib/core/plugin-engine.js'

import axios from 'axios';

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
    name: "kasedaiki",
    alias: ["kasedai", "aiki"],
    category: "Premium",
    description: "Kirim gambar random kasedaiki",
    usage: ".kasedaiki",
    example: ".kasedaiki",
    isOwner: false,
    isPremium: true,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };

  async function handler(m, { sock }) {
    await m.react("💞");

    try {
      const response = await axios.get("https://api.ourin.my.id/api/kasedaiki", {
        responseType: "arraybuffer",
        timeout: 30000,
        headers: {
          'User-Agent': 'Mozilla/5.0'
        }
      });

      const buffer = Buffer.from(response.data);

      await sock.sendMessage(m.chat, {
        image: buffer,
        caption: `💞 *ᴋᴀsᴇᴅᴀɪᴋɪ*\n\n> Random image\n> Enjoy darling~ 💕`
      }, { quoted: m });

      await m.react("✅");
    } catch (err) {
      console.error('[Kasedaiki] Error:', err.message);
      await m.react("☢");
      await m.reply(`☢ *Error Darling!*\n\n> ${err.message}\n\nCoba lagi nanti ya~ 💕`);
    }
  }

  pluginConfig.category = 'premium'
  const __plugin = wrapPlugin(pluginConfig, handler)
  __plugin.limit = true

  __plugin.native = true
  return __plugin
}

rbRegister("premium/kasedaiki", feature)

let handler = (m, ctx) => rbRun("premium/kasedaiki", m, ctx)

handler.command = ['kasedaiki', 'kasedai', 'aiki']
handler.help = ['.kasedaiki']
handler.tags = ['premium']
handler.description = 'Kirim gambar random kasedaiki'
handler.example = '.kasedaiki'
handler.premium = true
handler.limit = true

export default handler
