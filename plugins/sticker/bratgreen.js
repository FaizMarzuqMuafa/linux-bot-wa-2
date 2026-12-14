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
import { config, te, wrapPlugin, oneCommand } from '../../lib/core/plugin-engine.js'
import { drawBrat } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const _bratgreen = (() => {
  const pluginConfig = {
    name: "bratgreen",
    alias: [],
    category: "sticker",
    description: "Membuat sticker brat ijo",
    usage: ".bratgreen <text>",
    example: ".bratgreen Hai semua",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };

  async function handler(m, { sock }) {
    const text = m.args.join(" ").trim();
    if (!text) {
      return m.reply(`🖼️ *BRAT GREEN*\n\nSticker brat hijau.\n\n*COMMAND:*\n- \`${m.prefix}bratgreen\` — Sticker brat hijau.\n\n*PENGGUNAAN:*\n\`${m.prefix}bratgreen <teks>\``);
    }

    m.react("🕕");

    try {
      const buffer = await drawBrat({
        text,
        bgColor: "#8ACE00",
        width: 512,
        height: 512,
        maxWidth: 450,
        maxHeight: 450,
        centerX: 256,
        centerY: 256,
        maxFontSize: 130,
        fontDecrement: 5,
        lineHeightMult: 1.1,
        textColor: "#000000"
      });

      await sock.sendImageAsSticker(m.chat, buffer, m, {
        packname: config.sticker.packname,
        author: config.sticker.author,
      });
      m.react("✅");
    } catch (error) {
      m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }

  const __plugin = wrapPlugin(pluginConfig, handler)

    return __plugin
  })()

  _bratgreen.tags = ['sticker']

  _bratgreen.limit = true

  const rbPlugin = oneCommand(_bratgreen, 'bratgreen')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("sticker/bratgreen", feature)

let handler = (m, ctx) => rbRun("sticker/bratgreen", m, ctx)

handler.command = ['bratgreen']
handler.help = ['bratgreen']
handler.tags = ['sticker']
handler.description = 'Membuat sticker brat ijo'
handler.example = '.bratgreen Hai semua'
handler.limit = true

export default handler
