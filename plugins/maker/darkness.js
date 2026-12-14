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

import { createCanvas, loadImage } from "@napi-rs/canvas";
import { downloadMediaMessage, getContentType } from '@whiskeysockets/baileys';
import { te } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
    name: "darkness",
    alias: ["darkness", "drakness"],
    category: "canvas",
    description: "Beri efek gelap pada gambar",
    usage: ".darkness [amount]",
    example: ".darkness 100 (sambil reply gambar)",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };

  function applyDarkness(ctx, width, height, amount) {
    const img = ctx.getImageData(0, 0, width, height);

    for (let i = 0; i < img.data.length; i += 4) {
      img.data[i] = Math.max(0, img.data[i] - amount);
      img.data[i + 1] = Math.max(0, img.data[i + 1] - amount);
      img.data[i + 2] = Math.max(0, img.data[i + 2] - amount);
    }

    ctx.putImageData(img, 0, 0);
  }

  async function handler(m, { sock }) {
    const amountStr = m.text?.trim() || "50";
    const amount = parseInt(amountStr, 10);

    if (isNaN(amount) || amount < 0 || amount > 255) {
      return m.reply("⚠️ Parameter amount harus angka antara 0 - 255.");
    }

    const msg = m.message;
    const isQuotedImage = m.quoted && (getContentType(m.quoted.message) === "imageMessage" || m.quoted.mtype === "imageMessage");
    const isImage = getContentType(msg) === "imageMessage" || m.mtype === "imageMessage";

    if (!isImage && !isQuotedImage) {
      return m.reply(`⚠️ Harap kirim atau balas gambar dengan caption \`${m.prefix}${m.command} ${amount}\``);
    }

    await m.react("🕕");

    try {
      const targetMsg = isQuotedImage ? m.quoted : m;
      const mediaData = await downloadMediaMessage(
        targetMsg,
        "buffer",
        {},
        { logger: console }
      );

      const img = await loadImage(mediaData);
      const canvas = createCanvas(img.width, img.height);
      const ctx = canvas.getContext("2d");

      ctx.drawImage(img, 0, 0);
      applyDarkness(ctx, canvas.width, canvas.height, amount);

      const buffer = await canvas.encode("png");
      
      await sock.sendMessage(m.chat, {
        image: buffer,
        caption: `🌙 Efek darkness diterapkan (amount: ${amount})`
      }, { quoted: m });

      await m.react("✅");
    } catch (error) { await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }

  pluginConfig.category = 'maker'
  const __plugin = wrapPlugin(pluginConfig, handler)
  __plugin.limit = true

  __plugin.native = true
  return __plugin
}

rbRegister("maker/darkness", feature)

let handler = (m, ctx) => rbRun("maker/darkness", m, ctx)

handler.command = ['darkness', 'darkness', 'drakness']
handler.help = ['.darkness [amount]']
handler.tags = ['maker']
handler.description = 'Beri efek gelap pada gambar'
handler.example = '.darkness 100 (sambil reply gambar)'
handler.limit = true

export default handler
