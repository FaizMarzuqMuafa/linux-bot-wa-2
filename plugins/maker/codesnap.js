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

import { te } from '../../lib/core/plugin-engine.js'
import axios from "axios";
import FormData from "form-data";

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
    name: "codesnap",
    alias: [],
    category: "canvas",
    description: "Bikin gambar cuplikan code",
    usage: ".codesnap <code>",
    example: ".codesnap console.log('hello')",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };

  async function handler(m, { sock }) {
    const code = m.text?.trim() || m.quoted?.text?.trim();

    if (!code) {
      return m.reply(`⚠️ Harap masukkan kodenya!\nContoh: \`${m.prefix}${m.command} console.log('hello')\``);
    }

    await m.react("🕕");
    
    try {
      const form = new FormData();
      form.append("code", code);

      const img = await axios.post(
        "https://carbonara.solopov.dev/api/cook",
        form,
        {
          headers: {
            ...form.getHeaders(),
            Accept: "image/png"
          },
          responseType: "arraybuffer"
        }
      );

      const buffer = Buffer.from(img.data);
      await sock.sendMessage(m.chat, { image: buffer, caption: "💻 *CodeSnap*" }, { quoted: m });
      await m.react("✅");

    } catch (err) {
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

rbRegister("maker/codesnap", feature)

let handler = (m, ctx) => rbRun("maker/codesnap", m, ctx)

handler.command = ['codesnap']
handler.help = ['.codesnap <code>']
handler.tags = ['maker']
handler.description = 'Bikin gambar cuplikan code'
handler.example = '.codesnap console.log(\'hello\')'
handler.limit = true

export default handler
