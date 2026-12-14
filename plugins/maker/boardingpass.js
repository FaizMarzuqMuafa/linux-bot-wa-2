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

import axios from "axios";
import { te } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
    name: "boardingpass",
    alias: ["nasapass", "boarding"],
    category: "canvas",
    description: "Membuat tiket NASA Boarding Pass kustom",
    usage: ".boardingpass <nama>",
    example: ".boardingpass Alex",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };

  const ZELAPI_KEY = global.apiKeys?.zelapi || "zelapi-u43ihyj";

  async function handler(m, { sock }) {
    const fullText = (m.text || m.body || "").trim();
    const prefix = m.prefix || ".";

    const inputName = fullText.replace(/^[\/.!#]?(boardingpass|nasapass|boarding)\s*/i, "").trim();

    if (!inputName) {
      return m.reply(
        `🚀 *ɴᴀsᴀ ʙᴏᴀʀᴅɪɴɢ ᴘᴀss*\n\n` +
        `> *Penggunaan:* \`${prefix}boardingpass <Nama>\`\n` +
        `> *Contoh:* \`${prefix}boardingpass Alex\``
      );
    }

    await m.react("🎫");

    try {
      const targetUrl = `https://zelapi.eu.cc/canvas/boardingpass`;

      const res = await axios.get(targetUrl, {
        params: {
          name: inputName,
          apikey: ZELAPI_KEY
        },
        responseType: "arraybuffer",
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
        },
        timeout: 20000
      });

      const imageBuffer = Buffer.from(res.data);

      await m.react("✅");

      return await sock.sendMessage(m.chat, {
        image: imageBuffer,
        caption: `🚀 *NASA Boarding Pass* for *${inputName}*`
      }, { quoted: m });

    } catch (error) {
      console.error("[Boarding Pass Error]:", error?.message);
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }

  pluginConfig.category = 'maker'
  const __plugin = wrapPlugin(pluginConfig, handler)
  __plugin.limit = true

  __plugin.native = true
  return __plugin
}

rbRegister("maker/boardingpass", feature)

let handler = (m, ctx) => rbRun("maker/boardingpass", m, ctx)

handler.command = ['boardingpass', 'nasapass', 'boarding']
handler.help = ['.boardingpass <nama>']
handler.tags = ['maker']
handler.description = 'Membuat tiket NASA Boarding Pass kustom'
handler.example = '.boardingpass Alex'
handler.limit = true

export default handler
