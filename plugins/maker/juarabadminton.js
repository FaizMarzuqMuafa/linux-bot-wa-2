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
    name: "juarabadminton",
    alias: ["sertifikatbadminton", "badmintoncert", "badminton"],
    category: "canvas",
    description: "Membuat sertifikat Juara Badminton kustom",
    usage: ".juarabadminton <nama>",
    example: ".juarabadminton Alex",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };

  const THERESAV_KEY = global.apiKeys?.theresav || "4ZtwE";

  async function handler(m, { sock }) {
    const fullText = (m.text || m.body || "").trim();
    const prefix = m.prefix || ".";

    const inputName = fullText.replace(/^[\/.!#]?(juarabadminton|sertifikatbadminton|badmintoncert|badminton)\s*/i, "").trim();

    if (!inputName) {
      return m.reply(
        `🏸 *ᴊᴜᴀʀᴀ ʙᴀᴅᴍɪɴᴛᴏɴ ᴄᴇʀᴛɪғɪᴄᴀᴛᴇ*\n\n` +
        `> *Penggunaan:* \`${prefix}juarabadminton <Nama>\`\n` +
        `> *Contoh:* \`${prefix}juarabadminton Alex\``
      );
    }

    await m.react("🏸");

    try {
      const targetUrl = `https://api.theresav.biz.id/canvas/cbadminton`;

      const res = await axios.get(targetUrl, {
        params: {
          text: inputName,
          apikey: THERESAV_KEY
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
        caption: `🏸 *Certificate of Badminton* for *${inputName}*`
      }, { quoted: m });

    } catch (error) {
      console.error("[Juara Badminton Error]:", error?.message);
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

rbRegister("maker/juarabadminton", feature)

let handler = (m, ctx) => rbRun("maker/juarabadminton", m, ctx)

handler.command = ['juarabadminton', 'sertifikatbadminton', 'badmintoncert', 'badminton']
handler.help = ['.juarabadminton <nama>']
handler.tags = ['maker']
handler.description = 'Membuat sertifikat Juara Badminton kustom'
handler.example = '.juarabadminton Alex'
handler.limit = true

export default handler
